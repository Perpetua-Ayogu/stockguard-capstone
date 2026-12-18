
from datetime import datetime, time, timedelta
from decimal import Decimal

import sqlalchemy as sa

from app.extensions import db
from app.models.product import Product
from app.models.sale import Sale


def business_summary(
    user_id,
    start_date=None,
    end_date=None
):
    # Current inventory for the signed-in user.
    products = db.session.execute(
        sa.select(Product).where(
            Product.user_id == user_id,
            Product.is_archived.is_(False)
        )
    ).scalars().all()

    # Sales for this user only.
    sale_stmt = (
        sa.select(Sale)
        .join(Product)
        .where(Product.user_id == user_id)
    )

    if start_date is not None:
        start = datetime.combine(
            start_date,
            time.min
        )

        sale_stmt = sale_stmt.where(
            Sale.created_at >= start
        )

    if end_date is not None:
        exclusive_end = datetime.combine(
            end_date + timedelta(days=1),
            time.min
        )

        sale_stmt = sale_stmt.where(
            Sale.created_at < exclusive_end
        )

    sales = db.session.execute(
        sale_stmt
    ).scalars().all()

    low_stock = [
        product
        for product in products
        if product.is_low_stock
    ]

    total_revenue = sum(
        (sale.revenue for sale in sales),
        Decimal("0.00")
    )

    total_profit = sum(
        (sale.profit for sale in sales),
        Decimal("0.00")
    )

    return {
        "total_products": len(products),
        "total_stock": sum(
            product.quantity
            for product in products
        ),
        "total_units_sold": sum(
            sale.quantity_sold
            for sale in sales
        ),
        "total_sales": len(sales),
        "total_revenue": str(total_revenue),
        "total_profit": str(total_profit),
        "low_stock_count": len(low_stock),
        "low_stock_products": [
            {
                "id": product.id,
                "name": product.name,
                "quantity": product.quantity,
                "low_stock_threshold": (
                    product.low_stock_threshold
                ),
            }
            for product in low_stock
        ],
    }
