from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.api.deps import get_current_user
from app.api.v1.uploads import MAX_IMAGE_BYTES, detect_image_type
from app.main import app

# Valid 1x1 transparent PNG payload
SAMPLE_PNG = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
    b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\rIDATx\x9cc`\x00\x00"
    b"\x00\x02\x00\x01H\xaf\xa4q\x00\x00\x00\x00IEND\xaeB`\x82"
)


def _fake_user() -> SimpleNamespace:
    return SimpleNamespace(id="test-user-123", username="testuser")


def test_detect_image_type_magic_bytes() -> None:
    assert detect_image_type(SAMPLE_PNG) == ("image/png", "png")
    assert detect_image_type(b"\xff\xd8\xff\xe0" + b"\x00" * 16) == (
        "image/jpeg",
        "jpg",
    )
    assert detect_image_type(b"RIFF\x12\x00\x00\x00WEBP" + b"\x00" * 8) == (
        "image/webp",
        "webp",
    )
    assert detect_image_type(b"GIF89a" + b"\x00" * 10) == ("image/gif", "gif")
    assert detect_image_type(b"<svg xmlns='http://www.w3.org/2000/svg'></svg>") is None


def test_upload_image_requires_auth() -> None:
    client = TestClient(app)
    res = client.post(
        "/api/v1/uploads/image",
        files={"file": ("avatar.png", SAMPLE_PNG, "image/png")},
        data={"scope": "avatar"},
    )
    assert res.status_code == 401


def test_upload_image_success_and_rejections() -> None:
    app.dependency_overrides[get_current_user] = _fake_user
    client = TestClient(app)
    try:
        # 1. Valid PNG succeeds
        with patch("app.api.v1.uploads._put_object_sync") as mock_put:
            res = client.post(
                "/api/v1/uploads/image",
                files={"file": ("avatar.png", SAMPLE_PNG, "image/png")},
                data={"scope": "avatar"},
            )
            assert res.status_code == 201, res.text
            body = res.json()
            assert body["content_type"] == "image/png"
            assert body["size_bytes"] == len(SAMPLE_PNG)
            assert body["key"].startswith("users/test-user-123/avatar/")
            assert body["key"].endswith(".png")
            assert body["url"].endswith(body["key"])
            mock_put.assert_called_once()

        # 2. SVG rejected with 415
        svg_res = client.post(
            "/api/v1/uploads/image",
            files={
                "file": (
                    "evil.svg",
                    b"<svg onload='alert(1)'></svg>",
                    "image/svg+xml",
                )
            },
            data={"scope": "project"},
        )
        assert svg_res.status_code == 415

        # 3. Spoofed non-image bytes with image/png header rejected with 415
        spoof_res = client.post(
            "/api/v1/uploads/image",
            files={
                "file": (
                    "fake.png",
                    b"<html><body>not a png</body></html>",
                    "image/png",
                )
            },
            data={"scope": "project"},
        )
        assert spoof_res.status_code == 415

        # 4. Oversized file (> 5 MB) rejected with 413
        huge_payload = SAMPLE_PNG + (b"\x00" * (MAX_IMAGE_BYTES + 100))
        oversized_res = client.post(
            "/api/v1/uploads/image",
            files={"file": ("big.png", huge_payload, "image/png")},
            data={"scope": "project"},
        )
        assert oversized_res.status_code == 413
    finally:
        app.dependency_overrides.pop(get_current_user, None)
