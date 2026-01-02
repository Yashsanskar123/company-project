from fastapi import APIRouter, HTTPException
from app.auth.auth_utils import (
    hash_password,
    verify_password,
    create_access_token
)
from app.auth.auth_schemas import UserRegister, UserLogin
from app.db.session import get_db
from fastapi import Depends
from app.auth.auth_utils import decode_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.auth.auth_utils import create_access_token


security = HTTPBearer()
router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)

@router.post("/register")
def register(user: UserRegister):
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT user_id FROM users WHERE email = %s",
        (user.email,)
    )
    if cursor.fetchone():
        raise HTTPException(status_code=400, detail="Email already registered")

    cursor.execute(
        """
        INSERT INTO users (name, email, password_hash)
        VALUES (%s, %s, %s)
        """,
        (user.name, user.email, hash_password(user.password))
    )

    db.commit()
    return {"message": "User registered successfully"}

@router.post("/login")
def login(user: UserLogin):
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        """
        SELECT user_id, password_hash
        FROM users
        WHERE email = %s
        """,
        (user.email,)
    )

    result = cursor.fetchone()
    if not result:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    user_id, password_hash_db = result

    if not verify_password(user.password, password_hash_db):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(user_id)})
    return {"access_token": token}

@router.get("/me")
def get_me(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    # 🔐 safety: remove accidental Bearer
    if token.startswith("Bearer "):
        token = token.replace("Bearer ", "")

    user_id = decode_token(token)

    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        """
        SELECT user_id, name, email, created_at
        FROM users
        WHERE user_id = %s
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # ✅ THIS RETURN WAS MISSING
    return {
        "user_id": user[0],
        "name": user[1],
        "email": user[2],
        "created_at": user[3]
    }
