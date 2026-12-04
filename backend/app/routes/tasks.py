from fastapi import APIRouter, HTTPException
from app.database.database import get_connection

router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)


# ============================================================
# ACCEPT TASK
# ============================================================

@router.post("/{request_id}/accept")
def accept_task(request_id: int):

    connection = get_connection()
    cursor = connection.cursor()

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

    if request["helper_id"] is None:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="No helper has been assigned to this request"
        )

    if request["status"] != "ASSIGNED":
        connection.close()
        raise HTTPException(
            status_code=400,
            detail=f"Request cannot be accepted from status {request['status']}"
        )

    cursor.execute(
        """
        UPDATE help_requests
        SET status = 'ACCEPTED',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (request_id,)
    )

    connection.commit()

    helper_id = request["helper_id"]

    connection.close()

    return {
        "message": "Task accepted successfully",
        "request_id": request_id,
        "helper_id": helper_id,
        "status": "ACCEPTED"
    }


# ============================================================
# DECLINE TASK
# ============================================================

@router.post("/{request_id}/decline")
def decline_task(request_id: int):

    connection = get_connection()
    cursor = connection.cursor()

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

    if request["helper_id"] is None:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="No helper has been assigned to this request"
        )

    helper_id = request["helper_id"]

    cursor.execute(
        """
        UPDATE help_requests
        SET helper_id = NULL,
            status = 'MATCHING',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (request_id,)
    )

    cursor.execute(
        """
        UPDATE helpers
        SET availability = 'available'
        WHERE id = ?
        """,
        (helper_id,)
    )

    connection.commit()
    connection.close()

    return {
        "message": "Task declined successfully",
        "request_id": request_id,
        "previous_helper_id": helper_id,
        "status": "MATCHING"
    }


# ============================================================
# START TASK
# ============================================================

@router.post("/{request_id}/start")
def start_task(request_id: int):

    connection = get_connection()
    cursor = connection.cursor()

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

    if request["helper_id"] is None:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="No helper has been assigned to this request"
        )

    if request["status"] != "ACCEPTED":
        connection.close()
        raise HTTPException(
            status_code=400,
            detail=f"Task cannot be started from status {request['status']}"
        )

    cursor.execute(
        """
        UPDATE help_requests
        SET status = 'IN_PROGRESS',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (request_id,)
    )

    connection.commit()

    helper_id = request["helper_id"]

    connection.close()

    return {
        "message": "Task started successfully",
        "request_id": request_id,
        "helper_id": helper_id,
        "status": "IN_PROGRESS"
    }


# ============================================================
# COMPLETE TASK
# ============================================================

@router.post("/{request_id}/complete")
def complete_task(request_id: int):

    connection = get_connection()
    cursor = connection.cursor()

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

    if request["helper_id"] is None:
        connection.close()
        raise HTTPException(
            status_code=400,
            detail="No helper has been assigned to this request"
        )

    if request["status"] != "IN_PROGRESS":
        connection.close()
        raise HTTPException(
            status_code=400,
            detail=f"Task cannot be completed from status {request['status']}"
        )

    cursor.execute(
        """
        UPDATE help_requests
        SET status = 'COMPLETED',
            completed_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (request_id,)
    )

    connection.commit()

    helper_id = request["helper_id"]

    connection.close()

    return {
        "message": "Task completed successfully",
        "request_id": request_id,
        "helper_id": helper_id,
        "status": "COMPLETED"
    }