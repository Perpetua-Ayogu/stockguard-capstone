# StockGuard — Marketplace Product Discovery

StockGuard is a React application I built for my Flatiron School Project 1: React Application with External API Integration.

The application allows users to discover products from Amazon, eBay, and Alibaba in one place, view product details and prices, visit marketplace listings, and save their favorite products.

I wanted to build something practical that makes it easier for users to explore products across different marketplaces without having to search each website separately.

StockGuard currently displays marketplace listings together, but it does not automatically match identical products or determine which marketplace has the lowest total price.

## Features

- **Home Page:** Displays featured products from Amazon, eBay, and Alibaba.
- **Product Search:** Allows users to search multiple marketplaces using one search bar.
- **Product Listings:** Displays product images, names, prices, and marketplace information.
- **Save Favorites:** Users can save products they're interested in.
- **Saved Products Page:** Allows users to view and remove saved products.
- **Local Storage:** Keeps saved products available after refreshing the browser.
- **Responsive Design:** Works across desktop and smaller screen sizes.
- **Error Handling:** Displays helpful messages when marketplace requests fail or return no results.

## Technologies Used

**Frontend**
- React
- JavaScript (ES6+)
- JSX
- HTML5
- CSS3
- React Router
- Vite

**Backend**
- Node.js
- Node.js HTTP server
- REST API integration
- Fetch API

**Other Tools and Concepts**
- SearchApi.io
- Git and GitHub
- React Hooks (`useState`, `useEffect`)
- Props and event handling
- Async/await and Promises
- `Promise.allSettled()`
- Browser localStorage
- Environment variables

## External API and Endpoints

StockGuard uses **SearchApi.io** to retrieve product listings from Amazon, eBay, and Alibaba.

API website: https://www.searchapi.io/

I used SearchApi.io rather than scraping marketplace websites directly.

To keep my API key secure, I created a small Node.js backend proxy. The React frontend communicates with this backend, which makes authenticated requests to SearchApi.io and returns the product data.

### External API Endpoint

```http
GET https://www.searchapi.io/api/v1/search
```

The backend uses the following search engines:

| Marketplace | Search Engine |
|---|---|
| Amazon | `amazon_search` |
| eBay | `ebay_search` |
| Alibaba | `alibaba_search` |

The API receives parameters such as:

- `engine` — Specifies the marketplace search engine.
- `q` — Specifies the product search term.

The API key is passed through an authorization header from the backend.

### Local Backend Endpoint

The React application sends requests to:

```http
GET /api/search
```

Example:

```http
GET /api/search?q=wireless+headphones&marketplace=amazon
```

The marketplace parameter accepts `amazon`, `ebay`, or `alibaba`.

The backend retrieves the API response and converts the product listings into a consistent format containing fields such as:

- Product ID
- Product title
- Marketplace
- Price
- Product image
- Product link
- Minimum order information, when available
- Product condition and shipping information, when available

Example response:

```json
{
  "marketplace": "amazon",
  "query": "wireless headphones",
  "products": [
    {
      "id": "amazon-example-id",
      "marketplace": "amazon",
      "title": "Example Headphones",
      "price": "$39.99",
      "priceMin": 39.99,
      "image": "https://example.com/image.jpg",
      "link": "https://example.com/listing",
      "minimumOrder": null,
      "condition": null,
      "shipping": null
    }
  ]
}
```

The example above illustrates the response structure rather than an actual marketplace listing.

## Installation and Setup

### Prerequisites

Before running the project, make sure you have:

- Node.js 20.6 or newer, preferably a current maintained release
- npm
- Git
- A SearchApi.io account and API key

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd stockguard-capstone
```

If the project already exists on your computer, navigate to the project folder.

### Step 2: Install Dependencies

```bash
npm install
```

This installs the packages listed in `package.json`.

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

Add:

```env
SEARCHAPI_KEY=your_searchapi_key_here
```

Replace the placeholder with your actual SearchApi.io API key.

**Important:** Do not upload your API key or `.env` file to GitHub.

### Step 4: Start the Backend Server

Open a terminal inside the project folder and run:

```bash
node --env-file=.env server/index.mjs
```

The backend runs at:

```text
http://127.0.0.1:3001
```

### Step 5: Start the React Frontend

Open another terminal in the same project folder and run:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

Both the frontend and backend need to be running for live marketplace searches to work.

### Other Commands

Build the frontend:

```bash
npm run build
```

Preview the frontend production build:

```bash
npm run preview
```

Run ESLint:

```bash
npm run lint
```

The Vite proxy is configured for local development. A production deployment would require additional API routing and backend hosting configuration.

## Project Structure

```text
stockguard-capstone/
│
├── index.html
├── package.json
├── vite.config.js
├── README.md
│
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   │
│   ├── components/
│   │   ├── Search.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductList.jsx
│   │   └── productCard.css
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Explore.jsx
│   │   └── Saved.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   └── assets/
│
├── server/
│   └── index.mjs
│
└── public/
```

### Important Files

**App.jsx:** Manages application state, product searches, favorites, and navigation.

**Search.jsx:** Handles user input and search submissions.

**ProductCard.jsx:** Displays individual product information and the favorite button.

**ProductList.jsx:** Renders product cards from an array of products.

**Home.jsx:** Displays the homepage and featured products.

**Saved.jsx:** Displays products saved by the user.

**api.js:** Handles requests between the React frontend and Node.js backend.

**server/index.mjs:** Makes authenticated requests to SearchApi.io and converts marketplace responses into a consistent product format.

**vite.config.js:** Configures Vite and forwards local `/api` requests to the backend server.

The current Explore route is implemented in `App.jsx`. Although a separate `Explore.jsx` file exists, it is not currently used by the route.

## Challenges and What I Learned

One of the biggest challenges I faced was integrating external API data with React. I encountered errors involving dependencies, file imports, API responses, and backend configuration.

Initially, I had trouble getting the product data to display correctly. Working through those issues helped me understand how asynchronous requests work and how data moves between the frontend and backend.

Another challenge was the Favorite button.

At first, clicking the Favorite button opened the marketplace listing instead of saving the product. I discovered that the issue involved event propagation.

I fixed it by using `event.stopPropagation()` and separating the favorite button's click behavior from the marketplace navigation.

This helped me better understand React event handling, props, and state management.

I also learned the importance of keeping API credentials secure.

Instead of exposing my SearchApi.io key in the frontend, I created a small Node.js proxy that handles the external API requests.

Building this project improved my understanding of React components, hooks, routing, API integration, JavaScript array methods, and debugging.

I'm particularly proud that I was able to turn my original idea into an interactive application that retrieves real product listings instead of relying entirely on static data.

## Known Bugs and Limitations

**1. Price Comparison Accuracy**

StockGuard displays product listings from different marketplaces, but it does not automatically identify identical products or determine which listing offers the lowest total price.

Products may differ in size, condition, quantity, or specifications.

**2. Limited Filtering Options**

The application does not currently support advanced filtering, price sorting, or detailed category filters.

**3. Product Price Differences**

Some listings may include price ranges, wholesale prices, or minimum order quantities. Shipping costs, taxes, and currency differences are not fully accounted for.

**4. External API Dependency**

Product searches depend on SearchApi.io, an active API key, internet connectivity, and available API quota.

Some marketplace requests may fail or return incomplete product data.

**5. Local Storage Limitations**

Favorites are stored in the browser using localStorage.

They are not currently synchronized across different devices or user accounts.

**6. Production Deployment**

The application currently uses a local Node.js server and Vite development proxy. Additional configuration would be needed for a complete production deployment.

**7. Unused Explore Component**

The project contains a separate `Explore.jsx` file, but the active Explore page is currently implemented within `App.jsx`.

## Future Improvements

Some improvements I would like to make include:

- Add more accurate price comparisons between identical products.
- Introduce filters for marketplace, price, and product categories.
- Add sorting by price and other product attributes.
- Improve how shipping costs and different currencies are displayed.
- Add user authentication and cloud-based favorite storage.
- Improve error handling and loading indicators.
- Add automated tests.
- Deploy the frontend and backend so users can access the application online.

## Author

**Perpetua Ayogu**

Flatiron School — Software Engineering Program

Project 1: React Application with External API Integration