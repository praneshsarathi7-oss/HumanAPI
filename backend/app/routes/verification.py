from fastapi import APIRouter, HTTPException
from app.database.database import get_connection

router = APIRouter(
    prefix="/verification",
    tags=["Verification"]
)


@router.post("/helper/{helper_id}")
def verify_helper(helper_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    # Check whether helper exists
    cursor.execute(
        """
        SELECT *
        FROM helpers
        WHERE id = ?
        """,
        (helper_id,)
    )

    helper = cursor.fetchone()

    if helper is None:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="Helper not found"
        )

    # Verify the helper
    cursor.execute(
        """
        UPDATE helpers
        SET verification_status = 'verified'
        WHERE id = ?
        """,
        (helper_id,)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Helper verified successfully",
        "helper_id": helper_id,
        "verification_status": "verified"
    }