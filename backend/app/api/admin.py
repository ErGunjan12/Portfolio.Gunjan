from datetime import datetime, timezone
from typing import Any, List, Optional, Tuple, Type, TypeVar

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Request,
    Response,
    UploadFile,
    status,
)
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import (
    ADMIN_COOKIE_NAME,
    get_current_admin,
    get_current_admin_with_payload,
)
from app.core.config import get_settings
from app.core.rate_limit import get_client_ip, rate_limiter
from app.core.security import create_access_token, verify_password
from app.database.session import get_db
from app.models.portfolio import (
    Achievement,
    AdminUser,
    ContactMessage,
    Education,
    Experience,
    Profile,
    Project,
    RevokedToken,
    Skill,
)
from app.schemas.portfolio import (
    AchievementCreate,
    AchievementOut,
    AchievementUpdate,
    AdminLoginRequest,
    AdminLoginResponse,
    AdminOverviewOut,
    AdminUserOut,
    ContactMessageOut,
    ContactReadUpdate,
    EducationCreate,
    EducationOut,
    EducationUpdate,
    ExperienceCreate,
    ExperienceOut,
    ExperienceUpdate,
    ProfileOut,
    ProfileUpdate,
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
    SkillCreate,
    SkillOut,
    SkillUpdate,
    UploadResultOut,
)
from app.services.storage import storage_service

router = APIRouter(tags=["Admin API"])

ModelT = TypeVar("ModelT")


def _get_or_404(db: Session, model: Type[ModelT], item_id: int, label: str) -> ModelT:
    obj = db.get(model, item_id)
    if obj is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{label} with id {item_id} not found.",
        )
    return obj


def _apply_updates(instance: Any, updates: dict) -> Any:
    for field, value in updates.items():
        setattr(instance, field, value)
    return instance


@router.post("/admin/login", response_model=AdminLoginResponse)
def admin_login(
    payload: AdminLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AdminLoginResponse:
    settings = get_settings()
    client_ip = get_client_ip(request)
    rate_limiter.check(
        "admin_login",
        f"{client_ip}:{payload.username.strip().lower()}",
        limit=settings.RATE_LIMIT_LOGIN_PER_WINDOW,
        window_seconds=settings.RATE_LIMIT_LOGIN_WINDOW_SECONDS,
    )

    identifier = payload.username.strip()
    admin = db.scalar(
        select(AdminUser).where(
            (AdminUser.username == identifier) | (AdminUser.email == identifier.lower())
        )
    )
    if admin is None or not admin.is_active or not verify_password(
        payload.password, admin.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator credentials.",
        )

    admin.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(admin)

    token_data = create_access_token(subject=str(admin.id), username=admin.username)
    response.set_cookie(
        key=ADMIN_COOKIE_NAME,
        value=token_data["access_token"],
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )

    return AdminLoginResponse(
        access_token=token_data["access_token"],
        expires_at=token_data["expires_at"],
        admin=AdminUserOut.model_validate(admin),
    )


@router.post("/admin/logout", status_code=status.HTTP_200_OK)
def admin_logout(
    response: Response,
    admin_and_payload: Tuple[AdminUser, dict] = Depends(get_current_admin_with_payload),
    db: Session = Depends(get_db),
) -> dict:
    _, payload = admin_and_payload
    jti = payload["jti"]
    exp_ts = int(payload["exp"])
    expires_at = datetime.fromtimestamp(exp_ts, tz=timezone.utc)

    if db.scalar(select(RevokedToken).where(RevokedToken.jti == jti)) is None:
        db.add(RevokedToken(jti=jti, expires_at=expires_at))
        db.commit()

    response.delete_cookie(key=ADMIN_COOKIE_NAME, path="/")
    return {"message": "Logged out successfully."}


@router.get("/admin/me", response_model=AdminUserOut)
def get_admin_me(admin: AdminUser = Depends(get_current_admin)) -> AdminUser:
    return admin


@router.get("/admin/overview", response_model=AdminOverviewOut)
def get_admin_overview(
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> AdminOverviewOut:
    settings = get_settings()
    profile = db.scalar(select(Profile).order_by(Profile.id.asc()))

    return AdminOverviewOut(
        projects_count=db.scalar(select(func.count(Project.id))) or 0,
        skills_count=db.scalar(select(func.count(Skill.id))) or 0,
        achievements_count=db.scalar(select(func.count(Achievement.id))) or 0,
        experience_count=db.scalar(select(func.count(Experience.id))) or 0,
        education_count=db.scalar(select(func.count(Education.id))) or 0,
        total_messages=db.scalar(select(func.count(ContactMessage.id))) or 0,
        unread_messages=db.scalar(
            select(func.count(ContactMessage.id)).where(ContactMessage.is_read.is_(False))
        )
        or 0,
        supabase_configured=settings.supabase_configured,
        smtp_configured=settings.smtp_configured,
        resume_uploaded=bool(profile and (profile.resume_url or profile.resume_path)),
        resume_filename=profile.resume_filename if profile else None,
    )


# ---------------- Contact Messages (Admin Only) ----------------


@router.get("/contact", response_model=List[ContactMessageOut])
def list_contact_messages(
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> List[ContactMessage]:
    return list(
        db.scalars(
            select(ContactMessage).order_by(
                ContactMessage.created_at.desc(), ContactMessage.id.desc()
            )
        ).all()
    )


@router.patch("/contact/{message_id}/read", response_model=ContactMessageOut)
def mark_contact_message_read(
    message_id: int,
    payload: ContactReadUpdate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> ContactMessage:
    msg = _get_or_404(db, ContactMessage, message_id, "Contact message")
    msg.is_read = payload.is_read
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/contact/{message_id}", status_code=status.HTTP_200_OK)
def delete_contact_message(
    message_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> dict:
    msg = _get_or_404(db, ContactMessage, message_id, "Contact message")
    db.delete(msg)
    db.commit()
    return {"message": "Contact message deleted."}


# ---------------- Profile Management ----------------


@router.put("/admin/profile", response_model=ProfileOut)
def update_profile(
    payload: ProfileUpdate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Profile:
    profile = db.scalar(select(Profile).order_by(Profile.id.asc()))
    if profile is None:
        profile = Profile(**payload.model_dump())
        db.add(profile)
    else:
        _apply_updates(profile, payload.model_dump())
    db.commit()
    db.refresh(profile)
    return profile


# ---------------- Projects CRUD ----------------


@router.post(
    "/admin/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED
)
def create_project(
    payload: ProjectCreate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Project:
    project = Project(**payload.model_dump())
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.put("/admin/projects/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Project:
    project = _get_or_404(db, Project, project_id, "Project")
    _apply_updates(project, payload.model_dump(exclude_unset=True))
    db.commit()
    db.refresh(project)
    return project


@router.delete("/admin/projects/{project_id}", status_code=status.HTTP_200_OK)
async def delete_project(
    project_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> dict:
    settings = get_settings()
    project = _get_or_404(db, Project, project_id, "Project")
    image_path = project.image_path
    db.delete(project)
    db.commit()
    if image_path:
        await storage_service.delete_file(
            bucket=settings.SUPABASE_BUCKET_PROJECT_IMAGES, object_path=image_path
        )
    return {"message": "Project deleted."}


# ---------------- Skills CRUD ----------------


@router.post(
    "/admin/skills", response_model=SkillOut, status_code=status.HTTP_201_CREATED
)
def create_skill(
    payload: SkillCreate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Skill:
    skill = Skill(**payload.model_dump())
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@router.put("/admin/skills/{skill_id}", response_model=SkillOut)
def update_skill(
    skill_id: int,
    payload: SkillUpdate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Skill:
    skill = _get_or_404(db, Skill, skill_id, "Skill")
    _apply_updates(skill, payload.model_dump(exclude_unset=True))
    db.commit()
    db.refresh(skill)
    return skill


@router.delete("/admin/skills/{skill_id}", status_code=status.HTTP_200_OK)
def delete_skill(
    skill_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> dict:
    skill = _get_or_404(db, Skill, skill_id, "Skill")
    db.delete(skill)
    db.commit()
    return {"message": "Skill deleted."}


# ---------------- Achievements CRUD ----------------


@router.post(
    "/admin/achievements",
    response_model=AchievementOut,
    status_code=status.HTTP_201_CREATED,
)
def create_achievement(
    payload: AchievementCreate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Achievement:
    achievement = Achievement(**payload.model_dump())
    db.add(achievement)
    db.commit()
    db.refresh(achievement)
    return achievement


@router.put("/admin/achievements/{achievement_id}", response_model=AchievementOut)
def update_achievement(
    achievement_id: int,
    payload: AchievementUpdate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Achievement:
    achievement = _get_or_404(db, Achievement, achievement_id, "Achievement")
    _apply_updates(achievement, payload.model_dump(exclude_unset=True))
    db.commit()
    db.refresh(achievement)
    return achievement


@router.delete("/admin/achievements/{achievement_id}", status_code=status.HTTP_200_OK)
def delete_achievement(
    achievement_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> dict:
    achievement = _get_or_404(db, Achievement, achievement_id, "Achievement")
    db.delete(achievement)
    db.commit()
    return {"message": "Achievement deleted."}


# ---------------- Experience CRUD ----------------


@router.post(
    "/admin/experience",
    response_model=ExperienceOut,
    status_code=status.HTTP_201_CREATED,
)
def create_experience(
    payload: ExperienceCreate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Experience:
    exp = Experience(**payload.model_dump())
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


@router.put("/admin/experience/{experience_id}", response_model=ExperienceOut)
def update_experience(
    experience_id: int,
    payload: ExperienceUpdate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Experience:
    exp = _get_or_404(db, Experience, experience_id, "Experience")
    _apply_updates(exp, payload.model_dump(exclude_unset=True))
    db.commit()
    db.refresh(exp)
    return exp


@router.delete("/admin/experience/{experience_id}", status_code=status.HTTP_200_OK)
def delete_experience(
    experience_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> dict:
    exp = _get_or_404(db, Experience, experience_id, "Experience")
    db.delete(exp)
    db.commit()
    return {"message": "Experience entry deleted."}


# ---------------- Education CRUD ----------------


@router.post(
    "/admin/education",
    response_model=EducationOut,
    status_code=status.HTTP_201_CREATED,
)
def create_education(
    payload: EducationCreate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Education:
    edu = Education(**payload.model_dump())
    db.add(edu)
    db.commit()
    db.refresh(edu)
    return edu


@router.put("/admin/education/{education_id}", response_model=EducationOut)
def update_education(
    education_id: int,
    payload: EducationUpdate,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Education:
    edu = _get_or_404(db, Education, education_id, "Education")
    _apply_updates(edu, payload.model_dump(exclude_unset=True))
    db.commit()
    db.refresh(edu)
    return edu


@router.delete("/admin/education/{education_id}", status_code=status.HTTP_200_OK)
def delete_education(
    education_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> dict:
    edu = _get_or_404(db, Education, education_id, "Education")
    db.delete(edu)
    db.commit()
    return {"message": "Education entry deleted."}


# ---------------- Supabase Storage Uploads ----------------


@router.post("/admin/upload/resume", response_model=UploadResultOut)
async def upload_resume(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> UploadResultOut:
    settings = get_settings()
    profile = db.scalar(select(Profile).order_by(Profile.id.asc()))
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio profile must exist before uploading a resume.",
        )

    old_path = profile.resume_path
    result = await storage_service.upload_file(
        bucket=settings.SUPABASE_BUCKET_RESUMES,
        upload=file,
        kind="pdf",
        folder="gunjan-resume",
        is_public_bucket=settings.SUPABASE_RESUMES_PUBLIC,
    )

    profile.resume_path = str(result["path"])
    profile.resume_url = str(result["url"])
    profile.resume_filename = str(result["filename"])
    db.commit()

    if old_path and old_path != profile.resume_path:
        await storage_service.delete_file(
            bucket=settings.SUPABASE_BUCKET_RESUMES, object_path=old_path
        )

    return UploadResultOut(**result)


@router.post("/admin/upload/project-image", response_model=UploadResultOut)
async def upload_project_image(
    file: UploadFile = File(...),
    project_id: Optional[int] = Form(default=None),
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> UploadResultOut:
    settings = get_settings()
    project: Optional[Project] = None
    if project_id is not None:
        project = _get_or_404(db, Project, project_id, "Project")

    result = await storage_service.upload_file(
        bucket=settings.SUPABASE_BUCKET_PROJECT_IMAGES,
        upload=file,
        kind="image",
        folder="projects",
        is_public_bucket=True,
    )

    if project is not None:
        old_path = project.image_path
        project.image_path = str(result["path"])
        project.image_url = str(result["url"])
        db.commit()
        if old_path and old_path != project.image_path:
            await storage_service.delete_file(
                bucket=settings.SUPABASE_BUCKET_PROJECT_IMAGES, object_path=old_path
            )

    return UploadResultOut(**result)


@router.post("/admin/upload/profile-image", response_model=UploadResultOut)
async def upload_profile_image(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> UploadResultOut:
    settings = get_settings()
    profile = db.scalar(select(Profile).order_by(Profile.id.asc()))
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio profile must exist before uploading a profile image.",
        )

    old_path = profile.profile_image_path
    result = await storage_service.upload_file(
        bucket=settings.SUPABASE_BUCKET_PROFILE_IMAGES,
        upload=file,
        kind="image",
        folder="profile",
        is_public_bucket=True,
    )

    profile.profile_image_path = str(result["path"])
    profile.profile_image_url = str(result["url"])
    db.commit()

    if old_path and old_path != profile.profile_image_path:
        await storage_service.delete_file(
            bucket=settings.SUPABASE_BUCKET_PROFILE_IMAGES, object_path=old_path
        )

    return UploadResultOut(**result)
