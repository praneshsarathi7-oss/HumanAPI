from fastapi import APIRouter, HTTPException
from app.database.database import get_connection
import sqlite3
import re

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.post("/register")
def register_user(
    name: str,
    email: str,
    phone: str
):

    phone = phone.strip()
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

    try:

        # -----------------------------------------
        # CHECK EXISTING EMAIL
        # -----------------------------------------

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

            raise HTTPException(
                status_code=409,
                detail="This email address is already registered. Please use another email."
            )


        # -----------------------------------------
        # CHECK EXISTING PHONE
        # -----------------------------------------

        placeholders = ", ".join("?" for _ in phone_candidates)
        cursor.execute(
            f"SELECT id FROM users WHERE phone IN ({placeholders})",
            tuple(phone_candidates)
        )

        existing_phone = cursor.fetchone()

        if existing_phone:

            raise HTTPException(
                status_code=409,
                detail="This mobile number is already registered. Please use another mobile number."
            )


        # -----------------------------------------
        # CREATE NEW USER
        # -----------------------------------------

        cursor.execute(
            """
            INSERT INTO users (
                name,
                email,
                phone
            )
            VALUES (?, ?, ?)
            """,
            (
                name,
                email,
                phone
            )
        )


        connection.commit()


        user_id = cursor.lastrowid


        return {
            "message": "User registered successfully",
            "user_id": user_id,
            "name": name,
            "email": email,
            "phone": phone
        }


    except HTTPException:

        connection.rollback()
        raise


    except sqlite3.IntegrityError as error:

        connection.rollback()

        error_message = str(error)

        if "users.phone" in error_message:

            raise HTTPException(
                status_code=409,
                detail="This mobile number is already registered. Please use another mobile number."
            )

        if "users.email" in error_message:

            raise HTTPException(
                status_code=409,
                detail="This email address is already registered. Please use another email."
            )

        raise HTTPException(
            status_code=400,
            detail="Unable to create the account because the information already exists."
        )


    finally:

        connection.close()