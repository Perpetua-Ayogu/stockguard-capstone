
async function searchProducts(query, marketplace = "ebay") {
  const params = new URLSearchParams({
    q: query,
    marketplace: marketplace,
  });

  const response = await fetch(
    `/api/search?${params.toString()}`
  );

  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      "The API returned HTML instead of JSON. Check the Vite proxy and backend server."
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || "Failed to search products"
    );
  }

  return data.products;
}

export default searchProducts;
