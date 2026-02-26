import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { type ApiError, type ApiSuccess } from "@/lib/api-contracts";

const API_DEFAULT_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function buildApiHeaders() {
  return {
    ...API_DEFAULT_HEADERS,
    "X-Request-Id": randomUUID(),
  };
}

export function errorResponse(
  error: string,
  status: number,
  details?: Record<string, unknown>,
) {
  const responseBody: ApiError = {
    error,
    ...(details ?? {}),
  };

  return NextResponse.json(
    responseBody,
    {
      status,
      headers: buildApiHeaders(),
    },
  );
}

export function successResponse<TPayload extends Record<string, unknown> = Record<string, unknown>>(
  payload?: TPayload,
  status = 200,
) {
  const responseBody: ApiSuccess<TPayload> = {
    success: true,
    ...(payload ?? ({} as TPayload)),
  };

  return NextResponse.json(
    responseBody,
    {
      status,
      headers: buildApiHeaders(),
    },
  );
}
