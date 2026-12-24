"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, LoaderCircle, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import AuthLayout from "@/components/auth/auth-layout";
import PasswordInput from "@/components/auth/password-input";
import GoogleButton from "@/components/auth/google-button";
import { authClient } from "@/lib/auth-client";
import { loginSchema, type LoginInput } from "@/features/auth/auth-schema";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginInput) {
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (result.error) {
        toast.error(result.error.message || "Invalid credentials");
        return;
      }

      toast.success("Signed in successfully");
      router.replace("/auth/callback");
    } catch {
      toast.error("Unable to connect to the authentication server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back."
      description="Sign in to manage your waste collection requests."
    >
      <GoogleButton />

      <div className="my-7 flex items-center gap-4 text-xs text-slate-400">
        <div className="h-px flex-1 bg-slate-200" />
        OR CONTINUE WITH EMAIL
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold">
            Email address
          </label>

          <div className="relative">
            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              {...register("email")}
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 py-3.5 pl-12 pr-4 outline-none focus:border-green-700 focus:ring-4 focus:ring-green-100"
            />
          </div>

          {errors.email && (
            <p className="mt-2 text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold">
            Password
          </label>

          <PasswordInput
            {...register("password")}
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#14532d] px-5 py-4 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <>Sign In <ArrowRight size={18} /></>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        New to EcoLoop?{" "}
        <Link href="/register" className="font-bold text-green-800 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
