
import "./productCard.css";

function ProductCard({ product, onSave, isSaved }) {
  function handleFavoriteClick(event) {
    event.preventDefault();
    event.stopPropagation();

    onSave(product);
  }

  return (
    <div className="product-card">
      {product.image && (
        <img
          src={product.image}
          alt={product.title}
        />
      )}

      <h3>{product.title}</h3>

      <p>Marketplace: {product.marketplace}</p>

      <p>Price: {product.price}</p>

      {product.minimumOrder && (
        <p>Minimum Order: {product.minimumOrder}</p>
      )}

      <button
        type="button"
        onClick={handleFavoriteClick}
        disabled={isSaved}
      >
        {isSaved ? "♥ Saved" : "♡ Save to Favorites"}
      </button>

      {product.link && (
        <a
          href={product.link}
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
