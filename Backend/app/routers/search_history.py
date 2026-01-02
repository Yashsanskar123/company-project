from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.db.session import get_connection
from app.auth.auth_utils import get_current_user

router = APIRouter(
    prefix="/search",
    tags=["Search History"]
)

# ===============================
# REQUEST BODY
# ===============================
class SearchHistoryCreate(BaseModel):
    query: str
    mode: str = "normal"


# ===============================
# SAVE SEARCH HISTORY
# ===============================
@router.post("/history")
def save_search_history(
    data: SearchHistoryCreate,
    current_user=Depends(get_current_user)
):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        INSERT INTO search_history (user_id, query, mode)
        VALUES (%s, %s, %s)
        """,
        (
            current_user["user_id"],  # ✅ NOW CONSISTENT
            data.query,
            data.mode
        )
    )

    conn.commit()
    cur.close()
    conn.close()

    return {"message": "Search saved"}
