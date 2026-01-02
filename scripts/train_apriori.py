import psycopg2
import pandas as pd
import json
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules

# ==============================
# DB CONFIG (same as seed script)
# ==============================
DB_CONFIG = {
    "host": "localhost",
    "dbname": "shopping_cart1",
    "user": "postgres",
    "password": "1234",
    "port": 5432
}

# ==============================
# LOAD TRANSACTIONS
# ==============================
def load_transactions():
    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    cur.execute("""
        SELECT product_ids
        FROM ml_transactions
        WHERE source = 'synthetic';
    """)

    rows = cur.fetchall()
    cur.close()
    conn.close()

    # Convert to list of lists
    return [list(row[0]) for row in rows]


# ==============================
# TRAIN APRIORI MODEL
# ==============================
def train_apriori(transactions):
    te = TransactionEncoder()
    te_ary = te.fit(transactions).transform(transactions)
    df = pd.DataFrame(te_ary, columns=te.columns_)

    # Frequent itemsets
    frequent_itemsets = apriori(
        df,
        min_support=0.02,
        use_colnames=True
    )

    # Association rules
    rules = association_rules(
        frequent_itemsets,
        metric="confidence",
        min_threshold=0.3
    )

    return rules


# ==============================
# BUILD FBT RULES
# ==============================
def build_fbt_rules(rules_df):
    fbt = {}

    for _, row in rules_df.iterrows():
        antecedents = list(row["antecedents"])
        consequents = list(row["consequents"])
        confidence = round(row["confidence"], 2)
        lift = round(row["lift"], 2)

        if len(antecedents) == 1:
            product = antecedents[0]

            if product not in fbt:
                fbt[product] = []

            for c in consequents:
                fbt[product].append({
                    "product_id": c,
                    "confidence": confidence,
                    "lift": lift
                })

    # Sort by confidence
    for product in fbt:
        fbt[product] = sorted(
            fbt[product],
            key=lambda x: x["confidence"],
            reverse=True
        )[:3]

    return fbt


# ==============================
# SAVE MODEL OUTPUT
# ==============================
def save_rules(fbt_rules):
    with open("ml_artifacts/fbt_rules.json", "w") as f:
        json.dump(fbt_rules, f, indent=2)

    print("✅ Apriori model trained & rules saved successfully.")


# ==============================
# MAIN
# ==============================
if __name__ == "__main__":
    transactions = load_transactions()
    print(f"Loaded {len(transactions)} transactions")

    rules_df = train_apriori(transactions)
    fbt_rules = build_fbt_rules(rules_df)

    save_rules(fbt_rules)
