from fastapi import APIRouter, HTTPException
from app.database.database import get_connection

router = APIRouter(
    prefix="/matching",
    tags=["Matching"]
)


@router.post("/find/{request_id}")
def find_helper(request_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    # Get the help request
    cursor.execute(
        """
        SELECT *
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

    # Find an available helper
    cursor.execute(
        """
        SELECT *
        FROM helpers
        WHERE availability = 'available'
        AND verification_status = 'verified'
        ORDER BY completed_tasks ASC
        LIMIT 1
        """
    )

    helper = cursor.fetchone()

    if helper is None:
        connection.close()

        return {
            "message": "No available verified helper found",
            "request_id": request_id,
            "status": "MATCHING"
        }

    # Assign helper to request
    cursor.execute(
        """
        UPDATE help_requests
        SET helper_id = ?,
            status = 'ASSIGNED',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (helper["id"], request_id)
    )

    # Change helper availability
    cursor.execute(
        """
        UPDATE helpers
        SET availability = 'busy'
        WHERE id = ?
        """,
        (helper["id"],)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Helper matched successfully",
        "request_id": request_id,
        "helper_id": helper["id"],
        "helper_user_id": helper["user_id"],
        "helper_location": helper["location"],
        "status": "ASSIGNED"
    }