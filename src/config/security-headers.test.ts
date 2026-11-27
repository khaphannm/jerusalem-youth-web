import { describe, expect, it } from "vitest";

import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
  isPreviewDeployment,
} from "@/config/security-headers";

describe("security headers", () => {
  it("builds a strict production CSP derived from actual embed and media dependencies", () => {
    const csp = buildContentSecurityPolicy({ NODE_ENV: "production" });

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).toContain("img-src 'self' data: blob: https:");
    expect(csp).not.toContain("http:");
    expect(csp).toContain(
      "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
    );
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("permits local development HMR and HTTP media in non-production", () => {
    const csp = buildContentSecurityPolicy({ NODE_ENV: "development" });

    expect(csp).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
    expect(csp).toContain("img-src 'self' data: blob: https: http:");
    expect(csp).toContain("connect-src 'self' http: https: ws: wss:");
  });

  it("returns baseline security headers without X-Robots-Tag in production", () => {
    const headers = buildSecurityHeaders({
      CONTEXT: "production",
      NODE_ENV: "production",
    });
    const map = new Map(headers.map(({ key, value }) => [key, value]));

    expect(map.get("X-Content-Type-Options")).toBe("nosniff");
    expect(map.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(map.get("X-Frame-Options")).toBe("DENY");
    expect(map.get("Permissions-Policy")).toContain("camera=()");
    expect(map.has("Content-Security-Policy")).toBe(true);
    expect(map.has("X-Robots-Tag")).toBe(false);
  });

  it.each(["deploy-preview", "branch-deploy", "dev"])(
    "adds X-Robots-Tag noindex for %s preview context even under production NODE_ENV",
    (context) => {
      expect(isPreviewDeployment({ CONTEXT: context })).toBe(true);

      const headers = buildSecurityHeaders({
        CONTEXT: context,
        NODE_ENV: "production",
      });

      expect(headers).toContainEqual({
        key: "X-Robots-Tag",
        value: "noindex, nofollow",
      });
    },
  );
});
