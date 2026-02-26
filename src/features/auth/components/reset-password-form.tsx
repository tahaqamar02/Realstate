"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft } from "lucide-react";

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
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validations/auth";

export default function ResetPasswordForm({ token }: { token: string }) {
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const result = await parseApiResponse<{ message?: string }>(response);

    try {
      const payload = assertApiSuccess(result, "Unable to reset password.");
      form.reset({ token, password: "", confirmPassword: "" });
      form.setError("root", {
        message: payload.message ?? "Password reset successful. You can now log in.",
      });
    } catch (error) {
      form.setError("root", {
        message: error instanceof Error ? error.message : "Unable to reset password.",
      });
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      description="Use your reset token to securely create a new password."
    >
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
            aria-busy={form.formState.isSubmitting}
          >
            <FormField
              control={form.control}
              name="token"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">Reset Token</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Paste reset token"
                      autoComplete="off"
                      disabled={form.formState.isSubmitting}
                      className="h-11"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">New Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      disabled={form.formState.isSubmitting}
                      className="h-11"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">Confirm Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Re-enter new password"
                      autoComplete="new-password"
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
              {form.formState.isSubmitting ? "Resetting..." : "Reset password"}
            </button>

            {form.formState.errors.root?.message ? (
              <p
                role="status"
                aria-live="polite"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
              >
                {form.formState.errors.root.message}
              </p>
            ) : null}
          </form>
        </Form>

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

