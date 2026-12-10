from typing import Any, Literal
from pydantic import BaseModel, Field

SectionType = Literal["hero", "about", "projects", "experience", "contact"]
ThemeMode = Literal["light", "dark"]


class PortfolioMeta(BaseModel):
    title: str = Field(default="My Portfolio", max_length=120)
    description: str = Field(default="", max_length=300)


class PortfolioTheme(BaseModel):
    preset: str = Field(default="minimal-dark", max_length=64)
    mode: ThemeMode = "dark"
    accent_color: str = Field(default="#6366f1", alias="accentColor", max_length=32)
    font_family: str = Field(default="inter", alias="fontFamily", max_length=64)

    model_config = {"populate_by_name": True}


class PortfolioSection(BaseModel):
    id: str = Field(..., min_length=1, max_length=64)
    type: SectionType
    variant: str = Field(..., min_length=1, max_length=64)
    visible: bool = True
    order: int = Field(default=0, ge=0)
    props: dict[str, Any] = Field(default_factory=dict)


class PortfolioDocument(BaseModel):
    schema_version: int = Field(default=1, alias="schemaVersion", ge=1)
    meta: PortfolioMeta = Field(default_factory=PortfolioMeta)
    theme: PortfolioTheme = Field(default_factory=PortfolioTheme)
    sections: list[PortfolioSection] = Field(default_factory=list)

    model_config = {"populate_by_name": True}
