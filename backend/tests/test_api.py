import sys
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))


@pytest.fixture()
def test_client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_portfolio.db"
    db_url = f"sqlite:///{db_file.as_posix()}"

    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("JWT_SECRET_KEY", "test-only-super-secret-key-at-least-32-chars")
    monkeypatch.setenv("ADMIN_USERNAME", "test_admin")
    monkeypatch.setenv("ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("ADMIN_PASSWORD", "StrongTestPass!2026")
    monkeypatch.setenv("SUPABASE_URL", "")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "")
    monkeypatch.setenv("RATE_LIMIT_CONTACT_PER_WINDOW", "3")
    monkeypatch.setenv("RATE_LIMIT_LOGIN_PER_WINDOW", "5")

    from app.core.config import get_settings
    from app.core.rate_limit import rate_limiter
    from app.database.session import get_engine

    get_settings.cache_clear()
    get_engine.cache_clear()
    rate_limiter.reset()

    alembic_cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    command.upgrade(alembic_cfg, "head")

    from app.main import create_app

    app = create_app()
    with TestClient(app) as client:
        yield client, db_url

    get_engine.cache_clear()
    get_settings.cache_clear()
    rate_limiter.reset()


def _login_admin(client: TestClient) -> str:
    resp = client.post(
        "/api/admin/login",
        json={"username": "test_admin", "password": "StrongTestPass!2026"},
    )
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert "access_token" in data
    assert "password_hash" not in data["admin"]
    return data["access_token"]


def test_public_portfolio_endpoints(test_client):
    client, _ = test_client

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["database"] == "connected"
    assert health.json()["supabase_configured"] is False

    profile = client.get("/api/profile")
    assert profile.status_code == 200
    p_data = profile.json()
    assert p_data["full_name"] == "Gunjan Nandeshwar"
    assert p_data["hero_heading"] == "Hi, I'm Gunjan Nandeshwar"
    assert "phone" not in p_data

    skills = client.get("/api/skills")
    assert skills.status_code == 200
    assert len(skills.json()) >= 20

    projects = client.get("/api/projects")
    assert projects.status_code == 200
    titles = [p["title"] for p in projects.json()]
    assert any("HealthIQ" in t for t in titles)
    assert any("Smart Approval AI" in t for t in titles)
    assert any("Legal Metrology" in t for t in titles)

    exp = client.get("/api/experience")
    assert exp.status_code == 200
    assert exp.json()[0]["company"] == "ITNetworkz Infosystems Pvt. Ltd."

    edu = client.get("/api/education")
    assert edu.status_code == 200
    assert "Priyadarshini College of Engineering" in edu.json()[0]["institution"]

    ach = client.get("/api/achievements")
    assert ach.status_code == 200
    assert len(ach.json()) == 6

    resume = client.get("/api/resume/download")
    assert resume.status_code == 404


def test_contact_validation_duplicate_and_rate_limit(test_client):
    client, _ = test_client

    # Invalid email
    bad_resp = client.post(
        "/api/contact",
        json={
            "full_name": "Visitor",
            "email": "not-an-email",
            "subject": "Hello",
            "message": "Valid length message here.",
        },
    )
    assert bad_resp.status_code == 422

    # Valid submission with script tag sanitization
    ok_resp = client.post(
        "/api/contact",
        json={
            "full_name": "Recruiter <script>alert(1)</script>One",
            "email": "recruiter@example.com",
            "subject": "AI Engineer Opportunity",
            "message": "We loved your HealthIQ and SIH 2025 RAG work.",
        },
    )
    assert ok_resp.status_code == 201
    assert ok_resp.json()["email_notification_sent"] is False

    # Duplicate submission blocked (counts toward rate limit: 2 of 3)
    dup_resp = client.post(
        "/api/contact",
        json={
            "full_name": "Recruiter One",
            "email": "recruiter@example.com",
            "subject": "AI Engineer Opportunity",
            "message": "We loved your HealthIQ and SIH 2025 RAG work.",
        },
    )
    assert dup_resp.status_code == 409

    # One more distinct message allowed (3 of 3), then 4th hits 429 rate limit
    third = client.post(
        "/api/contact",
        json={
            "full_name": "Sender 1",
            "email": "sender1@example.com",
            "subject": "Subject 1",
            "message": "Distinct message body number 1 for testing.",
        },
    )
    assert third.status_code == 201

    limited = client.post(
        "/api/contact",
        json={
            "full_name": "Sender 99",
            "email": "sender99@example.com",
            "subject": "Subject 99",
            "message": "This fourth request should hit the rate limiter.",
        },
    )
    assert limited.status_code == 429


def test_admin_auth_protected_routes_and_logout(test_client):
    client, _ = test_client

    # Unauthenticated access rejected
    assert client.get("/api/contact").status_code == 401
    assert client.get("/api/admin/overview").status_code == 401
    assert (
        client.post(
            "/api/admin/skills",
            json={"name": "PyTorch", "category": "Libraries"},
        ).status_code
        == 401
    )

    # Wrong password rejected
    bad_login = client.post(
        "/api/admin/login",
        json={"username": "test_admin", "password": "WrongPassword123"},
    )
    assert bad_login.status_code == 401

    token = _login_admin(client)
    headers = {"Authorization": f"Bearer {token}"}

    me = client.get("/api/admin/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["username"] == "test_admin"

    # Logout revokes token
    logout = client.post("/api/admin/logout", headers=headers)
    assert logout.status_code == 200

    # Reusing revoked token fails
    after_logout = client.get("/api/admin/me", headers=headers)
    assert after_logout.status_code == 401


def test_admin_crud_and_persistence_across_restart(test_client):
    client, _ = test_client
    token = _login_admin(client)
    headers = {"Authorization": f"Bearer {token}"}

    # Submit a contact message and manage it as admin
    c_resp = client.post(
        "/api/contact",
        json={
            "full_name": "Hiring Lead",
            "email": "lead@company.com",
            "subject": "Backend AI Role",
            "message": "Interested in discussing RAG systems with you.",
        },
    )
    assert c_resp.status_code == 201
    msg_id = c_resp.json()["id"]

    inbox = client.get("/api/contact", headers=headers)
    assert inbox.status_code == 200
    assert len(inbox.json()) == 1
    assert inbox.json()[0]["is_read"] is False

    mark_read = client.patch(
        f"/api/contact/{msg_id}/read",
        json={"is_read": True},
        headers=headers,
    )
    assert mark_read.status_code == 200
    assert mark_read.json()["is_read"] is True

    # Project CRUD
    new_proj = client.post(
        "/api/admin/projects",
        headers=headers,
        json={
            "title": "Hybrid RAG Evaluator",
            "subtitle": "Benchmarking Suite",
            "badge": "2026",
            "summary": "Evaluates FAISS + BM25 + RRF retrieval quality with MRR and NDCG metrics.",
            "highlights": ["Implemented RRF fusion and cross-encoder reranking."],
            "tech_stack": ["Python", "FAISS", "FastAPI"],
            "github_url": "https://github.com/gunjannan2005/rag-eval",
            "featured": True,
            "display_order": 4,
        },
    )
    assert new_proj.status_code == 201
    proj_id = new_proj.json()["id"]

    upd_proj = client.put(
        f"/api/admin/projects/{proj_id}",
        headers=headers,
        json={"badge": "Open Source 2026"},
    )
    assert upd_proj.status_code == 200
    assert upd_proj.json()["badge"] == "Open Source 2026"

    # Skill CRUD
    new_skill = client.post(
        "/api/admin/skills",
        headers=headers,
        json={"name": "PostgreSQL", "category": "Backend", "proficiency": 88, "display_order": 30},
    )
    assert new_skill.status_code == 201
    skill_id = new_skill.json()["id"]

    upd_skill = client.put(
        f"/api/admin/skills/{skill_id}",
        headers=headers,
        json={"proficiency": 92},
    )
    assert upd_skill.status_code == 200
    assert upd_skill.json()["proficiency"] == 92

    # Unconfigured Supabase upload returns 503 honestly
    upload_resp = client.post(
        "/api/admin/upload/resume",
        headers=headers,
        files={"file": ("resume.pdf", b"%PDF-1.4\n1 0 obj\n%%EOF", "application/pdf")},
    )
    assert upload_resp.status_code == 503

    # Simulate fresh app instance (server restart) against same persisted database
    from app.database.session import get_engine
    from app.main import create_app

    get_engine.cache_clear()
    restarted_app = create_app()
    with TestClient(restarted_app) as fresh_client:
        projects_after = fresh_client.get("/api/projects").json()
        assert any(p["id"] == proj_id and p["badge"] == "Open Source 2026" for p in projects_after)

        skills_after = fresh_client.get("/api/skills").json()
        assert any(s["id"] == skill_id and s["proficiency"] == 92 for s in skills_after)

        # Clean up created items
        del_proj = fresh_client.delete(f"/api/admin/projects/{proj_id}", headers=headers)
        assert del_proj.status_code == 200
        del_skill = fresh_client.delete(f"/api/admin/skills/{skill_id}", headers=headers)
        assert del_skill.status_code == 200
        del_msg = fresh_client.delete(f"/api/contact/{msg_id}", headers=headers)
        assert del_msg.status_code == 200


def test_file_upload_validation_rules():
    import asyncio
    from io import BytesIO
    from fastapi import HTTPException, UploadFile
    from starlette.datastructures import Headers
    from app.services.storage import storage_service

    # Valid PDF passes
    valid_pdf = UploadFile(
        file=BytesIO(b"%PDF-1.7\n1 0 obj\n%%EOF"),
        filename="resume.pdf",
        headers=Headers({"content-type": "application/pdf"}),
    )
    data, safe_name, ctype = asyncio.run(
        storage_service.validate_and_read_file(valid_pdf, kind="pdf")
    )
    assert safe_name == "resume.pdf"
    assert ctype == "application/pdf"
    assert data.startswith(b"%PDF-")

    # Spoofed PDF with EXE/text bytes fails magic-byte check
    fake_pdf = UploadFile(
        file=BytesIO(b"MZ_NOT_A_PDF"),
        filename="malware.pdf",
        headers=Headers({"content-type": "application/pdf"}),
    )
    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(storage_service.validate_and_read_file(fake_pdf, kind="pdf"))
    assert exc_info.value.status_code == 400

    # Unsupported image type fails
    bad_img = UploadFile(
        file=BytesIO(b"<svg></svg>"),
        filename="icon.svg",
        headers=Headers({"content-type": "image/svg+xml"}),
    )
    with pytest.raises(HTTPException) as exc_info2:
        asyncio.run(storage_service.validate_and_read_file(bad_img, kind="image"))
    assert exc_info2.value.status_code == 400


def test_supabase_postgres_url_and_connect_args():
    from app.core.config import Settings
    from app.database.session import get_connect_args

    assert Settings.normalize_database_url("postgres://u:p@db.ref.supabase.co:5432/postgres").startswith(
        "postgresql+psycopg://"
    )
    assert Settings.normalize_database_url("postgresql://u:p@db.ref.supabase.co:5432/postgres").startswith(
        "postgresql+psycopg://"
    )
    assert Settings.normalize_database_url("postgresql+psycopg2://u:p@db.ref.supabase.co:5432/postgres").startswith(
        "postgresql+psycopg://"
    )

    direct_args = get_connect_args("postgresql+psycopg://u:p@db.ref.supabase.co:5432/postgres")
    assert direct_args == {"sslmode": "require"}

    pooler_args = get_connect_args(
        "postgresql+psycopg://u:p@aws-0-ap-south-1.pooler.supabase.com:6543/postgres"
    )
    assert pooler_args == {"sslmode": "require", "prepare_threshold": None}

    sqlite_args = get_connect_args("sqlite:///./local_portfolio.db")
    assert sqlite_args == {"check_same_thread": False}


def test_resume_upload_replace_and_download_flow(test_client, monkeypatch: pytest.MonkeyPatch):
    import httpx
    from app.core.config import get_settings

    client, _ = test_client
    token = _login_admin(client)
    headers = {"Authorization": f"Bearer {token}"}

    # Enable test Supabase configuration (mocked HTTP transport below)
    monkeypatch.setenv("SUPABASE_URL", "https://mock-project.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "test-service-role-key")
    get_settings.cache_clear()

    stored_objects = {}
    bucket_exists = {"resumes": False}

    def handler(request: httpx.Request) -> httpx.Response:
        path = request.url.path
        if request.method == "GET" and path == "/storage/v1/bucket/resumes":
            if bucket_exists["resumes"]:
                return httpx.Response(200, json={"id": "resumes", "name": "resumes"})
            return httpx.Response(404, json={"error": "Bucket not found"})

        if request.method == "POST" and path == "/storage/v1/bucket":
            bucket_exists["resumes"] = True
            return httpx.Response(201, json={"name": "resumes"})

        if request.method == "POST" and path.startswith("/storage/v1/object/resumes/"):
            obj_key = path.split("/storage/v1/object/resumes/", 1)[1]
            stored_objects[obj_key] = request.content
            return httpx.Response(200, json={"Key": f"resumes/{obj_key}"})

        if request.method == "POST" and path.startswith("/storage/v1/object/sign/resumes/"):
            obj_key = path.split("/storage/v1/object/sign/resumes/", 1)[1]
            return httpx.Response(
                200, json={"signedURL": f"/object/sign/resumes/{obj_key}?token=mock-sig"}
            )

        if request.method == "GET" and path.startswith("/storage/v1/object/authenticated/resumes/"):
            obj_key = path.split("/storage/v1/object/authenticated/resumes/", 1)[1]
            if obj_key not in stored_objects:
                return httpx.Response(404, json={"error": "Not found"})
            return httpx.Response(200, content=stored_objects[obj_key])

        if request.method == "DELETE" and path == "/storage/v1/object/resumes":
            import json as _json
            body = _json.loads(request.content.decode("utf-8"))
            for prefix in body.get("prefixes", []):
                stored_objects.pop(prefix, None)
            return httpx.Response(200, json=[])

        return httpx.Response(500, json={"error": f"Unhandled mock path {path}"})

    orig_async_client = httpx.AsyncClient
    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda *args, **kwargs: orig_async_client(
            transport=httpx.MockTransport(handler), **kwargs
        ),
    )

    # 1. Reject non-PDF upload
    bad_ext = client.post(
        "/api/admin/upload/resume",
        headers=headers,
        files={"file": ("resume.txt", b"hello", "text/plain")},
    )
    assert bad_ext.status_code == 400

    # 2. Upload first PDF (bucket auto-created)
    pdf_v1 = b"%PDF-1.4\n%resume v1\n%%EOF"
    up1 = client.post(
        "/api/admin/upload/resume",
        headers=headers,
        files={"file": ("Gunjan_Resume_v1.pdf", pdf_v1, "application/pdf")},
    )
    assert up1.status_code == 200, up1.text
    assert bucket_exists["resumes"] is True
    first_path = up1.json()["path"]
    assert first_path in stored_objects

    # 3. Verify public profile & download endpoints reflect v1
    dl_meta = client.get("/api/resume/download")
    assert dl_meta.status_code == 200
    assert dl_meta.json()["filename"] == "Gunjan_Resume_v1.pdf"
    assert dl_meta.json()["is_signed"] is True

    dl_file = client.get("/api/resume/file")
    assert dl_file.status_code == 200
    assert dl_file.content == pdf_v1
    assert "Gunjan_Resume_v1.pdf" in dl_file.headers["content-disposition"]

    # 4. Replace with second PDF and verify old object was cleaned up
    pdf_v2 = b"%PDF-1.7\n%resume v2 updated\n%%EOF"
    up2 = client.post(
        "/api/admin/upload/resume",
        headers=headers,
        files={"file": ("Gunjan_Resume_v2.pdf", pdf_v2, "application/pdf")},
    )
    assert up2.status_code == 200
    second_path = up2.json()["path"]
    assert second_path != first_path
    assert first_path not in stored_objects
    assert second_path in stored_objects

    dl_file_v2 = client.get("/api/resume/file")
    assert dl_file_v2.status_code == 200
    assert dl_file_v2.content == pdf_v2
    assert "Gunjan_Resume_v2.pdf" in dl_file_v2.headers["content-disposition"]

    get_settings.cache_clear()


def test_settings_reload_on_env_mtime_and_configured_upload_not_503(
    test_client, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
):
    import os
    import httpx
    from app.core import config as config_mod

    client, _ = test_client
    token = _login_admin(client)
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Verify get_settings() reloads automatically when .env file mtime changes
    fake_backend_dir = tmp_path / "fake_backend"
    fake_backend_dir.mkdir()
    env_file = fake_backend_dir / ".env"
    env_file.write_text("SUPABASE_URL=\nSUPABASE_SERVICE_ROLE_KEY=\n", encoding="utf-8")

    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    monkeypatch.setattr(config_mod, "BACKEND_DIR", fake_backend_dir)
    config_mod.get_settings.cache_clear()

    assert config_mod.get_settings().supabase_configured is False

    # Update .env and bump mtime explicitly without calling cache_clear()
    env_file.write_text(
        "SUPABASE_URL=https://reloaded.supabase.co\nSUPABASE_SERVICE_ROLE_KEY=reloaded-key\n",
        encoding="utf-8",
    )
    stat = env_file.stat()
    os.utime(env_file, ns=(stat.st_atime_ns, stat.st_mtime_ns + 1_000_000_000))

    reloaded = config_mod.get_settings()
    assert reloaded.supabase_configured is True

    # 2. Prove POST /api/admin/upload/resume proceeds past _ensure_configured() (never returns 503)
    def mock_handler(request: httpx.Request) -> httpx.Response:
        if request.method == "GET" and request.url.path == "/storage/v1/bucket/resumes":
            return httpx.Response(200, json={"id": "resumes", "name": "resumes"})
        if request.method == "POST" and request.url.path.startswith("/storage/v1/object/resumes/"):
            return httpx.Response(200, json={"Key": "resumes/ok.pdf"})
        if request.method == "POST" and request.url.path.startswith("/storage/v1/object/sign/resumes/"):
            return httpx.Response(200, json={"signedURL": "/object/sign/resumes/ok.pdf?token=t"})
        return httpx.Response(404, json={"error": "not found"})

    orig_async_client = httpx.AsyncClient
    monkeypatch.setattr(
        httpx,
        "AsyncClient",
        lambda *args, **kwargs: orig_async_client(
            transport=httpx.MockTransport(mock_handler), **kwargs
        ),
    )

    resp = client.post(
        "/api/admin/upload/resume",
        headers=headers,
        files={"file": ("Regression_Resume.pdf", b"%PDF-1.4\n%%EOF", "application/pdf")},
    )
    assert resp.status_code != 503
    assert "not configured" not in resp.text.lower()
    assert resp.status_code == 200

    config_mod.get_settings.cache_clear()




