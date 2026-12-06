"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { SigninFormData, signinSchema } from "@/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldGroup } from "../ui/field";
import { CustomInputs } from "../ui/CustomInputs";
import { useState } from "react";
import { signin } from "@/lib/api/auth";
import { useRouter } from "next/navigation";
import Spinner from "../ui/spinner";
import { ArrowRight, ShieldCheck } from "lucide-react";

export function SigninForm() {
  const form = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const router = useRouter();

  const [formError, setFormError] = useState<string>("");

  async function onSubmit(data: SigninFormData) {
    setFormError("");
    try {
      await signin(data.email, data.password);
      router.push("/dashboard");
    } catch (error) {
      if (error instanceof Error) {
        //Handle Verify Your Email Case
        if (error.message === "Please Verify Your Email") {
          router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
          return;
        }
        setFormError(error.message);
      } else {
        setFormError("An unexpected error occurred. Please try again.");
      }
    }
  }

  return (
    <>
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-violet-300/80">
          Welcome back
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white">
          Sign in to your account
        </h2>
        <p className="mt-5 text-sm leading-6 text-white/40">
          Continue building momentum, one focused day at a time.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="auth-form">
        <FieldGroup>
          <div className="flex flex-col gap-5 text-white [&_input]:h-12 [&_input]:rounded-xl [&_input]:border-white/10 [&_input]:bg-white/[0.045] [&_input]:px-4 [&_input]:text-sm [&_input]:text-white [&_input]:shadow-none [&_input]:outline-none [&_input]:transition [&_input]:placeholder:text-white/20 [&_input:focus]:border-violet-400/70 [&_input:focus]:ring-4 [&_input:focus]:ring-violet-500/10 [&_label]:text-xs [&_label]:font-medium [&_label]:text-white/65">
            <CustomInputs
              control={form.control}
              name="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              autocomplete="email"
            />

            <CustomInputs
              control={form.control}
              name="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              autocomplete="current-password"
            />
          </div>
        </FieldGroup>

        <div className="mt-2 flex flex-col">
          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-400/20 bg-red-400/[0.08] px-3 py-2.5 text-center text-xs text-red-200"
            >
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="group mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-sm font-semibold text-white shadow-[0_12px_35px_rgba(124,58,237,0.28)] transition hover:-translate-y-0.5 hover:bg-violet-400 hover:shadow-[0_16px_42px_rgba(124,58,237,0.38)] disabled:pointer-events-none disabled:opacity-50"
          >
            {form.formState.isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner />
                Signing in...
              </span>
            ) : (
              <>
                Sign in
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>

          <p className="mt-6 text-center text-xs text-white/35">
            New to ProductivityOS?{" "}
            <Link
              href="/signup"
              className="font-semibold text-violet-300 transition-colors hover:text-violet-200"
            >
              Create an account
            </Link>
          </p>
        </div>
      </form>

      <div className="mt-8 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-5 text-[10px] text-white/25">
        <ShieldCheck className="size-3.5" />
        Your account is protected with secure authentication
      </div>
    </>
  );
}