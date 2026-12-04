from fastapi import APIRouter, HTTPException
from app.database.database import get_connection
from datetime import datetime, timedelta
import random


router = APIRouter(
    prefix="/otp",
    tags=["Mobile OTP"]
)


# ============================================================
# GENERATE MOBILE OTP
# ============================================================

@router.post("/send/{user_id}")
def send_mobile_otp(user_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    # Find user
    cursor.execute(
        """
        SELECT id, name, phone, mobile_verified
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
        SET mobile_otp = ?,
            mobile_otp_expires_at = ?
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
    # Later we will connect a real SMS provider.
    return {
        "message": "Mobile OTP generated successfully",
        "user_id": user_id,
        "phone": user["phone"],
        "otp": otp,
        "expires_in_minutes": 5
    }


# ============================================================
# VERIFY MOBILE OTP
# ============================================================

@router.post("/verify/{user_id}")
def verify_mobile_otp(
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
            mobile_otp,
            mobile_otp_expires_at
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

    if user["mobile_otp"] is None:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Please request an OTP first"
        )

    # Check OTP
    if otp != user["mobile_otp"]:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    # Check expiration
    expires_at = datetime.fromisoformat(
        user["mobile_otp_expires_at"]
    )

    if datetime.now() > expires_at:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Please request a new OTP"
        )

    # Mark mobile as verified
    cursor.execute(
        """
        UPDATE users
        SET mobile_verified = 1,
            mobile_otp = NULL,
            mobile_otp_expires_at = NULL
        WHERE id = ?
        """,
        (user_id,)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Mobile number verified successfully",
        "user_id": user_id,
        "mobile_verified": True
    }