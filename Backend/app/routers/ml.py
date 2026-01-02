from fastapi import APIRouter
import json
import os
import psycopg2

router = APIRouter(
    prefix="/ml",
    tags=["ML"]
)

# ==============================
# DB CONFIG (READ-ONLY)
# ==============================
DB_CONFIG = {
    "host": "localhost",
    "dbname": "shopping_cart1",
    "user": "postgres",
    "password": "1234",
    "port": 5432
}

# ==============================
# LOAD ML RULES (ONCE)
# ==============================
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
ML_RULES_PATH = os.path.join(BASE_DIR, "ml_artifacts", "fbt_rules.json")

if os.path.exists(ML_RULES_PATH):
    with open(ML_RULES_PATH, "r") as f:
        FBT_RULES = json.load(f)
else:
    FBT_RULES = {}

print("ML FILE PATH USED:", ML_RULES_PATH)
print("ML FILE EXISTS:", os.path.exists(ML_RULES_PATH))


# ==============================
# HELPER: FETCH PRODUCT DETAILS
# ==============================
def fetch_products_by_ids(product_ids):
    """
    Takes list of product_ids
    Returns rich product objects with price
    """
    if not product_ids:
        return []

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT
            product_id,
            product_name,
            rating,
            img_link,
            discounted_price,
            actual_price
        FROM products
        WHERE product_id = ANY(%s);
    """, (product_ids,))

    rows = cur.fetchall()
    cur.close()
    conn.close()

    products = []
    for row in rows:
        products.append({
            "product_id": row[0],
            "product_name": row[1],
            "rating": row[2],
            "img_link": row[3],
            "discounted_price": row[4],
            "actual_price": row[5]
        })

    return products


# ==============================
# FALLBACK: SAME CATEGORY TOP RATED
# ==============================
def fallback_recommendations(product_id: str):
    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    # 1️⃣ Get category
    cur.execute("""
        SELECT category
        FROM products
        WHERE product_id = %s;
    """, (product_id,))

    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return []

    category = row[0]

    # 2️⃣ Get similar products
    cur.execute("""
        SELECT
            product_id,
            product_name,
            rating,
            img_link,
            discounted_price,
            actual_price
        FROM products
        WHERE category = %s
          AND product_id != %s
        ORDER BY rating DESC NULLS LAST
        LIMIT 3;
    """, (category, product_id))

    rows = cur.fetchall()
    cur.close()
    conn.close()

    return [
        {
            "product_id": r[0],
            "product_name": r[1],
            "rating": r[2],
            "img_link": r[3],
            "discounted_price": r[4],
            "actual_price": r[5]
        }
        for r in rows
    ]


# ==============================
# MAIN API
# ==============================
@router.get("/frequently-bought/{product_id}")
def get_frequently_bought(product_id: str):
    product_id = product_id.upper()

    # 🔥 1️⃣ ML FIRST
    if product_id in FBT_RULES and FBT_RULES[product_id]:
        related_ids = [
            rule["product_id"]
            for rule in FBT_RULES[product_id][:3]
        ]

        items = fetch_products_by_ids(related_ids)

        if items:
            return {
                "source": "ml",
                "items": items
            }

    # 🔁 2️⃣ FALLBACK
    fallback_items = fallback_recommendations(product_id)

    return {
        "source": "fallback",
        "items": fallback_items
    }
