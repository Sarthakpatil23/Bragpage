from datetime import datetime
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.services.slugs import RESERVED_SLUGS, is_valid_username

SectionType = Literal[
    "navigation",
    "header",
    "hero",
    "about",
    "experience",
    "projects",
    "oss",
    "activity",
    "skills",
    "blogs",
    "achievements",
    "education",
    "contact",
    "footer",
]
ThemeMode = Literal["light", "dark"]
ColumnWidth = Literal["narrow", "standard", "wide"]
FrameStyle = Literal["open", "rails", "bordered"]
DividerStyle = Literal["space", "line", "hatched"]
BackdropStyle = Literal[
    "solid",
    "dots",
    "grid",
    "crosshatch",
    "grain-glow",
    "dither-night",
]
ArchitectureId = Literal[
    "open-builder",
    "clean-career",
    "editorial-rails",
    "custom",
]


class PortfolioMeta(BaseModel):
    title: str = Field(default="My Portfolio", max_length=120)
    description: str = Field(default="", max_length=300)


class PortfolioTheme(BaseModel):
    preset: str = Field(default="minimal-dark", max_length=64)
    mode: ThemeMode = "dark"
    accent_color: str = Field(default="#6366f1", alias="accentColor", max_length=32)
    font_family: str = Field(default="inter", alias="fontFamily", max_length=64)

    model_config = {"populate_by_name": True}


class PortfolioLayout(BaseModel):
    architecture_id: ArchitectureId = Field(
        default="open-builder", alias="architectureId"
    )
    column_width: ColumnWidth = Field(default="standard", alias="columnWidth")
    frame_style: FrameStyle = Field(default="open", alias="frameStyle")
    divider_style: DividerStyle = Field(default="space", alias="dividerStyle")
    backdrop_style: BackdropStyle = Field(default="solid", alias="backdropStyle")

    model_config = {"populate_by_name": True}


class PortfolioSection(BaseModel):
    id: str = Field(..., min_length=1, max_length=64)
    type: SectionType
    variant: str | None = Field(default=None, min_length=1, max_length=64)
    visible: bool = True
    order: int = Field(default=0, ge=0)
    props: dict[str, Any] = Field(default_factory=dict)
    variant_options: dict[str, Any] = Field(
        default_factory=dict, alias="variantOptions"
    )

    model_config = {"populate_by_name": True}


class PortfolioDocument(BaseModel):
    schema_version: int = Field(default=1, alias="schemaVersion", ge=1)
    meta: PortfolioMeta = Field(default_factory=PortfolioMeta)
    theme: PortfolioTheme = Field(default_factory=PortfolioTheme)
    layout: PortfolioLayout | None = None
    sections: list[PortfolioSection] = Field(default_factory=list)

    model_config = {"populate_by_name": True}


class PortfolioCreateRequest(BaseModel):
    title: str = Field(default="Untitled Portfolio", min_length=1, max_length=120)
    slug: str | None = Field(default=None, min_length=3, max_length=40)
    theme_preset: str = Field(default="minimal-dark", max_length=64)
    theme_mode: ThemeMode = "dark"
    accent_color: str = Field(default="#4338ca", max_length=32)
    draft_content: PortfolioDocument | None = None

    @field_validator("title", mode="before")
    @classmethod
    def clean_title(cls, value: str) -> str:
        if not isinstance(value, str):
            return value
        cleaned = value.strip()
        return cleaned or "Untitled Portfolio"

    @field_validator("slug", mode="before")
    @classmethod
    def normalize_slug(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip().lower()
        return cleaned or None

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if value in RESERVED_SLUGS:
            raise ValueError(f'"{value}" is a reserved Bragpage route.')
        if not is_valid_username(value):
            raise ValueError(
                "Slug must be 3–40 lowercase letters, numbers, or hyphens."
            )
        return value


class PortfolioUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    slug: str | None = Field(default=None, min_length=3, max_length=40)
    draft_content: PortfolioDocument | None = None

    @field_validator("title", mode="before")
    @classmethod
    def clean_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Title cannot be empty.")
        return cleaned

    @field_validator("slug", mode="before")
    @classmethod
    def normalize_slug(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return value.strip().lower()

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if value in RESERVED_SLUGS:
            raise ValueError(f'"{value}" is a reserved Bragpage route.')
        if not is_valid_username(value):
            raise ValueError(
                "Slug must be 3–40 lowercase letters, numbers, or hyphens."
            )
        return value


class PortfolioSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    title: str
    is_published: bool
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    theme_preset: str = "minimal-dark"
    theme_mode: ThemeMode = "dark"
    accent_color: str = "#4338ca"
    section_count: int = 0
    draft_content: dict[str, Any] = Field(default_factory=dict)


class PortfolioDetail(PortfolioSummary):
    published_content: dict[str, Any] | None = None
