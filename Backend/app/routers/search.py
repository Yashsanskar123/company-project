from fastapi import APIRouter, HTTPException, Query
from app.db.session import get_connection
import re

router = APIRouter(
    prefix="/search",
    tags=["Search"]
)

# ======================================================
# 1️⃣ NORMAL SEARCH (PURANA – UNCHANGED & STABLE)
# ======================================================
@router.get("/", operation_id="search_products")
def search_products(
    q: str = Query(..., min_length=2),
    sort: str = "relevance",
    min_price: float = 0,
    max_price: float = 1_000_000,
    min_rating: float = 0
):
    try:
        conn = get_connection()
        cur = conn.cursor()

        order_by = "rating DESC NULLS LAST"

        if sort == "price_asc":
            order_by = "COALESCE(discounted_price, actual_price) ASC NULLS LAST"
        elif sort == "price_desc":
            order_by = "COALESCE(discounted_price, actual_price) DESC NULLS LAST"
        elif sort == "rating_desc":
            order_by = "rating DESC NULLS LAST"

        cur.execute(f"""
            SELECT
                product_id,
                product_name,
                actual_price,
                discounted_price,
                rating,
                rating_count
            FROM products
            WHERE (
                product_name ILIKE %s
                OR category ILIKE %s
            )
            AND COALESCE(discounted_price, actual_price)
                BETWEEN %s AND %s
            AND rating >= %s
            ORDER BY {order_by}
            LIMIT 50;
        """, (
            f"%{q}%",
            f"%{q}%",
            min_price,
            max_price,
            min_rating
        ))

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return [
            {
                "product_id": r[0],
                "product_name": r[1],
                "actual_price": r[2],
                "discounted_price": r[3],
                "rating": r[4],
                "rating_count": r[5]
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ======================================================
# 2️⃣ SMART SEARCH (FIXED, CLEAN & WORKING)
# ======================================================
@router.get("/smart-search", operation_id="smart_search")
def smart_search(q: str = Query(...)):
    try:
        text = q.lower().strip()

        # Swagger ke "q =" issue ka guard
        if text.startswith("q ="):
            text = text.replace("q =", "").strip()

        min_price = 0
        max_price = 1_000_000
        min_rating = 0

        # -----------------------
        # PRICE: under / below
        # -----------------------
        m = re.search(r'(under|below|less than)\s+(\d+)', text)
        if m:
            max_price = int(m.group(2))
            text = text.replace(m.group(0), '')

        # -----------------------
        # PRICE: above / more
        # -----------------------
        m = re.search(r'(above|more than|greater than)\s+(\d+)', text)
        if m:
            min_price = int(m.group(2))
            text = text.replace(m.group(0), '')

        # -----------------------
        # RATING
        # -----------------------
        m = re.search(r'(\d(\.\d)?)\s*(rating|star)', text)
        if m:
            min_rating = float(m.group(1))
            text = text.replace(m.group(0), '')

        if "top rated" in text:
            min_rating = max(min_rating, 4)

        # -----------------------
        # CLEAN KEYWORD
        # -----------------------
        stop_words = [
            "under", "below", "less", "above", "more",
            "than", "rating", "star", "and", "se",
            "top", "rated", "best"
        ]

        keyword = text

        for w in stop_words:
            keyword = re.sub(rf"\b{w}\b", "", keyword)

        # remove numbers & symbols
        keyword = re.sub(r"\d+", "", keyword)
        keyword = keyword.replace("=", "")

        # normalize spaces
        keyword = re.sub(r'\s+', ' ', keyword).strip()

        # -----------------------
        # DB QUERY (FIXED PLACEHOLDERS)
        # -----------------------
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                product_name,
                brand,
                category,
                actual_price,
                rating
            FROM smart_products
            WHERE
                (
                    product_name ILIKE %s
                    OR category ILIKE %s
                )
                AND actual_price BETWEEN %s AND %s
                AND rating >= %s
            ORDER BY rating DESC
            LIMIT 20;
        """, (
            f"%{keyword}%",
            f"%{keyword}%",
            min_price,
            max_price,
            min_rating
        ))

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return {
            "parsed": {
                "keyword": keyword,
                "min_price": min_price,
                "max_price": max_price,
                "min_rating": min_rating
            },
            "results": [
                {
                    "product_name": r[0],
                    "brand": r[1],
                    "category": r[2],
                    "actual_price": r[3],
                    "rating": r[4]
                }
                for r in rows
            ]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
