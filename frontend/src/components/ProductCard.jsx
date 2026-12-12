
import { useNavigate } from "react-router";
import "./productCard.css";

function ProductCard({
  product,
  onSave,
  isSaved = false,
}) {
  const navigate = useNavigate();

  const productTitle =
    product.title || product.name || "Untitled Product";

  const productImage =
    product.image || product.image_url || "";

  const productLink =
    product.link || product.source_url || "";

  function handleFavoriteClick(event) {
    event.preventDefault();
    event.stopPropagation();

    if (typeof onSave === "function") {
      onSave(product);
    }
  }

  // NEW: Import selected marketplace product
  function handleImportClick(event) {
    event.preventDefault();
    event.stopPropagation();

    const importedProduct = {
      name: productTitle,
      description: product.description || "",
      marketplace: product.marketplace || "",
      marketplace_price: product.price ?? "",
      image_url: productImage,
      source_url: productLink,
    };

    // Send product details to Add Product page
    navigate("/add-product", {
      state: {
        importedProduct,
      },
    });
  }

  return (
    <div className="product-card">
      {productImage && (
        <img
          src={productImage}
          alt={productTitle}
          loading="lazy"
        />
      )}

      <h3>{productTitle}</h3>

      <p>Marketplace: {product.marketplace}</p>

      <p>Price: {product.price}</p>

      {product.minimumOrder && (
        <p>
          Minimum Order: {product.minimumOrder}
        </p>
      )}

      {/* EXISTING: Save to Favorites */}
      <button
        type="button"
        onClick={handleFavoriteClick}
        disabled={
          isSaved || typeof onSave !== "function"
        }
      >
        {isSaved
          ? "♥ Saved"
          : "♡ Save to Favorites"}
      </button>

      {/* NEW: Import & Customize */}
      <button
        type="button"
        onClick={handleImportClick}
        style={{
          backgroundColor: "#0d9488",
          color: "#ffffff",
          border: "none",
          borderRadius: "8px",
          padding: "11px 16px",
          marginTop: "8px",
          fontWeight: "600",
          cursor: "pointer",
        }}
      >
        Import & Customize
      </button>

      {/* EXISTING: View marketplace listing */}
      {productLink && (
        <a
          href={productLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          View Product
        </a>
      )}
    </div>
  );
}

export default ProductCard;
