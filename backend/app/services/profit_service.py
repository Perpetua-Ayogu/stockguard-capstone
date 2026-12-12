
from datetime import datetime, date, time, timedelta
from decimal import Decimal

from app.models.sale import Sale


def calculate_sale_profit(
    quantity_sold,
    unit_sale_price,
    unit_cost,
    shipping_cost=0,
    marketplace_fee=0
):
    """Calculate estimated profit for one sale."""

    if (
        not isinstance(quantity_sold, int)
        or isinstance(quantity_sold, bool)
        or quantity_sold <= 0
    ):
        raise ValueError(
            "Quantity sold must be a positive integer."
        )

    try:
        sale_price = Decimal(str(unit_sale_price))
        cost = Decimal(str(unit_cost))
        shipping = Decimal(str(shipping_cost))
        fee = Decimal(str(marketplace_fee))
    except (ValueError, TypeError, ArithmeticError):
        raise ValueError("Invalid monetary amount.")

    amounts = [sale_price, cost, shipping, fee]

    if any(
        not amount.is_finite() or amount < 0
        for amount in amounts
    ):
        raise ValueError(
            "Monetary amounts must be finite and non-negative."
        )

    if any(
        amount.as_tuple().exponent < -2
        for amount in amounts
    ):
        raise ValueError(
            "Monetary amounts must have at most 2 decimal places."
        )

    revenue = sale_price * quantity_sold
    product_cost = cost * quantity_sold

    profit = revenue - product_cost - shipping - fee

    return {
        "revenue": revenue,
        "product_cost": product_cost,
        "shipping_cost": shipping,
        "marketplace_fee": fee,
        "profit": profit
    }


def calculate_profit(start_date, end_date):
    """Calculate total estimated profit for a date range."""

    if isinstance(start_date, date) and not isinstance(
        start_date, datetime
    ):
        start_date = datetime.combine(
            start_date, time.min
        )

    if isinstance(end_date, date) and not isinstance(
        end_date, datetime
    ):
        end_date = datetime.combine(
            end_date + timedelta(days=1),
            time.min
        )
    elif isinstance(end_date, datetime):
        end_date = end_date + timedelta(microseconds=1)

    if not isinstance(start_date, datetime) or not isinstance(
        end_date, datetime
    ):
        raise ValueError(
            "Start date and end date must be date or datetime objects."
        )

    if start_date >= end_date:
        raise ValueError(
            "End date must not be earlier than start date."
        )

    sales = Sale.query.filter(
        Sale.created_at >= start_date,
        Sale.created_at < end_date
    ).all()

    total_profit = sum(
        (sale.profit for sale in sales),
        Decimal("0.00")
    )

    return total_profit


def export_profit(start_date, end_date):
    """Return estimated profit as a JSON-friendly dictionary."""

    total_profit = calculate_profit(
        start_date,
        end_date
    )

    return {
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "profit": str(total_profit)
    }
