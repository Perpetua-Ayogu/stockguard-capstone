def test_login_and_logout(seller):
    assert seller.get("/api/products").status_code == 200
    seller.post("/api/auth/logout")
    assert seller.get("/api/products").status_code == 401
    assert seller.post("/api/auth/login", json={
        "email": "seller@example.invalid",
        "password": "incorrect",
    }).status_code == 401


def test_edit_and_delete_product(seller, product):
    url = f"/api/products/{product['id']}"
    assert seller.patch(url, json={"name": "Journal"}).status_code == 200
    assert seller.get(url).json["name"] == "Journal"
    assert seller.delete(url).status_code == 204
    assert seller.get("/api/products").json == []


def test_private_products(other, product):
    url = f"/api/products/{product['id']}"
    assert other.get("/api/products").json == []
    assert other.get(url).status_code == 404
    assert other.patch(url, json={"quantity": 0}).status_code == 404
    assert other.delete(url).status_code == 404
