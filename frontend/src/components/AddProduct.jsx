
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

// NEW: Generate a suggested StockGuard SKU
function generateSku(marketplace = "") {
  const prefix =
    String(marketplace)
      .slice(0, 3)
      .toUpperCase() || "PRD";

  const timestamp = Date.now()
    .toString(36)
    .toUpperCase();

  const random = Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase();

  return `SG-${prefix}-${timestamp}-${random}`;
}

// NEW: Match marketplace names to dropdown values
function normalizeMarketplace(value) {
  const name = String(value || "")
    .trim()
    .toLowerCase();

  if (name === "amazon") return "Amazon";
  if (name === "ebay") return "eBay";
  if (name === "alibaba") return "Alibaba";
  if (name === "shopify") return "Shopify";
  if (name) return "Other";

  return "";
}

function AddProduct({ onAddProduct }) {
  const location = useLocation();
  const navigate = useNavigate();

  // NEW: Read product imported from ProductCard
  const importedProduct =
    location.state?.importedProduct || null;

  // Existing form fields, now supporting imported values
  const [name, setName] = useState(
    importedProduct?.name || ""
  );

  const [description, setDescription] = useState(
    importedProduct?.description || ""
  );

  const [sku, setSku] = useState(() =>
    importedProduct
      ? generateSku(importedProduct.marketplace)
      : ""
  );

  const [costPrice, setCostPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");

  const [quantity, setQuantity] = useState("0");

  const [lowStockThreshold, setLowStockThreshold] =
    useState("5");

  const [marketplace, setMarketplace] = useState(
    normalizeMarketplace(importedProduct?.marketplace)
  );

  // NEW: Keep original marketplace listing details
  const [sourceUrl, setSourceUrl] = useState(
    importedProduct?.source_url || ""
  );

  const [imageUrl, setImageUrl] = useState(
    importedProduct?.image_url || ""
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const marketplacePrice =
    importedProduct?.marketplace_price;

  // NEW: Let users generate or replace SKU
  function handleGenerateSku() {
    setSku(generateSku(marketplace));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (costPrice === "" || sellingPrice === "") {
      setError("Please enter both prices.");
      return;
    }

    const cost = Number(costPrice);
    const selling = Number(sellingPrice);
    const stock = Number(quantity);
    const threshold = Number(lowStockThreshold);

    // Existing price validation
    if (
      !Number.isFinite(cost) ||
      !Number.isFinite(selling) ||
      cost < 0 ||
      selling < 0
    ) {
      setError(
        "Prices must be valid non-negative numbers."
      );
      return;
    }

    // Existing inventory validation
    if (
      !Number.isInteger(stock) ||
      stock < 0 ||
      !Number.isInteger(threshold) ||
      threshold < 0
    ) {
      setError(
        "Quantity and low-stock threshold must be whole numbers."
      );
      return;
    }

    const productData = {
      name: name.trim(),
      description: description.trim(),
      sku: sku.trim() || null,
      cost_price: costPrice,
      selling_price: sellingPrice,
      quantity: stock,
      low_stock_threshold: threshold,
      marketplace: marketplace || null,

      // NEW: Save original product reference and image
      source_url: sourceUrl.trim() || null,
      image_url: imageUrl.trim() || null,
    };

    setSaving(true);

    try {
      // EXISTING: Save through App.jsx and Flask API
      await onAddProduct(productData);

      setSuccess(
        "Product added to inventory successfully!"
      );

      // Reset form after successful submission
      setName("");
      setDescription("");
      setSku("");
      setCostPrice("");
      setSellingPrice("");
      setQuantity("0");
      setLowStockThreshold("5");
      setMarketplace("");
      setSourceUrl("");
      setImageUrl("");

      // NEW: Clear imported navigation data
      // to avoid importing it again on refresh.
      navigate("/add-product", {
        replace: true,
        state: null,
      });
    } catch (err) {
      setError(
        err.message || "Unable to add product."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="add-product">
      <h2>
        {importedProduct
          ? "Import & Customize Product"
          : "Add New Product"}
      </h2>

      {/* NEW: Imported marketplace information */}
      {importedProduct && (
        <div
          style={{
            backgroundColor: "#f0fdfa",
            border: "1px solid #99f6e4",
            borderRadius: "10px",
            padding: "18px",
            marginBottom: "20px",
          }}
        >
          <h3>Product Imported for Review</h3>

          <p>
            We've filled in the available product
            information from{" "}
            <strong>
              {importedProduct.marketplace ||
                "the marketplace"}
            </strong>.
          </p>

          <p>
            You can edit the name, description, SKU,
            image, and prices before saving.
          </p>

          {marketplacePrice !== undefined &&
            marketplacePrice !== null &&
            marketplacePrice !== "" && (
              <p>
                Marketplace listed price:{" "}
                <strong>
                  {String(marketplacePrice)}
                </strong>
              </p>
            )}

          <p>
            Enter your own purchase cost, selling
            price, and quantity.
          </p>
        </div>
      )}

      {/* NEW: Product image preview */}
      {imageUrl && (
        <div
          style={{
            marginBottom: "20px",
            textAlign: "center",
          }}
        >
          <img
            src={imageUrl}
            alt={name || "Product preview"}
            style={{
              width: "180px",
              height: "180px",
              objectFit: "contain",
              backgroundColor: "#f8fafc",
              borderRadius: "10px",
            }}
          />
        </div>
      )}

      <form onSubmit={handleSubmit}>

        {/* PRODUCT NAME */}
        <label htmlFor="product-name">
          Product Name
        </label>

        <input
          id="product-name"
          type="text"
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          placeholder="Enter product name"
          required
        />

        {/* DESCRIPTION */}
        <label htmlFor="product-description">
          Description
        </label>

        <textarea
          id="product-description"
          value={description}
          onChange={(event) =>
            setDescription(event.target.value)
          }
          placeholder="Describe your product"
          rows="3"
        />

        {/* SKU */}
        <label htmlFor="product-sku">
          SKU (Optional)
        </label>

        <input
          id="product-sku"
          type="text"
          value={sku}
          onChange={(event) =>
            setSku(event.target.value)
          }
          placeholder="Example: BAG-001"
        />

        {/* NEW: Generate SKU */}
        <button
          type="button"
          onClick={handleGenerateSku}
          style={{
            width: "fit-content",
            marginBottom: "12px",
          }}
        >
          Generate SKU
        </button>

        {/* PURCHASE COST */}
        <label htmlFor="cost-price">
          Purchase Cost ($)
        </label>

        <input
          id="cost-price"
          type="number"
          min="0"
          step="0.01"
          value={costPrice}
          onChange={(event) =>
            setCostPrice(event.target.value)
          }
          placeholder="18.00"
          required
        />

        {/* SELLING PRICE */}
        <label htmlFor="selling-price">
          Selling Price ($)
        </label>

        <input
          id="selling-price"
          type="number"
          min="0"
          step="0.01"
          value={sellingPrice}
          onChange={(event) =>
            setSellingPrice(event.target.value)
          }
          placeholder="42.00"
          required
        />

        {/* QUANTITY */}
        <label htmlFor="product-quantity">
          Quantity in Stock
        </label>

        <input
          id="product-quantity"
          type="number"
          min="0"
          step="1"
          value={quantity}
          onChange={(event) =>
            setQuantity(event.target.value)
          }
          required
        />

        {/* LOW STOCK THRESHOLD */}
        <label htmlFor="stock-threshold">
          Low Stock Alert Threshold
        </label>

        <input
          id="stock-threshold"
          type="number"
          min="0"
          step="1"
          value={lowStockThreshold}
          onChange={(event) =>
            setLowStockThreshold(event.target.value)
          }
          required
        />

        {/* MARKETPLACE */}
        <label htmlFor="product-marketplace">
          Marketplace (Optional)
        </label>

        <select
          id="product-marketplace"
          value={marketplace}
          onChange={(event) =>
            setMarketplace(event.target.value)
          }
        >
          <option value="">
            Select Marketplace
          </option>
          <option value="Amazon">Amazon</option>
          <option value="eBay">eBay</option>
          <option value="Alibaba">Alibaba</option>
          <option value="Shopify">Shopify</option>
          <option value="Other">Other</option>
        </select>

        {/* NEW: ORIGINAL PRODUCT URL */}
        <label htmlFor="product-source-url">
          Original Product URL (Optional)
        </label>

        <input
          id="product-source-url"
          type="url"
          value={sourceUrl}
          onChange={(event) =>
            setSourceUrl(event.target.value)
          }
          placeholder="https://www.example.com/product"
        />

        {/* NEW: IMAGE URL */}
        <label htmlFor="product-image-url">
          Product Image URL (Optional)
        </label>

        <input
          id="product-image-url"
          type="url"
          value={imageUrl}
          onChange={(event) =>
            setImageUrl(event.target.value)
          }
          placeholder="https://www.example.com/image.jpg"
        />

        {/* EXISTING: SAVE PRODUCT */}
        <button
          type="submit"
          disabled={saving}
        >
          {saving
            ? "Adding Product..."
            : importedProduct
              ? "Save to Inventory"
              : "Add Product"}
        </button>

        {error && (
          <p
            role="alert"
            style={{ color: "#c62828" }}
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            style={{ color: "#167d55" }}
          >
            {success}{" "}
            <Link to="/inventory">
              View Inventory
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}

export default AddProduct;
