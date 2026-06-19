"""
Read-only endpoints serving the JSON data files used by the frontend.
"""
from __future__ import annotations

import asyncio
import json
from pathlib import Path
from typing import List

from fastapi import APIRouter

from backend.models.schemas import Project, SkillCategory

router = APIRouter()

# backend/routers/projects.py  ->  backend/data/*.json
_DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def _load_json(filename: str):
    with (_DATA_DIR / filename).open("r", encoding="utf-8") as f:
        return json.load(f)


@router.get("/api/projects", response_model=List[Project])
async def get_projects() -> list:
    """Serve the project catalog."""
    return await asyncio.to_thread(_load_json, "projects.json")


@router.get("/api/skills", response_model=List[SkillCategory])
async def get_skills() -> list:
    """Serve the skills catalog grouped by category."""
    return await asyncio.to_thread(_load_json, "skills.json")
