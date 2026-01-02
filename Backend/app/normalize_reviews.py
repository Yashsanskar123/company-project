import psycopg2
from uuid import uuid4

# =====================================================
# DATABASE CONFIG
# =====================================================
DB_CONFIG = {
    "dbname": "shopping_cart1",
    "user": "postgres",
    "password": "1234",     # 👈 apna password yahin
    "host": "localhost",
    "port": 5432
}

# =====================================================
# SAFETY LIMITS
# =====================================================
MAX_REVIEWS_PER_PRODUCT = 5      # ek product max itne clean reviews
MIN_SENTENCE_LENGTH = 25         # chhoti junk lines ignore


# =====================================================
# HELPERS
# =====================================================

def split_users(user_name: str):
    if not user_name:
        return []
    return [u.strip() for u in user_name.split(",") if u.strip()]


def split_sentences(text: str):
    if not text:
        return []

    # normalize quotes
    text = (
        text.replace("“", "")
            .replace("”", "")
            .replace('"', "")
    )

    # break into chunks
    raw_parts = []
    for line in text.split("\n"):
        raw_parts.extend(line.split(","))

    sentences = []
    seen = set()

    for p in raw_parts:
        p = p.strip()

        # ignore junk
        if len(p) < 3:
            continue

        # deduplicate
        key = p.lower()
        if key in seen:
            continue
        seen.add(key)

        sentences.append(p)

    return sentences



def safe_rating(value):
    try:
        val = float(value)
        if 0 < val <= 5:
            return val
    except Exception:
        pass
    return 4.0


# =====================================================
# MAIN CLEANUP LOGIC
# =====================================================

def main():
    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    print("🔍 Finding problematic raw Amazon reviews...")

    # Sirf wahi rows jahan multiple users ek saath hain
    cur.execute("""
        SELECT product_id, user_name, review_content, rating
        FROM raw_amazon_data
        WHERE user_name LIKE '%,%';
    """)

    rows = cur.fetchall()
    print(f"➡ Found {len(rows)} problematic products")

    inserted = 0

    for product_id, user_name, review_content, rating in rows:
        users = split_users(user_name)
        sentences = split_sentences(review_content)

        if not users or not sentences:
            continue

        limit = min(len(users), len(sentences), MAX_REVIEWS_PER_PRODUCT)

        for i in range(limit):
            user = users[i]
            text = sentences[i]

            # 🔒 DUPLICATE PROTECTION
            cur.execute("""
                SELECT 1 FROM reviews
                WHERE product_id = %s
                  AND user_name = %s
                  AND review_content = %s;
            """, (product_id, user, text))

            if cur.fetchone():
                continue

            cur.execute("""
                INSERT INTO reviews
                (review_id, product_id, user_name, rating, review_content)
                VALUES (%s, %s, %s, %s, %s);
            """, (
                str(uuid4()),
                product_id,
                user,
                safe_rating(rating),
                text
            ))

            inserted += 1

        conn.commit()

    cur.close()
    conn.close()

    print("✅ CLEANUP DONE SUCCESSFULLY")
    print(f"🧹 Total new clean reviews inserted: {inserted}")


# =====================================================
# ENTRY POINT
# =====================================================

if __name__ == "__main__":
    main()
