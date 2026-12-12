
import { useState, useEffect } from "react";
import { NavLink, Routes, Route } from "react-router";

import Home from "./pages/Home";
import Saved from "./pages/Saved";
import Inventory from "./components/Inventory";

import Dashboard from "./components/Dashboard";
import Sales from "./components/Sales";
import Search from "./components/Search";
import ProductList from "./components/ProductList";
import AddProduct from "./components/AddProduct";

import searchProducts from "./services/api";

import "./App.css";

// Featured products for the homepage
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

// Support both array and Flask response formats
function getProductResults(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.products)) {
    return response.products;
  }

  return [];
}

// Reuse featured requests during React StrictMode
let featuredRequest = null;

function loadFeaturedProducts() {
  if (!featuredRequest) {
    const requests = featuredSearches.map(
      async ({ marketplace, categories }) => {
        const randomIndex = Math.floor(
          Math.random() * categories.length
        );

        const query = categories[randomIndex];

        const response = await searchProducts(
          query,
          marketplace
        );

        return getProductResults(response)
          .filter(
            (product) => product.title && product.image
          )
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
  // Marketplace search
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Featured homepage products
  const [featuredProducts, setFeaturedProducts] =
    useState([]);

  const [featuredLoading, setFeaturedLoading] =
    useState(true);

  const [featuredError, setFeaturedError] =
    useState("");

  // Inventory product creation feedback
  const [productMessage, setProductMessage] =
    useState("");

  const [productError, setProductError] =
    useState("");

  // Saved marketplace products
  const [savedProducts, setSavedProducts] =
    useState(() => {
      try {
        const stored = localStorage.getItem(
          "stockguard-favorites"
        );

        const parsed = stored
          ? JSON.parse(stored)
          : [];

        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    });

  // Load homepage recommendations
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

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        "stockguard-favorites",
        JSON.stringify(savedProducts)
      );
    } catch (err) {
      console.error("Unable to save favorites:", err);
    }
  }, [savedProducts]);

  // Search selected marketplace
  async function handleSearch(
    query,
    marketplace = "amazon"
  ) {
    const searchTerm = query.trim();

    if (!searchTerm) {
      setError("Please enter a product name.");
      return;
    }

    // Clear old results before starting
    setProducts([]);
    setError("");
    setHasSearched(true);
    setLoading(true);

    try {
      const response = await searchProducts(
        searchTerm,
        marketplace
      );

      const results = getProductResults(response);

      setProducts(results);

      if (results.length === 0) {
        setError(
          "No products found. Try another search."
        );
      }
    } catch (err) {
      setError(
        err.message || "Marketplace search failed."
      );
    } finally {
      // Search is finished
      setLoading(false);
    }
  }

  // Save a marketplace product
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

  // Remove saved product
  function handleRemove(id) {
    setSavedProducts((previous) =>
      previous.filter(
        (product) => product.id !== id
      )
    );
  }

  // Edit a saved favorite
  function handleEditProduct(editedProduct) {
    setSavedProducts((previous) =>
      previous.map((product) =>
        product.id === editedProduct.id &&
        product.marketplace === editedProduct.marketplace
          ? editedProduct
          : product
      )
    );
  }

  // Add product to Flask inventory
  async function handleAddProduct(productData) {
    setProductMessage("");
    setProductError("");

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });

      const contentType =
        response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error(
          "The backend did not return JSON. Check Flask."
        );
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Failed to add product."
        );
      }

      setProductMessage(
        "Product added to inventory successfully!"
      );

      return result;
    } catch (err) {
      setProductError(
        err.message || "Unable to save product."
      );

      throw err;
    }
  }

  return (
    <div className="app">
      <header>
        <h2>StockGuard</h2>

        <nav>
          <NavLink to="/">Home</NavLink>

          <NavLink to="/explore">
            Explore
          </NavLink>

          <NavLink to="/saved">
            Saved ({savedProducts.length})
          </NavLink>

          <NavLink to="/dashboard">
            Dashboard
          </NavLink>

          <NavLink to="/inventory">
            Inventory
          </NavLink>

          <NavLink to="/sales">
            Sales
          </NavLink>

          <NavLink to="/add-product">
            Add Product
          </NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          {/* Homepage */}
          <Route
            path="/"
            element={
              <Home
                products={featuredProducts}
                loading={featuredLoading}
                error={featuredError}
                savedProducts={savedProducts}
                onSave={handleSave}
                onEditProduct={handleEditProduct}
              />
            }
          />

          {/* Explore marketplace products */}
          <Route
            path="/explore"
            element={
              <div className="explore-page">
                <h1>Explore Products</h1>

                <p>
                  Discover products across Amazon,
                  eBay, and Alibaba.
                </p>

                <Search
                  onSearch={handleSearch}
                  loading={loading}
                />

                {/* Show only while searching */}
                {loading && (
                  <p role="status">
                    Searching for products...
                  </p>
                )}

                {/* Show errors only after searching */}
                {!loading && error && (
                  <p role="alert">
                    {error}
                  </p>
                )}

                {/* Show product cards only when ready */}
                {!loading &&
                  hasSearched &&
                  !error &&
                  products.length > 0 && (
                    <ProductList
                      products={products}
                      savedProducts={savedProducts}
                      onSave={handleSave}
                    />
                  )}
              </div>
            }
          />

          {/* Saved products */}
          <Route
            path="/saved"
            element={
              <Saved
                products={savedProducts}
                onRemove={handleRemove}
              />
            }
          />

          {/* Business dashboard */}
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Inventory management */}
          <Route
            path="/inventory"
            element={<Inventory />}
          />

          {/* Sales tracking */}
          <Route
            path="/sales"
            element={<Sales />}
          />

          {/* Add inventory product */}
          <Route
            path="/add-product"
            element={
              <div>
                <h1>Add Product to Inventory</h1>

                {productMessage && (
                  <p role="status">
                    {productMessage}
                  </p>
                )}

                {productError && (
                  <p role="alert">
                    {productError}
                  </p>
                )}

                <AddProduct
                  onAddProduct={handleAddProduct}
                />
              </div>
            }
          />

          {/* Unknown routes */}
          <Route
            path="*"
            element={
              <div>
                <h1>Page Not Found</h1>

                <NavLink to="/">
                  Return Home
                </NavLink>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
