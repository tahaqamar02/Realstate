import { getServerSession } from "next-auth";

import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseRequestWithSchema } from "@/lib/request-validation";
import { enforceTrustedWriteRequest } from "@/lib/request-security";
import { updateProfileSchema } from "@/lib/validations/api";

export const PATCH = withApiObservability("api.user.profile.PATCH", async (request: Request) => {
  try {
    const trustedRequestResponse = enforceTrustedWriteRequest(request);
    if (trustedRequestResponse) {
      return trustedRequestResponse;
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const parsed = await parseRequestWithSchema(request, updateProfileSchema);

    if (!parsed.success) {
      return errorResponse("Name must be at least 2 characters", 400);
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: { name: parsed.data.name },
      select: { id: true, name: true, email: true },
    });

    return successResponse(updatedUser);
  } catch {
    return errorResponse("Internal server error", 500);
  }
});
