"""
FastAPI entrypoint.

The frontend is served as static files at `/`. The contact form posts to
`/api/contact`; the project / skill data is served from `/api/projects` and
`/api/skills`.
"""
from __future__ import annotations

from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Load .env early so the mailer picks it up on import.
load_dotenv()

from backend.routers import contact, projects  # noqa: E402

app = FastAPI(
    title="Portfolio API",
    version="1.0.0",
    description="ML / AI portfolio — backend serving projects, skills, and contact.",
)

# CORS — open for local dev. Tighten allow_origins in production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(contact.router)
app.include_router(projects.router)

# Static frontend — root path serves index.html, with html=True so unknown
# paths still fall back to it (so direct deep-links work).
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="static")
