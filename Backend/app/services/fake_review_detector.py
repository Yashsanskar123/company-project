import joblib
import os

# =====================================================
# PATH SETUP
# =====================================================

BASE_DIR = os.path.dirname(__file__)
ML_DIR = os.path.join(BASE_DIR, "..", "ml")

MODEL_PATH = os.path.join(ML_DIR, "fake_review_model.pkl")
VECT_PATH = os.path.join(ML_DIR, "tfidf.pkl")

# =====================================================
# LOAD MODEL ONCE (FASTAPI STARTUP)
# =====================================================

try:
    model = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECT_PATH)
except Exception as e:
    raise RuntimeError(f"Failed to load fake review ML assets: {e}")


# =====================================================
# FAKE REVIEW DETECTION (SAFE, PYTHON TYPES)
# =====================================================

def detect_fake_review(text: str):
    if not text or not isinstance(text, str) or not text.strip():
        return {
            "is_fake": False,
            "score": 0.0,
            "reason": "Empty review"
        }

    cleaned_text = text.strip()

    # Vectorize
    vec = vectorizer.transform([cleaned_text])

    # Predict
    prob_fake = model.predict_proba(vec)[0][1]   # numpy.float64
    is_fake = prob_fake >= 0.7                   # numpy.bool_

    # Reasoning
    reason = (
        "Generic / low-effort language"
        if is_fake
        else "Looks genuine"
    )

    # ✅ CRITICAL: CAST TO PYTHON TYPES
    return {
        "is_fake": bool(is_fake),          # ✅ Python bool
        "score": float(round(prob_fake, 2)),  # ✅ Python float
        "reason": str(reason)              # ✅ Python str
    }
