from fastapi import APIRouter, HTTPException
from app.database.database import get_connection

router = APIRouter(
    prefix="/confirmation",
    tags=["Confirmation"]
)


@router.post("/{request_id}/confirm")
def confirm_request(request_id: int):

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

    # Request must be completed first
    if request["status"] != "COMPLETED":
        connection.close()
        raise HTTPException(
            status_code=400,
            detail=f"Request cannot be confirmed from status {request['status']}"
        )

    # Confirm the request
    cursor.execute(
        """
        UPDATE help_requests
        SET status = 'CONFIRMED',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (request_id,)
    )

    connection.commit()

    helper_id = request["helper_id"]

    connection.close()

    return {
        "message": "Help request confirmed successfully",
        "request_id": request_id,
        "helper_id": helper_id,
        "status": "CONFIRMED"
    }