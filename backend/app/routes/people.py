from fastapi import APIRouter
from app.database.database import get_connection

router = APIRouter(
    prefix="/people",
    tags=["People"]
)


@router.post("/add")
def add_person(
    owner_id: int,
    name: str,
    phone: str,
    relationship: str,
    location: str,
    address: str
):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO people (
            owner_id,
            name,
            phone,
            relationship,
            location,
            address
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            owner_id,
            name,
            phone,
            relationship,
            location,
            address
        )
    )

    connection.commit()

    person_id = cursor.lastrowid

    connection.close()

    return {
        "message": "Person added successfully",
        "person_id": person_id,
        "owner_id": owner_id,
        "name": name,
        "phone": phone,
        "relationship": relationship,
        "location": location,
        "address": address
    }