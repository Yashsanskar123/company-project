import psycopg2
import pandas as pd

conn = psycopg2.connect(
    dbname="shopping_cart1",
    user="postgres",
    password="YOUR_PASSWORD",
    host="localhost"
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

df = df.dropna()
df["label"] = df["seed_fake"].astype(int)

print(df["label"].value_counts())
df.to_csv("fake_review_training.csv", index=False)

print("✅ Training data created")
