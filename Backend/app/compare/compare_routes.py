from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.db.session import get_connection

router = APIRouter(
    prefix="/compare",
    tags=["Compare"]
)

# ============================
# REQUEST SCHEMA
# ============================
class CompareRequest(BaseModel):
    product_a: str
    product_b: str


# ============================
# COMPARE API
# ============================
@router.post("/")
def compare_products(payload: CompareRequest):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT
            product_id,
            product_name,
            actual_price,
            rating
        FROM products
        WHERE product_id IN (%s, %s)
    """, (payload.product_a, payload.product_b))

    rows = cur.fetchall()
    cur.close()
    conn.close()

    if len(rows) != 2:
        raise HTTPException(
            status_code=404,
            detail="One or both products not found"
        )

    # ----------------------------
    # MAP PRODUCTS
    # ----------------------------
    p1, p2 = rows

    result = {
        "product_a": {
            "id": p1[0],
            "name": p1[1],
            "price": p1[2],
            "rating": p1[3]
        },
        "product_b": {
            "id": p2[0],
            "name": p2[1],
            "price": p2[2],
            "rating": p2[3]
        },
        "winner": None,
        "reasons": []
    }

    score_a = 0
    score_b = 0

    # ----------------------------
    # PRICE COMPARISON
    # ----------------------------
    if p1[2] and p2[2]:
        if p1[2] < p2[2]:
            score_a += 1
            result["reasons"].append(
                f"{p1[1]} is more affordable"
            )
        elif p2[2] < p1[2]:
            score_b += 1
            result["reasons"].append(
                f"{p2[1]} is more affordable"
            )

    # ----------------------------
    # RATING COMPARISON
    # ----------------------------
    if p1[3] and p2[3]:
        if p1[3] > p2[3]:
            score_a += 1
            result["reasons"].append(
                f"{p1[1]} has higher user rating"
            )
        elif p2[3] > p1[3]:
            score_b += 1
            result["reasons"].append(
                f"{p2[1]} has higher user rating"
            )

    # ----------------------------
    # FINAL WINNER
    # ----------------------------
    if score_a > score_b:
        result["winner"] = "product_a"
    elif score_b > score_a:
        result["winner"] = "product_b"
    else:
        result["winner"] = "tie"

    return result
