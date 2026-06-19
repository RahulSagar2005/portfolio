"""
Async email utility.

Strategy:
  1. If SENDGRID_API_KEY is set in the environment, use SendGrid's HTTPS API.
  2. Otherwise, fall back to aiosmtplib (STARTTLS on 587) for any SMTP provider
     (Gmail, Outlook, custom, etc.).

Credentials are never exposed in raised exceptions — the caller maps the
exception to a generic 500 response.
"""
from __future__ import annotations

import logging
import os
from email.message import EmailMessage
from typing import Optional

import aiosmtplib
import httpx
from dotenv import load_dotenv

from backend.models.schemas import ContactForm

load_dotenv()
log = logging.getLogger(__name__)

SENDGRID_API_KEY: Optional[str] = os.getenv("SENDGRID_API_KEY")
SMTP_HOST: Optional[str] = os.getenv("SMTP_HOST")
SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER: Optional[str] = os.getenv("SMTP_USER")
SMTP_PASS: Optional[str] = os.getenv("SMTP_PASS")
CONTACT_RECEIVER: Optional[str] = os.getenv("CONTACT_RECEIVER", SMTP_USER)


def _is_bot(form: ContactForm) -> bool:
    """Honeypot check — bots typically fill every input."""
    return bool(form.hp_field and form.hp_field.strip())


def _build_message(form: ContactForm) -> EmailMessage:
    """Construct a plain-text email from the form payload."""
    msg = EmailMessage()
    sender = f"{form.name} <{form.email}>"
    msg["From"] = sender
    msg["To"] = CONTACT_RECEIVER or "noreply@example.com"
    msg["Subject"] = f"[Portfolio] {form.subject}"
    msg["Reply-To"] = form.email

    body = (
        f"New contact form submission\n"
        f"==========================\n\n"
        f"Name:    {form.name}\n"
        f"Email:   {form.email}\n"
        f"Subject: {form.subject}\n\n"
        f"Message:\n{form.message}\n"
    )
    msg.set_content(body)
    return msg


async def _send_via_sendgrid(form: ContactForm) -> None:
    """Send via SendGrid's v3 API using httpx."""
    payload = {
        "personalizations": [
            {
                "to": [{"email": CONTACT_RECEIVER}],
                "subject": f"[Portfolio] {form.subject}",
            }
        ],
        "from": {"email": SMTP_USER or "noreply@example.com", "name": form.name},
        "reply_to": {"email": form.email, "name": form.name},
        "content": [
            {
                "type": "text/plain",
                "value": (
                    f"Name: {form.name}\n"
                    f"Email: {form.email}\n"
                    f"Subject: {form.subject}\n\n"
                    f"Message:\n{form.message}\n"
                ),
            }
        ],
    }
    headers = {
        "Authorization": f"Bearer {SENDGRID_API_KEY}",
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        r = await client.post(
            "https://api.sendgrid.com/v3/mail/send",
            json=payload,
            headers=headers,
        )
    if r.status_code >= 300:
        # Log full detail server-side; raise a clean exception.
        log.error("SendGrid error %s: %s", r.status_code, r.text)
        raise RuntimeError("Email provider rejected the request")


async def _send_via_smtp(form: ContactForm) -> None:
    """Send via SMTP using aiosmtplib with STARTTLS."""
    if not (SMTP_HOST and SMTP_USER and SMTP_PASS):
        raise RuntimeError("SMTP is not configured")

    msg = _build_message(form)
    await aiosmtplib.send(
        msg,
        hostname=SMTP_HOST,
        port=SMTP_PORT,
        username=SMTP_USER,
        password=SMTP_PASS,
        start_tls=True,
    )


async def send_email(form: ContactForm) -> None:
    """Public entrypoint. Silently drops honeypot submissions, otherwise sends.

    Raises:
        RuntimeError: on any provider failure. Callers should map to a generic
            500 response and log the error server-side.
    """
    if _is_bot(form):
        log.info("Dropped honeypot submission from %s", form.email)
        return

    if SENDGRID_API_KEY:
        await _send_via_sendgrid(form)
        return

    await _send_via_smtp(form)
