"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import AuthLayout from "@/components/auth/auth-layout";
import PasswordInput from "@/components/auth/password-input";
import GoogleButton from "@/components/auth/google-button";
import { authClient } from "@/lib/auth-client";
import {
  registerSchema,
  type RegisterInput
} from "@/features/auth/auth-schema";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3.5 outline-none focus:border-green-700 focus:ring-4 focus:ring-green-100";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { terms: false },
  });

  async function onSubmit(values: RegisterInput) {
    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
      });

      if (result.error) {
        toast.error(result.error.message || "Registration failed");
        return;
      }

      toast.success("Account created successfully");

      if (result.data?.token) {
        router.replace("/auth/callback");
      } else {
        router.replace("/login");
      }
    } catch {
      toast.error("Unable to connect to the authentication server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account."
      description="Start your journey toward responsible waste management."
    >
      <GoogleButton />

      <div className="my-6 flex items-center gap-4 text-xs text-slate-400">
        <div className="h-px flex-1 bg-slate-200" />
        OR REGISTER WITH EMAIL
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-semibold">
            Full name
          </label>

          <input
            {...register("name")}
            id="name"
            autoComplete="name"
            placeholder="Your full name"
            className={inputClass}
          />

          {errors.name && (
            <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold">
            Email address
          </label>

          <input
            {...register("email")}
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass}
          />

          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="mb-2 block text-sm font-semibold">
            Mobile number
          </label>
          <input
            {...register("phone")}
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            className={inputClass}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">
              {errors.phone.message}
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
            autoComplete="new-password"
            placeholder="Create a strong password"
            error={errors.password?.message}
          />

          <p className="mt-2 text-xs leading-5 text-slate-500">
            At least 8 characters, including uppercase,
            lowercase and a number.
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold">
            Confirm password
          </label>

          <PasswordInput
            {...register("confirmPassword")}
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            error={errors.confirmPassword?.message}
          />
        </div>

        <div>
          <label className="flex items-start gap-3 text-sm leading-6 text-slate-600">
            <input
              {...register("terms")}
              type="checkbox"
              className="mt-1 h-4 w-4 accent-green-800"
            />

            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-green-800">
                Terms of Service
              </Link>
              {" "}and{" "}
              <Link href="/privacy" className="font-semibold text-green-800">
                Privacy Policy
              </Link>.
            </span>
          </label>

          {errors.terms && (
            <p className="mt-2 text-xs text-red-600">{errors.terms.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#14532d] px-5 py-4 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <>Create Account <ArrowRight size={18} /></>
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-green-800 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
