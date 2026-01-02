from fastapi import APIRouter
from pydantic import BaseModel
from app.db.session import get_connection

router = APIRouter()

class ContactRequest(BaseModel):
    name: str
    email: str
    message: str

@router.post("/contact")
def submit_contact(data: ContactRequest):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        INSERT INTO contact_messages (name, email, message)
        VALUES (%s, %s, %s)
        """,
        (data.name, data.email, data.message)
    )

    conn.commit()
    cur.close()
    conn.close()

    return {"message": "Contact message submitted successfully"}
