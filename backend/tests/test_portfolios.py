from uuid import uuid4

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import delete

from app.core.database import AsyncSessionLocal, engine
from app.main import app
from app.models.portfolio import User


@pytest.mark.asyncio
async def test_portfolios_crud_with_db() -> None:
    suffix = uuid4().hex[:8]
    email = f"dash-test-{suffix}@example.com"
    username = f"dash-{suffix}"

    transport = ASGITransport(app=app)
    try:
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            # Unauthenticated list rejected
            unauth = await client.get("/api/v1/portfolios")
            assert unauth.status_code == 401

            # Sign up test user
            signup = await client.post(
                "/api/v1/auth/signup",
                json={
                    "email": email,
                    "username": username,
                    "password": "StrongPassword123!",
                    "display_name": "Dashboard Tester",
                },
            )
            assert signup.status_code == 201

            # Empty list initially
            empty_list = await client.get("/api/v1/portfolios")
            assert empty_list.status_code == 200
            assert empty_list.json() == []

            # Create portfolio
            created = await client.post(
                "/api/v1/portfolios",
                json={"title": "My Dev Portfolio", "theme_mode": "dark"},
            )
            assert created.status_code == 201, created.text
            p1 = created.json()
            assert p1["title"] == "My Dev Portfolio"
            assert p1["slug"] == username
            assert p1["is_published"] is False

            # Rename portfolio
            renamed = await client.patch(
                f"/api/v1/portfolios/{p1['id']}",
                json={"title": "Sarthak Engineering Portfolio"},
            )
            assert renamed.status_code == 200
            assert renamed.json()["title"] == "Sarthak Engineering Portfolio"

            # Duplicate portfolio
            dup = await client.post(f"/api/v1/portfolios/{p1['id']}/duplicate")
            assert dup.status_code == 201
            p2 = dup.json()
            assert p2["title"] == "Sarthak Engineering Portfolio (Copy)"
            assert p2["slug"] != p1["slug"]

            # List now shows 2 portfolios
            listed = await client.get("/api/v1/portfolios")
            assert listed.status_code == 200
            assert len(listed.json()) == 2

            # Delete duplicate
            deleted = await client.delete(f"/api/v1/portfolios/{p2['id']}")
            assert deleted.status_code == 204

            listed_after = await client.get("/api/v1/portfolios")
            assert len(listed_after.json()) == 1
    finally:
        async with AsyncSessionLocal() as session:
            await session.execute(delete(User).where(User.email == email))
            await session.commit()
        await engine.dispose()


def test_portfolio_document_v2_schema_validation() -> None:
    from pydantic import ValidationError
    from app.schemas.portfolio import PortfolioDocument

    # v2 document with layout shell, pre-placed nav, and empty content slots
    doc = PortfolioDocument.model_validate(
        {
            "schemaVersion": 2,
            "meta": {
                "title": "Sarthak — Software Engineer",
                "description": "Systems & web portfolio",
            },
            "theme": {
                "preset": "editorial-dark",
                "mode": "dark",
                "accentColor": "#6366f1",
                "fontFamily": "inter",
            },
            "layout": {
                "architectureId": "editorial-rails",
                "columnWidth": "narrow",
                "frameStyle": "rails",
                "dividerStyle": "hatched",
                "backdropStyle": "dither-night",
            },
            "sections": [
                {
                    "id": "sec_nav_1",
                    "type": "navigation",
                    "variant": "floating-dock",
                    "visible": True,
                    "order": 0,
                    "props": {"links": [{"label": "Work", "href": "#projects"}]},
                    "variantOptions": {"showThemeToggle": True},
                },
                {
                    "id": "sec_hero_1",
                    "type": "hero",
                    "variant": None,
                    "visible": True,
                    "order": 1,
                    "props": {},
                },
                {
                    "id": "sec_oss_1",
                    "type": "oss",
                    "variant": "pr-ledger",
                    "visible": True,
                    "order": 2,
                    "props": {"items": []},
                },
                {
                    "id": "sec_activity_1",
                    "type": "activity",
                    "variant": None,
                    "visible": True,
                    "order": 3,
                },
            ],
        }
    )

    dumped = doc.model_dump(by_alias=True)
    assert dumped["schemaVersion"] == 2
    assert dumped["layout"]["architectureId"] == "editorial-rails"
    assert dumped["layout"]["backdropStyle"] == "dither-night"
    assert dumped["sections"][0]["variantOptions"] == {"showThemeToggle": True}
    assert dumped["sections"][1]["variant"] is None
    assert dumped["sections"][3]["variant"] is None

    # v1 document without layout remains valid
    v1_doc = PortfolioDocument.model_validate(
        {
            "schemaVersion": 1,
            "meta": {"title": "Legacy Vinit"},
            "theme": {"mode": "dark"},
            "sections": [
                {
                    "id": "sec_hero",
                    "type": "hero",
                    "variant": "vinit-hero",
                    "visible": True,
                    "order": 0,
                    "props": {},
                }
            ],
        }
    )
    assert v1_doc.schema_version == 1
    assert v1_doc.layout is None

    # Empty string variant is rejected (must be None for empty slot or non-empty string)
    with pytest.raises(ValidationError):
        PortfolioDocument.model_validate(
            {
                "schemaVersion": 2,
                "sections": [
                    {"id": "sec_1", "type": "projects", "variant": "", "order": 0}
                ],
            }
        )

    # Invalid layout backdrop is rejected
    with pytest.raises(ValidationError):
        PortfolioDocument.model_validate(
            {
                "schemaVersion": 2,
                "layout": {"backdropStyle": "invalid-pattern"},
                "sections": [],
            }
        )
