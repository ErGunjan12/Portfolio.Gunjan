# Gunjan Nandeshwar — Full-Stack AI Engineer Portfolio

A production-ready full-stack portfolio web application built with **React + TypeScript + Tailwind CSS + Framer Motion** on the frontend, **Python + FastAPI + SQLAlchemy + Alembic** on the backend, **PostgreSQL** for persistent relational data, and **Supabase Storage** for resume PDFs and portfolio media.

## Project Structure

```text
portfoliome/
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, NeuralBackground, ProjectModal, ProtectedRoute, Footer
│   │   ├── hooks/          # usePortfolioData, useAuth
│   │   ├── pages/          # PortfolioPage, AdminLoginPage, AdminDashboardPage
│   │   ├── sections/       # Hero, About, Skills, Experience, Projects, Education, Achievements, Contact
│   │   ├── services/       # Axios REST API client
│   │   ├── types/          # TypeScript interfaces
│   │   └── assets/
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── backend/
│   ├── alembic/            # PostgreSQL database migrations
│   ├── app/
│   │   ├── api/            # Public & protected Admin REST endpoints
│   │   ├── core/           # Config, JWT + bcrypt security, sanitization, rate limiting
│   │   ├── database/       # SQLAlchemy session & idempotent resume data seeder
│   │   ├── models/         # ORM models (8 core tables + revoked_tokens)
│   │   ├── schemas/        # Pydantic validation schemas
│   │   ├── services/       # Supabase Storage & optional SMTP notification services
│   │   └── main.py         # FastAPI application entrypoint
│   ├── tests/              # Pytest API & validation suite
│   ├── .env.example
│   ├── alembic.ini
│   └── requirements.txt
└── README.md
```

---

## 1. Database & Storage Setup (PostgreSQL + Supabase)

### A. PostgreSQL (Supabase or Neon)
1. Create a PostgreSQL database on **Supabase** or **Neon**.
2. Copy the connection string into `backend/.env` as `DATABASE_URL`:
   ```env
   DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@db.YOUR_REF.supabase.co:5432/postgres?sslmode=require
   ```

### B. Supabase Storage Buckets
1. In your Supabase project, go to **Storage → New Bucket** and create three buckets:
   - `resumes` (**Private** recommended — set `SUPABASE_RESUMES_PUBLIC=false` so `/api/resume/download` generates time-limited signed URLs)
   - `project-images` (**Public**)
   - `profile-images` (**Public**)
2. Copy your **Project URL** and **Service Role Key** (from **Project Settings → API**) into `backend/.env`:
   ```env
   SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
   > Never expose `SUPABASE_SERVICE_ROLE_KEY` in the frontend. All uploads are validated and proxied by FastAPI.

---

## 2. Backend Local Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Edit `backend/.env` with your `DATABASE_URL`, `JWT_SECRET_KEY`, `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and Supabase credentials.

Run Alembic migrations and seed Gunjan Nandeshwar's resume data + admin user:

```powershell
alembic upgrade head
python -m app.database.seed
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Swagger UI API Docs: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

Run backend test suite:

```powershell
pytest tests/test_api.py -v
```

---

## 3. Frontend Local Setup

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

- Public portfolio: `http://localhost:5173`
- Admin login: `http://localhost:5173/admin/login`
- Admin dashboard: `http://localhost:5173/admin`

*(There is intentionally no public admin registration route; admin accounts are seeded securely from `backend/.env`.)*

---

## 4. Production Deployment

### Backend (Render or Railway)
- **Root Directory**: `backend`
- **Build Command**: `pip install -r requirements.txt`
- **Pre-Deploy / Start Command**:
  `alembic upgrade head && python -m app.database.seed && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Configure all variables from `backend/.env.example`, setting `ENVIRONMENT=production`, `COOKIE_SECURE=true`, and `CORS_ORIGINS=https://your-vercel-domain.vercel.app`.

### Frontend (Vercel)
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**: `VITE_API_BASE_URL=https://your-backend-service.onrender.com/api`
- `frontend/vercel.json` handles SPA routing for `/admin` and `/admin/login`.
