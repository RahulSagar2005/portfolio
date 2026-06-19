"""
POST /api/contact — accept a contact form submission and forward via email.

Security:
  * Honeypot field is honored: if non-empty, the server silently accepts
    (returns success) but does not actually email — a cheap bot mitigation.
  * Errors are mapped to a generic message in the response; full detail is
    logged server-side. This avoids leaking SMTP / SendGrid internals to the
    public.
"""
from __future__ import annotations

import logging

from fastapi import APIRouter, HTTPException, status

from backend.models.schemas import ContactForm, ContactResponse
from backend.utils.mailer import send_email

router = APIRouter()
log = logging.getLogger(__name__)


@router.post(
    "/api/contact",
    response_model=ContactResponse,
    status_code=status.HTTP_200_OK,
)
async def contact(form: ContactForm) -> ContactResponse:
    try:
        await send_email(form)
    except Exception as exc:  # noqa: BLE001
        # Log full detail server-side; do NOT echo to client.
        log.exception("Contact form delivery failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not deliver message. Please try again later.",
        )

    return ContactResponse(
        status="success",
        message="Message delivered. I'll get back to you soon.",
    )
