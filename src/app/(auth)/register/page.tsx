"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { type RegisterInput, registerSchema } from "@/lib/validations/auth";

export default function RegisterPage() {
  const router = useRouter();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      profileType: "USER",
      name: "",
      email: "",
      password: "",
      phoneNo: "+92",
      realEstateAgencyName: "",
      termsAccepted: false,
    },
  });

  const onSubmit = async (values: RegisterInput) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const result = await parseApiResponse<{
      message: string;
      user: {
        id: string;
        email: string;
        name: string;
        role: string;
        phoneNo: string | null;
      };
    }>(response);

    try {
      assertApiSuccess(result, "Registration failed.");
    } catch (error) {
      form.setError("root", {
        message: error instanceof Error ? error.message : "Registration failed.",
      });
      return;
    }

    const loginResult = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
      callbackUrl: "/dashboard",
    });

    if (loginResult?.error) {
      router.push("/login");
      return;
    }

    router.push("/dashboard");
  };

  return (
    <AuthShell
      title="Create your account"
      description="Register as a buyer, seller, or agent to post and manage properties."
    >
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" aria-busy={form.formState.isSubmitting}>
              <FormField
                control={form.control}
                name="profileType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile</FormLabel>
                    <FormControl>
                      <select
                        className="border-input bg-background flex h-11 w-full rounded-md border px-3 py-1 text-sm focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        value={field.value}
                        onChange={field.onChange}
                        disabled={form.formState.isSubmitting}
                      >
                        <option value="USER">User</option>
                        <option value="AGENT">Agent</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter full name" autoComplete="name" disabled={form.formState.isSubmitting} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" autoComplete="email" disabled={form.formState.isSubmitting} {...field} />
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
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="At least 8 characters" autoComplete="new-password" disabled={form.formState.isSubmitting} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phoneNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact No (+92)</FormLabel>
                    <FormControl>
                      <Input placeholder="+923001234567" autoComplete="tel" disabled={form.formState.isSubmitting} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="realEstateAgencyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Real Estate Name (Required for Agent profile)</FormLabel>
                    <FormControl>
                      <Input placeholder="Agency name" disabled={form.formState.isSubmitting} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="termsAccepted"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-y-0 gap-2 rounded-md border p-3">
                    <FormControl>
                      <Checkbox checked={field.value} disabled={form.formState.isSubmitting} onCheckedChange={(checked) => field.onChange(Boolean(checked))} />
                    </FormControl>
                    <div className="space-y-1">
                      <FormLabel>Terms & Conditions</FormLabel>
                      <p className="text-xs text-muted-foreground">
                        I agree to the terms and confirm my submitted details are accurate.
                      </p>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="mt-1 w-full rounded-lg py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: "#0A2342" }}
              >
                {form.formState.isSubmitting ? "Creating account..." : "Create account"}
              </button>

              {form.formState.errors.root?.message ? (
                <p role="alert" aria-live="assertive" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{form.formState.errors.root.message}</p>
              ) : null}
            </form>
          </Form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold hover:underline" style={{ color: "#C9A84C" }}>
              Log in
            </Link>
          </p>
        </div>
    </AuthShell>
  );
}
