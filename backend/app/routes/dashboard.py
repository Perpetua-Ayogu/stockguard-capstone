
import sqlalchemy as sa

from decimal import Decimal
from flask import Blueprint, jsonify

from app.extensions import db
from app.models.product import Product
from app.models.sale import Sale


dashboard_bp = Blueprint(
    "dashboard",
    __name__,
    url_prefix="/api/dashboard"
)


@dashboard_bp.get("/summary")
def get_dashboard_summary():

    # Retrieve active products
    products = db.session.execute(
        sa.select(Product).where(
            Product.is_archived.is_(False)
        )
    ).scalars().all()

    # Retrieve recorded sales
    sales = db.session.execute(
        sa.select(Sale)
    ).scalars().all()

    # Count active products
    total_products = len(products)

    # Calculate total stock quantity
    total_stock = sum(
        product.quantity
        for product in products
    )

    # Find products that need restocking
    low_stock_products = [
        product
        for product in products
        if product.is_low_stock
    ]

    # Calculate total revenue
    total_revenue = sum(
        (sale.revenue for sale in sales),
        Decimal("0.00")
    )

    # Calculate total estimated profit
    total_profit = sum(
        (sale.profit for sale in sales),
        Decimal("0.00")
    )

    # Calculate total units sold
    total_units_sold = sum(
        sale.quantity_sold
        for sale in sales
    )

    return jsonify({
        "total_products": total_products,
        "total_stock": total_stock,
        "total_units_sold": total_units_sold,
        "total_revenue": str(total_revenue),
        "total_profit": str(total_profit),
        "low_stock_count": len(low_stock_products),
        "low_stock_products": [
            {
                "id": product.id,
                "name": product.name,
                "quantity": product.quantity,
                "low_stock_threshold": product.low_stock_threshold
            }
            for product in low_stock_products
        ]
    }), 200
