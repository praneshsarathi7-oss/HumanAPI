from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.users import router as users_router
from app.routes.people import router as people_router
from app.routes.requests import router as requests_router
from app.routes.helpers import router as helpers_router
from app.routes.matching import router as matching_router
from app.routes.verification import router as verification_router
from app.routes.tasks import router as tasks_router
from app.routes.confirmation import router as confirmation_router
from app.routes.close_request import router as close_request_router
from app.routes.history import router as history_router
from app.routes.auth import router as auth_router
from app.routes.otp import router as otp_router
from app.routes.email_otp import router as email_otp_router
from app.routes.login import router as login_router
from app.routes.profile import router as profile_router
from app.routes.location import router as location_router
from app.routes.live_location import router as live_location_router


app = FastAPI(
    title="Human API",
    description="Real-world human assistance platform",
    version="1.0.0"
)


# ==========================================
# ALLOW FRONTEND TO CONNECT TO BACKEND
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# ROUTES
# ==========================================

app.include_router(users_router)
app.include_router(people_router)
app.include_router(requests_router)
app.include_router(helpers_router)
app.include_router(matching_router)
app.include_router(verification_router)
app.include_router(tasks_router)
app.include_router(confirmation_router)
app.include_router(close_request_router)
app.include_router(history_router)
app.include_router(auth_router)
app.include_router(otp_router)
app.include_router(email_otp_router)
app.include_router(login_router)
app.include_router(profile_router)
app.include_router(location_router)
app.include_router(live_location_router)


# ==========================================
# HOME
# ==========================================

@app.get("/")
def root():
    return {
        "message": "Human API Backend is running",
        "status": "online"
    }


# ==========================================
# DATABASE TEST
# ==========================================

@app.get("/database-test")
def database_test():

    from app.database.database import get_connection

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("SELECT 1")

    result = cursor.fetchone()

    connection.close()

    return {
        "message": "Database connection successful",
        "result": result[0]
    }