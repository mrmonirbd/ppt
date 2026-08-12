"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import type { Theme } from "@/app/(presentation-generator)/services/api/types";

type SearchParamsLike = {
  get(name: string): string | null;
};

export type AuthTemplate = "login1" | "login2" | "login3" | "login4" | "login5" | "login6";

export interface SiteDomain {
  id: number | null;
  domain_name: string;
  is_primary: boolean;
  is_active: boolean;
}

export interface SiteTheme extends Theme {
  source: "builtin" | "custom" | "site" | string;
  is_active: boolean;
}

export interface SiteConfig {
  id: number | null;
  name: string;
  domain_name: string;
  domains: SiteDomain[];
  theme_id: string;
  theme: SiteTheme | null;
  logo_url?: string | null;
  settings: Record<string, unknown>;
  auth_template: AuthTemplate;
  auth_settings: Record<string, unknown>;
  is_active: boolean;
}

const LOCAL_DOMAINS = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);

export function cleanSiteDomain(value?: string | null) {
  const raw = (value ?? "").trim().toLowerCase();
  if (!raw) return "";
  try {
    const url = new URL(raw.includes("://") ? raw : `http://${raw}`);
    return url.host.replace(/\.$/, "");
  } catch {
    return raw.split("/")[0].split("?")[0].split("#")[0].replace(/\.$/, "");
  }
}

export function isLocalDevelopmentDomain(domain: string) {
  const hostname = domain.split(":")[0];
  return LOCAL_DOMAINS.has(hostname);
}

function getCurrentSiteDomain(searchParams?: SearchParamsLike | null) {
  const explicitDomain = searchParams?.get("siteDomain") || searchParams?.get("domain");
  if (explicitDomain) return cleanSiteDomain(explicitDomain);
  if (typeof window === "undefined") return "";
  return cleanSiteDomain(window.location.host);
}

export function useSiteConfig(searchParamsOverride?: SearchParamsLike | null) {
  const routeSearchParams = useSearchParams();
  const searchParams = searchParamsOverride ?? routeSearchParams;
  const [domain, setDomain] = useState("");
  const [domainResolved, setDomainResolved] = useState(false);
  const [site, setSite] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDomain(getCurrentSiteDomain(searchParams));
    setDomainResolved(true);
  }, [searchParams]);

  useEffect(() => {
    if (!domainResolved) return;

    if (!domain) {
      setSite(null);
      setLoading(false);
      setError(null);
      return;
    }

    let mounted = true;
    setLoading(true);
    setError(null);
    api
      .get<SiteConfig>(`/api/v1/sites/resolve?domain=${encodeURIComponent(domain)}`)
      .then((resolvedSite) => {
        if (mounted) {
          setSite(resolvedSite);
          setError(null);
        }
      })
      .catch((err) => {
        if (mounted) {
          setSite(null);
          setError(err?.message || "Site not found");
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [domain, domainResolved]);

  return {
    site,
    domain,
    loading,
    error,
    isMissing: Boolean(error) && !isLocalDevelopmentDomain(domain),
  };
}
