from fastapi import APIRouter, HTTPException
from app.database.database import get_connection

router = APIRouter(
    prefix="/close-request",
    tags=["Close Request"]
)


@router.post("/{request_id}/close")
def close_request(request_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    # Find the help request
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

    # Request must be confirmed first
    if request["status"] != "CONFIRMED":
        connection.close()
        raise HTTPException(
            status_code=400,
            detail=f"Request cannot be closed from status {request['status']}"
        )

    # Close the request
    cursor.execute(
        """
        UPDATE help_requests
        SET status = 'CLOSED',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (request_id,)
    )

    # Make the helper available again
    if request["helper_id"] is not None:
        cursor.execute(
            """
            UPDATE helpers
            SET availability = 'available',
                completed_tasks = completed_tasks + 1
            WHERE id = ?
            """,
            (request["helper_id"],)
        )

    connection.commit()

    helper_id = request["helper_id"]

    connection.close()

    return {
        "message": "Help request closed successfully",
        "request_id": request_id,
        "helper_id": helper_id,
        "status": "CLOSED"
    }