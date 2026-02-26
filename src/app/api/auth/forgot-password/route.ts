import crypto from "node:crypto";
import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { sendPasswordResetLink } from "@/lib/password-reset-delivery";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { parseRequestWithSchema } from "@/lib/request-validation";
import { forgotPasswordSchema } from "@/lib/validations/auth";

const RESET_TOKEN_TTL_MINUTES = 30;

function hashResetToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export const POST = withApiObservability("api.auth.forgot-password.POST", async (request: Request) => {
  try {
    const rateLimitResponse = await enforceRateLimit(request, {
      key: "auth-forgot-password",
      limit: 8,
      windowMs: 60_000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const parsed = await parseRequestWithSchema(request, forgotPasswordSchema);

    if (!parsed.success) {
      return errorResponse("Invalid email address.", 400, {
        details: parsed.error.flatten(),
      });
    }

    const { email } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
    let resetTokenForLocalTesting: string | null = null;

    if (user) {
      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashResetToken(token);
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000);
      const resetBaseUrl = process.env.NEXTAUTH_URL?.trim() || new URL(request.url).origin;
      const resetLink = `${resetBaseUrl}/reset-password?token=${encodeURIComponent(token)}`;

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token: tokenHash,
          expiresAt,
        },
      });

      try {
        const delivery = await sendPasswordResetLink({
          email: user.email,
          resetLink,
        });

        if (!delivery.delivered && process.env.NODE_ENV !== "production") {
          resetTokenForLocalTesting = token;
        }
      } catch {
        await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, token: tokenHash } });
        return errorResponse("Unable to process request right now.", 503);
      }
    }

    return successResponse({
      message: "If this email exists, a password reset link has been generated.",
      ...(process.env.NODE_ENV !== "production" && resetTokenForLocalTesting
        ? { resetToken: resetTokenForLocalTesting }
        : {}),
    });
  } catch {
    return errorResponse("Something went wrong while creating reset token.", 500);
  }
});
