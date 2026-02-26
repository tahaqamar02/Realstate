import { randomUUID } from "node:crypto";

type ApiHandler<TContext = unknown> = (
  request: Request,
  context: TContext,
) => Promise<Response> | Response;

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error";
}

function shouldLogApiRequests() {
  return process.env.NODE_ENV !== "test";
}

export function withApiObservability<TContext = unknown>(
  routeName: string,
  handler: ApiHandler<TContext>,
) {
  return async (request: Request, context: TContext) => {
    const startedAt = Date.now();

    try {
      const response = await handler(request, context);
      const requestId =
        response.headers.get("X-Request-Id") ??
        request.headers.get("x-request-id") ??
        randomUUID();

      if (!response.headers.get("X-Request-Id")) {
        response.headers.set("X-Request-Id", requestId);
      }

      if (shouldLogApiRequests()) {
        console.info(
          JSON.stringify({
            type: "api_request",
            route: routeName,
            method: request.method,
            path: new URL(request.url).pathname,
            status: response.status,
            durationMs: Date.now() - startedAt,
            requestId,
          }),
        );
      }

      return response;
    } catch (error) {
      const requestId = request.headers.get("x-request-id") ?? randomUUID();

      if (shouldLogApiRequests()) {
        console.error(
          JSON.stringify({
            type: "api_request_error",
            route: routeName,
            method: request.method,
            path: new URL(request.url).pathname,
            durationMs: Date.now() - startedAt,
            requestId,
            error: toErrorMessage(error),
          }),
        );
      }

      throw error;
    }
  };
}
