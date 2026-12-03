
import { useState, useEffect } from "react";
import { NavLink, Routes, Route } from "react-router";

import Home from "./pages/Home";
import Saved from "./pages/Saved";
import Search from "./components/Search";
import ProductList from "./components/ProductList";
import searchProducts from "./services/api";

import "./App.css";

// Different product categories for each marketplace
const featuredSearches = [
  {
    marketplace: "amazon",
    categories: [
      "bluetooth speakers",
      "smart watches",
      "wireless headphones",
      "desk lamps",
    ],
  },
  {
    marketplace: "ebay",
    categories: [
      "sneakers",
      "backpacks",
      "handbags",
      "gaming controllers",
    ],
  },
  {
    marketplace: "alibaba",
    categories: [
      "kitchen gadgets",
      "home organizers",
      "portable fans",
      "home decor",
    ],
  },
];

// Reuse the same request during React StrictMode checks
let featuredRequest = null;

function loadFeaturedProducts() {
  if (!featuredRequest) {
    const requests = featuredSearches.map(
      async ({ marketplace, categories }) => {
        const randomIndex = Math.floor(
          Math.random() * categories.length
        );

        const query = categories[randomIndex];

        const results = await searchProducts(
          query,
          marketplace
        );

        if (!Array.isArray(results)) {
          return [];
        }

        return results
          .filter((product) => product.title && product.image)
          .slice(0, 4);
      }
    );

    featuredRequest = Promise.allSettled(requests).then(
      (results) =>
        results.flatMap((result) =>
          result.status === "fulfilled"
            ? result.value
            : []
        )
    );
  }

  return featuredRequest;
}

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Featured products displayed automatically
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState("");

  // Saved favorites
  const [savedProducts, setSavedProducts] = useState(() => {
    try {
      const stored = localStorage.getItem(
        "stockguard-favorites"
      );

      const parsed = stored ? JSON.parse(stored) : [];

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Fetch featured products when the app first loads
  useEffect(() => {
    let active = true;

    loadFeaturedProducts()
      .then((results) => {
        if (!active) return;

        setFeaturedProducts(results);

        if (results.length === 0) {
          setFeaturedError(
            "Couldn't load featured products right now."
          );
        }
      })
      .catch(() => {
        if (active) {
          setFeaturedError(
            "Unable to load featured products."
          );
        }
      })
      .finally(() => {
        if (active) {
          setFeaturedLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Keep favorites after refreshing
  useEffect(() => {
    localStorage.setItem(
      "stockguard-favorites",
      JSON.stringify(savedProducts)
    );
  }, [savedProducts]);

  // User searches for a specific product
  async function handleSearch(query) {
    setLoading(true);
    setError("");
    setProducts([]);
    setHasSearched(true);

    const marketplaces = [
      "amazon",
      "ebay",
      "alibaba",
    ];

    try {
      const results = await Promise.allSettled(
        marketplaces.map((marketplace) =>
          searchProducts(query, marketplace)
        )
      );

      const allProducts = [];
      const failedMarketplaces = [];

      results.forEach((result, index) => {
        if (
          result.status === "fulfilled" &&
          Array.isArray(result.value)
        ) {
          allProducts.push(...result.value);
        } else {
          failedMarketplaces.push(
            marketplaces[index]
          );
        }
      });

      setProducts(allProducts);

      if (failedMarketplaces.length > 0) {
        setError(
          `Could not load: ${failedMarketplaces.join(", ")}`
        );
      } else if (allProducts.length === 0) {
        setError("No products found. Try another search.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSave(product) {
    setSavedProducts((previous) => {
      const exists = previous.some(
        (item) =>
          item.id === product.id &&
          item.marketplace === product.marketplace
      );

      if (exists) {
        return previous;
      }

      return [...previous, product];
    });
  }

  function handleRemove(id) {
    setSavedProducts((previous) =>
      previous.filter((product) => product.id !== id)
    );
  }

  return (
    <div className="app">
      <header>
        <h2>StockGuard</h2>

        <nav>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/saved">
            Saved ({savedProducts.length})
          </NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <Home
                products={featuredProducts}
                loading={featuredLoading}
                error={featuredError}
                savedProducts={savedProducts}
                onSave={handleSave}
              />
            }
          />

          <Route
            path="/explore"
            element={
              <div>
                <h1>Explore Products</h1>

                <p>
                  Discover products across Amazon,
                  eBay and Alibaba.
                </p>

                <Search onSearch={handleSearch} />

                {loading && (
                  <p>Searching marketplaces...</p>
                )}

                {error && (
                  <p role="alert">{error}</p>
                )}

                {!hasSearched && (
                  <h2>Discover Products</h2>
                )}

                {!hasSearched && featuredLoading && (
                  <p>Loading product recommendations...</p>
                )}

                {!hasSearched && featuredError && (
                  <p role="alert">{featuredError}</p>
                )}

                <ProductList
                  products={
                    hasSearched
                      ? products
                      : featuredProducts
                  }
                  savedProducts={savedProducts}
                  onSave={handleSave}
                />
              </div>
            }
          />

          <Route
            path="/saved"
            element={
              <Saved
                products={savedProducts}
                onRemove={handleRemove}
              />
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
