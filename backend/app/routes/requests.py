from fastapi import APIRouter
from app.database.database import get_connection

router = APIRouter(
    prefix="/requests",
    tags=["Help Requests"]
)


@router.post("/create")
def create_help_request(
    requester_id: int,
    receiver_id: int,
    description: str,
    category: str,
    urgency: str,
    location: str
):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO help_requests
        (
            requester_id,
            receiver_id,
            description,
            category,
            urgency,
            location,
            status,
            fulfillment_type
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            requester_id,
            receiver_id,
            description,
            category,
            urgency,
            location,
            "SUBMITTED",
            "Human API Helper"
        )
    )

    connection.commit()

    request_id = cursor.lastrowid

    connection.close()

    return {
        "message": "Help request created successfully",
        "request_id": request_id,
        "status": "SUBMITTED",
        "category": category,
        "urgency": urgency,
        "location": location
    }


@router.get("/{request_id}")
def get_help_request(request_id: int):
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
        WHERE id = ?
        """,
        (request_id,)
    )

    request = cursor.fetchone()

    connection.close()

    if request is None:
        return {
            "message": "Help request not found",
            "request_id": request_id
        }

    return {
        "request": dict(request)
    }