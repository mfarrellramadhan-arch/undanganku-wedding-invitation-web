import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

  return [
    {
      url: baseUrl,
      lastModified: new Date("2026-12-12T08:00:00+07:00"),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
