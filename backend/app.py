import os
import datetime
from functools import wraps

import jwt
import pymysql
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

load_dotenv()

app = Flask(__name__)
CORS(app)
JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret-change-me")


def get_db():
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "food_delivery"),
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=False,
    )


def clean(rows):
    """Convert Decimal/datetime values so jsonify can handle them."""
    def fix(v):
        if hasattr(v, "isoformat"):
            return v.isoformat()
        if v.__class__.__name__ == "Decimal":
            return float(v)
        return v
    if isinstance(rows, dict):
        return {k: fix(v) for k, v in rows.items()}
    return [{k: fix(v) for k, v in r.items()} for r in rows]


def auth_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify(error="Missing token"), 401
        try:
            payload = jwt.decode(header[7:], JWT_SECRET, algorithms=["HS256"])
        except jwt.InvalidTokenError:
            return jsonify(error="Invalid or expired token"), 401
        request.user_id = payload["user_id"]
        return fn(*args, **kwargs)
    return wrapper


# ---------- Auth ----------
@app.post("/api/register")
def register():
    d = request.get_json(force=True)
    name, email, password = d.get("name"), d.get("email"), d.get("password")
    if not (name and email and password):
        return jsonify(error="name, email and password are required"), 400
    db = get_db()
    try:
        with db.cursor() as c:
            c.execute("SELECT id FROM users WHERE email=%s", (email,))
            if c.fetchone():
                return jsonify(error="Email already registered"), 409
            c.execute(
                "INSERT INTO users (name,email,password_hash,phone,address) VALUES (%s,%s,%s,%s,%s)",
                (name, email, generate_password_hash(password), d.get("phone"), d.get("address")),
            )
        db.commit()
        return jsonify(message="Registered successfully"), 201
    finally:
        db.close()


@app.post("/api/login")
def login():
    d = request.get_json(force=True)
    db = get_db()
    try:
        with db.cursor() as c:
            c.execute("SELECT * FROM users WHERE email=%s", (d.get("email"),))
            user = c.fetchone()
        if not user or not check_password_hash(user["password_hash"], d.get("password", "")):
            return jsonify(error="Invalid email or password"), 401
        token = jwt.encode(
            {
                "user_id": user["id"],
                "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=1),
            },
            JWT_SECRET,
            algorithm="HS256",
        )
        return jsonify(token=token, user={"id": user["id"], "name": user["name"], "address": user["address"]})
    finally:
        db.close()


# ---------- Restaurants & menu ----------
@app.get("/api/restaurants")
def restaurants():
    db = get_db()
    try:
        with db.cursor() as c:
            c.execute("SELECT * FROM restaurants ORDER BY rating DESC")
            return jsonify(clean(c.fetchall()))
    finally:
        db.close()


@app.get("/api/restaurants/<int:rid>/menu")
def menu(rid):
    db = get_db()
    try:
        with db.cursor() as c:
            c.execute("SELECT * FROM restaurants WHERE id=%s", (rid,))
            r = c.fetchone()
            if not r:
                return jsonify(error="Restaurant not found"), 404
            c.execute("SELECT * FROM menu_items WHERE restaurant_id=%s", (rid,))
            return jsonify(restaurant=clean(r), items=clean(c.fetchall()))
    finally:
        db.close()


# ---------- Orders ----------
@app.post("/api/orders")
@auth_required
def place_order():
    d = request.get_json(force=True)
    items = d.get("items", [])  # [{menu_item_id, quantity}]
    address = d.get("address")
    if not items or not address:
        return jsonify(error="items and address are required"), 400

    db = get_db()
    try:
        with db.cursor() as c:
            total, lines, restaurant_id = 0, [], None
            for it in items:
                qty = int(it["quantity"])
                if qty < 1:
                    return jsonify(error="Invalid quantity"), 400
                c.execute("SELECT id, restaurant_id, price FROM menu_items WHERE id=%s", (it["menu_item_id"],))
                m = c.fetchone()
                if not m:
                    return jsonify(error=f"Menu item {it['menu_item_id']} not found"), 404
                if restaurant_id is None:
                    restaurant_id = m["restaurant_id"]
                elif restaurant_id != m["restaurant_id"]:
                    return jsonify(error="All items must be from one restaurant"), 400
                total += float(m["price"]) * qty  # price comes from DB, not the client
                lines.append((m["id"], qty, m["price"]))

            c.execute(
                "INSERT INTO orders (user_id, restaurant_id, total, address) VALUES (%s,%s,%s,%s)",
                (request.user_id, restaurant_id, total, address),
            )
            order_id = c.lastrowid
            for mid, qty, price in lines:
                c.execute(
                    "INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (%s,%s,%s,%s)",
                    (order_id, mid, qty, price),
                )
        db.commit()
        return jsonify(order_id=order_id, total=total), 201
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


@app.get("/api/orders")
@auth_required
def my_orders():
    db = get_db()
    try:
        with db.cursor() as c:
            c.execute(
                """SELECT o.*, r.name AS restaurant_name FROM orders o
                   JOIN restaurants r ON r.id=o.restaurant_id
                   WHERE o.user_id=%s ORDER BY o.created_at DESC""",
                (request.user_id,),
            )
            orders = clean(c.fetchall())
            for o in orders:
                c.execute(
                    """SELECT oi.quantity, oi.price, m.name FROM order_items oi
                       JOIN menu_items m ON m.id=oi.menu_item_id WHERE oi.order_id=%s""",
                    (o["id"],),
                )
                o["items"] = clean(c.fetchall())
            return jsonify(orders)
    finally:
        db.close()


@app.post("/api/orders/<int:oid>/cancel")
@auth_required
def cancel_order(oid):
    db = get_db()
    try:
        with db.cursor() as c:
            n = c.execute(
                "UPDATE orders SET status='CANCELLED' WHERE id=%s AND user_id=%s AND status='PLACED'",
                (oid, request.user_id),
            )
        db.commit()
        if not n:
            return jsonify(error="Order not found or can no longer be cancelled"), 400
        return jsonify(message="Order cancelled")
    finally:
        db.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)
