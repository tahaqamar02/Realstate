import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { getServerSession } from "next-auth";

import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { authOptions } from "@/lib/auth";
import { revalidatePublicPropertyReadPaths } from "@/lib/cache-revalidation";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { enforceTrustedWriteRequest } from "@/lib/request-security";

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 10;
const MAX_TOTAL_UPLOAD_BYTES = 20 * 1024 * 1024;
const MAX_IMAGES_PER_PROPERTY = 30;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function extensionFromMimeType(mimeType: string) {
  const subtype = mimeType.split("/")[1] ?? "jpg";
  if (subtype === "jpeg") {
    return "jpg";
  }

  return subtype.replace(/[^a-z0-9]/gi, "").toLowerCase() || "jpg";
}

async function assertOwnerOrNull(propertyId: string, userId: string) {
  return prisma.property.findFirst({
    where: {
      id: propertyId,
      userId,
    },
    select: {
      id: true,
    },
  });
}

export const POST = withApiObservability("api.properties.[id].images.POST", async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const rateLimitResponse = await enforceRateLimit(request, {
      key: "property-images-upload",
      limit: 15,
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
    const property = await assertOwnerOrNull(id, session.user.id);

    if (!property) {
      return errorResponse("Listing not found", 404);
    }

    const formData = await request.formData();
    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File);

    if (files.length === 0) {
      return errorResponse("No files uploaded", 400);
    }

    if (files.length > MAX_FILES_PER_REQUEST) {
      return errorResponse(`Too many files. Max ${MAX_FILES_PER_REQUEST} files per request.`, 400);
    }

    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    if (totalBytes > MAX_TOTAL_UPLOAD_BYTES) {
      return errorResponse("Total upload size too large. Max 20MB per request.", 400);
    }

    const { _max, _count } = await prisma.propertyImage.aggregate({
      where: { propertyId: id },
      _max: { sortOrder: true },
      _count: { _all: true },
    });

    const existingImagesCount = _count._all;
    if (existingImagesCount + files.length > MAX_IMAGES_PER_PROPERTY) {
      return errorResponse(
        `Image limit exceeded. A listing can have at most ${MAX_IMAGES_PER_PROPERTY} images.`,
        400,
      );
    }

    let sortOrder = (_max.sortOrder ?? -1) + 1;
    const uploadDirectory = path.join(process.cwd(), "public", "uploads", "properties", id);
    await mkdir(uploadDirectory, { recursive: true });

    const newRows: { propertyId: string; imageUrl: string; sortOrder: number }[] = [];
    const writtenFilePaths: string[] = [];

    for (const file of files) {
      if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
        return errorResponse(`Unsupported file type: ${file.type || "unknown"}`, 400);
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        return errorResponse(`File too large (${file.name}). Max 8MB per file.`, 400);
      }

      const extension = extensionFromMimeType(file.type);
      const fileName = `${Date.now()}-${randomUUID()}.${extension}`;
      const filePath = path.join(uploadDirectory, fileName);
      const publicUrl = `/uploads/properties/${id}/${fileName}`;

      const bytes = await file.arrayBuffer();
      await writeFile(filePath, Buffer.from(bytes));
      writtenFilePaths.push(filePath);

      newRows.push({
        propertyId: id,
        imageUrl: publicUrl,
        sortOrder,
      });
      sortOrder += 1;
    }

    if (newRows.length > 0) {
      try {
        await prisma.propertyImage.createMany({ data: newRows });
      } catch {
        await Promise.all(
          writtenFilePaths.map(async (filePath) => {
            await unlink(filePath).catch(() => undefined);
          }),
        );

        return errorResponse("Unable to save uploaded images right now.", 503);
      }
    }

    revalidatePublicPropertyReadPaths(id);

    return successResponse({
      urls: newRows.map((row) => row.imageUrl),
    });
  } catch {
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withApiObservability("api.properties.[id].images.DELETE", async (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const trustedRequestResponse = enforceTrustedWriteRequest(request);
    if (trustedRequestResponse) {
      return trustedRequestResponse;
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const { id } = await params;
    const property = await assertOwnerOrNull(id, session.user.id);

    if (!property) {
      return errorResponse("Listing not found", 404);
    }

    const body = (await request.json()) as { imageUrl?: string };
    const imageUrl = body.imageUrl;

    if (!imageUrl) {
      return errorResponse("imageUrl is required", 400);
    }

    const image = await prisma.propertyImage.findFirst({
      where: {
        propertyId: id,
        imageUrl,
      },
      select: {
        id: true,
        imageUrl: true,
      },
    });

    if (!image) {
      return errorResponse("Image not found", 404);
    }

    await prisma.propertyImage.delete({
      where: { id: image.id },
    });

    if (image.imageUrl.startsWith(`/uploads/properties/${id}/`)) {
      const relativePath = image.imageUrl.replace(/^\//, "");
      const absolutePath = path.join(process.cwd(), "public", relativePath.replace(/^uploads\//, "uploads/"));

      await unlink(absolutePath).catch(() => undefined);
    }

    revalidatePublicPropertyReadPaths(id);

    return successResponse();
  } catch {
    return errorResponse("Internal server error", 500);
  }
});
