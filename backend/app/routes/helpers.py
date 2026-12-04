from fastapi import APIRouter
from app.database.database import get_connection

router = APIRouter(
    prefix="/helpers",
    tags=["Helpers"]
)


@router.post("/register")
def register_helper(
    user_id: int,
    location: str
):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO helpers
        (
            user_id,
            verification_status,
            location,
            availability,
            completed_tasks
        )
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            user_id,
            "pending",
            location,
            "available",
            0
        )
    )

    connection.commit()

    helper_id = cursor.lastrowid

    connection.close()

    return {
        "message": "Helper registered successfully",
        "helper_id": helper_id,
        "user_id": user_id,
        "verification_status": "pending",
        "location": location,
        "availability": "available"
    }


@router.get("/list")
def list_helpers():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            user_id,
            verification_status,
            location,
            availability,
            completed_tasks,
            rating,
            created_at
        FROM helpers
        ORDER BY id DESC
        """
    )

    helpers = [dict(row) for row in cursor.fetchall()]

    connection.close()

    return {
        "count": len(helpers),
        "helpers": helpers
    }