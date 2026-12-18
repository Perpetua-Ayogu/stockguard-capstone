
import { Link } from "react-router";
import ProductList from "../components/ProductList";

function Home({
  products = [],
  loading = false,
  error = "",
  savedProducts = [],
  onSave,
  onRetry,
}) {
  const showSaved =
    !loading && !products.length && savedProducts.length > 0;

  return (
    <div>
      <section className="home">
        <h1>
          Discover More. Manage Smarter.
        </h1>

        <p>
          Welcome to StockGuard, your all-in-one
          product discovery and inventory management
          application.
        </p>

        <p>
          Explore products from Amazon, eBay,
          and Alibaba, compare marketplace listings,
          and manage products in your inventory.
        </p>

        <div className="home-actions">
          <Link to="/explore">
            Explore Products
          </Link>

          <Link to="/add-product">
            Add Inventory
          </Link>
        </div>
      </section>

      <section className="home-features">
        <h2>Manage Your Business with StockGuard</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>Product Discovery</h3>
            <p>
              Explore products from Amazon, eBay,
              and Alibaba in one place.
            </p>
          </div>

          <div className="feature-card">
            <h3>Inventory Management</h3>
            <p>
              Add products, manage stock quantities,
              and identify low-stock items.
            </p>
          </div>

          <div className="feature-card">
            <h3>Sales Tracking</h3>
            <p>
              Record sales and monitor how products
              move through your inventory.
            </p>
          </div>

          <div className="feature-card">
            <h3>Profit Tracking</h3>
            <p>
              Track revenue, product costs,
              shipping expenses, and estimated profit.
            </p>
          </div>
        </div>
      </section>

      <section className="featured-section">
        <h2>
          {showSaved ? "Your Saved Products" : "Discover Something New ✨"}
        </h2>

        {loading && (
          <p>Finding products for you...</p>
        )}

        {error && (
          <div role="status">
            <p>{error}</p>
            <button
              type="button"
              className="primary-btn"
              onClick={onRetry}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && (products.length > 0 || showSaved) && (
          <ProductList
            products={showSaved ? savedProducts : products}
            savedProducts={savedProducts}
            onSave={onSave}
          />
        )}

        {!loading && !error && !showSaved && products.length === 0 && (
          <p>
            No featured products available right now.
            Visit Explore to search for products.
          </p>
        )}
      </section>
    </div>
  );
}

export default Home;
