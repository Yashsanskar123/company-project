import faiss
import numpy as np
import pickle
import os
from sentence_transformers import SentenceTransformer
from app.db.session import get_connection

# ==========================
# CONFIG
# ==========================
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

ARTIFACT_DIR = "ml_artifacts"
FAISS_PATH = os.path.join(ARTIFACT_DIR, "faiss.index")
META_PATH = os.path.join(ARTIFACT_DIR, "metadata.pkl")

os.makedirs(ARTIFACT_DIR, exist_ok=True)

# ==========================
# LOAD MODEL
# ==========================
print("🔄 Loading embedding model...")
model = SentenceTransformer(MODEL_NAME)

# ==========================
# FETCH DATA FROM DB
# ==========================
conn = get_connection()
cur = conn.cursor()

cur.execute("""
    SELECT
        product_id,
        product_name,
        category,
        COALESCE(discounted_price, actual_price)
    FROM products
    WHERE product_name IS NOT NULL
""")

rows = cur.fetchall()
cur.close()
conn.close()

texts = []
metadata = []

for r in rows:
    product_id = r[0]
    name = r[1]
    category = r[2]
    price = r[3] or 0

    # --------------------------
    # PRICE SEMANTIC TAGS 🔥
    # --------------------------
    if price <= 15000:
        price_tag = "cheap budget affordable low price"
    elif price <= 30000:
        price_tag = "mid range value for money"
    else:
        price_tag = "premium expensive high end"

    # --------------------------
    # FINAL TEXT FOR EMBEDDING
    # --------------------------
    text = f"{name} {category} {price_tag}"

    texts.append(text)
    metadata.append({
        "product_id": product_id,
        "product_name": name,
        "category": category,
        "price": price
    })

print(f"✅ Loaded {len(texts)} products for FAISS")

if not texts:
    raise RuntimeError("❌ No products found to index")

# ==========================
# CREATE EMBEDDINGS
# ==========================
embeddings = model.encode(
    texts,
    batch_size=64,
    show_progress_bar=True
)

embeddings = np.array(embeddings).astype("float32")

# ==========================
# BUILD FAISS INDEX
# ==========================
dim = embeddings.shape[1]
index = faiss.IndexFlatL2(dim)
index.add(embeddings)

# ==========================
# SAVE ARTIFACTS
# ==========================
faiss.write_index(index, FAISS_PATH)

with open(META_PATH, "wb") as f:
    pickle.dump(metadata, f)

print("🎯 FAISS index + metadata saved successfully")
print(f"📦 Index path: {FAISS_PATH}")
print(f"📦 Metadata path: {META_PATH}")
