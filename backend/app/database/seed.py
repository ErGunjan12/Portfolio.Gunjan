"""Idempotent database seeder populated from Gunjan Nandeshwar's resume PDF."""

import logging

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.database.session import get_session_factory
from app.models.portfolio import (
    Achievement,
    AdminUser,
    Education,
    Experience,
    Profile,
    Project,
    Skill,
)

logger = logging.getLogger(__name__)


def seed_portfolio_data(db: Session) -> None:
    """Populate portfolio tables from resume source of truth if empty."""
    if db.scalar(select(func.count(Profile.id))) == 0:
        db.add(
            Profile(
                full_name="Gunjan Nandeshwar",
                hero_heading="Hi, I'm Gunjan Nandeshwar",
                title="AI Engineer | Python Developer | RAG & Machine Learning Enthusiast",
                summary=(
                    "AI Engineer building retrieval-augmented and document intelligence systems "
                    "end-to-end. Work spans hybrid RAG pipelines, multi-modal medical report "
                    "analysis, GovTech compliance automation, and evaluation-driven development. "
                    "SIH 2025 Grand Finalist (Top 5 Nationally); PIC 2025 state-level winner. "
                    "Deepening expertise in backend AI systems."
                ),
                location="Nagpur, Maharashtra, India",
                email="gunjannandeshwar2005@gmail.com",
                linkedin_url="https://linkedin.com/in/gunjannandeshwar",
                github_url="https://github.com/gunjannan2005",
            )
        )

    if db.scalar(select(func.count(Skill.id))) == 0:
        skills_seed = [
            # Languages
            ("Python", "Languages", 95, 1),
            # AI / RAG
            ("Hybrid Retrieval", "AI / RAG", 92, 2),
            ("FAISS", "AI / RAG", 90, 3),
            ("BM25", "AI / RAG", 88, 4),
            ("Reciprocal Rank Fusion", "AI / RAG", 88, 5),
            ("Reranking", "AI / RAG", 86, 6),
            ("Semantic Chunking", "AI / RAG", 90, 7),
            ("Retrieval Evaluation", "AI / RAG", 86, 8),
            ("Prompt Engineering", "AI / RAG", 92, 9),
            # ML / Math
            ("Supervised & Unsupervised Learning", "ML / Math", 88, 10),
            ("Regression", "ML / Math", 86, 11),
            ("Classification", "ML / Math", 88, 12),
            # Backend
            ("FastAPI", "Backend", 92, 13),
            ("REST APIs", "Backend", 90, 14),
            ("SQLite", "Backend", 85, 15),
            # Libraries
            ("Scikit-learn", "Libraries", 88, 16),
            ("NumPy", "Libraries", 90, 17),
            ("Pandas", "Libraries", 90, 18),
            ("Sentence-Transformers", "Libraries", 88, 19),
            ("PyMuPDF", "Libraries", 92, 20),
            ("Tesseract OCR", "Libraries", 90, 21),
            ("Gemini API", "Libraries", 92, 22),
            ("OpenAI API", "Libraries", 90, 23),
            # Tools
            ("Git", "Tools", 88, 24),
            ("Linux", "Tools", 84, 25),
        ]
        for name, category, proficiency, order in skills_seed:
            db.add(
                Skill(
                    name=name,
                    category=category,
                    proficiency=proficiency,
                    display_order=order,
                )
            )

    if db.scalar(select(func.count(Experience.id))) == 0:
        db.add(
            Experience(
                role="Intern",
                company="ITNetworkz Infosystems Pvt. Ltd.",
                location="Nagpur",
                duration="Feb 2026 – Mar 2026",
                highlights=[
                    (
                        "Primary role was software testing — writing test cases, validating APIs, "
                        "and checking features for bugs and reliability before release, using tools "
                        "like Pytest."
                    ),
                    (
                        "Executed manual and automated regression testing across releases, logging "
                        "and tracking defects through resolution to ensure consistent product "
                        "reliability."
                    ),
                ],
                display_order=1,
            )
        )

    if db.scalar(select(func.count(Project.id))) == 0:
        projects_seed = [
            Project(
                title="HealthIQ – Multi-Modal Diagnostic & Clinical Biomarker Suite",
                subtitle="Multi-Modal Medical Report Intelligence",
                badge="2025 – 2026",
                summary=(
                    "Dual-engine medical report intelligence platform normalising over 100 "
                    "diagnostic parameter variants across eight laboratory panels and computing "
                    "evidence-backed organ health scores with PHI redaction."
                ),
                highlights=[
                    (
                        "Built a dual-engine medical report parser combining native PDF text "
                        "extraction with neural OCR for degraded physical lab scans, normalising "
                        "over a hundred diagnostic parameter variants across eight major "
                        "laboratory panels."
                    ),
                    (
                        "Computed evidence-backed organ health scores across five physiological "
                        "systems — cardiovascular, renal, hepatic, metabolic, and hematologic — "
                        "surfaced through a conversational assistant wrapped behind prompt "
                        "sanitisation and PHI redaction."
                    ),
                ],
                tech_stack=[
                    "FastAPI",
                    "React 18",
                    "TypeScript",
                    "TailwindCSS",
                    "PyMuPDF",
                    "Tesseract",
                    "OpenAI GPT-5 Nano",
                ],
                github_url="https://github.com/gunjannan2005/HealthIQ",
                featured=True,
                display_order=1,
            ),
            Project(
                title="Smart Approval AI – Regulatory Compliance Automation",
                subtitle="AICTE & UGC Institutional Compliance Platform",
                badge="SIH 2025 – Top 5 National",
                summary=(
                    "Automated AICTE and UGC institutional compliance review for regulatory bodies, "
                    "parsing institutional PDFs and spreadsheets to extract 50+ structured KPIs "
                    "with Gemini 2.5 Flash natural language gap-analysis."
                ),
                highlights=[
                    (
                        "Automated AICTE and UGC institutional compliance review for regulatory "
                        "bodies, replacing fully manual document scrutiny; ranked Top 5 nationally "
                        "at SIH 2025 Grand Finale from over five hundred competing teams."
                    ),
                    (
                        "Built the complete document ingestion layer parsing institutional PDFs "
                        "and spreadsheets, auto-classifying document types, and extracting over "
                        "fifty structured compliance KPIs without human intervention."
                    ),
                    (
                        "Integrated Gemini 2.5 Flash for natural language gap-analysis queries "
                        "over extracted KPI data; deployed with role-based multi-tenant access on "
                        "Railway and Vercel."
                    ),
                ],
                tech_stack=[
                    "Python",
                    "FastAPI",
                    "Gemini 2.5 Flash",
                    "Next.js 14",
                    "PyMuPDF",
                    "SQLite",
                    "MongoDB",
                ],
                github_url="https://github.com/gunjannan2005/AI-ACCREDATION-SYSTEM",
                featured=True,
                display_order=2,
            ),
            Project(
                title="Legal Metrology Compliance System – GovTech Regulatory AI",
                subtitle="Statutory Packaging Inspection & WhatsApp Field Agent",
                badge="SIH 2026",
                summary=(
                    "Statutory packaging inspection platform enforcing Legal Metrology (Packaged "
                    "Commodities) Rules 2011 for the Department of Consumer Affairs, complete with "
                    "a Twilio WhatsApp field agent and ReportLab PDF dossiers."
                ),
                highlights=[
                    (
                        "Built a statutory packaging inspection platform enforcing Legal Metrology "
                        "(Packaged Commodities) Rules 2011 for the Department of Consumer Affairs, "
                        "inspecting multi-surface commodities and resolving cross-surface "
                        "statutory label pointers automatically."
                    ),
                    (
                        "Deployed a WhatsApp field agent via Twilio enabling inspectors to "
                        "photograph packages and instantly receive compliance scorecards and "
                        "court-ready PDF dossiers generated by ReportLab."
                    ),
                ],
                tech_stack=[
                    "FastAPI",
                    "React 18 PWA",
                    "Tesseract 5.4",
                    "Gemini Vision",
                    "Twilio WhatsApp",
                    "ReportLab",
                ],
                github_url="https://github.com/gunjannan2005/Legal-metrology-compliance-system",
                featured=True,
                display_order=3,
            ),
        ]
        db.add_all(projects_seed)

    if db.scalar(select(func.count(Education.id))) == 0:
        db.add(
            Education(
                degree="B.Tech — Information Technology",
                institution="Priyadarshini College of Engineering, Nagpur (RTMNU University)",
                duration="Sep 2023 — Sep 2027 (Expected)",
                grade="CGPA: 8.21 / 10",
                description=(
                    "Undergraduate engineering coursework in Information Technology with applied "
                    "focus on AI systems, retrieval-augmented generation, and backend engineering."
                ),
                display_order=1,
            )
        )

    if db.scalar(select(func.count(Achievement.id))) == 0:
        achievements_seed = [
            Achievement(
                title="SIH 2025 – Grand Finale, Top 5 Nationally (1st Runner-Up)",
                description=(
                    "Ranked Top 5 nationally from 500+ teams: AI compliance pipeline singled out "
                    "by judges as a standout contribution."
                ),
                category="National Hackathon",
                year="2025",
                highlight_metric="Top 5 / 500+ Teams",
                display_order=1,
            ),
            Achievement(
                title="CODEX Hackfest 2026 – 2nd Runner-Up (State Level)",
                description="Built a multi-organ medical report intelligence platform.",
                category="State Hackathon",
                year="2026",
                highlight_metric="2nd Runner-Up",
                display_order=2,
            ),
            Achievement(
                title="TechSprint 2026 – 1st Runner-Up (GDG On Campus)",
                description=(
                    "Built an explainable AI accreditation tool with automated compliance scoring "
                    "among 100+ competing teams."
                ),
                category="Hackathon",
                year="2026",
                highlight_metric="1st Runner-Up / 100+ Teams",
                display_order=3,
            ),
            Achievement(
                title="Patent Gems of Vidarbha 2025 – PIC 2025 Winner",
                description=(
                    "Won PIC 2025, recognised by Hon. Nitin Gadkari; featured in Advantage "
                    "Vidarbha."
                ),
                category="Innovation & Patent",
                year="2025",
                highlight_metric="State-Level Winner",
                display_order=4,
            ),
            Achievement(
                title="IIT Bombay E-Cell & Computsav 2025",
                description=(
                    "Winner – Eureka Ideathon 2025 & Zonal 2024; 2nd Prize (Paper & Project) at "
                    "Computsav."
                ),
                category="Ideathon & Paper",
                year="2025",
                highlight_metric="Winner & 2nd Prize",
                display_order=5,
            ),
            Achievement(
                title="11+ Competition Wins Across National Events",
                description=(
                    "11+ competition wins across national hackathons, ideathons, and paper "
                    "competitions (2024–2025)."
                ),
                category="Milestone",
                year="2024–2025",
                highlight_metric="11+ Wins",
                display_order=6,
            ),
        ]
        db.add_all(achievements_seed)

    db.commit()


def ensure_admin_from_env(db: Session) -> None:
    """Create initial admin user only when env credentials are explicitly configured."""
    settings = get_settings()
    username = settings.ADMIN_USERNAME.strip()
    email = settings.ADMIN_EMAIL.strip()
    password = settings.ADMIN_PASSWORD.strip()

    if not (username and email and password):
        logger.info("Admin bootstrap skipped: ADMIN_USERNAME/ADMIN_EMAIL/ADMIN_PASSWORD not set.")
        return

    if password == "change-this-strong-password-before-deploy":
        logger.warning("Admin bootstrap skipped: replace placeholder ADMIN_PASSWORD in .env.")
        return

    existing = db.scalar(
        select(AdminUser).where(
            (AdminUser.username == username) | (AdminUser.email == email)
        )
    )
    if existing:
        return

    db.add(
        AdminUser(
            username=username,
            email=email,
            password_hash=hash_password(password),
            is_active=True,
        )
    )
    db.commit()
    logger.info("Bootstrapped initial admin account '%s' from environment.", username)


if __name__ == "__main__":
    session_factory = get_session_factory()
    with session_factory() as session:
        seed_portfolio_data(session)
        ensure_admin_from_env(session)
        print("Database seeded successfully.")
