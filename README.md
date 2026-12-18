
# StockGuard

**Discover More. Manage Smarter.**

StockGuard is a full-stack productivity application built with **React, Flask, SQLAlchemy, and PostgreSQL**. It helps shoppers research products and small online sellers **manage inventory, record sales, and monitor business performance from one platform**.

**Project:** Flatiron School — Project 2: Productivity Full-Stack Application
**Repository:** https://github.com/Perpetua-Ayogu/stockguard-capstone
**Author:** Perpetua Ayogu

## The Problem

Small online sellers often use different tools to research listings, track inventory, record sales, and estimate profit. That makes it easy to lose track of stock or overlook costs such as shipping and marketplace fees.

StockGuard brings these workflows together. A user can discover a product, save it for later, add it to inventory, record a sale, and review inventory and sales performance without switching between multiple applications.

## Core Features

### Accounts and Access Control

- Register with a username, email address, and password.
- Sign in and out with Flask session-based authentication.
- Check the active session when the React app loads.
- Redirect signed-out visitors away from private pages.
- Restrict private Flask API endpoints to authenticated users.
- Scope inventory, sales, dashboard summaries, and saved reports to the signed-in account.

The backend enforces data ownership; hiding links in React is not a replacement for API authorization.

### Marketplace Discovery and Saved Listings

- Search available listings from **Amazon, eBay, and Alibaba** through SearchApi.io.
- View returned titles, prices, images, and original listing links where available.
- Save listings for later in account-specific browser `localStorage`.
- Use **Import & Customize** to prefill an inventory entry from a marketplace listing.

Marketplace search depends on an API key, provider availability, and available quota. Saved marketplace favorites are stored in the browser, **not** in PostgreSQL; they will not automatically sync between devices.

### Inventory Management — Product CRUD

- **Create:** Add a product with name, SKU, cost, selling price, stock quantity, and low-stock threshold.
- **Read:** View and search inventory by product name or SKU.
- **Update:** Edit product details and stock quantities.
- **Delete:** Remove products without sales history or archive products that must be retained for historical sales.
- See low-stock indicators for items that need restocking.

### Sales Tracking — Sale CRUD

- **Create:** Record a sale linked to an existing inventory product.
- **Read:** View sales history and transaction details.
- **Update:** Correct recorded sale quantities, prices, or fees in Sales History.
- **Delete:** Remove a sale in Sales History and restore its stock quantity.
- Reject sales that exceed available inventory.
- Store the product's unit cost at the time of sale so later cost changes do not rewrite historical profit.
- Save sale records and stock adjustments together in the database.


### Business Dashboard

View the signed-in seller's:

- Total active inventory products.
- Units currently in stock.
- Units sold.
- Sales revenue and estimated profit.
- Products at or below their low-stock thresholds.

**Calculations**

```text
Revenue = Unit Selling Price × Quantity Sold
Product Cost = Unit Cost at Sale × Quantity Sold
Estimated Profit = Revenue - Product Cost - Shipping Cost - Marketplace Fees
```

Estimated profit excludes taxes and other overhead costs not recorded in the application.

### Saved Business Reports

Choose a date range and an optional title to create a private report. Sellers can then:

- Generate a summary for a selected sales date range.
- Save the generated snapshot in PostgreSQL.
- Reopen a saved report without recalculating its original results.
- Delete their own reports.

Reports include **sales for the selected date range** and an **inventory snapshot at report-generation time**; the inventory figures are not historical inventory balances for that date range.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, JavaScript, Vite, React Router, CSS |
| Backend | Python, Flask, Flask-SQLAlchemy, Flask-Migrate |
| Database | PostgreSQL |
| Authentication | Flask sessions and Werkzeug password hashing |
| External marketplace data | SearchApi.io |
| Version control | Git and GitHub |

## Application Architecture

```text
React + Vite (localhost:5173)
          |
          | Fetch requests to /api/*
          v
Flask REST API (localhost:5001)
          |
          +-- Session authentication and authorization
          +-- SQLAlchemy ORM
          |       |
          |       v
          |   PostgreSQL
          |   Users, Products, Sales, SavedReports
          |
          +-- SearchApi.io (optional product discovery)
```

### Data Relationships

- **User → Product:** One user owns many products.
- **Product → Sale:** One product can have many sales.
- **User → SavedReport:** One user owns many saved reports.
- Each Sale is associated with its owner through its Product.

The Product and Sale relationship is used for inventory changes and historical profit calculations. Protected endpoints must filter records to the active user's account.

## Project Structure

```text
stockguard-capstone/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   ├── users.py
│   │   │   ├── product.py
│   │   │   ├── sale.py
│   │   │   └── report.py
│   │   ├── routes/
│   │   │   ├── user.py
│   │   │   ├── products.py
│   │   │   ├── sales.py
│   │   │   ├── dashboard.py
│   │   │   ├── reports.py
│   │   │   ├── reporting.py
│   │   │   └── search.py
│   │   ├── services/
│   │   │   ├── inventory_service.py
│   │   │   └── profit_service.py
│   │   ├── __init__.py
│   │   └── extensions.py
│   ├── migrations/
│   ├── tests/
│   ├── config.py
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```


## Run StockGuard Locally (macOS)

### Prerequisites

- Python 3 and `pip`.
- Node.js 24 and npm.
- PostgreSQL running locally (for example, Postgres.app).
- Git.
- An optional SearchApi.io API key for marketplace searches.

### 1. Clone the repository

```bash
git clone https://github.com/Perpetua-Ayogu/stockguard-capstone.git
cd stockguard-capstone
```

### 2. Create and activate the Python environment

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

### 3. Create the PostgreSQL database

With PostgreSQL running, create the database if it does not exist:

```bash
createdb stockguard
```

If the database already exists, skip this command. **Do not drop an existing database containing your products or sales.**

### 4. Configure environment variables

Create `backend/.env` (never commit it). For a local Postgres.app setup, an example is:

```dotenv
DATABASE_URL=postgresql+psycopg:///stockguard
SECRET_KEY=replace-with-a-strong-random-secret
SEARCHAPI_KEY=
```

Generate a random session secret with:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Put the generated value in `SECRET_KEY`. Your actual SearchApi.io key is optional unless you want marketplace search to work.

### 5. Apply database migrations

```bash
python -m flask --app run:app db current
python -m flask --app run:app db heads
python -m flask --app run:app db upgrade
```

**Migration caution:** Apply migrations only after the corresponding model and route files exist. Back up your database first if you have important existing records. Products created before user accounts were added might need their correct owner assigned; do not assign them to a random user.

### 6. Start Flask

```bash
python run.py
```

The API should be available at `http://127.0.0.1:5001`.

### 7. Start React

Open a separate terminal in the project root:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` (or the address printed by Vite). The Vite proxy sends `/api` requests to Flask on port 5001.

## API Reference

Authentication requires a cookie-backed session for the private endpoints below.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Start a login session |
| GET | `/api/auth/me` | Check current user |
| POST | `/api/auth/logout` | End a session |
| GET | `/api/products` | List the user's products |
| POST | `/api/products` | Create a product |
| GET | `/api/products/:id` | View an owned product |
| PATCH / PUT | `/api/products/:id` | Edit an owned product |
| DELETE | `/api/products/:id` | Delete or archive an owned product |
| POST | `/api/products/:id/increase_quantity` | Increase stock |
| POST | `/api/products/:id/decrease_quantity` | Decrease stock |
| GET | `/api/sales` | List the user's sales |
| POST | `/api/sales` | Record a sale and deduct stock |
| GET | `/api/sales/:id` | View an owned sale |
| PATCH / PUT | `/api/sales/:id` | Edit a sale and reconcile stock |
| DELETE | `/api/sales/:id` | Delete a sale and restore stock |
| GET | `/api/dashboard/summary` | Account-specific business metrics |
| GET | `/api/reports` | List saved reports |
| POST | `/api/reports/generate` | Generate and save a report |
| GET | `/api/reports/:id` | Open a saved report |
| DELETE | `/api/reports/:id` | Delete a saved report |
| GET | `/api/search?q=...&marketplace=amazon` | Search marketplace listings |

### Example: Add a Product

Send an authenticated `POST /api/products` request with JSON like:

```json
{
  "name": "Stainless Steel Tumbler",
  "sku": "SG-TUMBLER-001",
  "cost_price": "12.50",
  "selling_price": "29.99",
  "quantity": 25,
  "low_stock_threshold": 5,
  "marketplace": "eBay"
}
```

The backend determines the owner from the logged-in session. Clients must **not** choose a different `user_id`.

### Example: Record a Sale

Send an authenticated `POST /api/sales` request:

```json
{
  "product_id": 1,
  "quantity_sold": 2,
  "unit_sale_price": "29.99",
  "shipping_cost": "4.00",
  "marketplace_fee": "2.00"
}
```

The product must belong to the signed-in user and have enough stock. On success, the sale and inventory change are committed together.

## Automated checks

From the project root, run the Flask tests in the backend virtual environment.
The tests use a temporary SQLite database for isolation. The application uses PostgreSQL.

```bash
cd backend
source .venv/bin/activate
python -m pytest -q
cd ../frontend
npm run lint
npm run build
```

The tests cover sessions, account isolation, inventory changes, overselling,
sale profits and saved report snapshots. In Sales History, use **Edit** to
correct a sale for an active product. **Delete** asks for confirmation before
restoring stock. Archived products retain their sales history.

## Manual Verification Checklist

These are checks to perform **before claiming the project is fully working**:

- [ ] A new user can sign up and log in.
- [ ] After login, React opens the main application.
- [ ] Refreshing the browser retains a valid login session.
- [ ] Logging out blocks direct access to Inventory, Sales, Saved, and Dashboard.
- [ ] A signed-out request to `/api/products` returns HTTP 401.
- [ ] Seller A cannot view, edit, or delete Seller B's product or sale using its ID.
- [ ] Products can be added, viewed, edited, and deleted or archived.
- [ ] Recording a sale decreases inventory correctly.
- [ ] An insufficient-stock sale fails without changing inventory.
- [ ] Editing or deleting a sale adjusts inventory correctly.
- [ ] Dashboard revenue and profit reflect the signed-in seller's sales.
- [ ] A report can be generated, reopened, and deleted.
- [ ] Invalid form values show helpful error messages.
- [ ] React builds successfully using `npm run build`.
- [ ] `.env`, virtual environments, and database files are not committed.

## Known Limitations and Future Work

- Marketplace search requires a valid SearchApi.io key and quota.
- Marketplace listings may omit prices, descriptions, or images.
- Saved favorites use browser storage rather than database synchronization.
- Imported marketplace prices require seller review and do not automatically update.
- More browser tests, improved responsiveness, and cloud deployment are potential further improvements; deployment is optional for this class project.

## Project 2 Rubric Alignment

StockGuard is designed to demonstrate:

1. **Alignment with project brief:** A productivity tool for product discovery, inventory, sales, and business tracking.
2. **Functionality and authentication:** Relational Product and Sale resources, CRUD operations, Flask sessions, and record ownership.
3. **Code quality and structure:** Reusable React components, Flask Blueprints, SQLAlchemy models, and service modules.
4. **Documentation and Git hygiene:** README setup instructions, API reference, descriptive commits, and ignored environment secrets.
5. **Professionalism:** Clear navigation, helpful form messages, and a polished demonstration of the key workflows.

## Challenges and What I Learned

Building StockGuard helped me connect the frontend and backend into one working flow. I learned how to manage React state, design Flask API endpoints, use SQLAlchemy relationships, validate data, preserve historical sale costs, and handle user sessions. Authentication taught me why hiding pages is not enough: the backend must also check which records belong to each user.

A major area of improvement is making the inventory and sales experience smoother while keeping the data accurate and secure. With more time, I would add more automated coverage, cross-device saved products, inventory exports, and a deployed version of the application.

## Author

**Perpetua Ayogu**
Flatiron School — Software Engineering
GitHub: https://github.com/Perpetua-Ayogu
Repository: https://github.com/Perpetua-Ayogu/stockguard-capstone
