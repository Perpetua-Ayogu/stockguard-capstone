
from decimal import Decimal, InvalidOperation

import sqlalchemy as sa

from flask import (
    Blueprint,
    jsonify,
    request,
    session,
    abort,
)

from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models.product import Product
from app.models.sale import Sale


sales_bp = Blueprint(
    "sales",
    __name__,
    url_prefix="/api/sales"
)


class StockError(Exception):
    pass


MONEY_FIELDS = {
    "unit_sale_price",
    "shipping_cost",
    "marketplace_fee",
}

EDITABLE_FIELDS = (
    MONEY_FIELDS | {"quantity_sold"}
)


def validate_quantity(value):
    if (
        not isinstance(value, int)
        or isinstance(value, bool)
        or value <= 0
    ):
        raise ValueError(
            "Quantity sold must be a positive whole number."
        )

    return value


def validate_money(value, field):
    if (
        value is None
        or isinstance(value, bool)
    ):
        raise ValueError(
            f"{field} must be a valid amount."
        )

    try:
        amount = Decimal(str(value))
    except (
        InvalidOperation,
        ValueError,
        TypeError
    ):
        raise ValueError(
            f"{field} must be a valid amount."
        )

    if (
        not amount.is_finite()
        or amount < 0
    ):
        raise ValueError(
            f"{field} must be non-negative."
        )

    if amount.as_tuple().exponent < -2:
        raise ValueError(
            f"{field} cannot exceed two decimal places."
        )

    if amount >= Decimal("10000000000"):
        raise ValueError(
            f"{field} is too large."
        )

    return amount


def validate_sale_data(data, creating=False):
    if not isinstance(data, dict):
        raise ValueError(
            "A JSON object is required."
        )

    allowed = set(EDITABLE_FIELDS)

    if creating:
        allowed.add("product_id")

        for field in (
            "product_id",
            "quantity_sold"
        ):
            if field not in data:
                raise ValueError(
                    f"{field} is required."
                )

    unknown = set(data) - allowed

    if unknown:
        raise ValueError(
            "Unknown or uneditable fields: "
            + ", ".join(sorted(unknown))
        )

    if not creating and not data:
        raise ValueError(
            "No changes were provided."
        )

    cleaned = {}

    if creating:
        product_id = data["product_id"]

        if (
            not isinstance(product_id, int)
            or isinstance(product_id, bool)
            or product_id <= 0
        ):
            raise ValueError(
                "product_id must be a positive integer."
            )

        cleaned["product_id"] = product_id

    if "quantity_sold" in data:
        cleaned["quantity_sold"] = validate_quantity(
            data["quantity_sold"]
        )

    for field in MONEY_FIELDS:
        if field in data:
            cleaned[field] = validate_money(
                data[field],
                field
            )

    return cleaned


def own_sale_or_404(sale_id):
    sale = db.session.execute(
        sa.select(Sale)
        .join(Product)
        .where(
            Sale.id == sale_id,
            Product.user_id == session["user_id"]
        )
    ).scalar_one_or_none()

    if sale is None:
        abort(404)

    return sale


def adjust_inventory(product_id, change):
    """
    Atomically change stock.

    Checks that the product belongs to
    the logged-in seller before updating.
    """

    if change == 0:
        return

    conditions = [
        Product.id == product_id,
        Product.user_id == session["user_id"],
    ]

    if change < 0:
        conditions.extend([
            Product.is_archived.is_(False),
            Product.quantity >= abs(change),
        ])

    statement = (
        sa.update(Product)
        .where(*conditions)
        .values(
            quantity=Product.quantity + change
        )
    )

    result = db.session.execute(statement)

    if result.rowcount != 1:
        raise StockError(
            "Unable to adjust stock. "
            "The product may be unavailable or "
            "there may be insufficient inventory."
        )


# LIST MY SALES
@sales_bp.get("")
@sales_bp.get("/")
def get_sales():
    sales = db.session.execute(
        sa.select(Sale)
        .join(Product)
        .where(
            Product.user_id == session["user_id"]
        )
        .order_by(Sale.created_at.desc())
    ).scalars().all()

    return jsonify([
        sale.to_dict()
        for sale in sales
    ]), 200


# RECORD A SALE
@sales_bp.post("")
@sales_bp.post("/")
def create_sale():
    try:
        data = validate_sale_data(
            request.get_json(silent=True),
            creating=True
        )

        product = db.session.execute(
            sa.select(Product).where(
                Product.id == data["product_id"],
                Product.user_id == session["user_id"],
            )
        ).scalar_one_or_none()

        if product is None:
            return jsonify({
                "error": "Product not found."
            }), 404

        if product.is_archived:
            return jsonify({
                "error": "Cannot sell an archived product."
            }), 409

        quantity = data["quantity_sold"]

        adjust_inventory(
            product.id,
            -quantity
        )

        sale = Sale(
            product_id=product.id,
            quantity_sold=quantity,
            unit_sale_price=data.get(
                "unit_sale_price",
                product.selling_price
            ),
            unit_cost_at_sale=product.cost_price,
            shipping_cost=data.get(
                "shipping_cost",
                Decimal("0.00")
            ),
            marketplace_fee=data.get(
                "marketplace_fee",
                Decimal("0.00")
            ),
        )

        db.session.add(sale)

        # Save sale and stock change together.
        db.session.commit()

        return jsonify(
            sale.to_dict()
        ), 201

    except (ValueError, StockError) as error:
        db.session.rollback()

        status = (
            409
            if isinstance(error, StockError)
            else 400
        )

        return jsonify({
            "error": str(error)
        }), status

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({
            "error": "Database error while recording sale."
        }), 500


# GET ONE SALE
@sales_bp.get("/<int:sale_id>")
def get_sale(sale_id):
    return jsonify(
        own_sale_or_404(sale_id).to_dict()
    ), 200


# EDIT A SALE
@sales_bp.patch("/<int:sale_id>")
@sales_bp.put("/<int:sale_id>")
def update_sale(sale_id):
    sale = own_sale_or_404(sale_id)

    try:
        data = validate_sale_data(
            request.get_json(silent=True)
        )

        old_quantity = sale.quantity_sold

        new_quantity = data.get(
            "quantity_sold",
            old_quantity
        )

        # Restore or deduct stock based on the difference.
        adjust_inventory(
            sale.product_id,
            old_quantity - new_quantity
        )

        for field, value in data.items():
            setattr(sale, field, value)

        db.session.commit()

        return jsonify(
            sale.to_dict()
        ), 200

    except (ValueError, StockError) as error:
        db.session.rollback()

        status = (
            409
            if isinstance(error, StockError)
            else 400
        )

        return jsonify({
            "error": str(error)
        }), status

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({
            "error": "Database error while updating sale."
        }), 500


# DELETE A SALE
@sales_bp.delete("/<int:sale_id>")
def delete_sale(sale_id):
    sale = own_sale_or_404(sale_id)

    try:
        # Restore stock before deleting the sale.
        adjust_inventory(
            sale.product_id,
            sale.quantity_sold
        )

        db.session.delete(sale)
        db.session.commit()

        return "", 204

    except StockError as error:
        db.session.rollback()

        return jsonify({
            "error": str(error)
        }), 409

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({
            "error": "Database error while deleting sale."
        }), 500
