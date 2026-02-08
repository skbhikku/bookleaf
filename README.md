#  Book Royalty Backend API

##  Tech Stack

* **Node.js + Express.js (ES6 modules)** for building a simple, fast REST API.
* **JSON file storage** used instead of a database to keep the project lightweight and easy to test.
* **CORS middleware** enabled to allow requests from any frontend/testing tool.

##  Assumptions

* Data is stored locally in `data.json` (no database required).
* Earnings are calculated dynamically from book sales.
* Withdrawals are stored with status `pending`.
* Minimum withdrawal amount is ₹500.
* Authors cannot withdraw more than their current balance.
* Dates are stored in ISO format and sorted newest first.

##  API Endpoints

* GET `/authors` → list authors with earnings & balance
* GET `/authors/:id` → author details + books + royalties
* GET `/authors/:id/sales` → sales history
* GET `/authors/:id/withdrawals` → withdrawal history
* POST `/withdrawals` → create withdrawal request

## ▶️ Run Locally

```bash
npm install
npm start
```

Server runs at:

```
http://localhost:5000
```

## ⏱ Time Spent

Approximately **5–6 hours** including:

* Project setup
* API implementation
* Business logic
* Documentation

---

✅ Built for learning/demo purposes. Easily extendable to MongoDB or SQL later.
