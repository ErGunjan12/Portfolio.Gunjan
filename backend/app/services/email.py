import logging
import smtplib
from email.message import EmailMessage

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def send_contact_notification(
    *, sender_name: str, sender_email: str, subject: str, body: str
) -> bool:
    """Send optional email notification when SMTP is configured. Returns True if sent."""
    settings = get_settings()
    if not settings.smtp_configured:
        return False

    msg = EmailMessage()
    from_addr = settings.SMTP_FROM_EMAIL.strip() or settings.SMTP_USER.strip()
    msg["Subject"] = f"[Portfolio Contact] {subject}"
    msg["From"] = from_addr
    msg["To"] = settings.CONTACT_NOTIFICATION_EMAIL.strip()
    msg["Reply-To"] = sender_email
    msg.set_content(
        f"New portfolio inquiry received:\n\n"
        f"Name: {sender_name}\n"
        f"Email: {sender_email}\n"
        f"Subject: {subject}\n\n"
        f"Message:\n{body}\n"
    )

    try:
        if settings.SMTP_PORT == 465:
            with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
        else:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
        return True
    except Exception as exc:
        logger.warning("Failed to send SMTP contact notification: %s", exc)
        return False
