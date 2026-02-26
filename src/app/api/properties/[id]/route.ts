import { getServerSession } from "next-auth";
import { unlink } from "node:fs/promises";
import path from "node:path";

import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { authOptions } from "@/lib/auth";
import { revalidatePublicPropertyReadPaths } from "@/lib/cache-revalidation";
import { sanitizeUniqueStringList } from "@/lib/property-form-parsers";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { parseRequestWithSchema } from "@/lib/request-validation";
import { enforceTrustedWriteRequest } from "@/lib/request-security";
import { updatePropertySchema } from "@/lib/validations/property";

export const GET = withApiObservability("api.properties.[id].GET", async (
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const { id } = await params;

    const property = await prisma.property.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      select: {
        id: true,
        title: true,
        description: true,
        city: true,
        locationText: true,
        purpose: true,
        propertyCategory: true,
        propertyType: true,
        areaSize: true,
        areaUnit: true,
        price: true,
        beds: true,
        baths: true,
        status: true,
        isInstallmentAvailable: true,
        isRentalOutProperty: true,
        isReadyForPossession: true,
        images: {
          orderBy: { sortOrder: "asc" },
          select: { imageUrl: true },
        },
        features: {
          orderBy: { featureName: "asc" },
          select: { featureName: true },
        },
      },
    });

    if (!property) {
      return errorResponse("Listing not found", 404);
    }

    return successResponse({
      ...property,
      areaSize: property.areaSize.toString(),
      price: property.price.toString(),
      imageUrls: property.images.map((image) => image.imageUrl),
      featureNames: property.features.map((feature) => feature.featureName),
    });
  } catch {
    return errorResponse("Internal server error", 500);
  }
});

export const PATCH = withApiObservability("api.properties.[id].PATCH", async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const rateLimitResponse = await enforceRateLimit(request, {
      key: "properties-update",
      limit: 40,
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

    const { id } = await params;

    const existing = await prisma.property.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!existing) {
      return errorResponse("Listing not found", 404);
    }

    const parsed = await parseRequestWithSchema(request, updatePropertySchema);

    if (!parsed.success) {
      return errorResponse("Invalid payload", 400, {
        details: parsed.error.flatten(),
      });
    }

    const data = parsed.data;
    const uniqueFeatureNames = sanitizeUniqueStringList(data.featureNames);
    const uniqueImageUrls = sanitizeUniqueStringList(data.imageUrls);

    const previousImages = await prisma.propertyImage.findMany({
      where: { propertyId: id },
      select: { imageUrl: true },
    });

    const [updated] = await prisma.$transaction([
      prisma.property.update({
        where: { id },
        data: {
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
        },
        select: {
          id: true,
          title: true,
          updatedAt: true,
        },
      }),
      prisma.propertyFeature.deleteMany({ where: { propertyId: id } }),
      prisma.propertyImage.deleteMany({ where: { propertyId: id } }),
      ...(uniqueFeatureNames.length > 0
        ? [
            prisma.propertyFeature.createMany({
              data: uniqueFeatureNames.map((featureName) => ({
                propertyId: id,
                featureName,
              })),
            }),
          ]
        : []),
      ...(uniqueImageUrls.length > 0
        ? [
            prisma.propertyImage.createMany({
              data: uniqueImageUrls.map((imageUrl, index) => ({
                propertyId: id,
                imageUrl,
                sortOrder: index,
              })),
            }),
          ]
        : []),
    ]);

    const removedLocalImages = previousImages
      .map((image) => image.imageUrl)
      .filter(
        (imageUrl) =>
          imageUrl.startsWith(`/uploads/properties/${id}/`) &&
          !uniqueImageUrls.includes(imageUrl),
      );

    await Promise.all(
      removedLocalImages.map(async (imageUrl) => {
        const relativePath = imageUrl.replace(/^\//, "");
        const absolutePath = path.join(process.cwd(), "public", relativePath);
        await unlink(absolutePath).catch(() => undefined);
      }),
    );

    revalidatePublicPropertyReadPaths(id);

    return successResponse(updated);
  } catch {
    return errorResponse("Internal server error", 500);
  }
});
