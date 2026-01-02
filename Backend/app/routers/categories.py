from fastapi import APIRouter, HTTPException
from app.db.session import get_connection

router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)

# --------------------------------------------------
# EXISTING ENDPOINT (UNCHANGED)
# --------------------------------------------------
@router.get("/")
def get_all_categories():
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT category_id, category_name
            FROM categories
            ORDER BY category_name;
        """)

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return [
            {
                "category_id": row[0],
                "category_name": row[1]
            }
            for row in rows
        ]

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# --------------------------------------------------
# NEW ENDPOINT — PARENT CATEGORIES (FROM PRODUCTS)
# --------------------------------------------------
@router.get("/parents")
def get_parent_categories():
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
              INITCAP(REPLACE(SPLIT_PART(category, '|', 1), '&', ' & ')) AS name,
              COUNT(*) AS count
            FROM products
            GROUP BY name
            ORDER BY count DESC;
        """)

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return [
            {
                "name": row[0],
                "count": row[1]
            }
            for row in rows
        ]

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
