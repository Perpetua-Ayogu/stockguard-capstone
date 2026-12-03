
function Saved({ products, onRemove }) {
  return (
    <div className="saved">
      <h1>Saved Products</h1>

      {products.length === 0 ? (
        <p>No saved products yet.</p>
      ) : (
        <div className="product-list">
          {products.map((product) => (
            <div key={product.id} className="product-card">

              {product.image && (
                <img
                  src={product.image}
                  alt={product.title}
                />
              )}

              <h3>{product.title}</h3>

              <p>{product.marketplace}</p>

              <p>{product.price}</p>

              <button
                onClick={() => onRemove(product.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Saved;
