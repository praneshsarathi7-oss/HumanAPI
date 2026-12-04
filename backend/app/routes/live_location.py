from fastapi import APIRouter, HTTPException
from app.database.database import get_connection


router = APIRouter(
    prefix="/live-location",
    tags=["Live Location"]
)


# ============================================================
# UPDATE HELPER LIVE LOCATION
# ============================================================

@router.put("/{request_id}")
def update_helper_location(
    request_id: int,
    latitude: float,
    longitude: float
):

    connection = get_connection()
    cursor = connection.cursor()

    # Find the help request
    cursor.execute(
        """
        SELECT
            id,
            helper_id,
            status
        FROM help_requests
        WHERE id = ?
        """,
        (request_id,)
    )

    request = cursor.fetchone()

    if request is None:
        connection.close()

        raise HTTPException(
            status_code=404,
            detail="Help request not found"
        )

    # A helper must be assigned
    if request["helper_id"] is None:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="No helper assigned to this request"
        )

    # Location tracking is only allowed during active task
    if request["status"] not in ["ACCEPTED", "IN_PROGRESS"]:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Live location is available only for an active task"
        )

    # Validate latitude
    if latitude < -90 or latitude > 90:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Invalid latitude"
        )

    # Validate longitude
    if longitude < -180 or longitude > 180:
        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Invalid longitude"
        )

    # Update helper location
    cursor.execute(
        """
        UPDATE helpers
        SET location = ?
        WHERE id = ?
        """,
        (
            f"{latitude},{longitude}",
            request["helper_id"]
        )
    )

    connection.commit()
    connection.close()

    return {
        "message": "Helper live location updated successfully",
        "request_id": request_id,
        "helper_id": request["helper_id"],
        "latitude": latitude,
        "longitude": longitude
    }


# ============================================================
# GET HELPER LIVE LOCATION
# ============================================================

@router.get("/{request_id}")
def get_helper_location(request_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    # Get request and assigned helper
    cursor.execute(
        """
        SELECT
            hr.id AS request_id,
            hr.helper_id,
            hr.status,
            h.location
        FROM help_requests hr
        LEFT JOIN helpers h
            ON hr.helper_id = h.id
        WHERE hr.id = ?
        """,
        (request_id,)
    )

    result = cursor.fetchone()

    connection.close()

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Help request not found"
        )

    if result["helper_id"] is None:
        raise HTTPException(
            status_code=400,
            detail="No helper assigned to this request"
        )

    if result["location"] is None:
        return {
            "message": "Helper location is not available yet",
            "request_id": request_id,
            "helper_id": result["helper_id"],
            "status": result["status"],
            "location_available": False
        }

    # Convert "latitude,longitude" into numbers
    latitude, longitude = result["location"].split(",")

    return {
        "request_id": result["request_id"],
        "helper_id": result["helper_id"],
        "status": result["status"],
        "location_available": True,
        "latitude": float(latitude),
        "longitude": float(longitude)
    }