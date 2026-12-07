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

