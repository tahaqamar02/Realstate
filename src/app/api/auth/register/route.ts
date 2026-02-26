import bcrypt from "bcryptjs";

import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { enforceTrustedWriteRequest } from "@/lib/request-security";
import { parseRequestWithSchema } from "@/lib/request-validation";
import { registerSchema } from "@/lib/validations/auth";

export const POST = withApiObservability("api.auth.register.POST", async (request: Request) => {
  try {
    const trustedRequestResponse = enforceTrustedWriteRequest(request);
    if (trustedRequestResponse) {
      return trustedRequestResponse;
    }

    const rateLimitResponse = await enforceRateLimit(request, {
      key: "auth-register",
      limit: 10,
      windowMs: 60_000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const parsed = await parseRequestWithSchema(request, registerSchema);

    if (!parsed.success) {
      return errorResponse("Invalid registration data.", 400, {
        details: parsed.error.flatten(),
      });
    }

    const { email, password, name, phoneNo, profileType, realEstateAgencyName } = parsed.data;

    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      return errorResponse("Email is already registered.", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const createdUser = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        phoneNo,
        role: profileType,
        realEstateAgencyName: realEstateAgencyName || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phoneNo: true,
      },
    });

    return successResponse(
      { message: "Registration successful.", user: createdUser },
      201,
    );
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error during registration:", error.message, error.stack);
    } else {
      console.error("Unknown error during registration:", error);
    }
    return errorResponse("Something went wrong while registering.", 500);
  }
});
