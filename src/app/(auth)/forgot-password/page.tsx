"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { assertApiSuccess, parseApiResponse } from "@/lib/api-client";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validations/auth";

export default function ForgotPasswordPage() {
  const [successMessage, setSuccessMessage] = useState("");
  const [localResetToken, setLocalResetToken] = useState("");

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setSuccessMessage("");
    setLocalResetToken("");

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const result = await parseApiResponse<{
      message: string;
      resetToken?: string;
    }>(response);

    try {
      const data = assertApiSuccess(result, "Unable to generate reset link.");
      const successMessage = data.message ?? "Reset instructions generated.";

      setSuccessMessage(successMessage);
      if (data.resetToken) {
        setLocalResetToken(data.resetToken);
      }
      form.reset();
    } catch (error) {
      form.setError("root", {
        message: error instanceof Error ? error.message : "Unable to generate reset link.",
      });
    }
  };

  return (
    <AuthShell title="Forgot password" description="Enter your email and we'll send reset instructions.">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        {!successMessage ? (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
              aria-busy={form.formState.isSubmitting}
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">Email address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        disabled={form.formState.isSubmitting}
                        className="h-11"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full rounded-lg py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: "#0A2342" }}
              >
                {form.formState.isSubmitting ? "Sending..." : "Send reset link"}
              </button>

              {form.formState.errors.root?.message ? (
                <p
                  role="alert"
                  aria-live="assertive"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600"
                >
                  {form.formState.errors.root.message}
                </p>
              ) : null}
            </form>
          </Form>
        ) : (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: "rgba(201,168,76,0.12)" }}
            >
              <CheckCircle2 className="h-7 w-7" style={{ color: "#C9A84C" }} />
            </div>
            <div>
              <p className="font-semibold" style={{ color: "#0A2342" }}>Check your inbox</p>
              <p className="mt-1 text-sm text-gray-500">{successMessage}</p>
            </div>
            {localResetToken ? (
              <p className="w-full rounded-lg border bg-gray-50 px-3 py-2.5 text-xs text-gray-500">
                Dev token:{" "}
                <Link
                  href={`/reset-password?token=${encodeURIComponent(localResetToken)}`}
                  className="font-medium hover:underline"
                  style={{ color: "#C9A84C" }}
                >
                  Open reset page
                </Link>
              </p>
            ) : null}
          </div>
        )}

        <p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-gray-500">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to{" "}
          <Link href="/login" className="font-semibold hover:underline" style={{ color: "#C9A84C" }}>
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
