from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.sanitization import sanitize_optional_url, sanitize_text


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    hero_heading: str
    title: str
    summary: str
    location: str
    email: EmailStr
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    profile_image_url: Optional[str] = None
    resume_url: Optional[str] = None
    resume_filename: Optional[str] = None
    updated_at: datetime


class ProfileUpdate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    hero_heading: str = Field(..., min_length=2, max_length=200)
    title: str = Field(..., min_length=2, max_length=255)
    summary: str = Field(..., min_length=10, max_length=4000)
    location: str = Field(..., min_length=2, max_length=160)
    email: EmailStr
    linkedin_url: Optional[str] = Field(default=None, max_length=500)
    github_url: Optional[str] = Field(default=None, max_length=500)

    @field_validator("full_name", "hero_heading", "title", "location")
    @classmethod
    def clean_single_line(cls, value: str) -> str:
        cleaned = sanitize_text(value)
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("summary")
    @classmethod
    def clean_summary(cls, value: str) -> str:
        cleaned = sanitize_text(value, allow_newlines=True)
        if len(cleaned) < 10:
            raise ValueError("Summary must be at least 10 characters.")
        return cleaned

    @field_validator("linkedin_url", "github_url")
    @classmethod
    def clean_urls(cls, value: Optional[str]) -> Optional[str]:
        return sanitize_optional_url(value)


class SkillBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    category: str = Field(..., min_length=1, max_length=80)
    proficiency: int = Field(default=85, ge=1, le=100)
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("name", "category")
    @classmethod
    def clean_fields(cls, value: str) -> str:
        cleaned = sanitize_text(value)
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    category: Optional[str] = Field(default=None, min_length=1, max_length=80)
    proficiency: Optional[int] = Field(default=None, ge=1, le=100)
    display_order: Optional[int] = Field(default=None, ge=0, le=1000)

    @field_validator("name", "category")
    @classmethod
    def clean_optional(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = sanitize_text(value)
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned


class SkillOut(SkillBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ProjectBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    subtitle: Optional[str] = Field(default=None, max_length=255)
    badge: Optional[str] = Field(default=None, max_length=120)
    summary: str = Field(..., min_length=10, max_length=3000)
    highlights: List[str] = Field(default_factory=list, max_length=12)
    tech_stack: List[str] = Field(default_factory=list, max_length=25)
    github_url: Optional[str] = Field(default=None, max_length=500)
    live_url: Optional[str] = Field(default=None, max_length=500)
    image_url: Optional[str] = Field(default=None, max_length=1000)
    featured: bool = True
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("title")
    @classmethod
    def clean_title(cls, value: str) -> str:
        cleaned = sanitize_text(value)
        if len(cleaned) < 2:
            raise ValueError("Title must be at least 2 characters.")
        return cleaned

    @field_validator("subtitle", "badge")
    @classmethod
    def clean_opt_text(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = sanitize_text(value)
        return cleaned or None

    @field_validator("summary")
    @classmethod
    def clean_summary(cls, value: str) -> str:
        cleaned = sanitize_text(value, allow_newlines=True)
        if len(cleaned) < 10:
            raise ValueError("Summary must be at least 10 characters.")
        return cleaned

    @field_validator("highlights", "tech_stack")
    @classmethod
    def clean_string_list(cls, items: List[str]) -> List[str]:
        result: List[str] = []
        for item in items:
            cleaned = sanitize_text(item)
            if cleaned:
                result.append(cleaned)
        return result

    @field_validator("github_url", "live_url", "image_url")
    @classmethod
    def clean_urls(cls, value: Optional[str]) -> Optional[str]:
        return sanitize_optional_url(value)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    subtitle: Optional[str] = Field(default=None, max_length=255)
    badge: Optional[str] = Field(default=None, max_length=120)
    summary: Optional[str] = Field(default=None, min_length=10, max_length=3000)
    highlights: Optional[List[str]] = Field(default=None, max_length=12)
    tech_stack: Optional[List[str]] = Field(default=None, max_length=25)
    github_url: Optional[str] = Field(default=None, max_length=500)
    live_url: Optional[str] = Field(default=None, max_length=500)
    image_url: Optional[str] = Field(default=None, max_length=1000)
    featured: Optional[bool] = None
    display_order: Optional[int] = Field(default=None, ge=0, le=1000)

    @field_validator("title", "subtitle", "badge")
    @classmethod
    def clean_opt_text(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = sanitize_text(value)
        return cleaned or None

    @field_validator("summary")
    @classmethod
    def clean_summary(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = sanitize_text(value, allow_newlines=True)
        if len(cleaned) < 10:
            raise ValueError("Summary must be at least 10 characters.")
        return cleaned

    @field_validator("highlights", "tech_stack")
    @classmethod
    def clean_list(cls, items: Optional[List[str]]) -> Optional[List[str]]:
        if items is None:
            return None
        return [sanitize_text(i) for i in items if sanitize_text(i)]

    @field_validator("github_url", "live_url", "image_url")
    @classmethod
    def clean_urls(cls, value: Optional[str]) -> Optional[str]:
        return sanitize_optional_url(value)


class ProjectOut(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_path: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class ExperienceBase(BaseModel):
    role: str = Field(..., min_length=2, max_length=160)
    company: str = Field(..., min_length=2, max_length=200)
    location: Optional[str] = Field(default=None, max_length=160)
    duration: str = Field(..., min_length=2, max_length=120)
    highlights: List[str] = Field(default_factory=list, max_length=12)
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("role", "company", "duration")
    @classmethod
    def clean_req(cls, value: str) -> str:
        cleaned = sanitize_text(value)
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("location")
    @classmethod
    def clean_loc(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = sanitize_text(value)
        return cleaned or None

    @field_validator("highlights")
    @classmethod
    def clean_highlights(cls, items: List[str]) -> List[str]:
        return [sanitize_text(i) for i in items if sanitize_text(i)]


class ExperienceCreate(ExperienceBase):
    pass


class ExperienceUpdate(BaseModel):
    role: Optional[str] = Field(default=None, min_length=2, max_length=160)
    company: Optional[str] = Field(default=None, min_length=2, max_length=200)
    location: Optional[str] = Field(default=None, max_length=160)
    duration: Optional[str] = Field(default=None, min_length=2, max_length=120)
    highlights: Optional[List[str]] = Field(default=None, max_length=12)
    display_order: Optional[int] = Field(default=None, ge=0, le=1000)


class ExperienceOut(ExperienceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class EducationBase(BaseModel):
    degree: str = Field(..., min_length=2, max_length=200)
    institution: str = Field(..., min_length=2, max_length=255)
    duration: str = Field(..., min_length=2, max_length=120)
    grade: Optional[str] = Field(default=None, max_length=80)
    description: Optional[str] = Field(default=None, max_length=1500)
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("degree", "institution", "duration")
    @classmethod
    def clean_req(cls, value: str) -> str:
        cleaned = sanitize_text(value)
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("grade", "description")
    @classmethod
    def clean_opt(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = sanitize_text(value, allow_newlines=True)
        return cleaned or None


class EducationCreate(EducationBase):
    pass


class EducationUpdate(BaseModel):
    degree: Optional[str] = Field(default=None, min_length=2, max_length=200)
    institution: Optional[str] = Field(default=None, min_length=2, max_length=255)
    duration: Optional[str] = Field(default=None, min_length=2, max_length=120)
    grade: Optional[str] = Field(default=None, max_length=80)
    description: Optional[str] = Field(default=None, max_length=1500)
    display_order: Optional[int] = Field(default=None, ge=0, le=1000)


class EducationOut(EducationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class AchievementBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    description: str = Field(..., min_length=5, max_length=1500)
    category: str = Field(..., min_length=2, max_length=100)
    year: str = Field(..., min_length=2, max_length=40)
    highlight_metric: Optional[str] = Field(default=None, max_length=120)
    display_order: int = Field(default=0, ge=0, le=1000)

    @field_validator("title", "category", "year")
    @classmethod
    def clean_req(cls, value: str) -> str:
        cleaned = sanitize_text(value)
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("description")
    @classmethod
    def clean_desc(cls, value: str) -> str:
        cleaned = sanitize_text(value, allow_newlines=True)
        if len(cleaned) < 5:
            raise ValueError("Description must be at least 5 characters.")
        return cleaned

    @field_validator("highlight_metric")
    @classmethod
    def clean_metric(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = sanitize_text(value)
        return cleaned or None


class AchievementCreate(AchievementBase):
    pass


class AchievementUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=255)
    description: Optional[str] = Field(default=None, min_length=5, max_length=1500)
    category: Optional[str] = Field(default=None, min_length=2, max_length=100)
    year: Optional[str] = Field(default=None, min_length=2, max_length=40)
    highlight_metric: Optional[str] = Field(default=None, max_length=120)
    display_order: Optional[int] = Field(default=None, ge=0, le=1000)


class AchievementOut(AchievementBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ContactCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=10, max_length=4000)

    @field_validator("full_name", "subject")
    @classmethod
    def clean_single(cls, value: str) -> str:
        cleaned = sanitize_text(value)
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("message")
    @classmethod
    def clean_message(cls, value: str) -> str:
        cleaned = sanitize_text(value, allow_newlines=True)
        if len(cleaned) < 10:
            raise ValueError("Message must be at least 10 characters.")
        return cleaned


class ContactCreateResponse(BaseModel):
    id: int
    message: str
    email_notification_sent: bool
    created_at: datetime


class ContactMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    subject: str
    message: str
    is_read: bool
    created_at: datetime


class ContactReadUpdate(BaseModel):
    is_read: bool


class AdminLoginRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=6, max_length=200)


class AdminUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    is_active: bool
    last_login_at: Optional[datetime] = None


class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_at: datetime
    admin: AdminUserOut


class AdminOverviewOut(BaseModel):
    projects_count: int
    skills_count: int
    achievements_count: int
    experience_count: int
    education_count: int
    total_messages: int
    unread_messages: int
    supabase_configured: bool
    smtp_configured: bool
    resume_uploaded: bool
    resume_filename: Optional[str] = None


class ResumeDownloadOut(BaseModel):
    download_url: str
    filename: str
    is_signed: bool


class UploadResultOut(BaseModel):
    bucket: str
    path: str
    url: str
    filename: str
    content_type: str
    size_bytes: int


class HealthOut(BaseModel):
    status: str
    database: str
    supabase_configured: bool
    smtp_configured: bool
