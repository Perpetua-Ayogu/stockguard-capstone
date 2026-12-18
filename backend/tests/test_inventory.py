def test_stock_after_sale_changes(seller, sale, product):
    url = f"/api/sales/{sale['id']}"
    inventory = f"/api/products/{product['id']}"

    assert seller.get(inventory).json["quantity"] == 3
    assert seller.patch(url, json={"quantity_sold": 5}).status_code == 200
    assert seller.get(inventory).json["quantity"] == 0
    assert seller.patch(url, json={"quantity_sold": 1}).status_code == 200
    assert seller.get(inventory).json["quantity"] == 4
    assert seller.delete(url).status_code == 204
    assert seller.get(inventory).json["quantity"] == 5


def test_no_overselling(seller, product):
    response = seller.post("/api/sales", json={
        "product_id": product["id"],
        "quantity_sold": 6,
    })

    assert response.status_code == 409
    assert seller.get("/api/products").json[0]["quantity"] == 5
    assert seller.get("/api/sales").json == []
