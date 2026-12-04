from fastapi import APIRouter, HTTPException
from app.database.database import get_connection


router = APIRouter(
    prefix="/profile",
    tags=["User Profile"]
)


# ============================================================
# GET USER PROFILE
# ============================================================

@router.get("/{user_id}")
def get_profile(user_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            name,
            email,
            phone,
            role,
            status,
            mobile_verified,
            email_verified,
            created_at
        FROM users
        WHERE id = ?
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    connection.close()

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "user": dict(user)
    }


# ============================================================
# UPDATE USER PROFILE
# ============================================================

@router.put("/{user_id}")
def update_profile(
    user_id: int,
    name: str,
    email: str,
    phone: str
):

    connection = get_connection()
    cursor = connection.cursor()

    # Check user exists
    cursor.execute(
        """
        SELECT id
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

    # Update profile
    cursor.execute(
        """
        UPDATE users
        SET name = ?,
            email = ?,
            phone = ?
        WHERE id = ?
        """,
        (
            name.strip(),
            email.strip().lower(),
            phone.strip(),
            user_id
        )
    )

    connection.commit()
    connection.close()

    return {
        "message": "Profile updated successfully",
        "user_id": user_id,
        "name": name.strip(),
        "email": email.strip().lower(),
        "phone": phone.strip()
    }