from fastapi import APIRouter, Query
from app.db.session import get_connection

router = APIRouter(
    prefix="/search",
    tags=["Search"]
)

@router.get("/autocomplete")
def autocomplete(q: str = Query(..., min_length=2), limit: int = 6):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT product_name
        FROM products
        WHERE product_name ILIKE %s
        ORDER BY rating DESC NULLS LAST
        LIMIT %s
    """, (f"{q}%", limit))

    rows = cur.fetchall()
    cur.close()
    conn.close()

    # 🔥 CLEAN SHORT TITLES
    suggestions = []
    for r in rows:
        title = r[0]

        # keep only first 6–7 words
        clean = " ".join(title.split()[:7])
        suggestions.append(clean)

    return suggestions
