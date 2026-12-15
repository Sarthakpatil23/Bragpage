from unittest.mock import AsyncMock, patch

from fastapi import HTTPException
from fastapi.testclient import TestClient
import pytest

from app.api.v1.integrations import (
    ActivityDayCell,
    ActivityHeatmapResponse,
    build_leetcode_heatmap,
    clear_heatmap_cache,
    extract_github_username,
    extract_leetcode_username,
    parse_github_contributions_html,
)
from app.main import app

client = TestClient(app)


def test_extract_github_username_variants() -> None:
    assert extract_github_username("Vinit1936") == "Vinit1936"
    assert extract_github_username("@octocat") == "octocat"
    assert extract_github_username("https://github.com/torvalds") == "torvalds"
    assert extract_github_username("github.com/sarthak-patil/") == "sarthak-patil"

    with pytest.raises(HTTPException) as exc:
        extract_github_username("https://gitlab.com/someone")
    assert exc.value.status_code == 422

    with pytest.raises(HTTPException) as exc2:
        extract_github_username("-bad-start")
    assert exc2.value.status_code == 422


def test_extract_leetcode_username_variants() -> None:
    assert extract_leetcode_username("vinitpatil19") == "vinitpatil19"
    assert (
        extract_leetcode_username("https://leetcode.com/u/vinitpatil19/")
        == "vinitpatil19"
    )
    assert (
        extract_leetcode_username("https://leetcode.com/vinitpatil19")
        == "vinitpatil19"
    )


def test_parse_github_contributions_html() -> None:
    sample_html = """
    <div>
      <h2>1,248 contributions in the last year</h2>
      <table>
        <tbody>
          <tr>
            <td id="c-0-0" data-date="2026-03-08" data-level="0"></td>
            <td id="c-0-1" data-date="2026-03-09" data-level="2"></td>
            <td id="c-0-2" data-date="2026-03-10" data-level="4"></td>
          </tr>
        </tbody>
      </table>
      <tool-tip for="c-0-0">No contributions on March 8th.</tool-tip>
      <tool-tip for="c-0-1">5 contributions on March 9th.</tool-tip>
      <tool-tip for="c-0-2">12 contributions on March 10th.</tool-tip>
    </div>
    """
    parsed = parse_github_contributions_html("octocat", sample_html)
    assert parsed.username == "octocat"
    assert parsed.profile_url == "https://github.com/octocat"
    assert parsed.total_contributions == 1248
    assert len(parsed.weeks) == 1
    assert len(parsed.weeks[0]) == 3  # Does not pad future days past last date
    assert parsed.weeks[0][0] == ActivityDayCell(date="2026-03-08", count=0, level=0)
    assert parsed.weeks[0][1] == ActivityDayCell(date="2026-03-09", count=5, level=2)
    assert parsed.weeks[0][2] == ActivityDayCell(date="2026-03-10", count=12, level=4)


def test_build_leetcode_heatmap() -> None:
    res = build_leetcode_heatmap("coder123", "{}")
    assert res.username == "coder123"
    assert res.total_contributions == 0
    assert len(res.weeks) >= 52


def test_github_heatmap_endpoint_mocked_and_errors() -> None:
    clear_heatmap_cache()
    fake = ActivityHeatmapResponse(
        username="octocat",
        profile_url="https://github.com/octocat",
        total_contributions=42,
        year_label="2025–26",
        weeks=[[ActivityDayCell(date="2026-03-08", count=3, level=2)]],
        fetched_at="2026-12-12T12:00:00+00:00",
    )

    with patch(
        "app.api.v1.integrations.fetch_github_contributions",
        new=AsyncMock(return_value=fake),
    ):
        res = client.get(
            "/api/v1/integrations/github-heatmap",
            params={"profile": "https://github.com/octocat"},
        )
        assert res.status_code == 200, res.text
        assert res.json()["username"] == "octocat"
        assert res.json()["total_contributions"] == 42

    # Invalid handle rejected with 422
    bad = client.get(
        "/api/v1/integrations/github-heatmap", params={"profile": "invalid user!!"}
    )
    assert bad.status_code == 422

    # Upstream 404 propagates cleanly
    clear_heatmap_cache()
    with patch(
        "app.api.v1.integrations.fetch_github_contributions",
        new=AsyncMock(
            side_effect=HTTPException(
                status_code=404, detail="GitHub user 'ghost-xyz' was not found."
            )
        ),
    ):
        not_found = client.get(
            "/api/v1/integrations/github-heatmap", params={"profile": "ghost-xyz"}
        )
        assert not_found.status_code == 404
