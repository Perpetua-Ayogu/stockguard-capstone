
import { useState } from "react";

function Search({ onSearch, loading = false }) {
  const [query, setQuery] = useState("");
  const [marketplace, setMarketplace] = useState("amazon");
  const [error, setError] = useState("");

  function handleSearch(event) {
    event.preventDefault();

    const searchTerm = query.trim();

    if (!searchTerm) {
      setError("Please enter a product name.");
      return;
    }

    setError("");

    onSearch(searchTerm, marketplace);
  }

  return (
    <form className="search-form" onSubmit={handleSearch}>
      <div className="search-input-group">
        <input
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setError("");
          }}
          placeholder="Search for products..."
          aria-label="Search products"
          required
        />

        <select
          value={marketplace}
          onChange={(event) =>
            setMarketplace(event.target.value)
          }
          aria-label="Select marketplace"
        >
          <option value="amazon">Amazon</option>
          <option value="ebay">eBay</option>
          <option value="alibaba">Alibaba</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && (
        <p className="search-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export default Search;
