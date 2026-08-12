"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/auth/client";
import { useSiteConfig } from "@/app/hooks/useSiteConfig";
import { AuthTemplateFrame } from "@/app/(auth)/components/AuthTemplateShell";

function withSiteDomain(path: string, domain: string) {
  if (!domain) return path;
  const url = new URL(path, "http://local");
  url.searchParams.set("siteDomain", domain);
  return `${url.pathname}${url.search}`;
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { site, domain, loading: siteLoading, isMissing } = useSiteConfig(searchParams);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authClient = createClient();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    setError(null);

    const { error } = await authClient.auth.updateUser({ password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push(withSiteDomain("/login?message=password_updated", domain));
  };

  return (
    <AuthTemplateFrame
      site={site}
      domain={domain}
      isMissing={isMissing}
      loading={siteLoading}
      title="Set New Password"
      subtitle="Choose a strong password for your account."
    >
      {(visuals) => (
        <>
          {error && (
            <div className={`mb-4 rounded-md border p-3 text-sm ${visuals.variant.error}`} style={visuals.errorStyle}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              placeholder="Minimum 8 characters"
              minLength={8}
              className={`h-[50px] w-full rounded-lg border px-4 text-sm outline-none transition focus:ring-4 ${visuals.variant.input}`}
              style={visuals.inputStyle}
            />

            <input
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              required
              placeholder="Repeat your password"
              className={`h-[50px] w-full rounded-lg border px-4 text-sm outline-none transition focus:ring-4 ${visuals.variant.input}`}
              style={visuals.inputStyle}
            />

            <button
              type="submit"
              disabled={loading}
              className={`h-[52px] w-full rounded-lg text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${visuals.variant.button}`}
              style={visuals.buttonStyle}
            >
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>

          <p className={`mt-6 text-center text-sm ${visuals.variant.subtitle}`} style={visuals.subtitleStyle}>
            <Link
              href={withSiteDomain("/login", domain)}
              className={`${visuals.variant.link} font-medium transition`}
              style={visuals.linkStyle}
            >
              Back to login
            </Link>
          </p>
        </>
      )}
    </AuthTemplateFrame>
  );
}
