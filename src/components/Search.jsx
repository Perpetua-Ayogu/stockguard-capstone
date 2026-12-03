
import { useState } from "react";

function Search({ onSearch }) {
  const [query, setQuery] = useState("");

  function handleSearch(event) {
    event.preventDefault();

    if (query.trim() === "") {
      alert("Please enter a product name");
      return;
    }

    onSearch(query.trim());
  }

  return (
    <form className="search-form" onSubmit={handleSearch}>
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search for products..."
      />

      <button type="submit">
        Search
      </button>
    </form>
  );
}

export default Search;
