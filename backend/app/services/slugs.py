import re

RESERVED_SLUGS: frozenset[str] = frozenset(
    {
        "admin",
        "api",
        "app",
        "auth",
        "dashboard",
        "docs",
        "editor",
        "health",
        "login",
        "logout",
        "pricing",
        "register",
        "settings",
        "signup",
        "static",
        "templates",
        "www",
    }
)

SLUG_PATTERN = re.compile(r"^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$")


def is_valid_username(slug: str) -> bool:
    normalized = slug.strip().lower()
    if normalized in RESERVED_SLUGS:
        return False
    return bool(SLUG_PATTERN.match(normalized))
