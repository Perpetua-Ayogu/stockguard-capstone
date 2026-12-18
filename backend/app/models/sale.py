
import sqlalchemy as sa
from decimal import Decimal

from app.extensions import db


class Sale(db.Model):
    __tablename__ = "sales"

    id = sa.Column(
        sa.Integer,
        primary_key=True,
        autoincrement=True
    )

    product_id = sa.Column(
        sa.Integer,
        sa.ForeignKey("products.id"),
        nullable=False,
        index=True
    )

    quantity_sold = sa.Column(
        sa.Integer,
        nullable=False
    )

    unit_sale_price = sa.Column(
        sa.Numeric(12, 2),
        nullable=False
    )

    unit_cost_at_sale = sa.Column(
        sa.Numeric(12, 2),
        nullable=False
    )

    shipping_cost = sa.Column(
        sa.Numeric(12, 2),
        nullable=False,
        default=Decimal("0.00")
    )

    marketplace_fee = sa.Column(
        sa.Numeric(12, 2),
        nullable=False,
        default=Decimal("0.00")
    )

    created_at = sa.Column(
        sa.DateTime,
        server_default=sa.func.now(),
        nullable=False
    )

    product = db.relationship(
        "Product",
        back_populates="sales"
    )

    @property
    def revenue(self):
        return (
            self.unit_sale_price
            * self.quantity_sold
        )

    @property
    def product_cost(self):
        return (
            self.unit_cost_at_sale
            * self.quantity_sold
        )

    @property
    def profit(self):
        return (
            self.revenue
            - self.product_cost
            - self.shipping_cost
            - self.marketplace_fee
        )

    def __repr__(self):
        return (
            f"<Sale(id={self.id}, "
            f"product_id={self.product_id}, "
            f"quantity_sold={self.quantity_sold})>"
        )

    def to_dict(self):
        return {
            "id": self.id,
            "product_id": self.product_id,
            "quantity_sold": self.quantity_sold,
            "unit_sale_price": str(self.unit_sale_price),
            "unit_cost_at_sale": str(self.unit_cost_at_sale),
            "shipping_cost": str(self.shipping_cost),
            "marketplace_fee": str(self.marketplace_fee),
            "revenue": str(self.revenue),
            "product_cost": str(self.product_cost),
            "profit": str(self.profit),
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            ),
        }

    @classmethod
    def get_by_id(cls, sale_id):
        return db.session.get(cls, sale_id)

    @classmethod
    def get_all(cls):
        return db.session.execute(
            sa.select(cls).order_by(
                cls.created_at.desc()
            )
        ).scalars().all()

    @classmethod
    def get_by_product_id(cls, product_id):
        return db.session.execute(
            sa.select(cls)
            .where(cls.product_id == product_id)
            .order_by(cls.created_at.desc())
        ).scalars().all()
