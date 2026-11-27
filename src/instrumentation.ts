import type { Instrumentation } from "next";

const redactSecrets = (value: string) =>
  value
    .replaceAll(/\bBearer\s+\S+/gi, "Bearer [REDACTED]")
    .replaceAll(/([a-z][a-z0-9+.-]*:\/\/)[^/\s@]+@/gi, "$1[REDACTED]@");

const stripQueryString = (path: string) => {
  const queryIndex = path.indexOf("?");

  return queryIndex === -1 ? path : path.slice(0, queryIndex);
};

export const onRequestError: Instrumentation.onRequestError = (
  error,
  request,
  context,
) => {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : undefined;

  console.error(
    JSON.stringify({
      digest,
      event: "request_error",
      level: "error",
      message: redactSecrets(rawMessage),
      method: request.method,
      path: stripQueryString(request.path),
      renderSource: context.renderSource,
      revalidateReason: context.revalidateReason,
      routePath: context.routePath,
      routeType: context.routeType,
      routerKind: context.routerKind,
    }),
  );
};
