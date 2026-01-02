from fastapi import APIRouter, Query, HTTPException
import faiss
import pickle
import numpy as np
from sentence_transformers import SentenceTransformer
from app.db.session import get_connection
import os

router = APIRouter(
    prefix="/search",
    tags=["Search"]
)

# =====================================================
# CONFIG + LOAD ARTIFACTS
# =====================================================

FAISS_PATH = os.path.join("ml_artifacts", "faiss.index")
META_PATH = os.path.join("ml_artifacts", "metadata.pkl")

if not os.path.exists(FAISS_PATH):
    raise RuntimeError("FAISS index not found")

if not os.path.exists(META_PATH):
    raise RuntimeError("FAISS metadata not found")

model = SentenceTransformer("all-MiniLM-L6-v2")
index = faiss.read_index(FAISS_PATH)

with open(META_PATH, "rb") as f:
    metadata = pickle.load(f)

# =====================================================
# WHY THIS PRODUCT (EXPLAINABILITY)
# =====================================================

def build_why_reasons(
    query: str,
    price: float,
    rating: float,
    category: str,
    semantic_score: float
):
    reasons = []
    q = query.lower()

    if semantic_score > 0.35:
        reasons.append("Matches your search intent")

    if "cheap" in q or "budget" in q:
        reasons.append("Affordable price compared to similar products")

    if price and price < 10000:
        reasons.append("Low price in this category")

    if rating and rating >= 4:
        reasons.append(f"Highly rated by users ({rating}★)")

    if category:
        reasons.append(f"Popular in {category} category")

    return reasons[:4]

# =====================================================
# 1️⃣ PURE SEMANTIC SEARCH
# =====================================================

@router.get("/semantic", operation_id="semantic_search")
def semantic_search(
    q: str = Query(..., min_length=2),
    limit: int = 10
):
    try:
        query_vec = model.encode([q]).astype("float32")
        distances, indices = index.search(query_vec, limit)

        product_ids = []
        for idx in indices[0]:
            if idx < len(metadata):
                product_ids.append(metadata[idx]["product_id"])

        if not product_ids:
            return []

        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                product_id,
                product_name,
                category,
                actual_price,
                rating
            FROM products
            WHERE product_id = ANY(%s)
        """, (product_ids,))

        rows = cur.fetchall()
        cur.close()
        conn.close()

        return [
            {
                "product_id": r[0],
                "product_name": r[1],
                "category": r[2],
                "actual_price": r[3],
                "rating": r[4]
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# =====================================================
# 2️⃣ SEMANTIC + HYBRID RANKING (WITH WHY)
# =====================================================

@router.get("/semantic-hybrid", operation_id="semantic_hybrid_search")
def semantic_hybrid_search(
    q: str = Query(..., min_length=2),
    limit: int = 10
):
    try:
        text = q.lower()
        intent = "normal"

        if "cheap" in text or "budget" in text:
            intent = "cheap"
        elif "premium" in text or "expensive" in text:
            intent = "premium"

        query_vec = model.encode([q]).astype("float32")
        distances, indices = index.search(query_vec, limit * 3)

        candidates = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx < len(metadata):
                candidates.append({
                    "product_id": metadata[idx]["product_id"],
                    "semantic_score": float(1 / (1 + float(dist)))
                })

        if not candidates:
            return []

        product_ids = [c["product_id"] for c in candidates]

        conn = get_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                product_id,
                product_name,
                category,
                actual_price,
                rating
            FROM products
            WHERE product_id = ANY(%s)
        """, (product_ids,))

        rows = cur.fetchall()
        cur.close()
        conn.close()

        results = []

        for r in rows:
            pid, name, cat, price, rating = r

            sem = next(
                c["semantic_score"]
                for c in candidates if c["product_id"] == pid
            )

            rating_score = float((rating or 0) / 5)

            if intent == "cheap":
                price_score = float(1 / (1 + price))
            elif intent == "premium":
                price_score = float(price / 100000)
            else:
                price_score = 0.5

            final_score = float(
                sem * 0.6 +
                rating_score * 0.3 +
                price_score * 0.1
            )

            why = build_why_reasons(
                query=q,
                price=price,
                rating=rating,
                category=cat,
                semantic_score=sem
            )

            results.append({
                "product_id": pid,
                "product_name": name,
                "category": cat,
                "actual_price": float(price),
                "rating": float(rating) if rating else None,
                "score": round(final_score, 4),
                "why": why
            })

        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:limit]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
