import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthContext";
import { navigate } from "@/lib/router";
import { compact, validateEmail, required } from "@/lib/validation";
import type { Errors } from "@/lib/validation";
import { formatSupabaseError, supabase } from "@/lib/supabase";

type Field = "email" | "password";
type Mode = "login" | "reset";

export function LoginPage() {
  const { refreshProfile } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors<Field>>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "done" | "reset-sent"
  >("idle");
  const [serverError, setServerError] = useState("");

  const set = (field: Field) => (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setServerError("");
  };

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setErrors({});
    setServerError("");
    setStatus("idle");
  };

  const onLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const found = compact<Field>({
      email: validateEmail(values.email),
      password: required(values.password, "Enter your password."),
    });

    setErrors(found);

    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(`login-${first}`)?.focus();
      return;
    }

    setStatus("submitting");
    setServerError("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) throw error;

      await refreshProfile();
      setStatus("done");
      navigate("#/");
    } catch (error) {
      setStatus("idle");
      setServerError(formatSupabaseError(error, "Login failed. Please try again."));
    }
  };

  const onResetSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const found = compact<Field>({
      email: validateEmail(values.email),
    });

    setErrors(found);

    if (found.email) {
      document.getElementById("reset-email")?.focus();
      return;
    }

    setStatus("submitting");
    setServerError("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        values.email.trim()
      );

      if (error) throw error;

      setStatus("reset-sent");
    } catch (error) {
      setStatus("idle");
      setServerError(formatSupabaseError(error, "Could not send the recovery email."));
    }
  };

  if (mode === "reset") {
    return (
      <AuthLayout
        title="Reset your password"
        subtitle="Enter the work email registered with your BloomBiz account and we will send a recovery link."
        aside={{
          heading: "Account security & recovery.",
          points: [
            "Password reset links expire automatically for security",
            "Only verified work emails receive recovery instructions",
            "Need help? Contact support@bloombiz.in",
          ],
        }}
        footer={
          <>
            Remembered your password?{" "}
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep"
            >
              Back to log in
            </button>
          </>
        }
      >
        {status === "reset-sent" ? (
          <div
            role="status"
            className="rounded-lg border border-emerald/40 bg-emerald/5 p-5 text-emerald-deep"
          >
            <p className="font-medium">Recovery email sent.</p>
            <p className="mt-1 text-sm text-ink/70">
              If an account exists for {values.email}, a recovery link will arrive shortly.
            </p>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="mt-4 text-sm font-medium text-emerald underline underline-offset-4"
            >
              Return to log in
            </button>
          </div>
        ) : (
          <form onSubmit={onResetSubmit} noValidate className="space-y-6">
            <TextField
              id="reset-email"
              label="Work email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@company.com"
              value={values.email}
              onChange={set("email")}
              error={errors.email}
            />

            {serverError && (
              <p role="alert" className="text-sm text-red-600">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={status === "submitting"}
            >
              {status === "submitting" ? "Sending reset link..." : "Send reset link"}
            </Button>
          </form>
        )}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Log in to BloomBiz"
      subtitle="Pick up your matches, introductions and leads where you left them."
      aside={{
        heading: "Your network has been working while you were away.",
        points: [
          "New match suggestions based on your goals",
          "Introductions waiting for your reply",
          "Follow-ups due this week",
        ],
      }}
      footer={
        <>
          New to BloomBiz?{" "}
          <a
            href="#/register"
            className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep"
          >
            Register your business
          </a>
        </>
      }
    >
      {status === "done" ? (
        <div
          role="status"
          className="rounded-lg border border-emerald/40 bg-emerald/5 p-5 text-emerald-deep"
        >
          <p className="font-medium">Successfully signed in!</p>
          <p className="mt-1 text-sm text-ink/70">
            Your BloomBiz account is now authenticated.
          </p>
        </div>
      ) : (
        <form onSubmit={onLoginSubmit} noValidate className="space-y-6">
          <TextField
            id="login-email"
            label="Work email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@company.com"
            value={values.email}
            onChange={set("email")}
            error={errors.email}
          />

          <TextField
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={set("password")}
            error={errors.password}
          />

          <div className="flex items-center justify-end text-sm">
            <button
              type="button"
              onClick={() => switchMode("reset")}
              className="text-emerald underline underline-offset-4 hover:text-emerald-deep"
            >
              Forgot password?
            </button>
          </div>

          {serverError && (
            <p role="alert" className="text-sm text-red-600">
              {serverError}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Logging in..." : "Log in"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}