from fastapi import APIRouter, HTTPException
from app.database.database import get_connection
import random
import re
from datetime import datetime, timedelta


router = APIRouter(
    prefix="/login",
    tags=["Login"]
)

def phone_lookup_values(phone: str):
    phone = phone.strip()
    if re.fullmatch(r"[0-9]{10}", phone):
        return ["+91" + phone, phone]
    if not re.fullmatch(r"\+[1-9][0-9]{6,14}", phone):
        raise HTTPException(
            status_code=400,
            detail="Enter a valid international phone number with country code"
        )
    values = [phone]
    if phone.startswith("+91") and len(phone) == 13:
        values.append(phone[3:])
    return values


# ============================================================
# SEND LOGIN OTP
# ============================================================

@router.post("/send-otp")
def send_login_otp(phone: str):

    phone = phone.strip()
    phone_candidates = phone_lookup_values(phone)

    connection = get_connection()
    cursor = connection.cursor()

    # Find the account
    placeholders = ", ".join("?" for _ in phone_candidates)
    cursor.execute(
        f"SELECT id, name, phone, mobile_verified, email_verified FROM users WHERE phone IN ({placeholders})",
        tuple(phone_candidates)
    )

    user = cursor.fetchone()

    if user is None:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="No account found with this phone number"
        )

    # Account must have verified mobile number
    if user["mobile_verified"] != 1:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Mobile number is not verified"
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
            user["id"]
        )
    )

    connection.commit()
    connection.close()

    # DEVELOPMENT MODE
    # Later this will send the OTP through SMS.
    return {
        "message": "Login OTP generated successfully",
        "user_id": user["id"],
        "name": user["name"],
        "phone": user["phone"],
        "otp": otp,
        "expires_in_minutes": 5
    }


# ============================================================
# VERIFY LOGIN OTP
# ============================================================

@router.post("/verify-otp")
def verify_login_otp(
    phone: str,
    otp: str
):

    phone = phone.strip()
    phone_candidates = phone_lookup_values(phone)
    otp = otp.strip()

    connection = get_connection()
    cursor = connection.cursor()

    # Find account
    placeholders = ", ".join("?" for _ in phone_candidates)
    cursor.execute(
        f"SELECT id, name, phone, mobile_verified, email_verified, mobile_otp, mobile_otp_expires_at FROM users WHERE phone IN ({placeholders})",
        tuple(phone_candidates)
    )

    user = cursor.fetchone()

    if user is None:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="Account not found"
        )

    # Check mobile verification
    if user["mobile_verified"] != 1:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Mobile number is not verified"
        )

    # Check OTP exists
    if user["mobile_otp"] is None:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Please request a login OTP first"
        )

    # Check OTP
    if otp != user["mobile_otp"]:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Invalid login OTP"
        )

    # Check expiry
    expires_at = datetime.fromisoformat(
        user["mobile_otp_expires_at"]
    )

    if datetime.now() > expires_at:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="Login OTP has expired. Please request a new OTP"
        )

    # Remove OTP after successful login
    cursor.execute(
        """
        UPDATE users
        SET mobile_otp = NULL,
            mobile_otp_expires_at = NULL
        WHERE id = ?
        """,
        (user["id"],)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Login successful",
        "user_id": user["id"],
        "name": user["name"],
        "phone": user["phone"],
        "mobile_verified": True,
        "email_verified": bool(user["email_verified"])
    }