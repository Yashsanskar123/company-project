from fastapi import APIRouter, HTTPException
from app.db.session import get_connection

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)

# --------------------------------------------------
# 1️⃣ PRODUCTS BY CATEGORY
# --------------------------------------------------
@router.get(
    "/by-category/{category_id}",
    operation_id="get_products_by_category"
)
def get_products_by_category(
    category_id: int,
    page: int = 1,
    limit: int = 20,
    sort: str = "rating",        # rating | price
    min_price: float = 0,
    max_price: float = 1_000_000,
    min_rating: float = 0
):
    try:
        offset = (page - 1) * limit

        order_by = "rating DESC NULLS LAST"
        if sort == "price":
            order_by = "actual_price ASC NULLS LAST"

        conn = get_connection()
        cur = conn.cursor()

        cur.execute(f"""
            SELECT
                product_id,
                product_name,
                actual_price,
                rating,
                rating_count
            FROM products
            WHERE category_id = %s
              AND actual_price BETWEEN %s AND %s
              AND rating >= %s
            ORDER BY {order_by}
            LIMIT %s OFFSET %s;
        """, (
            category_id,
            min_price,
            max_price,
            min_rating,
            limit,
            offset
        ))

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return {
            "page": page,
            "limit": limit,
            "count": len(rows),
            "products": [
                {
                    "product_id": r[0],
                    "product_name": r[1],
                    "actual_price": r[2],
                    "rating": r[3],
                    "rating_count": r[4]
                }
                for r in rows
            ]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --------------------------------------------------
# 2️⃣ TOP PRODUCTS (BEST SELLERS)
# --------------------------------------------------
@router.get("/top")
def get_top_products():
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                product_id,
                product_name,
                actual_price,
                rating,
                rating_count
            FROM top_products
            LIMIT 20;
        """)

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return [
            {
                "product_id": r[0],
                "product_name": r[1],
                "actual_price": r[2],
                "rating": r[3],
                "rating_count": r[4]
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/{product_id}",
    operation_id="get_product_detail"
)
def get_product_detail(product_id: str):
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                product_id,
                product_name,
                category,
                category_id,
                actual_price,
                discounted_price,
                discount_percentage,
                rating,
                rating_count,
                img_link,
                product_link
            FROM products
            WHERE product_id = %s;
        """, (product_id,))

        row = cur.fetchone()
        cur.close()
        conn.close()

        if row is None:
            raise HTTPException(status_code=404, detail="Product not found")

        return {
            "product_id": row[0],
            "product_name": row[1],
            "category": row[2],
            "category_id": row[3],
            "actual_price": row[4],
            "discounted_price": row[5],
            "discount_percentage": row[6],
            "rating": row[7],
            "rating_count": row[8],
            "img_link": row[9],
            "product_link": row[10]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/by-parent/{parent_name}")
def get_products_by_parent(parent_name: str):
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
              product_id,
              product_name,
              discounted_price,
              actual_price,
              rating,
              img_link
            FROM products
            WHERE
              LOWER(SPLIT_PART(category, '|', 1)) = LOWER(%s)
            LIMIT 50;
        """, (parent_name,))

        rows = cur.fetchall()

        cur.close()
        conn.close()

        return [
            {
                "id": row[0],
                "title": row[1],
                "price": row[2],
                "actual_price": row[3],
                "rating": row[4],
                "image": row[5]
            }
            for row in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))