from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from uuid import uuid4

from app.db.session import get_connection
from app.auth.auth_utils import get_current_user
from app.services.fake_review_detector import detect_fake_review

router = APIRouter(
    prefix="/products",
    tags=["Reviews"]
)

# =====================================================
# INTERNAL HELPER
# raw_amazon_data → clean reviews table rows
# =====================================================

def normalize_raw_amazon_review(raw_row):
    """
    raw_row format:
    (product_id, user_name, review_content, rating)
    """
    product_id = raw_row[0]
    raw_users = raw_row[1] or ""
    content = raw_row[2] or ""
    rating = raw_row[3] or 4

    users = [u.strip() for u in raw_users.split(",") if u.strip()]
    if not users:
        users = ["Amazon Customer"]

    normalized = []
    for user in users:
        normalized.append({
            "review_id": str(uuid4()),
            "product_id": product_id,
            "user_name": user,
            "rating": rating,
            "review_content": content
        })

    return normalized


# =====================================================
# GET PRODUCT REVIEWS (FINAL + FAKE DETECTION SAFE)
# =====================================================

@router.get(
    "/{product_id}/reviews",
    operation_id="get_product_reviews"
)
def get_product_reviews(product_id: str):
    try:
        conn = get_connection()
        cur = conn.cursor()

        # 1️⃣ Fetch existing reviews
        cur.execute("""
            SELECT
                r.review_id,
                r.user_name,
                r.rating,
                r.review_content,
                rf.is_fake,
                rf.fake_score,
                rf.reason
            FROM reviews r
            LEFT JOIN review_flags rf
              ON r.review_id = rf.review_id
            WHERE r.product_id = %s
            ORDER BY r.review_id DESC;
        """, (product_id,))

        rows = cur.fetchall()

        # 2️⃣ Fallback to raw_amazon_data if reviews < 2
        if len(rows) < 2:
            cur.execute("""
                SELECT
                    product_id,
                    user_name,
                    review_content,
                    rating
                FROM raw_amazon_data
                WHERE product_id = %s
                LIMIT 1;
            """, (product_id,))

            raw = cur.fetchone()

            if raw:
                normalized_reviews = normalize_raw_amazon_review(raw)

                for r in normalized_reviews:
                    cur.execute("""
                        INSERT INTO reviews
                        (review_id, product_id, user_name, rating, review_content)
                        VALUES (%s, %s, %s, %s, %s)
                        ON CONFLICT DO NOTHING;
                    """, (
                        r["review_id"],
                        r["product_id"],
                        r["user_name"],
                        r["rating"],
                        r["review_content"]
                    ))

                conn.commit()

                # Re-fetch after insert
                cur.execute("""
                    SELECT
                        r.review_id,
                        r.user_name,
                        r.rating,
                        r.review_content,
                        rf.is_fake,
                        rf.fake_score,
                        rf.reason
                    FROM reviews r
                    LEFT JOIN review_flags rf
                      ON r.review_id = rf.review_id
                    WHERE r.product_id = %s
                    ORDER BY r.review_id DESC;
                """, (product_id,))

                rows = cur.fetchall()

        # 3️⃣ Build response + fake detection
        reviews = []

        for r in rows:
            review_id = r[0]
            user_name = r[1] or "Anonymous"
            rating = r[2]
            text = r[3] or ""

            is_fake = r[4]
            fake_score = r[5]
            reason = r[6]

            # 🔥 Run ML only if not already flagged
            if is_fake is None:
                result = detect_fake_review(text)

                # ✅ CRITICAL SAFETY CASTS (nothing breaks)
                is_fake_py = bool(result["is_fake"])
                fake_score_py = float(result["score"])
                reason_py = str(result["reason"])

                cur.execute("""
                    INSERT INTO review_flags
                    (review_id, is_fake, fake_score, reason, model_version)
                    VALUES (%s, %s, %s, %s, %s)
                    ON CONFLICT (review_id) DO NOTHING;
                """, (
                    review_id,
                    is_fake_py,
                    fake_score_py,
                    reason_py,
                    "v1-logreg"
                ))

                is_fake = is_fake_py
                fake_score = fake_score_py
                reason = reason_py

            reviews.append({
                "review_id": review_id,
                "user": user_name,
                "rating": rating,
                "text": text,

                # 🔍 Fake review metadata
                "is_fake": is_fake,
                "fake_score": fake_score,
                "reason": reason
            })

        conn.commit()
        cur.close()
        conn.close()

        avg_rating = (
            sum(r["rating"] for r in reviews) / len(reviews)
            if reviews else 0
        )

        return {
            "rating": round(avg_rating, 1),
            "count": len(reviews),
            "reviews": reviews
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =====================================================
# POST REVIEW (UNCHANGED – SAFE)
# =====================================================

class ReviewCreate(BaseModel):
    product_id: str
    order_id: int
    rating: float
    review_title: str | None = None
    review_content: str | None = None


@router.post(
    "/reviews",
    operation_id="create_review"
)
def create_review(
    data: ReviewCreate,
    current_user = Depends(get_current_user)
):
    conn = get_connection()
    cur = conn.cursor()

    # 1️⃣ Check order belongs to user & delivered
    cur.execute(
        """
        SELECT status FROM orders
        WHERE order_id = %s AND user_id = %s
        """,
        (data.order_id, current_user["user_id"])
    )
    order = cur.fetchone()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order[0] != "DELIVERED":
        raise HTTPException(
            status_code=400,
            detail="Review allowed only after delivery"
        )

    # 2️⃣ Check product exists in order
    cur.execute(
        """
        SELECT 1 FROM order_items
        WHERE order_id = %s AND product_id = %s
        """,
        (data.order_id, data.product_id)
    )

    if not cur.fetchone():
        raise HTTPException(
            status_code=400,
            detail="Product not part of this order"
        )

    # 3️⃣ Insert review
    try:
        cur.execute(
            """
            INSERT INTO reviews
            (review_id, product_id, user_id, user_name,
             rating, review_title, review_content, order_id)
            VALUES (gen_random_uuid()::text, %s, %s, %s,
                    %s, %s, %s, %s)
            """,
            (
                data.product_id,
                current_user["user_id"],
                current_user["name"],
                data.rating,
                data.review_title,
                data.review_content,
                data.order_id
            )
        )
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Review already submitted"
        )

    # 4️⃣ Update product rating
    cur.execute(
        """
        UPDATE products
        SET rating =
            ((rating * rating_count) + %s) / (rating_count + 1),
            rating_count = rating_count + 1
        WHERE product_id = %s
        """,
        (data.rating, data.product_id)
    )

    conn.commit()
    cur.close()
    conn.close()

    return {"message": "Review submitted successfully"}
