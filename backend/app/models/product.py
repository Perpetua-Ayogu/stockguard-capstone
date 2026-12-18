
import sqlalchemy as sa
from app.extensions import db


class Product(db.Model):
    __tablename__ = "products"

    id = sa.Column(
        sa.Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id = sa.Column(sa.Integer, sa.ForeignKey("users.id"), index=True)
    owner = db.relationship("User", back_populates="products")

    name = sa.Column(
        sa.String(150),
        nullable=False
    )

    description = sa.Column(
        sa.Text,
        nullable=True
    )

    sku = sa.Column(
        sa.String(100),
        unique=True,
        nullable=True
    )

    cost_price = sa.Column(
        sa.Numeric(12, 2),
        nullable=False
    )

    selling_price = sa.Column(
        sa.Numeric(12, 2),
        nullable=False
    )

    quantity = sa.Column(
        sa.Integer,
        nullable=False,
        default=0
    )

    low_stock_threshold = sa.Column(
        sa.Integer,
        nullable=False,
        default=5
    )

    marketplace = sa.Column(
        sa.String(50),
        nullable=True
    )

    source_url = sa.Column(
        sa.Text,
        nullable=True
    )

    image_url = sa.Column(
        sa.Text,
        nullable=True
    )

    is_archived = sa.Column(
        sa.Boolean,
        nullable=False,
        default=False
    )

    created_at = sa.Column(
        sa.DateTime,
        server_default=sa.func.now(),
        nullable=False
    )

    updated_at = sa.Column(
        sa.DateTime,
        server_default=sa.func.now(),
        onupdate=sa.func.now(),
        nullable=False
    )

    sales = db.relationship(
        "Sale",
        back_populates="product",
        lazy="select"
    )

    def __repr__(self):
        return (
            f"<Product(id={self.id}, "
            f"name={self.name}, "
            f"quantity={self.quantity})>"
        )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "sku": self.sku,
            "cost_price": (
                str(self.cost_price)
                if self.cost_price is not None
                else None
            ),
            "selling_price": (
                str(self.selling_price)
                if self.selling_price is not None
                else None
            ),
            "quantity": self.quantity,
            "low_stock_threshold": self.low_stock_threshold,
            "marketplace": self.marketplace,
            "source_url": self.source_url,
            "image_url": self.image_url,
            "is_archived": self.is_archived,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            ),
            "updated_at": (
                self.updated_at.isoformat()
                if self.updated_at else None
            ),
        }

    @property
    def is_low_stock(self):
        return (
            not self.is_archived
            and self.quantity <= self.low_stock_threshold
        )

    def decrease_quantity(self, amount):
        if not isinstance(amount, int) or isinstance(amount, bool):
            raise ValueError("Amount must be an integer")

        if amount <= 0:
            raise ValueError("Amount must be greater than zero")

        if self.quantity < amount:
            raise ValueError("Insufficient inventory")

        self.quantity -= amount
        return self

    def increase_quantity(self, amount):
        if not isinstance(amount, int) or isinstance(amount, bool):
            raise ValueError("Amount must be an integer")

        if amount <= 0:
            raise ValueError("Amount must be greater than zero")

        self.quantity += amount
        return self

    @classmethod
    def get_required_fields(cls):
        return [
            "name",
            "cost_price",
            "selling_price"
        ]

    @classmethod
    def get_optional_fields(cls):
        return [
            "description",
            "sku",
            "quantity",
            "low_stock_threshold",
            "marketplace",
            "source_url",
            "image_url"
        ]

    @classmethod
    def get_updatable_fields(cls):
        return cls.get_required_fields() + cls.get_optional_fields()
