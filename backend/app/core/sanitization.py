import hashlib
import re
from typing import Optional

_SCRIPT_STYLE_RE = re.compile(r"<(script|style)[^>]*>.*?</\1>", re.IGNORECASE | re.DOTALL)
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_MULTI_SPACE_RE = re.compile(r"[ \t]{2,}")


def sanitize_text(value: str, *, allow_newlines: bool = False) -> str:
    """Strip HTML tags, script blocks, and unsafe control characters."""
    cleaned = _SCRIPT_STYLE_RE.sub("", value)
    cleaned = _HTML_TAG_RE.sub("", cleaned)
    cleaned = _CONTROL_CHARS_RE.sub("", cleaned)
    if not allow_newlines:
        cleaned = cleaned.replace("\r", " ").replace("\n", " ")
        cleaned = _MULTI_SPACE_RE.sub(" ", cleaned)
    else:
        cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n")
    return cleaned.strip()


def sanitize_optional_url(value: Optional[str]) -> Optional[str]:
    """Ensure optional URLs only use http:// or https:// protocols."""
    if value is None:
        return None
    trimmed = value.strip()
    if not trimmed:
        return None
    if not (trimmed.startswith("https://") or trimmed.startswith("http://")):
        raise ValueError("URL must start with http:// or https://")
    return trimmed


def compute_contact_hash(email: str, subject: str, message: str) -> str:
    """Compute a deterministic hash for duplicate contact submission detection."""
    normalized = f"{email.strip().lower()}|{subject.strip().lower()}|{message.strip().lower()}"
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()
