import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Command, LoaderCircle, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendPasswordResetLink } from "@/lib/shop-api";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/settings-validation";

export const Route = createFileRoute("/forgot-password")({ component: ForgotPasswordPage });

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const submit = async ({ email }: ForgotPasswordValues) => {
    try {
      const result = await sendPasswordResetLink(email);
      setSent(true);
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not request a reset link.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <section className="w-full max-w-[430px] border border-border bg-card px-5 py-7 shadow-sm sm:px-8">
        <header className="mb-7 text-center">
          <span className="mx-auto mb-4 grid size-12 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Command className="size-6" />
          </span>
          <p className="font-display text-xl font-extrabold">Atelier</p>
          <h1 className="mt-5 font-display text-2xl font-bold">Reset your password</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter your account email and we?ll send a reset link if the account exists.
          </p>
        </header>
        {sent ? (
          <div className="space-y-5 text-center">
            <p className="text-sm text-muted-foreground">
              Check your email or the Laravel mail log for the reset link.
            </p>
            <Button asChild className="w-full">
              <Link to="/login">Return to sign in</Link>
            </Button>
          </div>
        ) : (
          <form className="space-y-4" noValidate onSubmit={handleSubmit(submit)}>
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  className="h-11 pl-10"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>
            <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <LoaderCircle className="animate-spin" /> Sending?
                </>
              ) : (
                "Send reset link"
              )}
            </Button>
          </form>
        )}
        <div className="mt-6 text-center">
          <Button asChild variant="link" size="sm">
            <Link to="/login">
              <ArrowLeft /> Back to sign in
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
