
import sqlalchemy as sa

from werkzeug.security import (
    generate_password_hash,
    check_password_hash,
)

from app.extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = sa.Column(
        sa.Integer,
        primary_key=True
    )

    username = sa.Column(
        sa.String(80),
        nullable=False,
        unique=True
    )

    email = sa.Column(
        sa.String(255),
        nullable=False,
        unique=True
    )

    password_hash = sa.Column(
        sa.String(255),
        nullable=False
    )

    created_at = sa.Column(
        sa.DateTime,
        nullable=False,
        server_default=sa.func.now()
    )

    updated_at = sa.Column(
        sa.DateTime,
        nullable=False,
        server_default=sa.func.now(),
        onupdate=sa.func.now()
    )

    products = db.relationship(
        "Product",
        back_populates="owner",
        lazy="select"
    )

    reports = db.relationship(
        "SavedReport",
        back_populates="owner",
        lazy="select"
    )

    def set_password(self, password):
        if (
            not isinstance(password, str)
            or len(password) < 8
        ):
            raise ValueError(
                "Password must have at least 8 characters."
            )

        self.password_hash = generate_password_hash(
            password,
            method="pbkdf2:sha256"
        )

    def check_password(self, password):
        return check_password_hash(
            self.password_hash,
            password
        )

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
        }

    def __repr__(self):
        return (
            f"<User(id={self.id}, "
            f"username={self.username!r})>"
        )
