def test_private_sales(other, sale):
    url = f"/api/sales/{sale['id']}"
    assert other.get("/api/sales").json == []
    assert other.get(url).status_code == 404
    assert other.patch(url, json={"quantity_sold": 1}).status_code == 404
    assert other.delete(url).status_code == 404
    assert other.post("/api/sales", json={
        "product_id": sale["product_id"],
        "quantity_sold": 1,
    }).status_code == 404


def test_sale_profit(seller, sale):
    url = f"/api/sales/{sale['id']}"
    assert seller.get(url).json["revenue"] == "10.00"
    assert seller.patch(url, json={"shipping_cost": "1.00"}).status_code == 200
    assert seller.get("/api/dashboard/summary").json["total_profit"] == "5.00"


def test_saved_report_snapshot(seller, other, sale):
    day = sale["created_at"][:10]
    response = seller.post("/api/reports/generate", json={
        "start_date": day,
        "end_date": day,
    })

    assert response.status_code == 201
    url = f"/api/reports/{response.json['id']}"
    assert other.get("/api/reports").json == []
    assert other.get(url).status_code == 404
    assert other.delete(url).status_code == 404

    # A saved report should survive changes to the sales history.
    seller.delete(f"/api/sales/{sale['id']}")
    snapshot = seller.get(url).json["content"]
    assert snapshot["total_units_sold"] == 2
    assert snapshot["low_stock_count"] == 1
    assert seller.delete(url).status_code == 204
