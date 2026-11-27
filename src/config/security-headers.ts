export type SecurityHeader = Readonly<{
  key: string;
  value: string;
}>;

type SecurityHeaderEnvironment = Readonly<{
  CONTEXT?: string;
  NODE_ENV?: string;
}>;

// Derived strictly from the application's actual external dependencies
// (src/lib/video.ts embeds, next/font self-hosted fonts, HTTPS media CDN).
const videoEmbedOrigins = [
  "https://www.youtube-nocookie.com",
  "https://player.vimeo.com",
] as const;

export function isPreviewDeployment(
  environment: SecurityHeaderEnvironment = process.env,
): boolean {
  const context = environment.CONTEXT?.trim();

  return Boolean(context && context !== "production");
}

export function buildContentSecurityPolicy(
  environment: SecurityHeaderEnvironment = process.env,
): string {
  const isProduction = environment.NODE_ENV === "production";
  const scriptSrc = isProduction
    ? "'self' 'unsafe-inline'"
    : "'self' 'unsafe-inline' 'unsafe-eval'";
  const imgSrc = isProduction
    ? "'self' data: blob: https:"
    : "'self' data: blob: https: http:";
  const mediaSrc = isProduction ? "'self' https:" : "'self' https: http:";
  const connectSrc = isProduction
    ? "'self'"
    : "'self' http: https: ws: wss:";

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    `img-src ${imgSrc}`,
    `media-src ${mediaSrc}`,
    `connect-src ${connectSrc}`,
    `frame-src ${videoEmbedOrigins.join(" ")}`,
  ].join("; ");
}

export function buildSecurityHeaders(
  environment: SecurityHeaderEnvironment = process.env,
): SecurityHeader[] {
  const headers: SecurityHeader[] = [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(environment),
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "X-Frame-Options",
      value: "DENY",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    },
  ];

  if (isPreviewDeployment(environment)) {
    headers.push({
      key: "X-Robots-Tag",
      value: "noindex, nofollow",
    });
  }

  return headers;
}
