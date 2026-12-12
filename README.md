
# StockGuard

### Discover More. Manage Smarter.

StockGuard is a full-stack product discovery, inventory management,
and sales tracking application built with React, Flask, and SQLite.

The application helps small business owners and online resellers
discover products from different marketplaces, organize their
inventory, record sales, and monitor business performance from
one platform.

Instead of switching between multiple tools for product research,
inventory tracking, and sales management, StockGuard brings these
workflows together into a single application.

## Project Overview

StockGuard started as a React application focused on marketplace
product discovery. I later expanded it into a full-stack
application by integrating a Flask REST API, SQLAlchemy models,
and a relational database.

My goal was to build something practical that addresses problems
small online sellers encounter when managing products across
different marketplaces.

With StockGuard, users can:

- Discover products from Amazon, eBay, and Alibaba.
- Save interesting marketplace listings for later.
- Import products into an editable inventory form.
- Add and manage their own products.
- Track inventory quantities and low-stock levels.
- Record sales and associated expenses.
- Monitor revenue and estimated profit.
- View business performance through a dashboard.

## Features

### 1. Marketplace Product Discovery

Users can search for products across supported marketplaces
using a single search interface.

Supported marketplaces:

- Amazon
- eBay
- Alibaba

Marketplace searches are powered by SearchApi.io through
the Flask backend.

Users can view product information such as:

- Product title
- Marketplace
- Listed price
- Product image
- Original marketplace URL
- Minimum order quantity, when available

Search results depend on the information returned by the
marketplace data provider.

### 2. Save Products

Users can save products they are interested in researching
or purchasing later.

Saved products are stored in browser localStorage, allowing
favorites to remain available across page refreshes on
the same browser.

### 3. Import & Customize Products

StockGuard allows users to import available marketplace
product information into their inventory form.

When users click "Import & Customize," the application
opens the Add Product page and prepopulates available fields.

These may include:

- Product name
- Description
- Marketplace
- Product image URL
- Original listing URL
- Suggested selling price
- Generated SKU

Users can edit the information before saving.

Purchase cost and actual inventory quantity must be
confirmed by the user.

This provides a faster product-entry workflow while
allowing sellers to customize their own product records.

### 4. Inventory Management

The inventory management system allows users to:

- Add new products.
- View existing inventory.
- Edit product information.
- Delete products.
- Record purchase costs and selling prices.
- Assign SKUs.
- Track quantities in stock.
- Configure low-stock thresholds.
- Search inventory records.

Inventory data is stored in the application's SQLite
database through Flask and SQLAlchemy.

### 5. Sales Tracking

StockGuard includes a sales management feature for
recording product sales.

Users can:

- Select products from existing inventory.
- Enter quantities sold.
- Set unit selling prices.
- Record shipping costs.
- Record marketplace fees.
- Preview estimated profit.
- View sales history.

The sales workflow is designed to update inventory
quantities when transactions are successfully recorded.

### 6. Revenue and Profit Tracking

StockGuard calculates estimated sales revenue and profit.

Revenue is calculated as:

    Revenue = Unit Selling Price × Quantity Sold

Estimated profit is calculated as:

    Profit = Revenue - Product Cost - Shipping Cost - Marketplace Fees

The application stores the product cost associated
with each sale to support historical profit calculations.

These calculations represent estimated operating profit
before other expenses, taxes, and overhead.

### 7. Business Dashboard

The dashboard gives sellers an overview of their
business activity.

It includes information such as:

- Total products
- Total inventory quantities
- Low-stock products
- Sales revenue
- Estimated profit
- Sales activity

This allows users to review business performance without
manually calculating inventory and sales figures.

## Technology Stack

### Frontend

- React
- JavaScript (ES6+)
- Vite
- React Router
- CSS3
- Fetch API
- React Hooks

### Backend

- Python
- Flask
- RESTful APIs
- SQLAlchemy
- Flask-Migrate

### Database

- SQLite

### External API

- SearchApi.io

### Development Tools

- Git
- GitHub
- Visual Studio Code
- Ubuntu / WSL
- Python Virtual Environment
- npm

## Application Architecture

StockGuard follows a full-stack architecture where
the React frontend communicates with the Flask backend
through HTTP requests.

    React Frontend
          |
          | HTTP / REST API
          v
      Flask Backend
          |
          +---- SQLAlchemy
          |          |
          |          v
          |      SQLite Database
          |
          +---- SearchApi.io
                     |
                     v
              Marketplace Results

The backend handles database operations, product
management, sales processing, dashboard calculations,
and external marketplace search requests.

## Project Structure

    stockguard-capstone/
    |
    |-- backend/
    |   |-- app/
    |   |   |-- models/
    |   |   |   |-- product.py
    |   |   |   |-- sale.py
    |   |   |
    |   |   |-- routes/
    |   |   |   |-- products.py
    |   |   |   |-- sales.py
    |   |   |   |-- dashboard.py
    |   |   |   |-- search.py
    |   |   |
    |   |   |-- services/
    |   |   |   |-- inventory_service.py
    |   |   |   |-- profit_service.py
    |   |   |
    |   |   |-- extensions.py
    |   |   |-- __init__.py
    |   |
    |   |-- config.py
    |   |-- run.py
    |
    |-- frontend/
    |   |-- src/
    |   |   |-- components/
    |   |   |   |-- Search.jsx
    |   |   |   |-- ProductCard.jsx
    |   |   |   |-- ProductList.jsx
    |   |   |   |-- AddProduct.jsx
    |   |   |   |-- EditProduct.jsx
    |   |   |   |-- Inventory.jsx
    |   |   |   |-- Sales.jsx
    |   |   |   |-- Dashboard.jsx
    |   |   |
    |   |   |-- pages/
    |   |   |   |-- Home.jsx
    |   |   |   |-- Saved.jsx
    |   |   |   |-- Explore.jsx
    |   |   |
    |   |   |-- services/
    |   |   |   |-- api.js
    |   |   |
    |   |   |-- App.jsx
    |   |   |-- App.css
    |   |   |-- main.jsx
    |   |
    |   |-- package.json
    |   |-- vite.config.js
    |
    |-- .gitignore
    |-- README.md

## Getting Started

### Prerequisites

Before running StockGuard, install:

- Python 3
- Node.js and npm
- Git
- A SearchApi.io API key for marketplace searches

### 1. Clone the Repository

    git clone git@github.com:Perpetua-Ayogu/stockguard-capstone.git

    cd stockguard-capstone

### 2. Set Up the Python Environment

From the project root:

    python3 -m venv .venv

    source .venv/bin/activate

Install the backend dependencies.

If the repository contains a backend/requirements.txt file:

    pip install -r backend/requirements.txt

### 3. Configure Environment Variables

Create a .env file in the project root.

Add your SearchApi.io API key:

    SEARCHAPI_KEY=your_api_key_here

Never commit your actual API key to GitHub.

The backend must be configured to load this environment
variable before making marketplace search requests.

### 4. Set Up the Database

If database migrations are included in the repository,
apply them from the backend directory:

    cd backend

    flask --app run:app db upgrade

### 5. Start the Flask Backend

From the backend directory:

    python run.py

The backend runs locally on:

    http://127.0.0.1:5000

### 6. Start the React Frontend

Open another terminal.

Navigate to the frontend directory:

    cd frontend

Install dependencies:

    npm install

Start the Vite development server:

    npm run dev

Open the application at:

    http://127.0.0.1:5173

## API Endpoints

StockGuard exposes REST API endpoints for the
application's main features.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | Retrieve inventory products |
| POST | /api/products | Create an inventory product |
| GET | /api/sales | Retrieve sales records |
| POST | /api/sales | Record a new sale |
| GET | /api/dashboard/summary | Retrieve dashboard metrics |
| GET | /api/search | Search marketplace products |

Additional product and sales update or delete routes
are implemented in their respective Flask route modules.

### Example Marketplace Search

    GET /api/search?q=wireless+headphones&marketplace=amazon

The backend sends the request to the configured
marketplace search provider and returns product results
to the React frontend.

## Example User Workflow

1. Open StockGuard.
2. Navigate to Explore Products.
3. Search for products on Amazon, eBay, or Alibaba.
4. Save a listing for future research or select
   Import & Customize.
5. Review and edit the imported product information.
6. Enter purchase cost, selling price, and quantity.
7. Save the product to Inventory.
8. Record a sale when the product is sold.
9. Review updated inventory and business metrics
   on the Dashboard.

## Technical Implementation

### React State Management

I used React Hooks, including useState and useEffect,
to manage component state, API requests, loading
indicators, forms, and user interactions.

### REST API Integration

The frontend communicates with Flask using the Fetch API.

Flask handles application requests, data validation,
database operations, and external API communication.

### Relational Database Design

I used SQLAlchemy models to represent products
and sales.

Sales records reference inventory products through
product IDs.

This supports tracking individual transactions and
their relationship to inventory.

### Inventory and Sales Calculations

The application separates inventory quantities,
selling prices, purchase costs, and transaction fees.

This makes it possible to calculate sales performance
and track the effect of sales on inventory.

### External API Integration

StockGuard uses the backend to communicate with
SearchApi.io rather than exposing the API key
directly in the React frontend.

## Challenges and Lessons Learned

Building StockGuard helped me strengthen my
understanding of full-stack application development.

Some of the challenges I worked through included:

- Integrating external marketplace APIs.
- Handling API responses from different marketplaces.
- Managing React component state.
- Passing information between pages.
- Building reusable components.
- Connecting React to Flask endpoints.
- Designing database models and relationships.
- Handling form validation and API errors.
- Structuring frontend and backend code.
- Tracking inventory and sales information.
- Protecting API credentials through environment variables.

One of the biggest lessons I learned was the importance
of designing the frontend and backend to work together
rather than treating them as separate applications.

## Current Limitations

StockGuard is an evolving capstone project.

Some current limitations include:

- Marketplace search requires a working SearchApi.io key
  and available API quota.
- Not every marketplace result includes a full description.
- Product import uses available listing information;
  it does not continuously synchronize marketplace data.
- Saved favorites use browser localStorage rather
  than user accounts.
- Imported product prices should be reviewed before
  being used as actual selling prices.
- Inventory is not automatically published to external
  marketplaces.

## Future Improvements

Planned enhancements include:

- User registration and authentication.
- Marketplace price and availability monitoring.
- CSV product import and export.
- Advanced sales analytics and charts.
- Inventory reports.
- Product categories and filtering.
- Additional marketplace integrations.
- Improved mobile responsiveness.
- Cloud deployment.
- Automated testing and CI/CD.

## Project Purpose

StockGuard was developed as part of my full-stack
software engineering learning journey at Flatiron School.

The project demonstrates my experience working with
React, JavaScript, Python, Flask, relational databases,
REST APIs, third-party API integration, and Git.

It also reflects my interest in building practical
software that solves real business problems.

## Author

**Perpetua Ayogu**

Software Engineering | Full-Stack Development | DevOps

GitHub: https://github.com/Perpetua-Ayogu

Project Repository:
https://github.com/Perpetua-Ayogu/stockguard-capstone

## License

No license has been specified for this project.
