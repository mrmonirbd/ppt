"use client";

import { AdminSitesContent } from "../page";

export default function AdminSiteEditPage({
  params,
}: {
  params: { siteId: string };
}) {
  const numericSiteId = Number(params.siteId);

  return (
    <AdminSitesContent
      routeEditingSiteId={Number.isFinite(numericSiteId) ? numericSiteId : -1}
    />
  );
}
