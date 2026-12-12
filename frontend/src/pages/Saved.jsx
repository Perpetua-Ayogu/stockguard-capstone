
function Saved({
  products = [],
  onRemove,
  onImport
}) {
  return (
    <div className="saved">
      <h1>Saved Products</h1>

      <p>
        Review products you've saved from different
        marketplaces and import them into your inventory.
      </p>

      {products.length === 0 ? (
        <p>No saved products yet.</p>
      ) : (
        <div className="product-list">
          {products.map((product) => (
            <div
              key={product.id}
              className="product-card"
            >
              {product.image && (
                <img
                  src={product.image}
                  alt={product.title || "Product"}
                />
              )}

              <h3>{product.title}</h3>

              <p>
                Marketplace: {product.marketplace}
              </p>

              <p>
                Price: {product.price || "Unavailable"}
              </p>

              <div className="product-actions">
                {product.link && (
                  <a
                    href={product.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Listing
                  </a>
                )}

                {onImport && (
                  <button
                    type="button"
                    onClick={() => onImport(product)}
                  >
                    Import to Inventory
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onRemove(product.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Saved;
