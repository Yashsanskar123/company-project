from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.db.session import get_connection
from app.auth.auth_utils import get_current_user   # 🔥 IMPORTANT

router = APIRouter(prefix="/returns", tags=["Returns"])


class ReturnRequest(BaseModel):
    order_id: int
    reason: str
    message: str | None = None


@router.post("/request")
def request_return(
    data: ReturnRequest,
    current_user=Depends(get_current_user)
):
    conn = get_connection()
    cur = conn.cursor()

    user_id = current_user["id"]  # ✅ token se nikla hua user

    # 1️⃣ prevent duplicate return for same order
    cur.execute(
        "SELECT id FROM return_requests WHERE order_id = %s",
        (data.order_id,)
    )
    if cur.fetchone():
        cur.close()
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Return request already submitted for this order"
        )

    # 2️⃣ insert return request
    cur.execute(
        """
        INSERT INTO return_requests (order_id, user_id, reason, message)
        VALUES (%s, %s, %s, %s)
        """,
        (data.order_id, user_id, data.reason, data.message)
    )

    conn.commit()
    cur.close()
    conn.close()

    return {"message": "Return request submitted successfully"}

@router.get("/order/{order_id}")
def get_return_for_order(
    order_id: int,
    current_user=Depends(get_current_user)
):
    conn = get_connection()
    cur = conn.cursor()

    user_id = current_user["id"]

    cur.execute(
        """
        SELECT status, reason, created_at
        FROM return_requests
        WHERE order_id = %s AND user_id = %s
        """,
        (order_id, user_id)
    )

    row = cur.fetchone()

    cur.close()
    conn.close()

    if not row:
        return None

    return {
        "status": row[0],
        "reason": row[1],
        "created_at": row[2]
    }
