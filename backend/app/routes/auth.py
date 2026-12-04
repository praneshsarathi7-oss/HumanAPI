from fastapi import APIRouter, HTTPException
from app.database.database import get_connection
import re


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ============================================================
# CREATE ACCOUNT
# ============================================================

@router.post("/register")
def create_account(
    name: str,
    email: str,
    phone: str
):

    # -----------------------------
    # Basic validation
    # -----------------------------

    name = name.strip()
    email = email.strip().lower()
    phone = phone.strip()

    if len(name) < 5:
        raise HTTPException(
            status_code=400,
            detail="Name must contain at least 5 characters"
        )

    if not re.match(r"^[A-Za-z ]+$", name):
        raise HTTPException(
            status_code=400,
            detail="Name can contain only alphabets and spaces"
        )

    if len(email) < 6:
        raise HTTPException(
            status_code=400,
            detail="Email is too short"
        )

    if not re.match(
        r"^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$",
        email
    ):
        raise HTTPException(
            status_code=400,
            detail="Enter a valid lowercase email address"
        )

    if re.fullmatch(r"[0-9]{10}", phone):
        phone = "+91" + phone
    if not re.fullmatch(r"\+[1-9][0-9]{6,14}", phone):
        raise HTTPException(
            status_code=400,
            detail="Enter a valid international phone number with country code"
        )
    phone_candidates = [phone]
    if phone.startswith("+91") and len(phone) == 13:
        phone_candidates.append(phone[3:])

    connection = get_connection()
    cursor = connection.cursor()

    # -----------------------------
    # Check existing email
    # -----------------------------

    cursor.execute(
        """
        SELECT id
        FROM users
        WHERE email = ?
        """,
        (email,)
    )

    existing_email = cursor.fetchone()

    if existing_email:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Email is already registered"
        )

    # -----------------------------
    # Check existing phone
    # -----------------------------

    placeholders = ", ".join("?" for _ in phone_candidates)
    cursor.execute(
        f"SELECT id FROM users WHERE phone IN ({placeholders})",
        tuple(phone_candidates)
    )

    existing_phone = cursor.fetchone()

    if existing_phone:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Phone number is already registered"
        )

    # -----------------------------
    # Create account
    # -----------------------------

    cursor.execute(
        """
        INSERT INTO users
        (
            name,
            email,
            phone,
            role,
            status
        )
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            name,
            email,
            phone,
            "requester",
            "active"
        )
    )

    connection.commit()

    user_id = cursor.lastrowid

    connection.close()

    return {
        "message": "Account created successfully",
        "user_id": user_id,
        "name": name,
        "email": email,
        "phone": phone,
        "role": "requester",
        "status": "active"
    }