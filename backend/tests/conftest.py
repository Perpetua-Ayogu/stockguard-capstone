import pytest

from app import create_app
from app.extensions import db


@pytest.fixture
def app():
    # Keep test data separate from the seller's database.
    app = create_app({
        "TESTING": True,
        "SECRET_KEY": "test-only",
        "SQLALCHEMY_DATABASE_URI": "sqlite://",
    })

    with app.app_context():
        db.create_all()

    return app


def signed_in_client(app, username):
    client = app.test_client()
    account = {
        "username": username,
        "email": f"{username}@example.invalid",
        "password": "Test-only-123",
    }

    assert client.post("/api/auth/signup", json=account).status_code == 201
    assert client.post("/api/auth/login", json=account).status_code == 200
    return client


@pytest.fixture
def seller(app):
    return signed_in_client(app, "seller")


@pytest.fixture
def other(app):
    return signed_in_client(app, "other")


@pytest.fixture
def product(seller):
    response = seller.post("/api/products", json={
        "name": "Notebook",
        "cost_price": "2.00",
        "selling_price": "5.00",
        "quantity": 5,
        "low_stock_threshold": 3,
    })

    assert response.status_code == 201
    return response.json


@pytest.fixture
def sale(seller, product):
    response = seller.post("/api/sales", json={
        "product_id": product["id"],
        "quantity_sold": 2,
    })

    assert response.status_code == 201
    return response.json
