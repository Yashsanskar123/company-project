from fastapi import APIRouter, Depends, HTTPException, status
from psycopg2.extras import RealDictCursor

from app.orders.orders_schemas import OrderCreate, OrderResponse, OrderOut
from app.db.session import get_connection
from app.auth.auth_utils import decode_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter(prefix="/orders", tags=["Orders"])
security = HTTPBearer()


@router.post("/create", response_model=OrderResponse)
def create_order(
    payload: OrderCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials
    user_id = decode_token(token)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    if not payload.items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order must contain at least one item"
        )

    # 🔢 Calculate totals
    total_items = sum(item.quantity for item in payload.items)
    total_amount = sum(item.price * item.quantity for item in payload.items)

    conn = get_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        # 1️⃣ Insert into orders
        cur.execute(
            """
            INSERT INTO orders (user_id, total_items, total_amount)
            VALUES (%s, %s, %s)
            RETURNING order_id
            """,
            (user_id, total_items, total_amount)
        )
        order_id = cur.fetchone()["order_id"]

        # 2️⃣ Insert order items
        for item in payload.items:
            cur.execute(
                """
                INSERT INTO order_items
                (order_id, product_id, product_name, price, quantity)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    order_id,
                    item.product_id,
                    item.product_name,
                    item.price,
                    item.quantity
                )
            )

        conn.commit()

        return {
            "order_id": order_id,
            "total_items": total_items,
            "total_amount": total_amount
        }

    except Exception as e:
        conn.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Order creation failed: {str(e)}"
        )

    finally:
        cur.close()
        conn.close()

@router.get("/my", response_model=list[OrderOut])
def get_my_orders(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials
    user_id = decode_token(token)

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or sanskar expired token"
        )

    conn = get_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        # 1️⃣ Fetch orders
        cur.execute(
            """
            SELECT order_id, created_at, total_items, total_amount
            FROM orders
            WHERE user_id = %s
            ORDER BY created_at DESC
            """,
            (user_id,)
        )
        orders = cur.fetchall()

        result = []

        # 2️⃣ Fetch items for each order
        for order in orders:
            cur.execute(
                """
                SELECT product_name, price, quantity
                FROM order_items
                WHERE order_id = %s
                """,
                (order["order_id"],)
            )
            items = cur.fetchall()

            result.append({
                "order_id": order["order_id"],
                "created_at": order["created_at"],
                "total_items": order["total_items"],
                "total_amount": float(order["total_amount"]),
                "items": items
            })

        return result

    finally:
        cur.close()
        conn.close()
