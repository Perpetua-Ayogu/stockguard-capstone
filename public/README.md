# StockGuard

## Project Description

StockGuard is a React application that helps users discover and compare product listings from Amazon, eBay, and Alibaba.

Users can search for products, view marketplace listings and prices, visit the original product pages, and save their favorite products.

This application was built for Flatiron School's Project 1: React Application with External API Integration.

## Technologies Used

- React and JavaScript
- React Router
- HTML and CSS
- Vite
- Fetch API and async/await
- SearchApi.io
- Node.js authentication proxy
- Browser localStorage

## Features

- Navigation between Home, Explore, and Saved pages
- Dynamic product search using external API data
- Product images, prices, descriptions, and marketplace links
- Featured product discovery
- Loading and error states
- Save and remove favorite products
- Favorites preserved using localStorage
- Responsive product card layout

## API Integration

The project uses SearchApi.io to retrieve marketplace listings.

External endpoint:

`GET https://www.searchapi.io/api/v1/search`

Supported search engines:

- `amazon_search`
- `ebay_search`
- `alibaba_search`

The React frontend communicates with a local proxy at:

`GET /api/search?q=headphones&marketplace=ebay`

The proxy protects the API key from being exposed in frontend JavaScript.

## Local Setup

1. Clone the GitHub repository.
2. Run `npm install`.
3. Create a `.env` file in the project root.
4. Add `SEARCHAPI_KEY=your_api_key_here`.
5. Start the proxy using `node --env-file=.env server/index.mjs`.
6. In a second terminal, run `npm run dev`.
7. Open the local URL displayed by Vite.

A SearchApi.io account and valid API key are required for live marketplace searches.

## Challenges and Known Limitations

- SearchApi requires authentication and has usage limits.
- The current implementation requires a Node.js proxy and is not strictly frontend-only.
- Alibaba listings can show price ranges and minimum order quantities.
- Prices may differ due to shipping, product condition, and seller variations.
- Favorites are saved locally in the browser rather than in a database.

## Future Improvements

- Marketplace filters
- Price sorting and additional search filters
- More accurate comparison of identical product variants
- Improved loading placeholders
- Deployment with secure API access

## Author

Perpetua Ayogu

Flatiron School — React Project 1