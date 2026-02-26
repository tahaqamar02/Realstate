import { getServerSession } from "next-auth";

import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { authOptions } from "@/lib/auth";
import { revalidatePublicPropertyReadPaths } from "@/lib/cache-revalidation";
import { sanitizeUniqueStringList } from "@/lib/property-form-parsers";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { parseRequestWithSchema } from "@/lib/request-validation";
import { enforceTrustedWriteRequest } from "@/lib/request-security";
import { createPropertySchema } from "@/lib/validations/property";

export const POST = withApiObservability("api.properties.POST", async (request: Request) => {
  try {
    const rateLimitResponse = await enforceRateLimit(request, {
      key: "properties-create",
      limit: 30,
      windowMs: 60_000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const trustedRequestResponse = enforceTrustedWriteRequest(request);
    if (trustedRequestResponse) {
      return trustedRequestResponse;
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const parsed = await parseRequestWithSchema(request, createPropertySchema);

    if (!parsed.success) {
      return errorResponse("Invalid payload", 400, {
        details: parsed.error.flatten(),
      });
    }

    const data = parsed.data;
    const uniqueFeatureNames = sanitizeUniqueStringList(data.featureNames);
    const uniqueImageUrls = sanitizeUniqueStringList(data.imageUrls);

    const created = await prisma.property.create({
      data: {
        userId: session.user.id,
        title: data.title,
        description: data.description,
        city: data.city,
        locationText: data.locationText || null,
        purpose: data.purpose,
        propertyCategory: data.propertyCategory,
        propertyType: data.propertyType,
        areaSize: data.areaSize,
        areaUnit: data.areaUnit,
        price: data.price,
        beds: data.beds,
        baths: data.baths,
        status: data.status,
        isInstallmentAvailable: data.isInstallmentAvailable,
        isRentalOutProperty: data.isRentalOutProperty,
        isReadyForPossession: data.isReadyForPossession,
        features:
          uniqueFeatureNames.length > 0
            ? {
                createMany: {
                  data: uniqueFeatureNames.map((featureName) => ({ featureName })),
                },
              }
            : undefined,
        images:
          uniqueImageUrls.length > 0
            ? {
                createMany: {
                  data: uniqueImageUrls.map((imageUrl, index) => ({
                    imageUrl,
                    sortOrder: index,
                  })),
                },
              }
            : undefined,
      },
      select: {
        id: true,
        title: true,
        status: true,
      },
    });

    revalidatePublicPropertyReadPaths(created.id);

    return successResponse(created, 201);
  } catch {
    return errorResponse("Internal server error", 500);
  }
});
