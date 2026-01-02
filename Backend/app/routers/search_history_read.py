from fastapi import APIRouter, Depends
from app.db.session import get_connection
from app.auth.auth_utils import get_current_user

router = APIRouter(
    prefix="/search",
    tags=["Search History"]
)

@router.get("/history")
def get_search_history(
    limit: int = 10,
    current_user = Depends(get_current_user)
):
    user_id = current_user["user_id"]

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT query, mode, searched_at
        FROM search_history
        WHERE user_id = %s
        ORDER BY searched_at DESC
        LIMIT %s
    """, (user_id, limit))

    rows = cur.fetchall()
    cur.close()
    conn.close()

    return [
        {
            "query": r[0],
            "mode": r[1],
            "searched_at": r[2]
        }
        for r in rows
    ]
