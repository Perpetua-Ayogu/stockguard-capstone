import usePageLoad from "../usePageLoad";
import {
  useCallback,
  useState,
} from "react";


async function readReportResponse(response) {
  try {
    return await response.json();
  } catch {
    throw new Error(
      `The reports service returned an unexpected response (HTTP ${response.status}). Please refresh and try again.`
    );
  }
}


function localDate(date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


function Reports() {
  const today = new Date();

  const monthStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );

  const [title, setTitle] =
    useState("");

  const [startDate, setStartDate] =
    useState(localDate(monthStart));

  const [endDate, setEndDate] =
    useState(localDate(today));

  const [reports, setReports] =
    useState([]);

  const [selectedReport, setSelectedReport] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");


  const loadReports = useCallback(async () => {
    try {
      const response = await fetch(
        "/api/reports",
        {
          credentials: "include",
        }
      );

      const data = await readReportResponse(response);

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Unable to load reports."
        );
      }

      setReports(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);


  usePageLoad(loadReports);


  // GENERATE AND SAVE REPORT
  async function generateReport(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "/api/reports/generate",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim() || undefined,
            start_date: startDate,
            end_date: endDate,
          }),
        }
      );

      const data = await readReportResponse(response);

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Unable to generate report."
        );
      }

      setSelectedReport(data);

      setMessage(
        "Report generated and saved in PostgreSQL."
      );

      setLoading(true);
      await loadReports();
    } catch (err) {
      setError(
        err.message ||
          "Unable to generate report."
      );
    } finally {
      setSaving(false);
    }
  }


  // OPEN PREVIOUSLY SAVED REPORT
  async function openReport(id) {
    setError("");

    try {
      const response = await fetch(
        `/api/reports/${id}`,
        {
          credentials: "include",
        }
      );

      const data = await readReportResponse(response);

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Unable to open report."
        );
      }

      setSelectedReport(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to open report."
      );
    }
  }


  // DELETE SAVED REPORT
  async function deleteReport(id) {
    const confirmed = window.confirm(
      "Delete this saved report?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(
        `/api/reports/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        const data = await readReportResponse(response);

        throw new Error(
          data.error ||
            "Unable to delete report."
        );
      }

      if (selectedReport?.id === id) {
        setSelectedReport(null);
      }

      setMessage("Report deleted.");

      setLoading(true);
      await loadReports();
    } catch (err) {
      setError(
        err.message ||
          "Unable to delete report."
      );
    }
  }


  function formatMoney(amount) {
    return new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD",
      }
    ).format(Number(amount) || 0);
  }

  const snapshot = selectedReport?.content;


  return (
    <div className="reports-page">
      <h1>Reports</h1>

      <p>
        Generate a sales and low-stock summary,
        save it, and reopen it later.
      </p>

      {error && (
        <p role="alert">{error}</p>
      )}

      {message && (
        <p role="status">{message}</p>
      )}

      <section>
        <h2>Generate Business Report</h2>

        <form onSubmit={generateReport}>
          <label htmlFor="report-title">
            Report title (optional)
          </label>

          <input
            id="report-title"
            value={title}
            maxLength={150}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            placeholder="My monthly report"
          />

          <label htmlFor="report-start">
            Start date
          </label>

          <input
            id="report-start"
            type="date"
            required
            value={startDate}
            onChange={(event) =>
              setStartDate(event.target.value)
            }
          />

          <label htmlFor="report-end">
            End date
          </label>

          <input
            id="report-end"
            type="date"
            required
            value={endDate}
            onChange={(event) =>
              setEndDate(event.target.value)
            }
          />

          <button
            disabled={saving}
            type="submit"
          >
            {saving
              ? "Saving report..."
              : "Generate & Save Report"}
          </button>
        </form>
      </section>

      <section>
        <h2>Saved Reports</h2>

        {loading && (
          <p>Loading saved reports...</p>
        )}

        {!loading && reports.length === 0 && (
          <p>No reports saved yet.</p>
        )}

        <ul>
          {reports.map((report) => (
            <li key={report.id}>
              <strong>
                {report.title}
              </strong>{" "}
              ({report.start_date} to{" "}
              {report.end_date}){" "}

              <button
                type="button"
                onClick={() =>
                  openReport(report.id)
                }
              >
                Open
              </button>{" "}

              <button
                type="button"
                onClick={() =>
                  deleteReport(report.id)
                }
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>

      {snapshot && (
        <section className="report-details">
          <h2>
            {selectedReport.title}
          </h2>

          <p>
            Sales period:{" "}
            {selectedReport.start_date} to{" "}
            {selectedReport.end_date}.
            Inventory figures are a snapshot
            from when the report was generated.
          </p>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Products</h3>
              <p className="value">
                {snapshot.total_products}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Units in Stock</h3>
              <p className="value">
                {snapshot.total_stock}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Sales</h3>
              <p className="value">
                {snapshot.total_sales}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Units Sold</h3>
              <p className="value">
                {snapshot.total_units_sold}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Revenue</h3>
              <p className="value">
                {formatMoney(
                  snapshot.total_revenue
                )}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Estimated Profit</h3>
              <p className="value">
                {formatMoney(
                  snapshot.total_profit
                )}
              </p>
            </div>

            <div className="dashboard-card">
              <h3>Low Stock Alerts</h3>
              <p className="value">
                {snapshot.low_stock_count}
              </p>
            </div>
          </div>

          <h3>Low Stock Products</h3>

          {snapshot.low_stock_products?.length ? (
            <ul>
              {snapshot.low_stock_products.map(
                (product) => (
                  <li key={product.id}>
                    {product.name}:{" "}
                    {product.quantity} in stock
                    (threshold{" "}
                    {product.low_stock_threshold})
                  </li>
                )
              )}
            </ul>
          ) : (
            <p>
              No low-stock products in this snapshot.
            </p>
          )}
        </section>
      )}
    </div>
  );
}

export default Reports;
