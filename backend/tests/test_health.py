from fastapi.testclient import TestClient

from app.main import app
from app.schemas.portfolio import PortfolioDocument
from app.services.slugs import is_valid_username

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"


def test_portfolio_document_schema() -> None:
    doc = PortfolioDocument.model_validate(
        {
            "schemaVersion": 1,
            "meta": {"title": "Sarthak — Developer", "description": "Portfolio"},
            "theme": {
                "preset": "minimal-dark",
                "mode": "dark",
                "accentColor": "#6366f1",
                "fontFamily": "inter",
            },
            "sections": [
                {
                    "id": "sec_hero_1",
                    "type": "hero",
                    "variant": "centered",
                    "visible": True,
                    "order": 0,
                    "props": {"name": "Sarthak", "headline": "Builder"},
                }
            ],
        }
    )
    assert doc.schema_version == 1
    assert len(doc.sections) == 1
    assert doc.sections[0].type == "hero"


def test_reserved_slugs_blocked() -> None:
    assert not is_valid_username("admin")
    assert not is_valid_username("templates")
    assert is_valid_username("sarthak-patil")
