import usePageLoad from "../usePageLoad";
import { useCallback, useState } from "react";
import { Link } from "react-router";


function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const response = await fetch("/api/dashboard/summary");

      if (!response.ok) {
        let message = "Failed to load dashboard.";

        try {
          const data = await response.json();
          message = data.error || message;
        } catch {
          // Use the default message for non-JSON errors.
        }

        throw new Error(message);
      }

      const data = await response.json();

      setSummary(data);
    } catch (err) {
      setError(
        err.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  usePageLoad(loadDashboard);

  function formatMoney(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(value ?? 0));
  }

  if (loading && !summary) {
    return (
      <div className="dashboard">
        <h1>Dashboard</h1>
        <p>Loading your business overview...</p>
      </div>
    );
  }

  const lowStockProducts =
    summary?.low_stock_products || [];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Monitor your inventory, sales, and profit
            in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setLoading(true);
            loadDashboard();
          }}
          disabled={loading}
          className="dashboard-refresh"
        >
          {loading ? "Refreshing..." : "Refresh Dashboard"}
        </button>
      </div>

      {error && (
        <p role="alert" className="dashboard-error">
          {error}
        </p>
      )}

      {!summary ? (
        <p>
          Dashboard data is currently unavailable.
        </p>
      ) : (
        <>
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Total Products</h3>
              <p className="value">
                {summary.total_products}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Units in Stock</h3>
              <p className="value">
                {summary.total_stock}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Sales Revenue</h3>
              <p className="value">
                {formatMoney(summary.total_revenue)}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Estimated Profit</h3>
              <p className="value">
                {formatMoney(summary.total_profit)}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Units Sold</h3>
              <p className="value">
                {summary.total_units_sold}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Low Stock Alerts</h3>
              <p className="value">
                {summary.low_stock_count}
              </p>
            </div>
          </div>

          <section className="dashboard-low-stock">
            <div className="dashboard-section-header">
              <div>
                <h2>Low Stock Products</h2>
                <p>
                  Products that may need restocking.
                </p>
              </div>

              <Link to="/inventory">
                View Inventory
              </Link>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="dashboard-empty">
                No low-stock products right now.
              </p>
            ) : (
              <div className="dashboard-table-wrapper">
                <table className="mobile-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Low Stock Threshold</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {lowStockProducts.map((product) => (
                      <tr key={product.id}>
                        <td data-label="Product">{product.name}</td>
                        <td data-label="Quantity">{product.quantity}</td>
                        <td data-label="Low Stock Threshold">
                          {product.low_stock_threshold}
                        </td>
                        <td data-label="Status">
                          <span className="low-stock">
                            {product.quantity === 0
                              ? "Out of Stock"
                              : "Low Stock"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="dashboard-actions">
            <h2>Quick Actions</h2>

            <div className="dashboard-action-links">
              <Link to="/add-product">
                + Add Product
              </Link>

              <Link to="/inventory">
                Manage Inventory
              </Link>

              <Link to="/sales">
                View Sales
              </Link>

              <Link to="/explore">
                Explore Marketplace
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
