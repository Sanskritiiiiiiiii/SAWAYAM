from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Literal
import os
import uuid
from datetime import datetime, timezone

from auth import (
    hash_password,
    verify_password,
    create_access_token
)

# ================= LOAD ENV =================

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ================= APP =================

app = FastAPI(title="SWAYAM API")

api_router = APIRouter(prefix="/api")

# ================= CORS =================

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= MODELS =================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    password: str
    role: Literal["worker", "employer", "admin"] = "worker"
    verified: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    onboarding_step: int = 1
    work_mode: Optional[str] = None
    verifications: Optional[dict] = None


class UserCreate(BaseModel):
    name: str
    email: str
    phone: str
    password: str
    role: Literal["worker", "employer"] = "worker"


class LoginRequest(BaseModel):
    email: str
    password: str


class OnboardingStep(BaseModel):
    email: str
    step: int


class WorkMode(BaseModel):
    email: str
    work_mode: str


class Verification(BaseModel):
    email: str
    verifications: dict


# ================= ROOT =================

@app.get("/")
async def health():
    return {"message": "SWAYAM backend running"}


@api_router.get("/")
async def api_root():
    return {"message": "SWAYAM API running"}


# ================= AUTH =================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):

    existing = await db.users.find_one({"email": user_data.email})

    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = hash_password(user_data.password)

    user = User(
        name=user_data.name,
        email=user_data.email,
        phone=user_data.phone,
        password=hashed,
        role=user_data.role,
    )

    doc = user.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()

    await db.users.insert_one(doc)

    token = create_access_token(
        {"sub": user.id, "email": user.email, "role": user.role}
    )

    return {
        "access_token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }


@api_router.post("/auth/login")
async def login(data: LoginRequest):

    user = await db.users.find_one({"email": data.email})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(
        {"sub": str(user["_id"]), "email": user["email"], "role": user["role"]}
    )

    return {
        "access_token": token,
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    }


# ================= ONBOARDING =================

@api_router.get("/onboarding/status")
async def get_onboarding_status(email: str = Query(...)):

    user = await db.users.find_one({"email": email})

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "onboarding_step": user.get("onboarding_step", 1),
        "work_mode": user.get("work_mode"),
        "verifications": user.get("verifications")
    }


@api_router.post("/onboarding/step")
async def save_onboarding_step(data: OnboardingStep):

    await db.users.update_one(
        {"email": data.email},
        {"$set": {"onboarding_step": data.step}}
    )

    return {"message": "Onboarding step updated"}


@api_router.post("/onboarding/work-mode")
async def save_work_mode(data: WorkMode):

    await db.users.update_one(
        {"email": data.email},
        {"$set": {"work_mode": data.work_mode}}
    )

    return {"message": "Work mode saved"}


@api_router.post("/onboarding/verify")
async def save_verifications(data: Verification):

    await db.users.update_one(
        {"email": data.email},
        {"$set": {"verifications": data.verifications}}
    )

    return {"message": "Verification saved"}


# ================= DASHBOARD =================

@api_router.get("/dashboard/{email}")
async def dashboard(email: str):

    return {
        "completed_jobs": 5,
        "total_jobs": 10,
        "earnings": 3200
    }


@api_router.get("/dashboard/earnings")
async def earnings(email: str = Query(...)):

    return [
        {"week": "Week 1", "earnings": 500},
        {"week": "Week 2", "earnings": 900},
        {"week": "Week 3", "earnings": 1200},
        {"week": "Week 4", "earnings": 600}
    ]


@api_router.get("/dashboard/activity")
async def activity(email: str = Query(...)):

    return [
        {"message": "Job completed safely"},
        {"message": "Employer verified"},
        {"message": "Late arrival warning"}
    ]


@api_router.get("/dashboard/badges")
async def badges(email: str = Query(...)):

    return [
        {"name": "First Job Completed"},
        {"name": "5 Safe Jobs"},
        {"name": "Trusted Worker"}
    ]


# ================= JOBS =================

@api_router.get("/jobs/recommended")
async def recommended_jobs(email: str = Query(...)):

    return [
        {
            "id": 1,
            "title": "Warehouse Helper",
            "pay": 500,
            "location": "Delhi",
            "lat": 28.6139,
            "lng": 77.2090
        },
        {
            "id": 2,
            "title": "Delivery Assistant",
            "pay": 350,
            "location": "Noida",
            "lat": 28.5355,
            "lng": 77.3910
        },
        {
            "id": 3,
            "title": "Packing Worker",
            "pay": 450,
            "location": "Gurgaon",
            "lat": 28.4595,
            "lng": 77.0266
        }
    ]


# ================= INCLUDE ROUTER =================

app.include_router(api_router)


# ================= SHUTDOWN =================

@app.on_event("shutdown")
async def shutdown_db():
    client.close()