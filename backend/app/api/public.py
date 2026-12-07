from datetime import datetime, timedelta, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.rate_limit import get_client_ip, rate_limiter
from app.core.sanitization import compute_contact_hash
from app.database.session import get_db
from app.models.portfolio import (
    Achievement,
    ContactMessage,
    Education,
    Experience,
    Profile,
    Project,
    Skill,
)
from app.schemas.portfolio import (
    AchievementOut,
    ContactCreate,
    ContactCreateResponse,
    EducationOut,
    ExperienceOut,
    HealthOut,
    ProfileOut,
    ProjectOut,
    ResumeDownloadOut,
    SkillOut,
)
from app.services.email import send_contact_notification
from app.services.storage import storage_service

router = APIRouter(tags=["Portfolio Public API"])


@router.get("/health", response_model=HealthOut)
def health_check(db: Session = Depends(get_db)) -> HealthOut:
    settings = get_settings()
    db.execute(text("SELECT 1"))
    return HealthOut(
        status="ok",
        database="connected",
        supabase_configured=settings.supabase_configured,
        smtp_configured=settings.smtp_configured,
    )


@router.get("/profile", response_model=ProfileOut)
def get_profile(db: Session = Depends(get_db)) -> Profile:
    profile = db.scalar(select(Profile).order_by(Profile.id.asc()))
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio profile has not been initialized.",
        )
    return profile


@router.get("/skills", response_model=List[SkillOut])
def get_skills(db: Session = Depends(get_db)) -> List[Skill]:
    return list(
        db.scalars(select(Skill).order_by(Skill.display_order.asc(), Skill.id.asc())).all()
    )


@router.get("/projects", response_model=List[ProjectOut])
def get_projects(db: Session = Depends(get_db)) -> List[Project]:
    return list(
        db.scalars(
            select(Project).order_by(Project.display_order.asc(), Project.id.asc())
        ).all()
    )


@router.get("/experience", response_model=List[ExperienceOut])
def get_experience(db: Session = Depends(get_db)) -> List[Experience]:
    return list(
        db.scalars(
            select(Experience).order_by(Experience.display_order.asc(), Experience.id.asc())
        ).all()
    )


@router.get("/education", response_model=List[EducationOut])
def get_education(db: Session = Depends(get_db)) -> List[Education]:
    return list(
        db.scalars(
            select(Education).order_by(Education.display_order.asc(), Education.id.asc())
        ).all()
    )


@router.get("/achievements", response_model=List[AchievementOut])
def get_achievements(db: Session = Depends(get_db)) -> List[Achievement]:
    return list(
        db.scalars(
            select(Achievement).order_by(
                Achievement.display_order.asc(), Achievement.id.asc()
            )
        ).all()
    )


@router.get("/resume/download", response_model=ResumeDownloadOut)
async def download_resume(db: Session = Depends(get_db)) -> ResumeDownloadOut:
    settings = get_settings()
    profile = db.scalar(select(Profile).order_by(Profile.id.asc()))
    if profile is None or not (profile.resume_url or profile.resume_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Resume PDF has not been uploaded to cloud storage yet. "
                "Upload it via the Admin Dashboard once Supabase Storage is configured."
            ),
        )

    filename = profile.resume_filename or "Gunjan_Nandeshwar_Resume.pdf"

    if profile.resume_path and not settings.SUPABASE_RESUMES_PUBLIC:
        signed_url = await storage_service.create_signed_url(
            bucket=settings.SUPABASE_BUCKET_RESUMES,
            object_path=profile.resume_path,
        )
        return ResumeDownloadOut(download_url=signed_url, filename=filename, is_signed=True)

    return ResumeDownloadOut(
        download_url=profile.resume_url or "",
        filename=filename,
        is_signed=False,
    )


@router.get("/resume/file")
async def stream_resume_file(db: Session = Depends(get_db)) -> Response:
    """Download the latest uploaded resume PDF securely with attachment headers."""
    settings = get_settings()
    profile = db.scalar(select(Profile).order_by(Profile.id.asc()))
    if profile is None or not profile.resume_path:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Resume PDF has not been uploaded to cloud storage yet. "
                "Upload it via the Admin Dashboard."
            ),
        )

    filename = profile.resume_filename or "Gunjan_Nandeshwar_Resume.pdf"
    pdf_bytes = await storage_service.download_file_bytes(
        bucket=settings.SUPABASE_BUCKET_RESUMES,
        object_path=profile.resume_path,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store, no-cache, must-revalidate",
        },
    )


@router.post(
    "/contact",
    response_model=ContactCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_contact_message(
    payload: ContactCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> ContactCreateResponse:
    settings = get_settings()
    client_ip = get_client_ip(request)
    rate_limiter.check(
        "contact",
        client_ip,
        limit=settings.RATE_LIMIT_CONTACT_PER_WINDOW,
        window_seconds=settings.RATE_LIMIT_CONTACT_WINDOW_SECONDS,
    )

    content_hash = compute_contact_hash(
        str(payload.email), payload.subject, payload.message
    )
    duplicate_window = datetime.now(timezone.utc) - timedelta(hours=24)
    duplicate = db.scalar(
        select(ContactMessage).where(
            ContactMessage.content_hash == content_hash,
            ContactMessage.created_at >= duplicate_window,
        )
    )
    if duplicate is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This message was already submitted recently. Please wait before resending.",
        )

    record = ContactMessage(
        full_name=payload.full_name,
        email=str(payload.email).lower(),
        subject=payload.subject,
        message=payload.message,
        ip_address=client_ip,
        content_hash=content_hash,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    email_sent = send_contact_notification(
        sender_name=record.full_name,
        sender_email=record.email,
        subject=record.subject,
        body=record.message,
    )

    return ContactCreateResponse(
        id=record.id,
        message="Thank you! Your message has been received and stored securely.",
        email_notification_sent=email_sent,
        created_at=record.created_at,
    )
