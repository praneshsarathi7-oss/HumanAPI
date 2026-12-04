from fastapi import APIRouter
from app.database.database import get_connection

router = APIRouter(
    prefix="/history",
    tags=["Request History"]
)


@router.get("/user/{user_id}")
def get_user_history(user_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            requester_id,
            receiver_id,
            description,
            category,
            urgency,
            location,
            status,
            fulfillment_type,
            helper_id,
            created_at,
            updated_at,
            completed_at
        FROM help_requests
        WHERE requester_id = ?
        ORDER BY id DESC
        """,
        (user_id,)
    )

    requests = [dict(row) for row in cursor.fetchall()]

    connection.close()

    return {
        "user_id": user_id,
        "count": len(requests),
        "requests": requests
    }