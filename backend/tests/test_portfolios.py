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
