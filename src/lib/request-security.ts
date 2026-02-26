import { errorResponse } from "@/lib/api-response";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  let requestOrigin;

  try {
    requestOrigin = new URL(origin).origin;
  } catch {
    return false;
  }

  const configuredOrigin = process.env.NEXTAUTH_URL?.trim();
  const allowedOrigins = new Set<string>();

  try {
    allowedOrigins.add(new URL(request.url).origin);
  } catch {
    return false;
  }

  if (configuredOrigin) {
    try {
      allowedOrigins.add(new URL(configuredOrigin).origin);
    } catch {
      return false;
    }
  }

  return allowedOrigins.has(requestOrigin);
}

function isCrossSiteByFetchMetadata(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  return fetchSite === "cross-site";
}

export function enforceTrustedWriteRequest(request: Request) {
  if (isCrossSiteByFetchMetadata(request)) {
    return errorResponse("Forbidden cross-site request.", 403);
  }

  if (!isSameOrigin(request)) {
    return errorResponse("Forbidden origin.", 403);
  }

  return null;
}
