from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import jwt
import uuid

from database import users_collection, jobs_collection

app = FastAPI()

SECRET_KEY = "SWAYAM_SUPER_SECRET_KEY"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ---------------- PASSWORD UTILS ----------------
def hash_password(password: str):
    return pwd_context.hash(password)


def verify_password(p, hp):
    return pwd_context.verify(p, hp)


def create_access_token(data: dict, expires_delta: timedelta):
    to_encode = data.copy()
    expire = datetime.utcnow() + expires_delta
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- MODELS ----------------

class RegisterRequest(BaseModel):
    name: str
    email: str
    phone: str
    role: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ApplyJobRequest(BaseModel):
    worker_email: str
    worker_name: str


class SOSRequest(BaseModel):
    emergency_type: str
    location: Optional[str] = None


class JobPostRequest(BaseModel):
    title: str
    salary: int
    location: str
    distance: str
    start_time: str
    urgent: bool = False


# -------- ONBOARDING MODELS --------

class OnboardingStep(BaseModel):
    email: str
    step: int


class WorkMode(BaseModel):
    email: str
    work_mode: str


class VerificationUpdate(BaseModel):
    email: str
    verifications: dict


# ---------------- ROOT ----------------

@app.get("/")
def root():
    return {"message": "SWAYAM Backend Running Successfully"}


# ---------------- AUTH ----------------

@app.post("/api/auth/register")
def register(user: RegisterRequest):

    if users_collection.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="User already exists")

    users_collection.insert_one({
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "password": hash_password(user.password),
        "onboarding_step": 1,
        "work_mode": None,
        "verifications": {
            "phone_verified": False,
            "id_verified": False,
            "safety_agreement": False
        },
        "trust_metrics": {
            "completed_jobs": 0,
            "safety_score": 100,
            "rating": 5.0,
        },
        "created_at": datetime.now().isoformat(),
    })

    return {"message": "User registered successfully"}


@app.post("/api/auth/login")
def login(data: LoginRequest):

    user = users_collection.find_one({"email": data.email})

    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(
        {"sub": user["email"], "role": user["role"]},
        timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    )

    return {
        "access_token": token,
        "user": {
            "email": user["email"],
            "name": user["name"],
            "role": user["role"],
        }
    }


# ---------------- ONBOARDING ----------------

@app.get("/api/onboarding/status")
def get_onboarding_status(email: str):

    user = users_collection.find_one({"email": email})

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "onboarding_step": user.get("onboarding_step", 1),
        "work_mode": user.get("work_mode"),
        "verifications": user.get("verifications")
    }


@app.post("/api/onboarding/work-mode")
def set_work_mode(data: WorkMode):

    result = users_collection.update_one(
        {"email": data.email},
        {"$set": {"work_mode": data.work_mode}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    return {"message": "Work mode saved"}


@app.post("/api/onboarding/verify")
def update_verifications(data: VerificationUpdate):

    result = users_collection.update_one(
        {"email": data.email},
        {"$set": {"verifications": data.verifications}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    return {"message": "Verifications updated"}


@app.post("/api/onboarding/step")
def update_onboarding_step(data: OnboardingStep):

    result = users_collection.update_one(
        {"email": data.email},
        {"$set": {"onboarding_step": data.step}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    return {"message": "Onboarding step updated"}


# ---------------- TRUST SCORE ----------------

@app.get("/api/trust-score/{worker_email}")
def get_trust_score(worker_email: str):

    user = users_collection.find_one({"email": worker_email})

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    metrics = user.get("trust_metrics", {})
    completed = metrics.get("completed_jobs", 0)
    rating = metrics.get("rating", 5.0)
    safety_score = metrics.get("safety_score", 100)

    trust_score = min(
        100,
        int(40 + completed*5 + rating*5 + safety_score*0.2)
    )

    return {"trust_score": trust_score}


# ---------------- POST JOB ----------------

@app.post("/api/jobs/post")
def post_job(job: JobPostRequest):

    job_id = str(uuid.uuid4())

    jobs_collection.insert_one({
        "id": job_id,
        "title": job.title,
        "salary": job.salary,
        "location": job.location,
        "distance": job.distance,
        "start_time": job.start_time,
        "urgent": job.urgent,
        "status": "open",
        "min_trust_score": 40,
        "created_at": datetime.now().isoformat()
    })

    return {"message": "Job posted successfully"}


# ---------------- GET OPEN JOBS ----------------

@app.get("/api/jobs")
def get_jobs():

    jobs = list(
        jobs_collection.find(
            {"status": "open"},
            {"_id": 0}
        )
    )

    jobs.sort(
        key=lambda x: x.get("urgent", False),
        reverse=True
    )

    return jobs


# ---------------- APPLY JOB ----------------

@app.post("/api/jobs/{job_id}/apply")
def apply_job(job_id: str, data: ApplyJobRequest):

    job = jobs_collection.find_one({"id": job_id})

    if not job or job.get("status") != "open":
        raise HTTPException(status_code=400, detail="Job unavailable")

    user = users_collection.find_one({"email": data.worker_email})

    if not user:
        raise HTTPException(status_code=404, detail="Worker not found")

    metrics = user.get("trust_metrics", {})
    completed = metrics.get("completed_jobs", 0)
    rating = metrics.get("rating", 5.0)
    safety_score = metrics.get("safety_score", 100)

    trust_score = min(
        100,
        int(40 + completed*5 + rating*5 + safety_score*0.2)
    )

    required = job.get("min_trust_score", 40)

    if trust_score < required:
        raise HTTPException(
            status_code=403,
            detail=f"Trust Score {trust_score} required {required}"
        )

    jobs_collection.update_one(
        {"id": job_id},
        {"$set": {
            "status": "assigned",
            "assigned_to": data.worker_email,
            "assigned_at": datetime.now().isoformat(),
        }},
    )

    return {"message": "Job accepted successfully"}


# ---------------- SOS ----------------

@app.post("/api/sos/trigger")
def trigger_sos(data: SOSRequest):
    return {"message": "SOS triggered successfully"}

from fastapi import Query

# ----------------------------
# Worker Dashboard Stats
# ----------------------------

@app.get("/api/dashboard/{email}")
async def get_dashboard(email: str):
    return {
        "completed_jobs": 5,
        "total_jobs": 10,
        "earnings": 3200
    }


# ----------------------------
# Earnings Chart
# ----------------------------

@app.get("/api/dashboard/earnings")
async def earnings(email: str = Query(...)):
    return [
        {"week": "Week 1", "earnings": 500},
        {"week": "Week 2", "earnings": 900},
        {"week": "Week 3", "earnings": 1200},
        {"week": "Week 4", "earnings": 600}
    ]


# ----------------------------
# Activity Feed
# ----------------------------

@app.get("/api/dashboard/activity")
async def activity(email: str = Query(...)):
    return [
        {"message": "Job completed safely"},
        {"message": "Employer verified"},
        {"message": "Late arrival warning"}
    ]


# ----------------------------
# Worker Badges
# ----------------------------

@app.get("/api/dashboard/badges")
async def badges(email: str = Query(...)):
    return [
        {"name": "First Job Completed"},
        {"name": "5 Safe Jobs"},
        {"name": "Trusted Worker"}
    ]


# ----------------------------
# Recommended Jobs
# ----------------------------

@app.get("/api/jobs/recommended")
async def recommended_jobs(email: str = Query(...)):
    return [
        {
            "id": 1,
            "title": "Warehouse Helper",
            "pay": 500,
            "location": "Delhi"
        },
        {
            "id": 2,
            "title": "Delivery Assistant",
            "pay": 350,
            "location": "Noida"
        },
        {
            "id": 3,
            "title": "Packing Worker",
            "pay": 450,
            "location": "Gurgaon"
        }
    ]