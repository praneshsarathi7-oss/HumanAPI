from fastapi import APIRouter, HTTPException
from app.database.database import get_connection


router = APIRouter(
    prefix="/location",
    tags=["Location"]
)


# ============================================================
# SAVE USER LOCATION
# ============================================================

@router.put("/{user_id}")
def update_location(
    user_id: int,
    latitude: float,
    longitude: float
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

    # Check latitude
    if latitude < -90 or latitude > 90:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Invalid latitude"
        )

    # Check longitude
    if longitude < -180 or longitude > 180:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Invalid longitude"
        )

    # Save location
    cursor.execute(
        """
        UPDATE users
        SET location_latitude = ?,
            location_longitude = ?
        WHERE id = ?
        """,
        (
            latitude,
            longitude,
            user_id
        )
    )

    connection.commit()
    connection.close()

    return {
        "message": "Location updated successfully",
        "user_id": user_id,
        "latitude": latitude,
        "longitude": longitude
    }


# ============================================================
# GET USER LOCATION
# ============================================================

@router.get("/{user_id}")
def get_location(user_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            location_latitude,
            location_longitude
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
        "user_id": user["id"],
        "latitude": user["location_latitude"],
        "longitude": user["location_longitude"]
    }