from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.db.session import get_connection

router = APIRouter(
    prefix="/cart",
    tags=["Cart"]
)

# -----------------------------
# In-memory cart (MVP)
# -----------------------------
# Structure:
# { product_id: { product_name, price, quantity } }
CART = {}

# -----------------------------
# Request Schemas
# -----------------------------
class CartItem(BaseModel):
    product_id: str
    quantity: int = 1

# -----------------------------
# ADD TO CART
# -----------------------------
@router.post("/add", operation_id="add_to_cart")
def add_to_cart(item: CartItem):
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT product_name, actual_price
            FROM products
            WHERE product_id = %s;
        """, (item.product_id,))

        row = cur.fetchone()
        cur.close()
        conn.close()

        if row is None:
            raise HTTPException(status_code=404, detail="Product not found")

        product_name, price = row

        if item.product_id in CART:
            CART[item.product_id]["quantity"] += item.quantity
        else:
            CART[item.product_id] = {
                "product_id": item.product_id,
                "product_name": product_name,
                "price": price,
                "quantity": item.quantity
            }

        return {"message": "Added to cart", "cart": CART}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# -----------------------------
# REMOVE FROM CART
# -----------------------------
@router.post("/remove", operation_id="remove_from_cart")
def remove_from_cart(item: CartItem):
    if item.product_id not in CART:
        raise HTTPException(status_code=404, detail="Item not in cart")

    CART[item.product_id]["quantity"] -= item.quantity

    if CART[item.product_id]["quantity"] <= 0:
        del CART[item.product_id]

    return {"message": "Item removed", "cart": CART}


# -----------------------------
# GET CART
# -----------------------------
@router.get("/", operation_id="get_cart")
def get_cart():
    total_amount = sum(
        item["price"] * item["quantity"] for item in CART.values()
    )

    return {
        "items": list(CART.values()),
        "total_items": sum(item["quantity"] for item in CART.values()),
        "total_amount": total_amount
    }
