# FoodieExpress – Food Delivery App

**Stack:** Python (Flask) · MySQL · React.js (Vite)

## Features
- Register / login (JWT, hashed passwords)
- Browse and search restaurants, view menus (veg / non-veg)
- Cart with quantity controls (one restaurant per order)
- Place order (Cash on delivery), view order history, cancel while status is PLACED
- Prices are always read from the database on the server, never trusted from the browser

## Structure
```
food-delivery-app/
├── database/schema.sql      # tables + sample restaurants & menu
├── backend/                 # Flask REST API
│   ├── app.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/                # React app (Vite)
    └── src/ (App, context, api, pages/)
```

## Setup

### 1. Database (MySQL 8)
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env         # Mac/Linux: cp .env.example .env
# edit .env: set DB_PASSWORD and JWT_SECRET
python app.py                  # runs on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                    # opens on http://localhost:5173
```

Register an account, pick a restaurant, add items, and place an order.

## API
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/register | – | create account |
| POST | /api/login | – | get JWT |
| GET | /api/restaurants | – | list restaurants |
| GET | /api/restaurants/:id/menu | – | menu of a restaurant |
| POST | /api/orders | ✔ | place order |
| GET | /api/orders | ✔ | my orders |
| POST | /api/orders/:id/cancel | ✔ | cancel a PLACED order |

## Ideas to extend
Admin panel to update order status, online payment (Razorpay), restaurant/menu management, live order tracking, reviews.
