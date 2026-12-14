import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.scava.in/",
      lastModified: new Date("2026-12-12"),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
