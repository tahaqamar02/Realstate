type PasswordResetPayload = {
  email: string;
  resetLink: string;
};

function getPasswordResetWebhookUrl() {
  return process.env.PASSWORD_RESET_WEBHOOK_URL?.trim();
}

function validateWebhookUrl(url: string) {
  let parsed;

  try {
    parsed = new URL(url);
  } catch {
    throw new Error("PASSWORD_RESET_WEBHOOK_URL must be a valid URL.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("PASSWORD_RESET_WEBHOOK_URL must use http or https.");
  }

  if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
    throw new Error("PASSWORD_RESET_WEBHOOK_URL must use https in production.");
  }
}

function getWebhookTimeoutMs() {
  const parsed = Number.parseInt(process.env.PASSWORD_RESET_WEBHOOK_TIMEOUT_MS ?? "5000", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5000;
}

export async function sendPasswordResetLink({ email, resetLink }: PasswordResetPayload) {
  const webhookUrl = getPasswordResetWebhookUrl();

  if (!webhookUrl) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("PASSWORD_RESET_WEBHOOK_URL is required in production.");
    }

    return { delivered: false as const };
  }

  validateWebhookUrl(webhookUrl);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), getWebhookTimeoutMs());

  const webhookSecret = process.env.PASSWORD_RESET_WEBHOOK_SECRET?.trim();

  let response;
  try {
    response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(webhookSecret ? { "X-Webhook-Secret": webhookSecret } : {}),
      },
      body: JSON.stringify({
        email,
        resetLink,
        sentAt: new Date().toISOString(),
      }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`Password reset webhook failed with status ${response.status}.`);
  }

  return { delivered: true as const };
}
