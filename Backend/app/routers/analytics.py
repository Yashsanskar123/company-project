from fastapi import APIRouter, HTTPException
from app.db.session import get_connection

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

@router.get("/category-stats")
def get_category_stats():
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                category_id,
                category_name,
                total_products,
                avg_price,
                avg_rating
            FROM category_stats
            ORDER BY total_products DESC;
        """)

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return [
            {
                "category_id": r[0],
                "category_name": r[1],
                "total_products": r[2],
                "avg_price": r[3],
                "avg_rating": r[4]
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/overview", operation_id="analytics_overview")
def analytics_overview():
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                COUNT(*) AS total_orders,
                COALESCE(SUM(total_amount), 0) AS total_revenue,
                COALESCE(AVG(total_amount), 0) AS avg_order_value
            FROM orders;
        """)

        row = cur.fetchone()
        cur.close()
        conn.close()

        return {
            "total_orders": row[0],
            "total_revenue": float(row[1]),
            "average_order_value": round(float(row[2]), 2)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get(
    "/category-performance",
    operation_id="analytics_category_performance"
)
def category_performance():
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                c.category_id,
                c.category_name,
                COUNT(p.product_id) AS total_products,
                COALESCE(AVG(p.actual_price), 0) AS avg_price,
                COALESCE(AVG(p.rating), 0) AS avg_rating
            FROM categories c
            LEFT JOIN products p
                ON p.category_id = c.category_id
            GROUP BY c.category_id, c.category_name
            ORDER BY total_products DESC;
        """)

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return [
            {
                "category_id": r[0],
                "category_name": r[1],
                "total_products": r[2],
                "average_price": round(float(r[3]), 2),
                "average_rating": round(float(r[4]), 2)
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get(
    "/product-quality",
    operation_id="analytics_product_quality"
)
def product_quality():
    try:
        conn = get_connection()
        cur = conn.cursor()

        # High rated products
        cur.execute("""
            SELECT
                product_id,
                product_name,
                category,
                actual_price,
                rating,
                rating_count
            FROM products
            WHERE rating >= 4
            ORDER BY rating DESC, rating_count DESC
            LIMIT 20;
        """)
        high_rated = cur.fetchall()

        # Low rated products
        cur.execute("""
            SELECT
                product_id,
                product_name,
                category,
                actual_price,
                rating,
                rating_count
            FROM products
            WHERE rating < 3
            ORDER BY rating ASC, rating_count DESC
            LIMIT 20;
        """)
        low_rated = cur.fetchall()

        cur.close()
        conn.close()

        return {
            "high_rated_products": [
                {
                    "product_id": r[0],
                    "product_name": r[1],
                    "category": r[2],
                    "price": r[3],
                    "rating": r[4],
                    "rating_count": r[5]
                }
                for r in high_rated
            ],
            "low_rated_products": [
                {
                    "product_id": r[0],
                    "product_name": r[1],
                    "category": r[2],
                    "price": r[3],
                    "rating": r[4],
                    "rating_count": r[5]
                }
                for r in low_rated
            ]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get(
    "/order-trends",
    operation_id="analytics_order_trends"
)
def order_trends():
    try:
        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                DATE(created_at) AS order_date,
                COUNT(*) AS total_orders,
                SUM(total_amount) AS total_revenue
            FROM orders
            GROUP BY DATE(created_at)
            ORDER BY order_date;
        """)

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return [
            {
                "date": r[0],
                "total_orders": r[1],
                "total_revenue": float(r[2])
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
