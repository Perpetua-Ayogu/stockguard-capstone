
from decimal import Decimal, InvalidOperation

from flask import (
    Blueprint,
    request,
    jsonify,
    session,
    abort,
)

from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.product import Product
from app.models.sale import Sale


products_bp = Blueprint(
    "products",
    __name__,
    url_prefix="/api/products"
)

REQUIRED_FIELDS = [
    "name",
    "cost_price",
    "selling_price",
]

ALLOWED_FIELDS = [
    "name",
    "description",
    "sku",
    "cost_price",
    "selling_price",
    "quantity",
    "low_stock_threshold",
    "marketplace",
    "source_url",
    "image_url",
]

MONEY_FIELDS = {
    "cost_price",
    "selling_price",
}

INTEGER_FIELDS = {
    "quantity",
    "low_stock_threshold",
}


def validate_product_data(data, creating=False):
    if not isinstance(data, dict):
        return None, "A JSON object is required."

    unknown_fields = (
        set(data) - set(ALLOWED_FIELDS)
    )

    if unknown_fields:
        return None, (
            "Unknown fields: "
            + ", ".join(sorted(unknown_fields))
        )

    if creating:
        for field in REQUIRED_FIELDS:
            if (
                field not in data
                or data[field] is None
            ):
                return None, f"{field} is required."

    if not data:
        return None, "No product fields were provided."

    cleaned = {}

    for field, value in data.items():
        if field in MONEY_FIELDS:
            if isinstance(value, bool):
                return None, (
                    f"{field} must be a valid price."
                )

            try:
                amount = Decimal(str(value))
            except (
                InvalidOperation,
                ValueError,
                TypeError
            ):
                return None, (
                    f"{field} must be a valid price."
                )

            if not amount.is_finite() or amount < 0:
                return None, (
                    f"{field} cannot be negative."
                )

            if amount.as_tuple().exponent < -2:
                return None, (
                    f"{field} must have at most 2 decimal places."
                )

            if amount >= Decimal("10000000000"):
                return None, (
                    f"{field} is too large."
                )

            cleaned[field] = amount

        elif field in INTEGER_FIELDS:
            if (
                not isinstance(value, int)
                or isinstance(value, bool)
                or value < 0
            ):
                return None, (
                    f"{field} must be a non-negative integer."
                )

            cleaned[field] = value

        elif field == "name":
            if (
                not isinstance(value, str)
                or not 0 < len(value.strip()) <= 150
            ):
                return None, (
                    "name must be between 1 and 150 characters."
                )

            cleaned[field] = value.strip()

        elif field == "sku":
            if (
                value is not None
                and not isinstance(value, str)
            ):
                return None, (
                    "sku must be a string or null."
                )

            if isinstance(value, str):
                value = value.strip() or None

            if (
                value is not None
                and len(value) > 100
            ):
                return None, (
                    "sku must be 100 characters or fewer."
                )

            cleaned[field] = value

        elif field == "marketplace":
            if (
                value is not None
                and not isinstance(value, str)
            ):
                return None, (
                    "marketplace must be a string or null."
                )

            if (
                value is not None
                and len(value) > 50
            ):
                return None, (
                    "marketplace is too long."
                )

            cleaned[field] = value

        else:
            if (
                value is not None
                and not isinstance(value, str)
            ):
                return None, (
                    f"{field} must be a string or null."
                )

            cleaned[field] = value

    return cleaned, None


def own_product_or_404(
    product_id,
    include_archived=True
):
    query = Product.query.filter_by(
        id=product_id,
        user_id=session["user_id"]
    )

    if not include_archived:
        query = query.filter_by(
            is_archived=False
        )

    product = query.first()

    if product is None:
        abort(404)

    return product


# GET MY PRODUCTS
@products_bp.get("")
@products_bp.get("/")
def get_products():
    products = (
        Product.query
        .filter_by(
            user_id=session["user_id"],
            is_archived=False
        )
        .order_by(Product.created_at.desc())
        .all()
    )

    return jsonify([
        product.to_dict()
        for product in products
    ]), 200


# CREATE PRODUCT
@products_bp.post("")
@products_bp.post("/")
def create_product():
    cleaned, error = validate_product_data(
        request.get_json(silent=True),
        creating=True
    )

    if error:
        return jsonify({
            "error": error
        }), 400

    product = Product(
        **cleaned,
        user_id=session["user_id"]
    )

    try:
        db.session.add(product)
        db.session.commit()

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "error": "Product could not be created. SKU may already exist."
        }), 409

    return jsonify(
        product.to_dict()
    ), 201


# GET ONE PRODUCT
@products_bp.get("/<int:product_id>")
def get_product(product_id):
    product = own_product_or_404(product_id)

    return jsonify(
        product.to_dict()
    ), 200


# EDIT PRODUCT
@products_bp.patch("/<int:product_id>")
@products_bp.put("/<int:product_id>")
def update_product(product_id):
    product = own_product_or_404(product_id)

    if product.is_archived:
        return jsonify({
            "error": "Archived products cannot be edited."
        }), 409

    cleaned, error = validate_product_data(
        request.get_json(silent=True)
    )

    if error:
        return jsonify({
            "error": error
        }), 400

    for field, value in cleaned.items():
        setattr(product, field, value)

    try:
        db.session.commit()

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "error": "Product update failed. SKU may already exist."
        }), 409

    return jsonify(
        product.to_dict()
    ), 200


# DELETE OR ARCHIVE PRODUCT
@products_bp.delete("/<int:product_id>")
def delete_product(product_id):
    product = own_product_or_404(product_id)

    sale_exists = (
        db.session.query(Sale.id)
        .filter(Sale.product_id == product.id)
        .first()
    )

    if sale_exists is not None:
        product.is_archived = True
        db.session.commit()

        return jsonify({
            "message": "Product archived to preserve sales history."
        }), 200

    db.session.delete(product)
    db.session.commit()

    return "", 204


# DECREASE STOCK
@products_bp.post(
    "/<int:product_id>/decrease_quantity"
)
def decrease_product_quantity(product_id):
    product = own_product_or_404(product_id)

    if product.is_archived:
        return jsonify({
            "error": "Cannot adjust an archived product."
        }), 409

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "A JSON object is required."
        }), 400

    try:
        product.decrease_quantity(
            data.get("amount")
        )

        db.session.commit()

    except (ValueError, TypeError) as error:
        db.session.rollback()

        return jsonify({
            "error": str(error)
        }), 400

    return jsonify(
        product.to_dict()
    ), 200


# INCREASE STOCK
@products_bp.post(
    "/<int:product_id>/increase_quantity"
)
def increase_product_quantity(product_id):
    product = own_product_or_404(product_id)

    if product.is_archived:
        return jsonify({
            "error": "Cannot adjust an archived product."
        }), 409

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "A JSON object is required."
        }), 400

    try:
        product.increase_quantity(
            data.get("amount")
        )

        db.session.commit()

    except (ValueError, TypeError) as error:
        db.session.rollback()

        return jsonify({
            "error": str(error)
        }), 400

    return jsonify(
        product.to_dict()
    ), 200
