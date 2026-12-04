from app.database.database import get_connection


def add_location_fields():
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "ALTER TABLE users ADD COLUMN location_latitude REAL"
        )
    except:
        pass

    try:
        cursor.execute(
            "ALTER TABLE users ADD COLUMN location_longitude REAL"
        )
    except:
        pass

    connection.commit()
    connection.close()

    print("Location database fields are ready.")


if __name__ == "__main__":
    add_location_fields()