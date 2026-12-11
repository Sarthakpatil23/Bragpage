from uuid import uuid4

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import delete

from app.core.database import AsyncSessionLocal, engine
from app.main import app
from app.models.portfolio import User


@pytest.mark.asyncio
async def test_jwt_auth_end_to_end_with_db() -> None:
    suffix = uuid4().hex[:8]
    email = f"auth-test-{suffix}@example.com"
    username = f"user-{suffix}"
    password = "StrongPassword123!"

    transport = ASGITransport(app=app)
    try:
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            # 1. Check username availability before signup
            avail = await client.get(
                "/api/v1/auth/check-username", params={"username": username}
            )
            assert avail.status_code == 200
            assert avail.json()["available"] is True

            # 2. Reserved slug rejected
            reserved = await client.get(
                "/api/v1/auth/check-username", params={"username": "admin"}
            )
            assert reserved.status_code == 200
            assert reserved.json()["available"] is False

            # 3. Signup creates user in Postgres + sets cookie + returns JWT
            signup_res = await client.post(
                "/api/v1/auth/signup",
                json={
                    "email": email,
                    "username": username,
                    "password": password,
                    "display_name": "Test Builder",
                },
            )
            assert signup_res.status_code == 201, signup_res.text
            signup_data = signup_res.json()
            assert signup_data["token_type"] == "bearer"
            assert signup_data["access_token"]
            assert signup_data["user"]["email"] == email
            assert signup_data["user"]["username"] == username
            assert signup_data["user"]["display_name"] == "Test Builder"
            assert "password_hash" not in signup_data["user"]
            assert "bragpage_access_token" in signup_res.cookies

            token = signup_data["access_token"]

            # 4. Duplicate email & username blocked with 409
            dup_email = await client.post(
                "/api/v1/auth/signup",
                json={
                    "email": email,
                    "username": f"other-{suffix}",
                    "password": password,
                },
            )
            assert dup_email.status_code == 409

            dup_user = await client.post(
                "/api/v1/auth/signup",
                json={
                    "email": f"other-{suffix}@example.com",
                    "username": username,
                    "password": password,
                },
            )
            assert dup_user.status_code == 409

            # 5. Username now shows unavailable
            taken = await client.get(
                "/api/v1/auth/check-username", params={"username": username}
            )
            assert taken.status_code == 200
            assert taken.json()["available"] is False

            # 6. /me works via HttpOnly cookie
            me_cookie = await client.get("/api/v1/auth/me")
            assert me_cookie.status_code == 200
            assert me_cookie.json()["email"] == email

            # 7. /me works via Bearer token without cookies
            client.cookies.clear()
            me_unauth = await client.get("/api/v1/auth/me")
            assert me_unauth.status_code == 401

            me_bearer = await client.get(
                "/api/v1/auth/me",
                headers={"Authorization": f"Bearer {token}"},
            )
            assert me_bearer.status_code == 200
            assert me_bearer.json()["username"] == username

            # 8. Login rejects bad password
            bad_login = await client.post(
                "/api/v1/auth/login",
                json={"email": email, "password": "WrongPassword999!"},
            )
            assert bad_login.status_code == 401

            # 9. Login succeeds with valid credentials
            good_login = await client.post(
                "/api/v1/auth/login",
                json={"email": email.upper(), "password": password},
            )
            assert good_login.status_code == 200
            assert good_login.json()["user"]["username"] == username
            assert "bragpage_access_token" in good_login.cookies

            # 10. Logout clears cookie
            logout_res = await client.post("/api/v1/auth/logout")
            assert logout_res.status_code == 200
            me_after_logout = await client.get("/api/v1/auth/me")
            assert me_after_logout.status_code == 401
    finally:
        async with AsyncSessionLocal() as session:
            await session.execute(delete(User).where(User.email == email))
            await session.commit()
        await engine.dispose()
