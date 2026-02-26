import { getServerSession } from "next-auth";

import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { enforceTrustedWriteRequest } from "@/lib/request-security";

export const POST = withApiObservability("api.favorites.[propertyId].POST", async (
  request: Request,
  { params }: { params: Promise<{ propertyId: string }> },
) => {
  try {
    const trustedRequestResponse = enforceTrustedWriteRequest(request);
    if (trustedRequestResponse) {
      return trustedRequestResponse;
    }

    const rateLimitResponse = await enforceRateLimit(request, {
      key: "favorites-post",
      limit: 60,
      windowMs: 60_000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const { propertyId } = await params;

    const property = await prisma.property.findFirst({
      where: {
        id: propertyId,
        status: "ACTIVE",
      },
      select: { id: true },
    });

    if (!property) {
      return errorResponse("Property not found", 404);
    }

    await prisma.favorite.upsert({
      where: {
        userId_propertyId: {
          userId: session.user.id,
          propertyId,
        },
      },
      update: {},
      create: {
        userId: session.user.id,
        propertyId,
      },
    });

    return successResponse({ favorited: true });
  } catch {
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withApiObservability("api.favorites.[propertyId].DELETE", async (
  request: Request,
  { params }: { params: Promise<{ propertyId: string }> },
) => {
  try {
    const trustedRequestResponse = enforceTrustedWriteRequest(request);
    if (trustedRequestResponse) {
      return trustedRequestResponse;
    }

    const rateLimitResponse = await enforceRateLimit(request, {
      key: "favorites-delete",
      limit: 60,
      windowMs: 60_000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const { propertyId } = await params;

    await prisma.favorite.deleteMany({
      where: {
        userId: session.user.id,
        propertyId,
      },
    });

    return successResponse({ favorited: false });
  } catch {
    return errorResponse("Internal server error", 500);
  }
});