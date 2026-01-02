import json

with open("ml_artifacts/fbt_rules.json") as f:
    data = json.load(f)

print("B07JF9B592 exists:", "B07JF9B592" in data)
print("B076B8G5D8 exists:", "B076B8G5D8" in data)

print("\nFirst 10 keys:")
for k in list(data.keys())[:10]:
    print(k)
