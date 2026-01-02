from fastapi import APIRouter, HTTPException
from app.routers.cart import CART
from app.db.session import get_connection

router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)

# -----------------------------
# PLACE ORDER
# -----------------------------
@router.post("/", operation_id="place_order")
def place_order():
    if not CART:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total_items = sum(item["quantity"] for item in CART.values())
    total_amount = sum(
        item["price"] * item["quantity"] for item in CART.values()
    )

    conn = get_connection()
    cur = conn.cursor()

    # 1️⃣ Insert order
    cur.execute("""
        INSERT INTO orders (total_items, total_amount)
        VALUES (%s, %s)
        RETURNING order_id, created_at;
    """, (total_items, total_amount))

    order_id, created_at = cur.fetchone()

    # 2️⃣ Insert order items
    for item in CART.values():
        cur.execute("""
            INSERT INTO order_items (
                order_id,
                product_id,
                product_name,
                price,
                quantity
            )
            VALUES (%s, %s, %s, %s, %s);
        """, (
            order_id,
            item["product_id"],
            item["product_name"],
            item["price"],
            item["quantity"]
        ))

    conn.commit()
    cur.close()
    conn.close()

    order_summary = {
        "order_id": order_id,
        "created_at": created_at,
        "total_items": total_items,
        "total_amount": total_amount,
        "items": list(CART.values()),
        "message": "Order placed successfully"
    }

    CART.clear()
    return order_summary

@router.get("/{order_id}", operation_id="get_order_detail")
def get_order_detail(order_id: int):
    conn = get_connection()
    cur = conn.cursor()

    # 1️⃣ Get order info
    cur.execute("""
        SELECT
            order_id,
            total_items,
            total_amount,
            created_at,
            status
        FROM orders
        WHERE order_id = %s;
    """, (order_id,))

    order = cur.fetchone()

    if not order:
        cur.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")

    # 2️⃣ Get order items
    cur.execute("""
        SELECT
            product_id,
            product_name,
            price,
            quantity
        FROM order_items
        WHERE order_id = %s;
    """, (order_id,))

    items = cur.fetchall()
    cur.close()
    conn.close()

    return {
        "order_id": order[0],
        "total_items": order[1],
        "total_amount": order[2],
        "created_at": order[3],
        "status": order[4],
        "items": [
            {
                "product_id": i[0],
                "product_name": i[1],
                "price": i[2],
                "quantity": i[3]
            }
            for i in items
        ]
    }
