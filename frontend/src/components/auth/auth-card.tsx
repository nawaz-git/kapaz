"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { Container } from "@/components/layout";
import { Button, Card, Field, Input } from "@/components/ui";
import { BRAND } from "@/lib/constants";
import type { ApiError, LoginInput, RegisterInput } from "@/lib/types";
import { getApiErrorMessage } from "@/lib/utils";
import { useAuth } from "@/state/auth-store";

type AuthMode = "login" | "register";

type AuthCardProps = {
  mode: AuthMode;
};

type LoginValues = LoginInput;
type RegisterValues = RegisterInput;

function safeReturnTo(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }

  return value;
}

function authErrorMessage(error: ApiError) {
  if (error.code === "UNAUTHORIZED") {
    return "Wrong phone number or password. Try again.";
  }

  return getApiErrorMessage(error);
}

export function AuthCard({ mode }: AuthCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, login, register: registerUser, status } = useAuth();
  const returnTo = useMemo(
    () => safeReturnTo(searchParams.get("returnTo")),
    [searchParams],
  );
  const [formError, setFormError] = useState<string | null>(null);

  const isLogin = mode === "login";
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<LoginValues & Partial<RegisterValues>>({
    defaultValues: {
      name: "",
      phone: "",
      password: "",
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(returnTo);
    }
  }, [isAuthenticated, returnTo, router]);

  async function onSubmit(values: LoginValues & Partial<RegisterValues>) {
    setFormError(null);

    try {
      if (isLogin) {
        await login({
          phone: values.phone.trim(),
          password: values.password,
        });
      } else {
        await registerUser({
          name: values.name?.trim() ?? "",
          phone: values.phone.trim(),
          password: values.password,
        });
      }

      router.replace(returnTo);
    } catch (caughtError) {
      setFormError(authErrorMessage(caughtError as ApiError));
    }
  }

  return (
    <Container className="py-8 sm:py-12">
      <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div className="pt-2">
          <p className="text-sm font-semibold uppercase text-ochre-dark">{BRAND.wordmark}</p>
          <h1 className="mt-3 max-w-xl font-display text-5xl font-black leading-[0.94] text-foreground sm:text-6xl">
            {isLogin ? "Sign in to keep your cotton run moving." : "Create your Kapaz account."}
          </h1>
          <p className="mt-5 max-w-lg text-base text-muted-foreground">
            {isLogin
              ? "Use your phone number and password to manage your cart and saved Kapaz details."
              : "Register with your phone number and password for a simpler checkout experience."}
          </p>
        </div>

        <Card className="overflow-hidden">
          <div className="border-b border-border bg-bone-deep px-5 py-4 sm:px-6">
            <h2 className="font-display text-3xl font-extrabold text-foreground">
              {isLogin ? "Login" : "Register"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLogin ? "Welcome back to Kapaz." : "Set up your Kapaz profile."}
            </p>
          </div>

          <form className="grid gap-5 p-5 sm:p-6" noValidate onSubmit={handleSubmit(onSubmit)}>
            {!isLogin ? (
              <Field label="Name" error={errors.name?.message}>
                <Input
                  autoComplete="name"
                  invalid={Boolean(errors.name)}
                  placeholder="Ramesh Kumar"
                  {...register("name", {
                    required: "Name is required.",
                    maxLength: {
                      value: 80,
                      message: "Name must be 80 characters or less.",
                    },
                  })}
                />
              </Field>
            ) : null}

            <Field label="Phone" error={errors.phone?.message}>
              <Input
                autoComplete="tel"
                invalid={Boolean(errors.phone)}
                inputMode="tel"
                placeholder="+91 98765 43210"
                {...register("phone", {
                  required: "Phone number is required.",
                  maxLength: {
                    value: 32,
                    message: "Phone number must be 32 characters or less.",
                  },
                })}
              />
            </Field>

            <Field
              label="Password"
              error={errors.password?.message}
              hint={isLogin ? undefined : "Use at least 8 characters."}
            >
              <Input
                autoComplete={isLogin ? "current-password" : "new-password"}
                invalid={Boolean(errors.password)}
                placeholder="Enter password"
                type="password"
                {...register("password", {
                  required: "Password is required.",
                  minLength: {
                    value: isLogin ? 1 : 8,
                    message: isLogin
                      ? "Password is required."
                      : "Password must be at least 8 characters.",
                  },
                  maxLength: {
                    value: 128,
                    message: "Password must be 128 characters or less.",
                  },
                })}
              />
            </Field>

            {formError ? (
              <p className="rounded-md border border-destructive/20 bg-destructive-soft px-4 py-3 text-sm font-semibold text-destructive">
                {formError}
              </p>
            ) : null}

            <Button disabled={isSubmitting || status === "loading"} size="lg" type="submit">
              {isSubmitting || status === "loading"
                ? isLogin
                  ? "Signing in..."
                  : "Creating account..."
                : isLogin
                  ? "Sign in"
                  : "Create account"}
            </Button>

            <p className="text-sm text-muted-foreground">
              {isLogin ? "New to Kapaz?" : "Already have an account?"}{" "}
              <Link
                className="font-semibold text-foreground underline decoration-ochre underline-offset-4"
                href={`${isLogin ? "/register" : "/login"}?returnTo=${encodeURIComponent(returnTo)}`}
              >
                {isLogin ? "Register" : "Sign in"}
              </Link>
            </p>
          </form>
        </Card>
      </section>
    </Container>
  );
}
