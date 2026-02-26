import { successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";

export const GET = withApiObservability("api.live.GET", async () => {
  return successResponse({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
});
