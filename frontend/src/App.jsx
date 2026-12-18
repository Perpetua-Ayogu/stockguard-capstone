
import { useEffect, useState } from "react";

import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router";

import Login, { Signup } from "./components/Login";

import Home from "./pages/Home";
import Saved from "./pages/Saved";
import Inventory from "./components/Inventory";
import Dashboard from "./components/Dashboard";
import Sales from "./components/Sales";
import Search from "./components/Search";
import ProductList from "./components/ProductList";
import AddProduct from "./components/AddProduct";
import Reports from "./components/Reports";

import searchProducts from "./services/api";

import "./App.css";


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


function getProductResults(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.products)) {
    return response.products;
  }

  return [];
}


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
            (product) =>
              product.title && product.image
          )
          .slice(0, 4);
      }
    );

    featuredRequest = Promise.allSettled(
      requests
    ).then((results) => {
      const products = results.flatMap((result) =>
        result.status === "fulfilled"
          ? result.value
          : []
      );

      if (!products.length) {
        featuredRequest = null;

        if (results.every((result) => result.status === "rejected")) {
          throw results[0].reason;
        }
      }

      return products;
    });
  }

  return featuredRequest;
}


// Protect private pages from logged-out users.
function ProtectedRoute({
  currentUser,
  checkingSession
}) {
  const location = useLocation();

  if (checkingSession) {
    return (
      <p role="status">
        Checking your login session...
      </p>
    );
  }

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: (
            location.pathname +
            location.search
          )
        }}
      />
    );
  }

  return <Outlet />;
}


function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/signup";

  // Authentication state
  const [currentUser, setCurrentUser] =
    useState(null);

  const [checkingSession, setCheckingSession] =
    useState(true);

  const [authFeedback, setAuthFeedback] = useState(null);

  const authError =
    authFeedback?.key === location.key
      ? authFeedback.message
      : "";

  function setAuthError(message) {
    setAuthFeedback({ key: location.key, message });
  }

  const [logoutError, setLogoutError] =
    useState("");

  // Marketplace search
  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [hasSearched, setHasSearched] =
    useState(false);

  function retryFeaturedProducts() {
    setFeaturedLoading(true);
    setFeaturedError("");
    setRetryCount((count) => count + 1);
  }

  const [retryCount, setRetryCount] = useState(0);

  // Featured homepage products
  const [featuredProducts, setFeaturedProducts] =
    useState([]);

  const [featuredLoading, setFeaturedLoading] =
    useState(true);

  const [featuredError, setFeaturedError] =
    useState("");

  // Product form feedback
  const [productMessage, setProductMessage] =
    useState("");

  const [productError, setProductError] =
    useState("");

  // Saved marketplace products by user
  const [favoriteStore, setFavoriteStore] =
    useState({
      ownerId: null,
      items: [],
    });

  const savedProducts =
    currentUser &&
    favoriteStore.ownerId === currentUser.id
      ? favoriteStore.items
      : [];


  // CHECK FLASK SESSION ON PAGE LOAD
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch(
          "/api/auth/me",
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          if (active) {
            setCurrentUser(null);
          }
          return;
        }

        const result = await response.json();

        if (active) {
          startSession(result.user);
        }
      } catch (err) {
        console.error(
          "Session check failed:",
          err
        );

        if (active) {
          setCurrentUser(null);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);


  // Load favorites when a session starts.
  function startSession(user) {
    setCurrentUser(user);
    if (!user) return;

    let items = [];

    try {
      const key =
        `stockguard-favorites-user-${user.id}`;

      const stored = localStorage.getItem(key);

      const parsed = stored
        ? JSON.parse(stored)
        : [];

      items = Array.isArray(parsed)
        ? parsed
        : [];
    } catch (err) {
      console.error(
        "Unable to load favorites:",
        err
      );
    }

    setFavoriteStore({
      ownerId: user.id,
      items,
    });
  }


  // SAVE FAVORITES FOR THIS USER
  useEffect(() => {
    if (
      !currentUser ||
      favoriteStore.ownerId !== currentUser.id
    ) {
      return;
    }

    try {
      const key =
        `stockguard-favorites-user-${currentUser.id}`;

      localStorage.setItem(
        key,
        JSON.stringify(favoriteStore.items)
      );
    } catch (err) {
      console.error(
        "Unable to save favorites:",
        err
      );
    }
  }, [currentUser, favoriteStore]);


  // LOAD HOMEPAGE RECOMMENDATIONS
  useEffect(() => {
    if (!currentUser) return;

    let active = true;

    loadFeaturedProducts()
      .then((result) => {
        if (!active) return;

        setFeaturedProducts(result);

        setFeaturedError("");
      })
      .catch((err) => {
        if (active) {
          setFeaturedError(
            err.message || "Unable to load featured products."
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
  }, [currentUser, retryCount]);


  // MARKETPLACE SEARCH
  async function handleSearch(
    query,
    marketplace = "amazon"
  ) {
    const searchTerm = query.trim();

    if (!searchTerm) {
      setError(
        "Please enter a product name."
      );
      return;
    }

    setProducts([]);
    setError("");
    setHasSearched(true);
    setLoading(true);

    try {
      const response = await searchProducts(
        searchTerm,
        marketplace
      );

      const results = getProductResults(
        response
      );

      setProducts(results);

      if (!results.length) {
        setError(
          "No products found. Try another search."
        );
      }
    } catch (err) {
      setError(
        err.message ||
          "Marketplace search failed."
      );
    } finally {
      setLoading(false);
    }
  }


  // SAVE A MARKETPLACE PRODUCT
  function handleSave(product) {
    if (!currentUser) return;

    setFavoriteStore((previous) => {
      const items =
        previous.ownerId === currentUser.id
          ? previous.items
          : [];

      const exists = items.some(
        (item) =>
          item.id === product.id &&
          item.marketplace === product.marketplace
      );

      if (exists) {
        return previous;
      }

      return {
        ownerId: currentUser.id,
        items: [...items, product],
      };
    });
  }


  // REMOVE SAVED PRODUCT
  function handleRemove(id) {
    if (!currentUser) return;

    setFavoriteStore((previous) => ({
      ownerId: currentUser.id,
      items: previous.items.filter(
        (product) => product.id !== id
      ),
    }));
  }


  // EDIT SAVED PRODUCT
  function handleEditProduct(editedProduct) {
    if (!currentUser) return;

    setFavoriteStore((previous) => ({
      ownerId: currentUser.id,

      items: previous.items.map(
        (product) =>
          product.id === editedProduct.id &&
          product.marketplace ===
            editedProduct.marketplace
            ? editedProduct
            : product
      ),
    }));
  }


  // SIGNUP
  async function handleSignup(
    username,
    email,
    password
  ) {
    setAuthError("");

    try {
      const response = await fetch(
        "/api/auth/signup",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Unable to create account."
        );
      }

      // Go to Login after creating account.
      navigate("/login", {
        replace: true,
        state: {
          accountCreated: true,
        },
      });

      return data;
    } catch (err) {
      setAuthError(
        err.message ||
          "Unable to create account."
      );

      throw err;
    }
  }


  // LOGIN AND REDIRECT
  async function handleLogin(email, password) {
    setAuthError("");
    setLogoutError("");

    try {
      const response = await fetch(
        "/api/auth/login",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Unable to log in."
        );
      }

      startSession(data.user);

      // Return to the page the user requested.
      const from = location.state?.from;

      const destination =
        typeof from === "string" &&
        from.startsWith("/") &&
        !from.startsWith("//")
          ? from
          : "/";

      navigate(destination, {
        replace: true,
      });

      return data;
    } catch (err) {
      setAuthError(
        err.message ||
          "Unable to log in."
      );

      throw err;
    }
  }


  // LOGOUT
  async function handleLogout() {
    setLogoutError("");

    try {
      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Logout failed. Please try again."
        );
      }

      setCurrentUser(null);

      setFavoriteStore({
        ownerId: null,
        items: [],
      });

      setProducts([]);
      setFeaturedProducts([]);
      setFeaturedLoading(true);
      setFeaturedError("");
      setHasSearched(false);
      setError("");

      navigate("/login", {
        replace: true,
      });
    } catch (err) {
      setLogoutError(
        err.message ||
          "Logout failed."
      );
    }
  }


  // ADD PRODUCT TO POSTGRESQL
  async function handleAddProduct(productData) {
    setProductMessage("");
    setProductError("");

    try {
      const response = await fetch(
        "/api/products",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to add product."
        );
      }

      setProductMessage(
        "Product added to inventory successfully!"
      );

      return data;
    } catch (err) {
      setProductError(
        err.message ||
          "Unable to save product."
      );

      throw err;
    }
  }


  return (
    <div className="app">
      {/* Navigation shown only to logged-in users */}
      {!isAuthPage &&
        !checkingSession &&
        currentUser && (
          <header>
            <h2>StockGuard</h2>

            <nav>
              <NavLink to="/">
                Home
              </NavLink>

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

              <NavLink to="/reports">
                Reports
              </NavLink>

              <NavLink to="/add-product">
                Add Product
              </NavLink>

              <span>
                Hi, {currentUser.username}
              </span>

              <button
                type="button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </nav>

            {logoutError && (
              <p role="alert">
                {logoutError}
              </p>
            )}
          </header>
        )}

      <main>
        <Routes>
          {/* PUBLIC LOGIN PAGE */}
          <Route
            path="/login"
            element={
              checkingSession ? (
                <p>
                  Checking login session...
                </p>
              ) : currentUser ? (
                <Navigate
                  to="/"
                  replace
                />
              ) : (
                <div className="auth-page">
                  <h1>Login</h1>

                  {location.state?.accountCreated && (
                    <p role="status">
                      Account created successfully.
                      Please log in.
                    </p>
                  )}

                  {authError && (
                    <p role="alert">
                      {authError}
                    </p>
                  )}

                  <Login onLogin={handleLogin} />

                  <p>
                    Don't have an account?{" "}
                    <NavLink to="/signup">
                      Sign up
                    </NavLink>
                  </p>
                </div>
              )
            }
          />

          {/* PUBLIC SIGNUP PAGE */}
          <Route
            path="/signup"
            element={
              checkingSession ? (
                <p>
                  Checking login session...
                </p>
              ) : currentUser ? (
                <Navigate
                  to="/"
                  replace
                />
              ) : (
                <div className="auth-page">
                  <h1>Sign Up</h1>

                  {authError && (
                    <p role="alert">
                      {authError}
                    </p>
                  )}

                  <Signup
                    onSignup={handleSignup}
                  />

                  <p>
                    Already have an account?{" "}
                    <NavLink to="/login">
                      Log in
                    </NavLink>
                  </p>
                </div>
              )
            }
          />

          {/* ALL OTHER PAGES REQUIRE LOGIN */}
          <Route
            element={
              <ProtectedRoute
                currentUser={currentUser}
                checkingSession={checkingSession}
              />
            }
          >
            {/* HOME */}
            <Route
              path="/"
              element={
                <Home
                  products={featuredProducts}
                  loading={featuredLoading}
                  error={featuredError}
                  onRetry={retryFeaturedProducts}
                  savedProducts={savedProducts}
                  onSave={handleSave}
                  onEditProduct={handleEditProduct}
                />
              }
            />

            {/* EXPLORE */}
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

                  {loading && (
                    <p role="status">
                      Searching for products...
                    </p>
                  )}

                  {!loading && error && (
                    <p role="alert">
                      {error}
                    </p>
                  )}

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

            {/* SAVED PRODUCTS */}
            <Route
              path="/saved"
              element={
                <Saved
                  products={savedProducts}
                  onRemove={handleRemove}
                />
              }
            />

            {/* DASHBOARD */}
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            {/* INVENTORY */}
            <Route
              path="/inventory"
              element={<Inventory />}
            />

            {/* SALES */}
            <Route
              path="/sales"
              element={<Sales />}
            />

            {/* SAVED REPORTS */}
            <Route
              path="/reports"
              element={<Reports />}
            />

            {/* ADD PRODUCT */}
            <Route
              path="/add-product"
              element={
                <div>
                  <h1>
                    Add Product to Inventory
                  </h1>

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

            {/* PAGE NOT FOUND */}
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
          </Route>
        </Routes>
      </main>
    </div>
  );
}

export default App;
