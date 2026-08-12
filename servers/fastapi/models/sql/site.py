from datetime import datetime
from typing import Any, Optional
from urllib.parse import urlparse

from sqlalchemy import Column, JSON
from sqlmodel import Field, SQLModel, select
from sqlmodel.ext.asyncio.session import AsyncSession


DEFAULT_AUTH_TEMPLATE = "login1"
DEFAULT_SITE_THEME_ID = "professional-blue"

DEFAULT_MULTISITE_THEMES: list[dict[str, Any]] = [
    {
        "id": "professional-blue",
        "name": "Professional Blue",
        "description": "Clean professional theme for corporate domains.",
        "source": "builtin",
        "logo_url": None,
        "company_name": None,
        "data": {
            "colors": {
                "primary": "#161616",
                "background": "#ffffff",
                "card": "#dae6ff",
                "stroke": "#d1d1d1",
                "primary_text": "#eeeaea",
                "background_text": "#000000",
                "graph_0": "#2e2e2e",
                "graph_1": "#424242",
                "graph_2": "#585858",
                "graph_3": "#6f6f6f",
                "graph_4": "#868686",
                "graph_5": "#9e9e9e",
                "graph_6": "#b7b7b7",
                "graph_7": "#d1d1d1",
                "graph_8": "#e8e8e8",
                "graph_9": "#f5f5f5",
            },
            "fonts": {
                "textFont": {
                    "name": "Inter",
                    "url": "https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap",
                }
            },
        },
    },
    {
        "id": "edge-yellow",
        "name": "Edge Yellow",
        "description": "High contrast yellow and dark presentation theme.",
        "source": "builtin",
        "logo_url": None,
        "company_name": None,
        "data": {
            "colors": {
                "primary": "#f5f547",
                "background": "#1f1f1f",
                "card": "#424242",
                "stroke": "#585858",
                "primary_text": "#161616",
                "background_text": "#f5f547",
                "graph_0": "#ffff54",
                "graph_1": "#f1f142",
                "graph_2": "#dada15",
                "graph_3": "#c1bf00",
                "graph_4": "#a8a600",
                "graph_5": "#908c00",
                "graph_6": "#797400",
                "graph_7": "#625c00",
                "graph_8": "#4d4500",
                "graph_9": "#382f00",
            },
            "fonts": {
                "textFont": {
                    "name": "Playfair Display",
                    "url": "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..900&display=swap",
                }
            },
        },
    },
    {
        "id": "light-rose",
        "name": "Light Rose",
        "description": "Rose background with a punchy font style.",
        "source": "builtin",
        "logo_url": None,
        "company_name": None,
        "data": {
            "colors": {
                "primary": "#030204",
                "background": "#f69c9c",
                "card": "#ffaeb4",
                "stroke": "#bf6a6b",
                "primary_text": "#bebebe",
                "background_text": "#030202",
                "graph_0": "#2f2c32",
                "graph_1": "#444147",
                "graph_2": "#5a565d",
                "graph_3": "#706d73",
                "graph_4": "#88848b",
                "graph_5": "#a09da4",
                "graph_6": "#b9b6bd",
                "graph_7": "#d3cfd6",
                "graph_8": "#eae6ed",
                "graph_9": "#f7f3fb",
            },
            "fonts": {
                "textFont": {
                    "name": "Overpass",
                    "url": "https://fonts.googleapis.com/css2?family=Overpass:wght@100..900&display=swap",
                }
            },
        },
    },
    {
        "id": "mint-blue",
        "name": "Mint Blue",
        "description": "Mint green cards with blue headings.",
        "source": "builtin",
        "logo_url": None,
        "company_name": None,
        "data": {
            "colors": {
                "primary": "#3b3172",
                "background": "#ffffff",
                "card": "#80e7cf",
                "stroke": "#d1d1d1",
                "primary_text": "#ffffff",
                "background_text": "#3b3172",
                "graph_0": "#003d2d",
                "graph_1": "#005341",
                "graph_2": "#006a57",
                "graph_3": "#00826d",
                "graph_4": "#2b9a85",
                "graph_5": "#4ab39d",
                "graph_6": "#65cdb6",
                "graph_7": "#80e7cf",
                "graph_8": "#98ffe6",
                "graph_9": "#a5fff4",
            },
            "fonts": {
                "textFont": {
                    "name": "Prompt",
                    "url": "https://fonts.googleapis.com/css2?family=Prompt:wght@100..900&display=swap",
                }
            },
        },
    },
    {
        "id": "professional-dark",
        "name": "Professional Dark",
        "description": "Clean dark corporate presentation theme.",
        "source": "builtin",
        "logo_url": None,
        "company_name": None,
        "data": {
            "colors": {
                "primary": "#eff5f1",
                "background": "#050505",
                "card": "#424242",
                "stroke": "#585858",
                "primary_text": "#050505",
                "background_text": "#eff5f1",
                "graph_0": "#ebf6ff",
                "graph_1": "#dee8fa",
                "graph_2": "#c7d2e3",
                "graph_3": "#aeb8c9",
                "graph_4": "#959fb0",
                "graph_5": "#7d8797",
                "graph_6": "#666f7f",
                "graph_7": "#505867",
                "graph_8": "#3a4351",
                "graph_9": "#262e3c",
            },
            "fonts": {
                "textFont": {
                    "name": "Instrument Sans",
                    "url": "https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&display=swap",
                }
            },
        },
    },
]


class SiteModel(SQLModel, table=True):
    __tablename__ = "sites"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(default="")
    theme_id: str = Field(default=DEFAULT_SITE_THEME_ID, index=True)
    logo_url: Optional[str] = Field(default=None)
    settings: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    is_active: bool = Field(default=True, index=True)

    # Legacy single-domain/auth columns kept for existing local data and old clients.
    domain_name: str = Field(unique=True, index=True)
    selected_template: str = Field(default="")
    template_keys: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    auth_template: str = Field(default=DEFAULT_AUTH_TEMPLATE)
    auth_settings: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))

    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @staticmethod
    def clean_domain(value: str | None) -> str:
        raw = (value or "").strip().lower()
        if not raw:
            return ""
        parsed = urlparse(raw if "://" in raw else f"//{raw}")
        domain = parsed.netloc or parsed.path
        domain = domain.split("/", 1)[0].split("?", 1)[0].split("#", 1)[0]
        if "@" in domain:
            domain = domain.rsplit("@", 1)[-1]
        return domain.rstrip(".")

    @classmethod
    async def get_by_domain(
        cls, session: AsyncSession, domain_name: str
    ) -> Optional["SiteModel"]:
        clean = cls.clean_domain(domain_name)
        if not clean:
            return None
        result = await session.execute(select(cls).where(cls.domain_name == clean))
        return result.scalar_one_or_none()


class SiteDomainModel(SQLModel, table=True):
    __tablename__ = "site_domains"

    id: Optional[int] = Field(default=None, primary_key=True)
    site_id: int = Field(foreign_key="sites.id", index=True)
    domain_name: str = Field(unique=True, index=True)
    is_primary: bool = Field(default=False, index=True)
    is_active: bool = Field(default=True, index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class SiteThemeModel(SQLModel, table=True):
    __tablename__ = "site_themes"

    id: Optional[int] = Field(default=None, primary_key=True)
    theme_id: str = Field(unique=True, index=True)
    name: str = Field(default="")
    description: str = Field(default="")
    source: str = Field(default="site")  # builtin | custom | site
    data: dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    logo_url: Optional[str] = Field(default=None)
    company_name: Optional[str] = Field(default=None)
    is_active: bool = Field(default=True, index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
