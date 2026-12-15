from datetime import date, datetime, timedelta, timezone
import json
import re
import time
from typing import Literal
from urllib.parse import urlparse

from fastapi import APIRouter, HTTPException, Query, Response, status
import httpx
from pydantic import BaseModel

from app.core.config import get_settings

router = APIRouter()

GITHUB_USERNAME_RE = re.compile(r"^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$")
LEETCODE_USERNAME_RE = re.compile(r"^[a-zA-Z0-9_-]{1,40}$")

TD_TAG_RE = re.compile(r"<td\b[^>]*>", re.IGNORECASE)
ATTR_DATA_DATE_RE = re.compile(r'data-date="(\d{4}-\d{2}-\d{2})"')
ATTR_DATA_LEVEL_RE = re.compile(r'data-level="([0-4])"')
ATTR_ID_RE = re.compile(r'id="([^"]+)"')
TOOLTIP_RE = re.compile(
    r'<tool-tip\b[^>]*for="([^"]+)"[^>]*>(.*?)</tool-tip>',
    re.IGNORECASE | re.DOTALL,
)
TOTAL_HEADING_RE = re.compile(
    r"([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year",
    re.IGNORECASE,
)
COUNT_PREFIX_RE = re.compile(r"^\s*([\d,]+)\s+contribution", re.IGNORECASE)

CACHE_TTL_SECONDS = 300  # 5 minutes
MAX_CACHE_ENTRIES = 500


class ActivityDayCell(BaseModel):
    date: str
    count: int
    level: Literal[0, 1, 2, 3, 4]


class ActivityHeatmapResponse(BaseModel):
    username: str
    profile_url: str
    total_contributions: int
    year_label: str
    weeks: list[list[ActivityDayCell]]
    fetched_at: str


_heatmap_cache: dict[str, tuple[float, ActivityHeatmapResponse]] = {}


def clear_heatmap_cache() -> None:
    _heatmap_cache.clear()


def _get_cached(cache_key: str) -> ActivityHeatmapResponse | None:
    entry = _heatmap_cache.get(cache_key)
    if not entry:
        return None
    expires_at, value = entry
    if time.monotonic() > expires_at:
        _heatmap_cache.pop(cache_key, None)
        return None
    return value


def _set_cached(cache_key: str, value: ActivityHeatmapResponse) -> None:
    if len(_heatmap_cache) >= MAX_CACHE_ENTRIES:
        oldest_key = next(iter(_heatmap_cache))
        _heatmap_cache.pop(oldest_key, None)
    _heatmap_cache[cache_key] = (time.monotonic() + CACHE_TTL_SECONDS, value)


def extract_github_username(raw: str) -> str:
    text = raw.strip()
    if not text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Enter a GitHub username or profile link.",
        )

    candidate = text
    if "github.com" in text.lower():
        normalized = text if "://" in text else f"https://{text}"
        parsed = urlparse(normalized)
        host = (parsed.hostname or "").lower()
        if host not in ("github.com", "www.github.com"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Enter a valid github.com profile link or username.",
            )
        segments = [seg for seg in parsed.path.split("/") if seg]
        if not segments:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="GitHub profile link is missing a username.",
            )
        candidate = segments[0]
    else:
        candidate = candidate.lstrip("@").strip("/")

    if not GITHUB_USERNAME_RE.match(candidate):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Enter a valid GitHub username (letters, numbers, and hyphens).",
        )
    return candidate


def extract_leetcode_username(raw: str) -> str:
    text = raw.strip()
    if not text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Enter a LeetCode username or profile link.",
        )

    candidate = text
    if "leetcode.com" in text.lower():
        normalized = text if "://" in text else f"https://{text}"
        parsed = urlparse(normalized)
        host = (parsed.hostname or "").lower()
        if host not in ("leetcode.com", "www.leetcode.com"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Enter a valid leetcode.com profile link or username.",
            )
        segments = [seg for seg in parsed.path.split("/") if seg]
        if segments and segments[0] == "u":
            segments = segments[1:]
        if not segments:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="LeetCode profile link is missing a username.",
            )
        candidate = segments[0]
    else:
        candidate = candidate.lstrip("@").strip("/")

    if not LEETCODE_USERNAME_RE.match(candidate):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Enter a valid LeetCode username.",
        )
    return candidate


def _group_days_into_weeks(days: list[ActivityDayCell]) -> list[list[ActivityDayCell]]:
    """Group sorted YYYY-MM-DD cells into Sunday-starting weekly columns."""
    if not days:
        return []

    sorted_days = sorted(days, key=lambda d: d.date)
    by_date = {d.date: d for d in sorted_days}

    first_dt = date.fromisoformat(sorted_days[0].date)
    last_dt = date.fromisoformat(sorted_days[-1].date)

    # Align start back to Sunday (Python weekday: Mon=0..Sun=6 -> Sun offset = (weekday + 1) % 7)
    start_dt = first_dt - timedelta(days=(first_dt.weekday() + 1) % 7)

    weeks: list[list[ActivityDayCell]] = []
    cursor = start_dt
    while cursor <= last_dt:
        week: list[ActivityDayCell] = []
        for offset in range(7):
            day_dt = cursor + timedelta(days=offset)
            if day_dt > last_dt:
                break
            iso = day_dt.isoformat()
            cell = by_date.get(iso)
            if cell is None:
                week.append(ActivityDayCell(date=iso, count=0, level=0))
            else:
                week.append(cell)
        if week:
            weeks.append(week)
        cursor += timedelta(days=7)

    # Keep the latest 53 weeks at most to fit the 52/53-column grid neatly
    if len(weeks) > 53:
        weeks = weeks[-53:]
    return weeks


def _compute_year_label(weeks: list[list[ActivityDayCell]]) -> str:
    if not weeks or not weeks[0] or not weeks[-1]:
        return "Last 12 months"
    start_year = weeks[0][0].date[:4]
    end_year = weeks[-1][-1].date[:4]
    if start_year == end_year:
        return start_year
    return f"{start_year}–{end_year[-2:]}"


def parse_github_contributions_html(username: str, html: str) -> ActivityHeatmapResponse:
    tooltips: dict[str, str] = {}
    for match in TOOLTIP_RE.finditer(html):
        cell_id = match.group(1)
        text = re.sub(r"<[^>]+>", "", match.group(2)).strip()
        tooltips[cell_id] = text

    level_fallback_counts = {0: 0, 1: 1, 2: 3, 3: 6, 4: 10}
    days: list[ActivityDayCell] = []

    for td_match in TD_TAG_RE.finditer(html):
        tag = td_match.group(0)
        date_m = ATTR_DATA_DATE_RE.search(tag)
        level_m = ATTR_DATA_LEVEL_RE.search(tag)
        if not date_m or not level_m:
            continue

        day_str = date_m.group(1)
        level_int = int(level_m.group(1))
        if level_int not in (0, 1, 2, 3, 4):
            level_int = 0
        level_lit: Literal[0, 1, 2, 3, 4] = level_int  # type: ignore[assignment]

        id_m = ATTR_ID_RE.search(tag)
        count = level_fallback_counts[level_int]
        if id_m and id_m.group(1) in tooltips:
            tip = tooltips[id_m.group(1)]
            if tip.lower().startswith("no contribution"):
                count = 0
            else:
                count_m = COUNT_PREFIX_RE.search(tip)
                if count_m:
                    count = int(count_m.group(1).replace(",", ""))

        days.append(ActivityDayCell(date=day_str, count=count, level=level_lit))

    if not days:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to parse GitHub contributions right now. Try again shortly.",
        )

    weeks = _group_days_into_weeks(days)

    total_m = TOTAL_HEADING_RE.search(html)
    if total_m:
        total = int(total_m.group(1).replace(",", ""))
    else:
        total = sum(d.count for d in days)

    return ActivityHeatmapResponse(
        username=username,
        profile_url=f"https://github.com/{username}",
        total_contributions=total,
        year_label=_compute_year_label(weeks),
        weeks=weeks,
        fetched_at=datetime.now(timezone.utc).isoformat(),
    )


async def _fetch_github_graphql(
    username: str, token: str
) -> ActivityHeatmapResponse | None:
    query = """
    query($login: String!) {
      user(login: $login) {
        login
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
    """
    level_map: dict[str, Literal[0, 1, 2, 3, 4]] = {
        "NONE": 0,
        "FIRST_QUARTILE": 1,
        "SECOND_QUARTILE": 2,
        "THIRD_QUARTILE": 3,
        "FOURTH_QUARTILE": 4,
    }
    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.post(
            "https://api.github.com/graphql",
            json={"query": query, "variables": {"login": username}},
            headers={
                "Authorization": f"Bearer {token}",
                "User-Agent": "Bragpage/1.0",
            },
        )
    if res.status_code != 200:
        return None
    payload = res.json()
    user_data = (payload.get("data") or {}).get("user")
    if user_data is None:
        if payload.get("errors"):
            return None
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"GitHub user '{username}' was not found.",
        )

    cal = user_data["contributionsCollection"]["contributionCalendar"]
    weeks: list[list[ActivityDayCell]] = []
    for w in cal.get("weeks", []):
        col: list[ActivityDayCell] = []
        for day in w.get("contributionDays", []):
            col.append(
                ActivityDayCell(
                    date=day["date"],
                    count=int(day["contributionCount"]),
                    level=level_map.get(day["contributionLevel"], 0),
                )
            )
        if col:
            weeks.append(col)

    return ActivityHeatmapResponse(
        username=user_data.get("login", username),
        profile_url=f"https://github.com/{user_data.get('login', username)}",
        total_contributions=int(cal.get("totalContributions", 0)),
        year_label=_compute_year_label(weeks),
        weeks=weeks[-53:],
        fetched_at=datetime.now(timezone.utc).isoformat(),
    )


async def fetch_github_contributions(username: str) -> ActivityHeatmapResponse:
    settings = get_settings()
    if settings.github_token:
        gql = await _fetch_github_graphql(username, settings.github_token)
        if gql is not None:
            return gql

    url = f"https://github.com/users/{username}/contributions"
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            res = await client.get(
                url,
                headers={
                    "User-Agent": "Bragpage/1.0 (+https://bragpage.dev)",
                    "Accept": "text/html,application/xhtml+xml",
                    "Cache-Control": "no-cache",
                },
            )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to reach GitHub right now. Check your connection and try again.",
        ) from exc

    if res.status_code == 404:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"GitHub user '{username}' was not found.",
        )
    if res.status_code == 429:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GitHub is rate-limiting requests right now. Try again in a minute.",
        )
    if res.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to load GitHub contributions right now. Try again shortly.",
        )

    return parse_github_contributions_html(username, res.text)


def build_leetcode_heatmap(
    username: str, submission_calendar_raw: str | dict[str, int]
) -> ActivityHeatmapResponse:
    if isinstance(submission_calendar_raw, str):
        try:
            calendar_map = json.loads(submission_calendar_raw or "{}")
        except json.JSONDecodeError:
            calendar_map = {}
    else:
        calendar_map = submission_calendar_raw or {}

    counts_by_iso: dict[str, int] = {}
    for ts_str, raw_count in calendar_map.items():
        try:
            ts = int(ts_str)
            cnt = int(raw_count)
        except (ValueError, TypeError):
            continue
        day_iso = datetime.fromtimestamp(ts, tz=timezone.utc).date().isoformat()
        counts_by_iso[day_iso] = counts_by_iso.get(day_iso, 0) + max(0, cnt)

    today = datetime.now(timezone.utc).date()
    start_window = today - timedelta(days=364)
    # Align start back to Sunday
    start_sunday = start_window - timedelta(days=(start_window.weekday() + 1) % 7)

    non_zero = sorted(
        cnt
        for iso, cnt in counts_by_iso.items()
        if cnt > 0 and iso >= start_sunday.isoformat() and iso <= today.isoformat()
    )
    max_cnt = non_zero[-1] if non_zero else 0

    def to_level(cnt: int) -> Literal[0, 1, 2, 3, 4]:
        if cnt <= 0 or max_cnt <= 0:
            return 0
        ratio = cnt / max_cnt
        if ratio <= 0.25:
            return 1
        if ratio <= 0.5:
            return 2
        if ratio <= 0.75:
            return 3
        return 4

    weeks: list[list[ActivityDayCell]] = []
    total = 0
    cursor = start_sunday
    while cursor <= today:
        col: list[ActivityDayCell] = []
        for offset in range(7):
            day_dt = cursor + timedelta(days=offset)
            if day_dt > today:
                break
            iso = day_dt.isoformat()
            cnt = counts_by_iso.get(iso, 0)
            total += cnt
            col.append(ActivityDayCell(date=iso, count=cnt, level=to_level(cnt)))
        if col:
            weeks.append(col)
        cursor += timedelta(days=7)

    return ActivityHeatmapResponse(
        username=username,
        profile_url=f"https://leetcode.com/u/{username}/",
        total_contributions=total,
        year_label=_compute_year_label(weeks),
        weeks=weeks[-53:],
        fetched_at=datetime.now(timezone.utc).isoformat(),
    )


async def fetch_leetcode_contributions(username: str) -> ActivityHeatmapResponse:
    query = """
    query userProfileCalendar($username: String!) {
      matchedUser(username: $username) {
        username
        userCalendar {
          totalActiveDays
          submissionCalendar
        }
      }
    }
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.post(
                "https://leetcode.com/graphql",
                json={"query": query, "variables": {"username": username}},
                headers={
                    "User-Agent": "Bragpage/1.0 (+https://bragpage.dev)",
                    "Referer": f"https://leetcode.com/u/{username}/",
                    "Content-Type": "application/json",
                },
            )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to reach LeetCode right now. Check your connection and try again.",
        ) from exc

    if res.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to load LeetCode submissions right now. Try again shortly.",
        )

    payload = res.json()
    matched = (payload.get("data") or {}).get("matchedUser")
    if not matched:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"LeetCode user '{username}' was not found.",
        )

    calendar_str = (matched.get("userCalendar") or {}).get("submissionCalendar") or "{}"
    resolved_username = matched.get("username") or username
    return build_leetcode_heatmap(resolved_username, calendar_str)


@router.get("/github-heatmap", response_model=ActivityHeatmapResponse)
async def get_github_heatmap(
    response: Response,
    profile: str = Query(..., min_length=1, max_length=200),
    refresh: bool = Query(False),
) -> ActivityHeatmapResponse:
    response.headers["Cache-Control"] = "no-store"
    username = extract_github_username(profile)
    today_utc = datetime.now(timezone.utc).date().isoformat()
    cache_key = f"github:{username.lower()}:{today_utc}"
    if not refresh:
        cached = _get_cached(cache_key)
        if cached is not None:
            return cached

    result = await fetch_github_contributions(username)
    _set_cached(cache_key, result)
    return result


@router.get("/leetcode-heatmap", response_model=ActivityHeatmapResponse)
async def get_leetcode_heatmap(
    response: Response,
    profile: str = Query(..., min_length=1, max_length=200),
    refresh: bool = Query(False),
) -> ActivityHeatmapResponse:
    response.headers["Cache-Control"] = "no-store"
    username = extract_leetcode_username(profile)
    today_utc = datetime.now(timezone.utc).date().isoformat()
    cache_key = f"leetcode:{username.lower()}:{today_utc}"
    if not refresh:
        cached = _get_cached(cache_key)
        if cached is not None:
            return cached

    result = await fetch_leetcode_contributions(username)
    _set_cached(cache_key, result)
    return result
