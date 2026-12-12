
async function searchProducts(query, marketplace = "amazon") {
  const searchTerm = query.trim();

  if (!searchTerm) {
    throw new Error("Please enter a product name.");
  }

  const params = new URLSearchParams({
    q: searchTerm,
    marketplace,
  });

  const response = await fetch(
    `/api/search?${params.toString()}`
  );

  const contentType =
    response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      "The API returned HTML instead of JSON. " +
      "Check that Flask is running and the Vite proxy is configured."
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || "Failed to search products."
    );
  }

  if (!Array.isArray(data.products)) {
    throw new Error(
      "The API returned an unexpected product format."
    );
  }

  return data.products;
}

export default searchProducts;
