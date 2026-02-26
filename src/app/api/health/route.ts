import { prisma } from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";

export const GET = withApiObservability("api.health.GET", async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return successResponse({
      status: "ok",
      checks: {
        database: "up",
      },
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    return errorResponse("Service unhealthy", 503, {
      checks: {
        database: "down",
      },
      ...(process.env.NODE_ENV !== "production"
        ? {
            diagnostics: {
              databaseError: errorMessage,
            },
          }
        : {}),
      timestamp: new Date().toISOString(),
    });
  }
});
