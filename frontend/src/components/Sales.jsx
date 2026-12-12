
import React, { useEffect, useState } from "react";
import "./Sales.css";

function Sales() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);

  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [unitSalePrice, setUnitSalePrice] = useState("");
  const [shippingCost, setShippingCost] = useState("0");
  const [marketplaceFee, setMarketplaceFee] = useState("0");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load inventory and sales from Flask
  async function loadData() {
    setLoading(true);

    try {
      const [productsResponse, salesResponse] =
        await Promise.all([
          fetch("/api/products"),
          fetch("/api/sales"),
        ]);

      if (!productsResponse.ok || !salesResponse.ok) {
        throw new Error(
          "Unable to load products or sales."
        );
      }

      const productsData = await productsResponse.json();
      const salesData = await salesResponse.json();

      if (
        !Array.isArray(productsData) ||
        !Array.isArray(salesData)
      ) {
        throw new Error("Invalid API response.");
      }

      setProducts(productsData);
      setSales(salesData);
    } catch (err) {
      setError(
        err.message || "Unable to load sales."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Selected inventory product
  const selectedProduct = products.find(
    (product) => String(product.id) === productId
  );

  function handleProductChange(event) {
    const id = event.target.value;

    setProductId(id);
    setQuantity(1);

    const product = products.find(
      (item) => String(item.id) === id
    );

    setUnitSalePrice(
      product ? String(product.selling_price) : ""
    );
  }

  // Calculate preview
  const totalRevenue =
    Number(unitSalePrice || 0) *
    Number(quantity || 0);

  const productCost =
    Number(selectedProduct?.cost_price || 0) *
    Number(quantity || 0);

  const estimatedProfit =
    totalRevenue -
    productCost -
    Number(shippingCost || 0) -
    Number(marketplaceFee || 0);

  // Calculate sales summary
  const totalSalesRevenue = sales.reduce(
    (total, sale) =>
      total + Number(sale.revenue || 0),
    0
  );

  const totalSalesProfit = sales.reduce(
    (total, sale) =>
      total + Number(sale.profit || 0),
    0
  );

  const totalUnitsSold = sales.reduce(
    (total, sale) =>
      total + Number(sale.quantity_sold || 0),
    0
  );

  function formatMoney(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(value) || 0);
  }

  // Record new sale
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!selectedProduct) {
      setError("Please select a product.");
      return;
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      setError("Enter a valid quantity.");
      return;
    }

    if (
      Number(quantity) >
      Number(selectedProduct.quantity)
    ) {
      setError("Not enough inventory available.");
      return;
    }

    const moneyFields = [
      unitSalePrice,
      shippingCost,
      marketplaceFee,
    ];

    if (
      moneyFields.some(
        (value) =>
          value === "" ||
          !Number.isFinite(Number(value)) ||
          Number(value) < 0
      )
    ) {
      setError(
        "Enter valid non-negative prices and fees."
      );
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: Number(productId),
          quantity_sold: Number(quantity),
          unit_sale_price: unitSalePrice,
          shipping_cost: shippingCost,
          marketplace_fee: marketplaceFee,
        }),
      });

      const contentType =
        response.headers.get("content-type") || "";

      const result = contentType.includes(
        "application/json"
      )
        ? await response.json()
        : {};

      if (!response.ok) {
        throw new Error(
          result.error || "Failed to record sale."
        );
      }

      setProductId("");
      setQuantity(1);
      setUnitSalePrice("");
      setShippingCost("0");
      setMarketplaceFee("0");

      await loadData();

      setMessage("Sale recorded successfully!");
    } catch (err) {
      setError(
        err.message || "Unable to record sale."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="sales-page">

      {/* PAGE HEADER */}
      <div className="sales-header">
        <h1>Sales</h1>
        <p>Record sales and track your profit.</p>
      </div>

      {error && (
        <p className="sales-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="sales-message" role="status">
          {message}
        </p>
      )}

      {/* SALES SUMMARY */}
      <section className="sales-summary">
        <h2>Sales Summary</h2>

        <div className="sales-summary-grid">

          <div className="sales-summary-card">
            <h3>Total Sales</h3>
            <p>{sales.length}</p>
          </div>

          <div className="sales-summary-card">
            <h3>Total Revenue</h3>
            <p>
              {formatMoney(totalSalesRevenue)}
            </p>
          </div>

          <div className="sales-summary-card">
            <h3>Estimated Profit</h3>
            <p>
              {formatMoney(totalSalesProfit)}
            </p>
          </div>

        </div>
      </section>

      {/* RECORD A SALE */}
      <section className="record-sale">
        <h2>Record a Sale</h2>

        <form
          className="sales-form"
          onSubmit={handleSubmit}
        >

          {/* PRODUCT */}
          <div className="sale-field">
            <label htmlFor="sale-product">
              Product
            </label>

            <select
              id="sale-product"
              value={productId}
              onChange={handleProductChange}
              required
              disabled={loading || saving}
            >
              <option value="">
                Select a product
              </option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                  disabled={
                    Number(product.quantity) <= 0
                  }
                >
                  {product.name} (
                  {product.quantity} available)
                </option>
              ))}
            </select>
          </div>

          {/* QUANTITY */}
          <div className="sale-field">
            <label htmlFor="sale-quantity">
              Quantity Sold
            </label>

            <input
              id="sale-quantity"
              type="number"
              min="1"
              step="1"
              max={selectedProduct?.quantity}
              value={quantity}
              onChange={(event) =>
                setQuantity(event.target.value)
              }
              required
              disabled={saving}
            />
          </div>

          {/* SELLING PRICE */}
          <div className="sale-field">
            <label htmlFor="sale-price">
              Selling Price Per Unit ($)
            </label>

            <input
              id="sale-price"
              type="number"
              min="0"
              step="0.01"
              value={unitSalePrice}
              onChange={(event) =>
                setUnitSalePrice(event.target.value)
              }
              required
              disabled={saving}
            />
          </div>

          {/* SHIPPING */}
          <div className="sale-field">
            <label htmlFor="sale-shipping">
              Shipping Cost ($)
            </label>

            <input
              id="sale-shipping"
              type="number"
              min="0"
              step="0.01"
              value={shippingCost}
              onChange={(event) =>
                setShippingCost(event.target.value)
              }
              required
              disabled={saving}
            />
          </div>

          {/* MARKETPLACE FEE */}
          <div className="sale-field">
            <label htmlFor="sale-fee">
              Marketplace Fee ($)
            </label>

            <input
              id="sale-fee"
              type="number"
              min="0"
              step="0.01"
              value={marketplaceFee}
              onChange={(event) =>
                setMarketplaceFee(event.target.value)
              }
              required
              disabled={saving}
            />
          </div>

          {/* PROFIT PREVIEW */}
          {selectedProduct && (
            <div className="sale-preview">
              <h3>Sale Preview</h3>

              <p>
                Available Stock:{" "}
                <strong>
                  {selectedProduct.quantity}
                </strong>
              </p>

              <p>
                Revenue:{" "}
                <strong>
                  {formatMoney(totalRevenue)}
                </strong>
              </p>

              <p>
                Estimated Profit:{" "}
                <strong>
                  {formatMoney(estimatedProfit)}
                </strong>
              </p>
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="record-sale-btn"
            disabled={
              saving ||
              loading ||
              !selectedProduct ||
              Number(selectedProduct.quantity) <= 0
            }
          >
            {saving
              ? "Recording..."
              : "Record Sale"}
          </button>

        </form>

        {!loading && products.length === 0 && (
          <p className="sales-empty">
            No inventory products available.
            Add a product before recording a sale.
          </p>
        )}
      </section>

      {/* SALES HISTORY */}
      <section className="sales-history">
        <h2>Sales History</h2>

        {loading && sales.length === 0 ? (
          <p>Loading sales...</p>
        ) : sales.length === 0 ? (
          <p>No sales recorded yet.</p>
        ) : (
          <div className="sales-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Quantity</th>
                  <th>Revenue</th>
                  <th>Profit</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id}>
                    <td>{sale.product_id}</td>

                    <td>
                      {sale.quantity_sold}
                    </td>

                    <td>
                      {formatMoney(sale.revenue)}
                    </td>

                    <td
                      className={
                        Number(sale.profit) < 0
                          ? "loss"
                          : "profit"
                      }
                    >
                      {formatMoney(sale.profit)}
                    </td>

                    <td>
                      {sale.created_at
                        ? new Date(
                            sale.created_at
                          ).toLocaleDateString()
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}

export default Sales;
