"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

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
import { SocialAuthButtons } from "@/features/auth/components/social-auth-buttons";
import { type LoginInput, loginSchema } from "@/lib/validations/auth";

export default function LoginPage() {
  const router = useRouter();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginInput) => {
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
      callbackUrl: "/dashboard",
    });

    if (result?.error) {
      form.setError("root", {
        message: "Invalid email or password.",
      });
      return;
    }

    router.push("/dashboard");
  };

  return (
    <AuthShell title="Welcome back" description="Log in to manage your listings, favorites, and dashboard.">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <SocialAuthButtons />

        <div className="my-5 flex items-center gap-3">
          <hr className="flex-1 border-gray-200" />
          <span className="text-xs text-gray-400">or continue with email</span>
          <hr className="flex-1 border-gray-200" />
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" aria-busy={form.formState.isSubmitting}>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="you@example.com" autoComplete="email" disabled={form.formState.isSubmitting} className="h-11" {...field} />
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
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-sm font-medium text-gray-700">Password</FormLabel>
                    <Link href="/forgot-password" className="text-xs font-medium hover:underline" style={{ color: "#C9A84C" }}>
                      Forgot password?
                    </Link>
                  </div>
                  <FormControl>
                    <Input type="password" placeholder="Enter your password" autoComplete="current-password" disabled={form.formState.isSubmitting} className="h-11" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="mt-1 w-full rounded-lg py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: "#0A2342" }}
            >
              {form.formState.isSubmitting ? "Logging in..." : "Log in"}
            </button>

            {form.formState.errors.root?.message ? (
              <p role="alert" aria-live="assertive" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {form.formState.errors.root.message}
              </p>
            ) : null}
          </form>
        </Form>

        <p className="mt-5 text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold hover:underline" style={{ color: "#C9A84C" }}>
            Create one
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
