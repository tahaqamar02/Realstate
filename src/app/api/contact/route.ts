import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { parseRequestWithSchema } from "@/lib/request-validation";
import { contactSubmissionSchema } from "@/lib/validations/api";

export const POST = withApiObservability("api.contact.POST", async (request: Request) => {
  try {
    const rateLimitResponse = await enforceRateLimit(request, {
      key: "contact-submit",
      limit: 20,
      windowMs: 60_000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const parsed = await parseRequestWithSchema(request, contactSubmissionSchema);

    if (!parsed.success) {
      return errorResponse("Name, email, and message are required", 400);
    }

    const { name, email, phone, message, purpose } = parsed.data;

    await prisma.contactSubmission.create({
      data: {
        name,
        email,
        phone: phone || null,
        message,
        purpose: purpose ?? "OTHER",
      },
    });

    return successResponse({ message: "Contact submission created." }, 201);
  } catch {
    return errorResponse("Internal server error", 500);
  }
});
