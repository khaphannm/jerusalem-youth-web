import { afterEach, describe, expect, it, vi } from "vitest";

import { onRequestError } from "@/instrumentation";

describe("onRequestError", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs structured server error metadata without exposing headers, query strings, or secrets", () => {
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const error = Object.assign(
      new Error(
        "Upstream failed for https://user:supersecret@cms.example.test with Bearer top-secret-token",
      ),
      { digest: "DIGEST-123" },
    );

    onRequestError(
      error,
      {
        headers: {
          authorization: "Bearer must-never-appear",
          cookie: "session=secret-cookie",
        },
        method: "GET",
        path: "/search?q=private-query&token=secret",
      },
      {
        renderSource: "react-server-components",
        revalidateReason: undefined,
        routePath: "/search",
        routeType: "render",
        routerKind: "App Router",
      },
    );

    expect(errorSpy).toHaveBeenCalledOnce();
    const serialized = String(errorSpy.mock.calls[0]?.[0] ?? "");
    const payload = JSON.parse(serialized) as Record<string, unknown>;

    expect(payload).toMatchObject({
      digest: "DIGEST-123",
      event: "request_error",
      level: "error",
      message:
        "Upstream failed for https://[REDACTED]@cms.example.test with Bearer [REDACTED]",
      method: "GET",
      path: "/search",
      renderSource: "react-server-components",
      routePath: "/search",
      routeType: "render",
      routerKind: "App Router",
    });
    expect(serialized).not.toContain("must-never-appear");
    expect(serialized).not.toContain("secret-cookie");
    expect(serialized).not.toContain("supersecret");
    expect(serialized).not.toContain("top-secret-token");
    expect(serialized).not.toContain("private-query");
  });
});
