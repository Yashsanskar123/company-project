import psycopg2
import pandas as pd
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

# =========================
# DB CONNECTION
# =========================
conn = psycopg2.connect(
    dbname="shopping_cart1",
    user="postgres",
    password="1234",
    host="localhost",
    port=5432
)

query = """
SELECT
  review_content,
  seed_fake
FROM reviews
WHERE review_content IS NOT NULL
"""

df = pd.read_sql(query, conn)
conn.close()

# =========================
# CLEAN & PREPARE
# =========================
df = df.dropna()
df["label"] = df["seed_fake"].astype(int)

X = df["review_content"]
y = df["label"]

print("Dataset size:", len(df))
print("Label distribution:")
print(y.value_counts())

# =========================
# TRAIN / TEST SPLIT
# =========================
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# =========================
# TF-IDF VECTORIZER
# =========================
vectorizer = TfidfVectorizer(
    stop_words="english",
    max_features=6000,
    ngram_range=(1, 2)
)

X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec = vectorizer.transform(X_test)

# =========================
# MODEL
# =========================
model = LogisticRegression(
    max_iter=1000,
    class_weight="balanced"
)

model.fit(X_train_vec, y_train)

# =========================
# EVALUATION
# =========================
y_pred = model.predict(X_test_vec)

print("\n📊 Classification Report:\n")
print(classification_report(y_test, y_pred))

# =========================
# SAVE MODEL
# =========================
joblib.dump(model, "fake_review_model.pkl")
joblib.dump(vectorizer, "tfidf.pkl")

print("\n✅ Fake review model trained & saved")
