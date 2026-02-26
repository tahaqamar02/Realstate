import { type ApiError, type ApiSuccess } from "@/lib/api-contracts";

export type ParsedApiResponse<TPayload extends Record<string, unknown>> =
  | { ok: true; data: ApiSuccess<TPayload> }
  | { ok: false; data: ApiError };

function isApiSuccess<TPayload extends Record<string, unknown>>(
  value: unknown,
): value is ApiSuccess<TPayload> {
  return (
    typeof value === "object" &&
    value !== null &&
    "success" in value &&
    (value as { success?: unknown }).success === true
  );
}

function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof (value as { error?: unknown }).error === "string"
  );
}

export async function parseApiResponse<
  TPayload extends Record<string, unknown> = Record<string, unknown>,
>(response: Response): Promise<ParsedApiResponse<TPayload>> {
  let body: unknown;

  try {
    body = await response.json();
  } catch {
    return {
      ok: false,
      data: { error: "Invalid JSON response" },
    };
  }

  if (response.ok && isApiSuccess<TPayload>(body)) {
    return { ok: true, data: body };
  }

  if (isApiError(body)) {
    return { ok: false, data: body };
  }

  return {
    ok: false,
    data: {
      error: response.ok ? "Unexpected API response" : "Request failed",
    },
  };
}

export function getApiErrorMessage<TPayload extends Record<string, unknown>>(
  response: ParsedApiResponse<TPayload>,
  fallback: string,
) {
  return response.ok ? fallback : response.data.error || fallback;
}

export function assertApiSuccess<TPayload extends Record<string, unknown>>(
  response: ParsedApiResponse<TPayload>,
  fallback = "Request failed",
) {
  if (!response.ok) {
    throw new Error(getApiErrorMessage(response, fallback));
  }

  return response.data;
}
