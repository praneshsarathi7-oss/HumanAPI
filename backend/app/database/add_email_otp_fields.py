from app.database.database import get_connection


def add_email_otp_fields():
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "ALTER TABLE users ADD COLUMN email_verified INTEGER DEFAULT 0"
        )
    except:
        pass

    try:
        cursor.execute(
            "ALTER TABLE users ADD COLUMN email_otp TEXT"
        )
    except:
        pass

    try:
        cursor.execute(
            "ALTER TABLE users ADD COLUMN email_otp_expires_at TIMESTAMP"
        )
    except:
        pass

    connection.commit()
    connection.close()

    print("Email OTP database fields are ready.")


if __name__ == "__main__":
    add_email_otp_fields()