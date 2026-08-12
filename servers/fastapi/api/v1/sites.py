from datetime import datetime
import re
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from api.auth import get_current_user
from api.v1.ppt.endpoints.theme import THEMES_STORAGE_KEY
from models.sql.key_value import KeyValueSqlModel
from models.sql.site import (
    DEFAULT_AUTH_TEMPLATE,
    DEFAULT_MULTISITE_THEMES,
    DEFAULT_SITE_THEME_ID,
    SiteDomainModel,
    SiteModel,
    SiteThemeModel,
)
from models.sql.user import UserModel
from services.database import get_async_session


SITES_ROUTER = APIRouter(prefix="/sites", tags=["sites"])
AUTH_TEMPLATES = {"login1", "login2", "login3", "login4", "login5", "login6"}
LEGACY_AUTH_TEMPLATE_MAP = {
    "classic": "login3",
    "split": "login4",
    "minimal": "login5",
    "dark": "login1",
}
SENSITIVE_SITE_SETTING_KEYS = {
    "api_key",
    "captcha_secret_key",
    "concept_api_key",
    "customer_api_key",
    "secret",
    "secret_key",
    "token",
}


class SiteThemeResponse(BaseModel):
    id: str
    name: str
    description: str = ""
    user: str = "site"
    source: str = "site"
    logo: str | None = None
    data: dict[str, Any] = Field(default_factory=dict)
    logo_url: str | None = None
    company_name: str | None = None
    is_active: bool = True


class SiteDomainResponse(BaseModel):
    id: int | None
    domain_name: str
    is_primary: bool
    is_active: bool


class SiteResponse(BaseModel):
    id: int | None
    name: str
    domain_name: str
    domains: list[SiteDomainResponse] = Field(default_factory=list)
    theme_id: str
    theme: SiteThemeResponse | None = None
    logo_url: str | None = None
    settings: dict[str, Any] = Field(default_factory=dict)
    auth_template: str
    auth_settings: dict[str, Any] = Field(default_factory=dict)
    is_active: bool
    created_at: datetime | None = None
    updated_at: datetime | None = None


class SiteUpsertRequest(BaseModel):
    name: str | None = None
    domain: str | None = None
    domain_name: str | None = None
    theme_id: str | None = None
    logo_url: str | None = None
    settings: dict[str, Any] | None = None
    auth_template: str | None = None
    auth_settings: dict[str, Any] | None = None
    is_active: bool | None = None


class DomainUpsertRequest(BaseModel):
    domain: str | None = None
    domain_name: str | None = None
    is_primary: bool = False
    is_active: bool = True


class SiteThemeUpsertRequest(BaseModel):
    id: str | None = None
    name: str = Field(min_length=1)
    description: str = ""
    source: str = "site"
    data: dict[str, Any] = Field(default_factory=dict)
    logo_url: str | None = None
    company_name: str | None = None
    is_active: bool = True


async def _require_admin(current_user: UserModel = Depends(get_current_user)) -> UserModel:
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required.")
    return current_user


def _clean_auth_template(value: str | None) -> str:
    auth_template = (value or DEFAULT_AUTH_TEMPLATE).strip()
    auth_template = LEGACY_AUTH_TEMPLATE_MAP.get(auth_template, auth_template)
    if auth_template not in AUTH_TEMPLATES:
        raise HTTPException(
            status_code=400,
            detail=f"auth_template must be one of: {', '.join(sorted(AUTH_TEMPLATES))}.",
        )
    return auth_template


def _normalize_auth_template(value: str | None) -> str:
    auth_template = (value or DEFAULT_AUTH_TEMPLATE).strip()
    return LEGACY_AUTH_TEMPLATE_MAP.get(auth_template, auth_template) if auth_template else DEFAULT_AUTH_TEMPLATE


def _custom_theme_payloads(row: KeyValueSqlModel | None) -> list[dict[str, Any]]:
    if not row or not isinstance(row.value, dict):
        return []
    themes = row.value.get("themes", [])
    return themes if isinstance(themes, list) else []


async def _custom_themes(session: AsyncSession) -> list[dict[str, Any]]:
    row = await session.scalar(
        select(KeyValueSqlModel).where(KeyValueSqlModel.key == THEMES_STORAGE_KEY)
    )
    return _custom_theme_payloads(row)


def _theme_from_payload(payload: dict[str, Any], source: str, is_active: bool = True) -> SiteThemeResponse:
    theme_id = str(payload.get("id") or payload.get("theme_id") or "").strip()
    return SiteThemeResponse(
        id=theme_id,
        name=str(payload.get("name") or theme_id),
        description=str(payload.get("description") or ""),
        user=str(payload.get("user") or source),
        source=str(payload.get("source") or source),
        logo=payload.get("logo"),
        data=payload.get("data") if isinstance(payload.get("data"), dict) else {},
        logo_url=payload.get("logo_url"),
        company_name=payload.get("company_name"),
        is_active=is_active,
    )


async def _theme_registry(session: AsyncSession) -> dict[str, SiteThemeModel]:
    result = await session.execute(select(SiteThemeModel))
    return {row.theme_id: row for row in result.scalars().all()}


def _apply_theme_override(
    theme: SiteThemeResponse,
    override: SiteThemeModel | None,
) -> SiteThemeResponse:
    if not override:
        return theme
    return SiteThemeResponse(
        id=theme.id,
        name=override.name or theme.name,
        description=override.description or theme.description,
        user=theme.user,
        source=override.source or theme.source,
        logo=theme.logo,
        data=override.data or theme.data,
        logo_url=override.logo_url if override.logo_url is not None else theme.logo_url,
        company_name=override.company_name if override.company_name is not None else theme.company_name,
        is_active=override.is_active,
    )


async def _all_themes(session: AsyncSession, include_inactive: bool = True) -> list[SiteThemeResponse]:
    registry = await _theme_registry(session)
    themes: dict[str, SiteThemeResponse] = {}

    for builtin in DEFAULT_MULTISITE_THEMES:
        theme = _theme_from_payload(builtin, "builtin")
        themes[theme.id] = _apply_theme_override(theme, registry.get(theme.id))

    for custom in await _custom_themes(session):
        theme = _theme_from_payload(custom, "custom")
        if theme.id:
            themes[theme.id] = _apply_theme_override(theme, registry.get(theme.id))

    for override in registry.values():
        if override.theme_id not in themes:
            themes[override.theme_id] = SiteThemeResponse(
                id=override.theme_id,
                name=override.name or override.theme_id,
                description=override.description or "",
                user=override.source or "site",
                source=override.source or "site",
                data=override.data or {},
                logo_url=override.logo_url,
                company_name=override.company_name,
                is_active=override.is_active,
            )

    values = sorted(themes.values(), key=lambda item: (item.source != "builtin", item.name.lower()))
    if include_inactive:
        return values
    return [theme for theme in values if theme.is_active]


async def _get_theme(
    session: AsyncSession,
    theme_id: str | None,
    allow_inactive: bool = False,
) -> SiteThemeResponse | None:
    wanted = (theme_id or DEFAULT_SITE_THEME_ID).strip()
    for theme in await _all_themes(session, include_inactive=allow_inactive):
        if theme.id == wanted:
            if not theme.is_active and not allow_inactive:
                return None
            return theme
    return None


async def _site_domains(session: AsyncSession, site: SiteModel) -> list[SiteDomainModel]:
    result = await session.execute(
        select(SiteDomainModel)
        .where(SiteDomainModel.site_id == site.id)
        .order_by(SiteDomainModel.is_primary.desc(), SiteDomainModel.domain_name)
    )
    domains = list(result.scalars().all())
    if domains or not site.domain_name:
        return domains
    return [
        SiteDomainModel(
            id=None,
            site_id=site.id or 0,
            domain_name=site.domain_name,
            is_primary=True,
            is_active=site.is_active,
        )
    ]


def _public_site_settings(settings: dict[str, Any] | None) -> dict[str, Any]:
    safe_settings: dict[str, Any] = {}
    for key, value in (settings or {}).items():
        clean_key = key.strip().lower()
        if clean_key in SENSITIVE_SITE_SETTING_KEYS or "secret" in clean_key or "token" in clean_key:
            continue
        if clean_key.endswith("api_key") or clean_key.endswith("_key"):
            continue
        safe_settings[key] = value
    return safe_settings


async def _site_payload(
    session: AsyncSession,
    site: SiteModel,
    allow_inactive_theme: bool = True,
    include_sensitive_settings: bool = True,
) -> SiteResponse:
    domains = await _site_domains(session, site)
    primary_domain = next((domain for domain in domains if domain.is_primary), domains[0] if domains else None)
    theme = await _get_theme(session, site.theme_id, allow_inactive=allow_inactive_theme)
    return SiteResponse(
        id=site.id,
        name=site.name or (primary_domain.domain_name if primary_domain else site.domain_name),
        domain_name=primary_domain.domain_name if primary_domain else site.domain_name,
        domains=[
            SiteDomainResponse(
                id=domain.id,
                domain_name=domain.domain_name,
                is_primary=domain.is_primary,
                is_active=domain.is_active,
            )
            for domain in domains
        ],
        theme_id=site.theme_id or DEFAULT_SITE_THEME_ID,
        theme=theme,
        logo_url=site.logo_url,
        settings=(site.settings or {}) if include_sensitive_settings else _public_site_settings(site.settings),
        auth_template=_normalize_auth_template(site.auth_template),
        auth_settings=site.auth_settings or {},
        is_active=site.is_active,
        created_at=site.created_at,
        updated_at=site.updated_at,
    )


async def _find_site_by_domain(
    session: AsyncSession,
    domain_name: str,
) -> tuple[SiteModel | None, SiteDomainModel | None]:
    clean = SiteModel.clean_domain(domain_name)
    if not clean:
        return None, None

    domain = await session.scalar(
        select(SiteDomainModel).where(SiteDomainModel.domain_name == clean)
    )
    if domain:
        return await session.get(SiteModel, domain.site_id), domain

    legacy_site = await SiteModel.get_by_domain(session, clean)
    return legacy_site, None


async def _assert_theme_available(session: AsyncSession, theme_id: str | None):
    theme = await _get_theme(session, theme_id, allow_inactive=False)
    if not theme:
        raise HTTPException(status_code=400, detail="Theme is missing or inactive.")
    return theme


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")
    return slug or str(uuid4())


def _request_domain_name(body: SiteUpsertRequest | DomainUpsertRequest) -> str:
    return SiteModel.clean_domain(body.domain_name or body.domain)


async def _set_single_primary_domain(
    session: AsyncSession,
    site_id: int,
    primary_domain_id: int | None,
):
    if primary_domain_id is None:
        return
    result = await session.execute(
        select(SiteDomainModel).where(SiteDomainModel.site_id == site_id)
    )
    for domain in result.scalars().all():
        domain.is_primary = domain.id == primary_domain_id
        session.add(domain)


@SITES_ROUTER.get("/resolve", response_model=SiteResponse)
async def resolve_site(
    domain: str = Query(..., min_length=1),
    session: AsyncSession = Depends(get_async_session),
):
    site, domain_row = await _find_site_by_domain(session, domain)
    if not site or not site.is_active:
        raise HTTPException(status_code=404, detail="Site not found.")
    if domain_row and not domain_row.is_active:
        raise HTTPException(status_code=404, detail="Site domain is inactive.")

    theme = await _get_theme(session, site.theme_id, allow_inactive=False)
    if not theme:
        raise HTTPException(status_code=404, detail="Site theme is missing or inactive.")

    payload = await _site_payload(
        session,
        site,
        allow_inactive_theme=False,
        include_sensitive_settings=False,
    )
    payload.theme = theme
    return payload


@SITES_ROUTER.get("/themes", response_model=list[SiteThemeResponse])
async def list_site_themes(
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    return await _all_themes(session, include_inactive=True)


@SITES_ROUTER.post("/themes", response_model=SiteThemeResponse)
async def create_site_theme(
    body: SiteThemeUpsertRequest,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    theme_id = _slugify(body.id or body.name)
    existing = await session.scalar(select(SiteThemeModel).where(SiteThemeModel.theme_id == theme_id))
    if existing:
        raise HTTPException(status_code=409, detail="Theme id already exists.")

    row = SiteThemeModel(
        theme_id=theme_id,
        name=body.name,
        description=body.description,
        source=body.source or "site",
        data=body.data,
        logo_url=body.logo_url,
        company_name=body.company_name,
        is_active=body.is_active,
    )
    session.add(row)
    await session.commit()
    await session.refresh(row)
    return _apply_theme_override(
        SiteThemeResponse(id=row.theme_id, name=row.name, source=row.source, data=row.data),
        row,
    )


@SITES_ROUTER.put("/themes/{theme_id}", response_model=SiteThemeResponse)
async def update_site_theme(
    theme_id: str,
    body: SiteThemeUpsertRequest,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    existing_theme = await _get_theme(session, theme_id, allow_inactive=True)
    if not existing_theme:
        raise HTTPException(status_code=404, detail="Theme not found.")

    row = await session.scalar(select(SiteThemeModel).where(SiteThemeModel.theme_id == theme_id))
    if not row:
        row = SiteThemeModel(theme_id=theme_id, source=existing_theme.source)

    row.name = body.name or existing_theme.name
    row.description = body.description
    row.source = body.source or existing_theme.source
    row.data = body.data or existing_theme.data
    row.logo_url = body.logo_url if body.logo_url is not None else existing_theme.logo_url
    row.company_name = body.company_name if body.company_name is not None else existing_theme.company_name
    row.is_active = body.is_active
    row.updated_at = datetime.utcnow()
    session.add(row)
    await session.commit()
    await session.refresh(row)
    return _apply_theme_override(existing_theme, row)


@SITES_ROUTER.delete("/themes/{theme_id}", status_code=204)
async def delete_site_theme(
    theme_id: str,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    row = await session.scalar(select(SiteThemeModel).where(SiteThemeModel.theme_id == theme_id))
    if row:
        await session.delete(row)
        await session.commit()


@SITES_ROUTER.get("", response_model=list[SiteResponse])
async def list_sites(
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    result = await session.execute(select(SiteModel).order_by(SiteModel.created_at.desc()))
    return [await _site_payload(session, site) for site in result.scalars().all()]


@SITES_ROUTER.post("", response_model=SiteResponse)
async def create_site(
    body: SiteUpsertRequest,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    domain_name = _request_domain_name(body)
    if not domain_name:
        raise HTTPException(status_code=400, detail="Domain name is required.")
    existing_site, _ = await _find_site_by_domain(session, domain_name)
    if existing_site:
        raise HTTPException(status_code=409, detail="Domain is already configured.")

    await _assert_theme_available(session, body.theme_id or DEFAULT_SITE_THEME_ID)
    site = SiteModel(
        name=body.name or domain_name,
        domain_name=domain_name,
        theme_id=body.theme_id or DEFAULT_SITE_THEME_ID,
        logo_url=body.logo_url,
        settings=body.settings or {},
        auth_template=_clean_auth_template(body.auth_template),
        auth_settings=body.auth_settings or {},
        is_active=True if body.is_active is None else body.is_active,
    )
    session.add(site)
    await session.commit()
    await session.refresh(site)

    domain = SiteDomainModel(
        site_id=site.id,
        domain_name=domain_name,
        is_primary=True,
        is_active=True if body.is_active is None else body.is_active,
    )
    session.add(domain)
    await session.commit()
    await session.refresh(site)
    return await _site_payload(session, site)


@SITES_ROUTER.put("/{site_id}", response_model=SiteResponse)
async def update_site(
    site_id: int,
    body: SiteUpsertRequest,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    site = await session.get(SiteModel, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found.")

    if body.theme_id is not None:
        await _assert_theme_available(session, body.theme_id)
        site.theme_id = body.theme_id
    if body.name is not None:
        site.name = body.name
    if body.logo_url is not None:
        site.logo_url = body.logo_url or None
    if body.settings is not None:
        site.settings = body.settings
    if body.auth_template is not None:
        site.auth_template = _clean_auth_template(body.auth_template)
    if body.auth_settings is not None:
        site.auth_settings = body.auth_settings
    if body.is_active is not None:
        site.is_active = body.is_active
    site.updated_at = datetime.utcnow()
    session.add(site)
    await session.commit()
    await session.refresh(site)
    return await _site_payload(session, site)


@SITES_ROUTER.delete("/{site_id}", status_code=204)
async def delete_site(
    site_id: int,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    site = await session.get(SiteModel, site_id)
    if not site:
        return
    domains = await session.execute(select(SiteDomainModel).where(SiteDomainModel.site_id == site_id))
    for domain in domains.scalars().all():
        await session.delete(domain)
    await session.delete(site)
    await session.commit()


@SITES_ROUTER.post("/{site_id}/domains", response_model=SiteResponse)
async def add_site_domain(
    site_id: int,
    body: DomainUpsertRequest,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    site = await session.get(SiteModel, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found.")
    domain_name = _request_domain_name(body)
    if not domain_name:
        raise HTTPException(status_code=400, detail="Domain name is required.")
    existing, _ = await _find_site_by_domain(session, domain_name)
    if existing:
        raise HTTPException(status_code=409, detail="Domain is already configured.")

    domain = SiteDomainModel(
        site_id=site_id,
        domain_name=domain_name,
        is_primary=body.is_primary,
        is_active=body.is_active,
    )
    session.add(domain)
    await session.commit()
    await session.refresh(domain)
    if body.is_primary:
        await _set_single_primary_domain(session, site_id, domain.id)
        site.domain_name = domain.domain_name
        session.add(site)
        await session.commit()
    return await _site_payload(session, site)


@SITES_ROUTER.put("/{site_id}/domains/{domain_id}", response_model=SiteResponse)
async def update_site_domain(
    site_id: int,
    domain_id: int,
    body: DomainUpsertRequest,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    site = await session.get(SiteModel, site_id)
    domain = await session.get(SiteDomainModel, domain_id)
    if not site or not domain or domain.site_id != site_id:
        raise HTTPException(status_code=404, detail="Domain not found.")

    domain_name = _request_domain_name(body)
    if not domain_name:
        raise HTTPException(status_code=400, detail="Domain name is required.")
    existing_site, existing_domain = await _find_site_by_domain(session, domain_name)
    if existing_site and (not existing_domain or existing_domain.id != domain_id):
        raise HTTPException(status_code=409, detail="Domain is already configured.")

    domain.domain_name = domain_name
    domain.is_active = body.is_active
    domain.is_primary = body.is_primary
    domain.updated_at = datetime.utcnow()
    session.add(domain)
    await session.commit()
    if body.is_primary:
        await _set_single_primary_domain(session, site_id, domain.id)
        site.domain_name = domain.domain_name
        session.add(site)
        await session.commit()
    else:
        domains = await _site_domains(session, site)
        if domains and not any(item.is_primary for item in domains if item.id):
            domain.is_primary = True
            site.domain_name = domain.domain_name
            session.add(domain)
            session.add(site)
            await session.commit()
    return await _site_payload(session, site)


@SITES_ROUTER.delete("/{site_id}/domains/{domain_id}", response_model=SiteResponse)
async def delete_site_domain(
    site_id: int,
    domain_id: int,
    session: AsyncSession = Depends(get_async_session),
    _: UserModel = Depends(_require_admin),
):
    site = await session.get(SiteModel, site_id)
    domain = await session.get(SiteDomainModel, domain_id)
    if not site or not domain or domain.site_id != site_id:
        raise HTTPException(status_code=404, detail="Domain not found.")

    domains_before = await _site_domains(session, site)
    if len([item for item in domains_before if item.id]) <= 1:
        raise HTTPException(status_code=400, detail="A site must keep at least one domain.")

    await session.delete(domain)
    await session.commit()
    remaining = await _site_domains(session, site)
    if remaining and not any(item.is_primary for item in remaining if item.id):
        remaining[0].is_primary = True
        site.domain_name = remaining[0].domain_name
        session.add(remaining[0])
        session.add(site)
        await session.commit()
    return await _site_payload(session, site)
