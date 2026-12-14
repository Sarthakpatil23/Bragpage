from copy import deepcopy
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.portfolio import Portfolio, User
from app.schemas.portfolio import (
    PortfolioCreateRequest,
    PortfolioDetail,
    PortfolioDocument,
    PortfolioMeta,
    PortfolioSummary,
    PortfolioTheme,
    PortfolioUpdateRequest,
)

router = APIRouter()


def _to_summary(portfolio: Portfolio) -> PortfolioSummary:
    content = portfolio.draft_content or {}
    theme = content.get("theme") if isinstance(content, dict) else {}
    if not isinstance(theme, dict):
        theme = {}
    sections = content.get("sections") if isinstance(content, dict) else []
    if not isinstance(sections, list):
        sections = []

    mode = theme.get("mode", "dark")
    if mode not in ("light", "dark"):
        mode = "dark"

    return PortfolioSummary(
        id=portfolio.id,
        slug=portfolio.slug,
        title=portfolio.title,
        is_published=portfolio.is_published,
        published_at=portfolio.published_at,
        created_at=portfolio.created_at,
        updated_at=portfolio.updated_at,
        theme_preset=str(theme.get("preset", "minimal-dark")),
        theme_mode=mode,
        accent_color=str(theme.get("accentColor", "#4338ca")),
        section_count=len(sections),
        draft_content=content if isinstance(content, dict) else {},
    )


def _to_detail(portfolio: Portfolio) -> PortfolioDetail:
    summary = _to_summary(portfolio)
    return PortfolioDetail(
        **summary.model_dump(),
        published_content=portfolio.published_content,
    )


async def _generate_unique_slug(db: AsyncSession, base_slug: str) -> str:
    candidate = base_slug[:40].strip("-") or "portfolio"
    existing = await db.execute(select(Portfolio.id).where(Portfolio.slug == candidate))
    if existing.scalar_one_or_none() is None:
        return candidate

    prefix = candidate[:34].rstrip("-")
    for _ in range(10):
        suffixed = f"{prefix}-{uuid4().hex[:5]}"
        check = await db.execute(select(Portfolio.id).where(Portfolio.slug == suffixed))
        if check.scalar_one_or_none() is None:
            return suffixed
    return f"site-{uuid4().hex[:8]}"


async def _get_owned_portfolio(
    db: AsyncSession,
    portfolio_id: str,
    user_id: str,
) -> Portfolio:
    result = await db.execute(
        select(Portfolio).where(
            Portfolio.id == portfolio_id,
            Portfolio.user_id == user_id,
        )
    )
    portfolio = result.scalar_one_or_none()
    if portfolio is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found.",
        )
    return portfolio


@router.get("", response_model=list[PortfolioSummary])
async def list_portfolios(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[PortfolioSummary]:
    result = await db.execute(
        select(Portfolio)
        .where(Portfolio.user_id == current_user.id)
        .order_by(Portfolio.updated_at.desc())
    )
    return [_to_summary(p) for p in result.scalars().all()]


@router.post(
    "",
    response_model=PortfolioDetail,
    status_code=status.HTTP_201_CREATED,
)
async def create_portfolio(
    payload: PortfolioCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PortfolioDetail:
    if payload.slug:
        existing = await db.execute(
            select(Portfolio.id).where(Portfolio.slug == payload.slug)
        )
        if existing.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="That portfolio URL is already taken.",
            )
        slug = payload.slug
    else:
        slug = await _generate_unique_slug(db, current_user.username)

    if payload.draft_content is not None:
        doc_dict = payload.draft_content.model_dump(by_alias=True)
    else:
        doc = PortfolioDocument(
            meta=PortfolioMeta(title=payload.title),
            theme=PortfolioTheme(
                preset=payload.theme_preset,
                mode=payload.theme_mode,
                accentColor=payload.accent_color,
            ),
            sections=[],
        )
        doc_dict = doc.model_dump(by_alias=True)

    portfolio = Portfolio(
        user_id=current_user.id,
        slug=slug,
        title=payload.title,
        draft_content=doc_dict,
    )
    db.add(portfolio)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not create portfolio because that URL is already in use.",
        ) from exc

    await db.refresh(portfolio)
    return _to_detail(portfolio)


@router.get("/{portfolio_id}", response_model=PortfolioDetail)
async def get_portfolio(
    portfolio_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PortfolioDetail:
    portfolio = await _get_owned_portfolio(db, portfolio_id, current_user.id)
    return _to_detail(portfolio)


@router.patch("/{portfolio_id}", response_model=PortfolioDetail)
async def update_portfolio(
    portfolio_id: str,
    payload: PortfolioUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PortfolioDetail:
    portfolio = await _get_owned_portfolio(db, portfolio_id, current_user.id)

    if payload.title is not None:
        portfolio.title = payload.title
        if isinstance(portfolio.draft_content, dict):
            updated_doc = deepcopy(portfolio.draft_content)
            meta = updated_doc.get("meta")
            if isinstance(meta, dict):
                meta["title"] = payload.title
            portfolio.draft_content = updated_doc

    if payload.slug is not None and payload.slug != portfolio.slug:
        conflict = await db.execute(
            select(Portfolio.id).where(Portfolio.slug == payload.slug)
        )
        if conflict.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="That portfolio URL is already taken.",
            )
        portfolio.slug = payload.slug

    if payload.draft_content is not None:
        portfolio.draft_content = payload.draft_content.model_dump(by_alias=True)

    portfolio.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(portfolio)
    return _to_detail(portfolio)


@router.post(
    "/{portfolio_id}/duplicate",
    response_model=PortfolioDetail,
    status_code=status.HTTP_201_CREATED,
)
async def duplicate_portfolio(
    portfolio_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PortfolioDetail:
    original = await _get_owned_portfolio(db, portfolio_id, current_user.id)
    copy_title = f"{original.title[:110]} (Copy)"
    copy_slug = await _generate_unique_slug(db, f"{original.slug}-copy")

    cloned_doc = deepcopy(original.draft_content or {})
    if isinstance(cloned_doc, dict) and isinstance(cloned_doc.get("meta"), dict):
        cloned_doc["meta"]["title"] = copy_title

    duplicate = Portfolio(
        user_id=current_user.id,
        slug=copy_slug,
        title=copy_title,
        draft_content=cloned_doc,
        is_published=False,
    )
    db.add(duplicate)
    await db.commit()
    await db.refresh(duplicate)
    return _to_detail(duplicate)


@router.delete("/{portfolio_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_portfolio(
    portfolio_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Response:
    portfolio = await _get_owned_portfolio(db, portfolio_id, current_user.id)
    await db.delete(portfolio)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
