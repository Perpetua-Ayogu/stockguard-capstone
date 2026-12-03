
import { createServer } from "node:http";

const API_KEY = process.env.SEARCHAPI_KEY;

const marketplaces = {
  amazon: "amazon_search",
  ebay: "ebay_search",
  alibaba: "alibaba_search",
};

if (!API_KEY) {
  console.error("Missing SEARCHAPI_KEY in .env");
  process.exit(1);
}

function sendJSON(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify(data));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (req.method !== "GET" || url.pathname !== "/api/search") {
    return sendJSON(res, 404, { error: "Not found" });
  }

  const query = url.searchParams.get("q")?.trim();
  const marketplace = url.searchParams.get("marketplace");

  if (!query || query.length > 100) {
    return sendJSON(res, 400, {
      error: "Enter a search term (up to 100 characters).",
    });
  }

  if (!marketplaces[marketplace]) {
    return sendJSON(res, 400, {
      error: "Choose amazon, ebay, or alibaba.",
    });
  }

  const searchURL = new URL(
    "https://www.searchapi.io/api/v1/search"
  );

  searchURL.searchParams.set(
    "engine",
    marketplaces[marketplace]
  );
  searchURL.searchParams.set("q", query);

  try {
    const response = await fetch(searchURL, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
      },
      signal: AbortSignal.timeout(30000),
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      return sendJSON(res, 502, {
        error: "Marketplace search failed. Check API access.",
      });
    }

    const products = (data.organic_results || []).map(
      (item) => ({
        id: `${marketplace}-${item.asin || item.product_id || item.link}`,
        marketplace,
        title: item.title,
        price: item.price || "Price unavailable",
        priceMin:
          item.extracted_price_min ??
          item.extracted_price ??
          null,
        image: item.thumbnail || null,
        link: item.link,
        minimumOrder: item.minimum_order || null,
        condition: item.condition || null,
        shipping: item.shipping || null,
      })
    );

    sendJSON(res, 200, {
      marketplace,
      query,
      products,
    });
  } catch (error) {
    console.error("Marketplace request failed:", error.message);

    sendJSON(res, 502, {
      error: "Unable to retrieve marketplace results.",
    });
  }
});

server.listen(3001, "127.0.0.1", () => {
  console.log("StockGuard API running on http://127.0.0.1:3001");
});
