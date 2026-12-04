import sqlite3
from pathlib import Path


DATABASE_PATH = Path(__file__).resolve().parent / "human_api.db"


def get_connection():
    connection = sqlite3.connect(
        DATABASE_PATH,
        timeout=30,
        check_same_thread=False
    )

    connection.row_factory = sqlite3.Row

    # Wait up to 30 seconds if another operation is using SQLite
    connection.execute("PRAGMA busy_timeout = 30000")

    return connection