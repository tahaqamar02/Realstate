import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { errorResponse, successResponse } from "@/lib/api-response";
import { withApiObservability } from "@/lib/api-observability";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { parseRequestWithSchema } from "@/lib/request-validation";
import { resetPasswordSchema } from "@/lib/validations/auth";

function hashResetToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export const POST = withApiObservability("api.auth.reset-password.POST", async (request: Request) => {
  try {
    const rateLimitResponse = await enforceRateLimit(request, {
      key: "auth-reset-password",
      limit: 10,
      windowMs: 60_000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const parsed = await parseRequestWithSchema(request, resetPasswordSchema);

    if (!parsed.success) {
      return errorResponse("Invalid reset request.", 400, {
        details: parsed.error.flatten(),
      });
    }

    const { token, password } = parsed.data;
    const tokenHash = hashResetToken(token);

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token: tokenHash },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
      },
    });

    if (!resetToken || resetToken.expiresAt < new Date()) {
      return errorResponse("Reset token is invalid or expired.", 400);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.delete({ where: { id: resetToken.id } }),
    ]);

    return successResponse({ message: "Password has been reset successfully." });
  } catch {
    return errorResponse("Something went wrong while resetting password.", 500);
  }
});
