
import { useEffect, useState } from "react";

function EditProduct({ product, onEditProduct }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    sku: "",
    cost_price: "",
    selling_price: "",
    quantity: "0",
    low_stock_threshold: "5",
    marketplace: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  // Populate form when the selected product changes
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        sku: product.sku || "",
        cost_price: String(product.cost_price ?? ""),
        selling_price: String(product.selling_price ?? ""),
        quantity: String(product.quantity ?? 0),
        low_stock_threshold: String(
          product.low_stock_threshold ?? 5
        ),
        marketplace: product.marketplace || "",
      });

      setError("");
      setSuccess("");
    }
  }, [product]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!product) {
      setError("Please select a product to edit.");
      return;
    }

    if (!formData.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (
      formData.cost_price === "" ||
      formData.selling_price === ""
    ) {
      setError("Both prices are required.");
      return;
    }

    const costPrice = Number(formData.cost_price);
    const sellingPrice = Number(formData.selling_price);
    const quantity = Number(formData.quantity);
    const threshold = Number(formData.low_stock_threshold);

    if (
      !Number.isFinite(costPrice) ||
      !Number.isFinite(sellingPrice) ||
      costPrice < 0 ||
      sellingPrice < 0
    ) {
      setError("Prices must be valid non-negative numbers.");
      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      !Number.isInteger(threshold) ||
      threshold < 0
    ) {
      setError(
        "Quantity and low-stock threshold must be non-negative whole numbers."
      );
      return;
    }

    const updatedData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      sku: formData.sku.trim() || null,
      cost_price: formData.cost_price,
      selling_price: formData.selling_price,
      quantity,
      low_stock_threshold: threshold,
      marketplace: formData.marketplace || null,
    };

    setSaving(true);

    try {
      await onEditProduct(product.id, updatedData);

      setSuccess("Product updated successfully!");
    } catch (err) {
      setError(
        err.message || "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!product) {
    return (
      <div className="edit-product">
        <p>
          No product selected. Go to Inventory and
          choose a product to edit.
        </p>
      </div>
    );
  }

  return (
    <div className="edit-product">
      <h2>Edit Product</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="edit-name">
          Product Name
        </label>

        <input
          id="edit-name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="edit-description">
          Description
        </label>

        <textarea
          id="edit-description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
        />

        <label htmlFor="edit-sku">
          SKU
        </label>

        <input
          id="edit-sku"
          type="text"
          name="sku"
          value={formData.sku}
          onChange={handleChange}
        />

        <label htmlFor="edit-cost-price">
          Purchase Cost ($)
        </label>

        <input
          id="edit-cost-price"
          type="number"
          name="cost_price"
          min="0"
          step="0.01"
          value={formData.cost_price}
          onChange={handleChange}
          required
        />

        <label htmlFor="edit-selling-price">
          Selling Price ($)
        </label>

        <input
          id="edit-selling-price"
          type="number"
          name="selling_price"
          min="0"
          step="0.01"
          value={formData.selling_price}
          onChange={handleChange}
          required
        />

        <label htmlFor="edit-quantity">
          Quantity
        </label>

        <input
          id="edit-quantity"
          type="number"
          name="quantity"
          min="0"
          step="1"
          value={formData.quantity}
          onChange={handleChange}
          required
        />

        <label htmlFor="edit-low-stock">
          Low Stock Threshold
        </label>

        <input
          id="edit-low-stock"
          type="number"
          name="low_stock_threshold"
          min="0"
          step="1"
          value={formData.low_stock_threshold}
          onChange={handleChange}
          required
        />

        <label htmlFor="edit-marketplace">
          Marketplace
        </label>

        <select
          id="edit-marketplace"
          name="marketplace"
          value={formData.marketplace}
          onChange={handleChange}
        >
          <option value="">Select Marketplace</option>
          <option value="Amazon">Amazon</option>
          <option value="eBay">eBay</option>
          <option value="Alibaba">Alibaba</option>
          <option value="Shopify">Shopify</option>
          <option value="Other">Other</option>
        </select>

        <button
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving Changes..." : "Save Changes"}
        </button>

        {error && (
          <p role="alert" style={{ color: "#c62828" }}>
            {error}
          </p>
        )}

        {success && (
          <p role="status" style={{ color: "#167d55" }}>
            {success}
          </p>
        )}
      </form>
    </div>
  );
}

export default EditProduct;
