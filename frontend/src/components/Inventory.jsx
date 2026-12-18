import usePageLoad from "../usePageLoad";
import { useState } from "react";
import { Link } from "react-router";

import EditProduct from "../components/EditProduct";

function Inventory() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  async function loadProducts() {
    try {
      const response = await fetch("/api/products");

      if (!response.ok) {
        throw new Error("Failed to load inventory.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid inventory response.");
      }

      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  usePageLoad(loadProducts);

  function formatMoney(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(value) || 0);
  }

  const filteredProducts = products.filter((product) => {
    const query = searchTerm.toLowerCase();

    return (
      product.name.toLowerCase().includes(query) ||
      (product.sku || "").toLowerCase().includes(query)
    );
  });

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + product.quantity,
    0
  );

  const lowStockCount = products.filter(
    (product) =>
      product.quantity <= product.low_stock_threshold
  ).length;

  async function handleEditProduct(productId, updatedData) {
    setError("");
    setMessage("");

    const response = await fetch(
      `/api/products/${productId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Failed to update product."
      );
    }

    setProducts((previous) =>
      previous.map((product) =>
        product.id === productId ? result : product
      )
    );

    setSelectedProduct(result);
    setMessage("Product updated successfully!");

    return result;
  }

  async function handleDeleteProduct(productId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setDeletingId(productId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/products/${productId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response.json();

        throw new Error(
          data.error || "Failed to delete product."
        );
      }

      setProducts((previous) =>
        previous.filter(
          (product) => product.id !== productId
        )
      );

      if (selectedProduct?.id === productId) {
        setSelectedProduct(null);
      }

      setMessage("Product removed from inventory.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return <p>Loading inventory...</p>;
  }

  return (
    <div className="inventory">
      <h1>Inventory</h1>

      <p>Manage your products and stock levels.</p>

      <Link to="/add-product">
        + Add New Product
      </Link>

      {error && (
        <p role="alert">{error}</p>
      )}

      {message && (
        <p role="status">{message}</p>
      )}

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Total Products</h3>
          <p className="value">{totalProducts}</p>
        </div>

        <div className="dashboard-card">
          <h3>Units in Stock</h3>
          <p className="value">{totalStock}</p>
        </div>

        <div className="dashboard-card">
          <h3>Low Stock Products</h3>
          <p className="value">{lowStockCount}</p>
        </div>
      </div>

      <input
        type="search"
        value={searchTerm}
        onChange={(event) =>
          setSearchTerm(event.target.value)
        }
        placeholder="Search inventory by name or SKU..."
        aria-label="Search inventory"
      />

      {filteredProducts.length === 0 ? (
        <p>No products found in inventory.</p>
      ) : (
        <table className="mobile-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Cost</th>
              <th>Selling Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.map((product) => {
              const isLowStock =
                product.quantity <=
                product.low_stock_threshold;

              return (
                <tr key={product.id}>
                  <td data-label="Product">{product.name}</td>
                  <td data-label="SKU">{product.sku || "N/A"}</td>
                  <td data-label="Cost">
                    {formatMoney(product.cost_price)}
                  </td>
                  <td data-label="Selling Price">
                    {formatMoney(product.selling_price)}
                  </td>

                  <td data-label="Stock">
                    <span
                      className={
                        isLowStock
                          ? "low-stock"
                          : "in-stock"
                      }
                    >
                      {product.quantity}
                    </span>
                  </td>

                  <td data-label="Actions">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedProduct(product)
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === product.id}
                      onClick={() =>
                        handleDeleteProduct(product.id)
                      }
                    >
                      {deletingId === product.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {selectedProduct && (
        <section className="inventory-edit-section">
          <button
            type="button"
            onClick={() => setSelectedProduct(null)}
          >
            Cancel Editing
          </button>

          <EditProduct
            key={selectedProduct.id}
            product={selectedProduct}
            onEditProduct={handleEditProduct}
          />
        </section>
      )}
    </div>
  );
}

export default Inventory;
