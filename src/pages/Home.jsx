
import { Link } from "react-router";
import ProductList from "../components/ProductList";

function Home({
  products = [],
  loading,
  error,
  savedProducts = [],
  onSave,
}) {
  return (
    <div>
      <section className="home">
        <h1>Discover More. Compare Smarter.</h1>

        <p>
          Welcome to StockGuard, your marketplace
          product discovery and price comparison app.
        </p>

        <p>
          Explore products from Amazon, eBay,
          and Alibaba in one place.
        </p>

        <Link to="/explore">
          Explore All Products
        </Link>
      </section>

      <section style={{ marginTop: "48px" }}>
        <h2>Discover Something New ✨</h2>

        <p style={{
          color: "#68778b",
          marginTop: "8px",
          marginBottom: "24px",
        }}>
          Fresh product finds from different marketplaces.
        </p>

        {loading && (
          <p>Finding products for you...</p>
        )}

        {error && (
          <p role="alert">{error}</p>
        )}

        {!loading && products.length > 0 && (
          <ProductList
            products={products}
            savedProducts={savedProducts}
            onSave={onSave}
          />
        )}
      </section>
    </div>
  );
}

export default Home;
