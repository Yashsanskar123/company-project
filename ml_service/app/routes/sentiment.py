from fastapi import APIRouter
from app.db import get_connection
from app.sentiment import analyze_sentiment

router = APIRouter(prefix="/ml", tags=["Sentiment"])

@router.get("/sentiment-summary/{product_id}")
def sentiment_summary(product_id: str):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT review_content
        FROM reviews
        WHERE product_id = %s
    """, (product_id,))

    rows = cur.fetchall()
    cur.close()
    conn.close()

    if not rows:
        return {
            "count": 0,
            "sentiment": {
                "positive": 0,
                "neutral": 0,
                "negative": 0
            }
        }

    counts = {"positive": 0, "neutral": 0, "negative": 0}

    for (text,) in rows:
        label, _ = analyze_sentiment(text)
        counts[label] += 1

    total = len(rows)

    return {
        "count": total,
        "sentiment": {
            "positive": round(counts["positive"] / total * 100),
            "neutral": round(counts["neutral"] / total * 100),
            "negative": round(counts["negative"] / total * 100)
        }
    }
