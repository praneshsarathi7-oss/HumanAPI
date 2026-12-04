from fastapi import APIRouter, HTTPException
from app.database.database import get_connection
from datetime import datetime, timedelta
import random


router = APIRouter(
    prefix="/email-otp",
    tags=["Email OTP"]
)


# ============================================================
# GENERATE EMAIL OTP
# ============================================================

@router.post("/send/{user_id}")
def send_email_otp(user_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    # Find user
    cursor.execute(
        """
        SELECT id, name, email
        FROM users
        WHERE id = ?
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    if user is None:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Generate 6-digit OTP
    otp = str(random.randint(100000, 999999))

    # OTP valid for 5 minutes
    expires_at = datetime.now() + timedelta(minutes=5)

    cursor.execute(
        """
        UPDATE users
        SET email_otp = ?,
            email_otp_expires_at = ?
        WHERE id = ?
        """,
        (
            otp,
            expires_at,
            user_id
        )
    )

    connection.commit()
    connection.close()

    # DEVELOPMENT MODE
    # Later we will connect a real email service.
    return {
        "message": "Email OTP generated successfully",
        "user_id": user_id,
        "email": user["email"],
        "otp": otp,
        "expires_in_minutes": 5
    }


# ============================================================
# VERIFY EMAIL OTP
# ============================================================

@router.post("/verify/{user_id}")
def verify_email_otp(
    user_id: int,
    otp: str
):

    connection = get_connection()
    cursor = connection.cursor()

    # Find user's OTP
    cursor.execute(
        """
        SELECT
            id,
            email_otp,
            email_otp_expires_at
        FROM users
        WHERE id = ?
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    if user is None:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user["email_otp"] is None:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Please request an email OTP first"
        )

    # Check OTP
    if otp != user["email_otp"]:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Invalid email OTP"
        )

    # Check expiration
    expires_at = datetime.fromisoformat(
        user["email_otp_expires_at"]
    )

    if datetime.now() > expires_at:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Email OTP has expired. Please request a new OTP"
        )

    # Mark email as verified
    cursor.execute(
        """
        UPDATE users
        SET email_verified = 1,
            email_otp = NULL,
            email_otp_expires_at = NULL
        WHERE id = ?
        """,
        (user_id,)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Email verified successfully",
        "user_id": user_id,
        "email_verified": True
    }