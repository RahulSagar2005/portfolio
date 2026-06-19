"""
Pydantic v2 schemas for request/response models.

Note: Pydantic v2 uses `model_config = ConfigDict(...)` instead of the v1
`class Config: ...` inner class.
"""
from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ContactForm(BaseModel):
    """Payload for POST /api/contact."""

    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=10, max_length=5000)
    # Honeypot — must be empty for legitimate submissions.
    # Real users never see or fill this; bots typically fill every input.
    hp_field: Optional[str] = Field(default=None, max_length=200)


class ContactResponse(BaseModel):
    status: str
    message: str


class ProjectTag(BaseModel):
    pass  # Tags are plain strings; using this as a marker for future typing.


class Project(BaseModel):
    id: str
    title: str
    description: str
    tags: List[str]
    category: str
    github: Optional[str] = None
    demo: Optional[str] = None
    highlights: List[str] = []


class Skill(BaseModel):
    name: str
    level: int = Field(..., ge=0, le=100)
    icon: Optional[str] = None  # short marker (emoji / text)


class SkillCategory(BaseModel):
    category: str
    skills: List[Skill]


# Pydantic v2 config example — keep one model with an explicit config to
# demonstrate the v2 syntax for future reference.
class _Example(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
