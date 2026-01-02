import psycopg2
import random
from collections import defaultdict
from datetime import datetime

# ==============================
# DB CONFIG
# ==============================
DB_CONFIG = {
    "host": "localhost",
    "dbname": "shopping_cart1",
    "user": "postgres",
    "password": "1234",  # change if needed
    "port": 5432
}

TOTAL_TRANSACTIONS = 300
MAX_ITEMS_PER_BASKET = 3

# ==============================
# FETCH PRODUCTS FROM DB
# ==============================
def fetch_products():
    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT product_id, category
        FROM products
        WHERE category IS NOT NULL;
    """)

    rows = cur.fetchall()
    cur.close()
    conn.close()

    category_map = defaultdict(list)

    for product_id, category in rows:
        category_map[category].append(product_id)

    return category_map


# ==============================
# SEED ML TRANSACTIONS
# ==============================
def seed_ml_transactions():
    category_map = fetch_products()

    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    inserted = 0
    categories = list(category_map.keys())

    for _ in range(TOTAL_TRANSACTIONS):
        category = random.choice(categories)
        products = category_map[category]

        # Skip weak categories
        if len(products) < 2:
            continue

        basket_size = random.randint(2, min(MAX_ITEMS_PER_BASKET, len(products)))
        basket = random.sample(products, basket_size)

        cur.execute("""
            INSERT INTO ml_transactions (product_ids, source, created_at)
            VALUES (%s, %s, %s);
        """, (
            basket,
            "synthetic",
            datetime.utcnow()
        ))

        inserted += 1

    conn.commit()
    cur.close()
    conn.close()

    print(f"✅ Inserted {inserted} ML transactions using REAL product_ids.")


if __name__ == "__main__":
    seed_ml_transactions()
