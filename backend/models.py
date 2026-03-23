from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime
from enum import Enum

class Role(str, Enum):
    student = "student"
    company = "company"
    admin = "admin"

class Gender(str, Enum):
    Male = "Male"
    Female = "Female"
    Other = "Other"

class CollegeTier(str, Enum):
    Tier1 = "Tier1"
    Tier2 = "Tier2"
    Tier3 = "Tier3"

class CompanySize(str, Enum):
    Startup = "Startup"
    MNC = "MNC"
    Any = "Any"

class ApplicationStatus(str, Enum):
    Applied = "Applied"
    Shortlisted = "Shortlisted"
    Selected = "Selected"
    Rejected = "Rejected"

class NotificationType(str, Enum):
    Success = "Success"
    Info = "Info"
    Warning = "Warning"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    token: str
    id: int
    name: Optional[str] = None
    role: str

class StudentRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    skills: List[str]
    career_goals: str
    location_preference: str
    gender: Gender
    college_tier: CollegeTier
    background: str
    preferred_company_size: CompanySize
    cgpa: float

class CompanyRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    industry: str
    size: CompanySize
    location: str
    description: str

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    skills: Optional[List[str]] = None
    career_goals: Optional[str] = None
    location_preference: Optional[str] = None
    preferred_company_size: Optional[CompanySize] = None
    cgpa: Optional[float] = None

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None

class InternshipCreate(BaseModel):
    title: str
    description: str
    required_skills: List[str]
    location: str
    sector: str
    deadline: date
    seats: int
    stipend: int
    duration_weeks: int
    company_size: CompanySize

class InternshipUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[List[str]] = None
    location: Optional[str] = None
    sector: Optional[str] = None
    deadline: Optional[date] = None
    seats: Optional[int] = None
    stipend: Optional[int] = None
    duration_weeks: Optional[int] = None
    is_active: Optional[bool] = None

class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus

class AINotificationRequest(BaseModel):
    student_id: int
    event_type: str

class AIChatRequest(BaseModel):
    student_id: int
    message: str
    history: List[dict]

class AIInterviewFeedbackRequest(BaseModel):
    student_id: int
    question: str
    answer: str

class AIInterviewReportRequest(BaseModel):
    student_id: int
    session_log: List[dict]
