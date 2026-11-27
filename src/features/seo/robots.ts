import type { MetadataRoute } from "next";

export function buildRobots(
  siteUrl: URL,
  environment: string | undefined = process.env.NODE_ENV,
  deployContext: string | undefined = process.env.CONTEXT,
): MetadataRoute.Robots {
  const isNonProductionContext =
    Boolean(deployContext?.trim()) && deployContext?.trim() !== "production";

  if (environment !== "production" || isNonProductionContext) {
    return {
      rules: {
        disallow: "/",
        userAgent: "*",
      },
    };
  }

  return {
    host: siteUrl.origin,
    rules: {
      allow: "/",
      disallow: "/api/",
      userAgent: "*",
    },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
