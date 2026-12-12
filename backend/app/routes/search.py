
import requests

from flask import Blueprint, request, jsonify, current_app


search_bp = Blueprint("search", __name__)


ENGINES = {
    "amazon": "amazon_search",
    "ebay": "ebay_search",
    "alibaba": "alibaba_search",
}


@search_bp.get("/api/search")
def search_products():

    # Read query parameters from the frontend
    query = request.args.get("q", "").strip()
    marketplace = request.args.get("marketplace", "").lower()

    # Validate the search term
    if not query:
        return jsonify({
            "error": "Query parameter 'q' is required."
        }), 400

    if len(query) > 100:
        return jsonify({
            "error": "Search term cannot exceed 100 characters."
        }), 400

    # Validate marketplace
    if marketplace not in ENGINES:
        return jsonify({
            "error": "Choose amazon, ebay, or alibaba."
        }), 400

    # Retrieve API key from Flask configuration
    api_key = current_app.config.get("SEARCHAPI_KEY")

    if not api_key:
        return jsonify({
            "error": "Marketplace search is not configured."
        }), 503

    try:
        # Request product listings from SearchApi.io
        response = requests.get(
            "https://www.searchapi.io/api/v1/search",
            params={
                "engine": ENGINES[marketplace],
                "q": query,
            },
            headers={
                "Authorization": f"Bearer {api_key}"
            },
            timeout=30,
        )

        response.raise_for_status()

        # Convert response to Python dictionary
        data = response.json()

        # Read marketplace results
        results = data.get("organic_results") or []

        # Convert into StockGuard product format
        products = []

        for item in results:
            if not isinstance(item, dict):
                continue

            product = {
                "id": (
                    f"{marketplace}-"
                    f"{item.get('asin') or item.get('product_id') or item.get('link')}"
                ),
                "marketplace": marketplace,
                "title": item.get("title"),
                "price": item.get("price") or "Price unavailable",
                "priceMin": (
                    item.get("extracted_price_min")
                    if item.get("extracted_price_min") is not None
                    else item.get("extracted_price")
                ),
                "image": item.get("thumbnail"),
                "link": item.get("link"),
                "minimumOrder": item.get("minimum_order"),
                "condition": item.get("condition"),
                "shipping": item.get("shipping"),
            }

            products.append(product)

        # Send the results back to React
        return jsonify({
            "marketplace": marketplace,
            "query": query,
            "products": products,
        }), 200

    except requests.Timeout:
        return jsonify({
            "error": "Marketplace search timed out."
        }), 504

    except requests.RequestException:
        current_app.logger.exception(
            "SearchApi.io request failed"
        )

        return jsonify({
            "error": "Unable to retrieve marketplace results."
        }), 502

    except ValueError:
        return jsonify({
            "error": "Marketplace returned an invalid response."
        }), 502
