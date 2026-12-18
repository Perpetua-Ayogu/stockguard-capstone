import usePageLoad from "../usePageLoad";
import { useState } from "react";
import "./Sales.css";

function Sales() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);

  const [editingSale, setEditingSale] = useState(null);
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

  usePageLoad(loadData);

  // Selected inventory product
  const selectedProduct = products.find(
    (product) => String(product.id) === productId
  );

  // Include the original quantity when editing a sale.
  const availableStock =
    Number(selectedProduct?.quantity ?? 0) +
    Number(editingSale?.quantity_sold ?? 0);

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
    Number(editingSale?.unit_cost_at_sale ?? selectedProduct?.cost_price ?? 0) *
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

  function resetForm() {
    setEditingSale(null);
    setProductId("");
    setQuantity(1);
    setUnitSalePrice("");
    setShippingCost("0");
    setMarketplaceFee("0");
    setError("");
    setMessage("");
  }

  function handleEditSale(sale) {
    setEditingSale(sale);
    setProductId(String(sale.product_id));
    setQuantity(sale.quantity_sold);
    setUnitSalePrice(sale.unit_sale_price);
    setShippingCost(sale.shipping_cost);
    setMarketplaceFee(sale.marketplace_fee);
    setError("");
    setMessage("");
    document.getElementById("sale-quantity")?.focus();
  }

  async function handleDeleteSale(sale) {
    const confirmed = window.confirm(
      `Delete this sale and return ${sale.quantity_sold} units to inventory?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/sales/${sale.id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Unable to delete sale.");
      }

      if (editingSale?.id === sale.id) {
        resetForm();
      }

      setLoading(true);
      await loadData();
      setMessage("Sale deleted and inventory restored.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Record or update a sale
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
      availableStock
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
      const url = editingSale
        ? `/api/sales/${editingSale.id}`
        : "/api/sales";

      const response = await fetch(url, {
        method: editingSale ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: editingSale ? undefined : Number(productId),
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
          result.error || "Failed to save sale."
        );
      }

      resetForm();
      setLoading(true);
      await loadData();

      setMessage(
        editingSale ? "Sale updated!" : "Sale recorded successfully!"
      );
    } catch (err) {
      setError(
        err.message || "Unable to save sale."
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
            <p>{sales.length} ({totalUnitsSold} units)</p>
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
        <h2>{editingSale ? "Edit Sale" : "Record a Sale"}</h2>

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
              disabled={loading || saving || Boolean(editingSale)}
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
              max={availableStock}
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
                  {availableStock}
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
              availableStock <= 0
            }
          >
            {saving
              ? "Saving..."
              : editingSale ? "Save Changes" : "Record Sale"}
          </button>

          {editingSale && (
            <button
              type="button"
              disabled={saving}
              onClick={resetForm}
            >
              Cancel Editing
            </button>
          )}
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
            <table className="mobile-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Revenue</th>
                  <th>Profit</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id}>
                    <td data-label="Product">
                      {products.find((item) => item.id === sale.product_id)?.name
                        || `Archived product #${sale.product_id}`}
                    </td>

                    <td data-label="Quantity">
                      {sale.quantity_sold}
                    </td>

                    <td data-label="Revenue">
                      {formatMoney(sale.revenue)}
                    </td>

                    <td data-label="Profit"
                      className={
                        Number(sale.profit) < 0
                          ? "loss"
                          : "profit"
                      }
                    >
                      {formatMoney(sale.profit)}
                    </td>

                    <td data-label="Date">
                      {sale.created_at
                        ? new Date(
                            sale.created_at
                          ).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td data-label="Actions">
                      <div className="sale-actions">
                        <button
                          disabled={
                            saving ||
                            loading ||
                            !products.some((item) => item.id === sale.product_id)
                          }
                          onClick={() => handleEditSale(sale)}
                        >
                          Edit
                        </button>
                        <button
                          disabled={saving || loading}
                          onClick={() => handleDeleteSale(sale)}
                        >
                          Delete
                        </button>
                      </div>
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
