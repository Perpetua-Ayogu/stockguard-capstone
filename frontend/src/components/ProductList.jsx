
import ProductCard from "./ProductCard";

function ProductList({
  products = [],
  savedProducts = [],
  onSave,
}) {
  if (products.length === 0) {
    return <p>No products found.</p>;
  }

  return (
    <div className="product-list">
      {products.map((product) => {
        const isSaved = savedProducts.some(
          (item) =>
            item.id === product.id &&
            item.marketplace === product.marketplace
        );

        return (
          <ProductCard
            key={`${product.marketplace}-${product.id}`}
            product={product}
            onSave={onSave}
            isSaved={isSaved}
          />
        );
      })}
    </div>
  );
}

export default ProductList;
