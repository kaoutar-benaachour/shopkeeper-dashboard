import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AuthShell } from "@/components/shop/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword } from "@/lib/shop-api";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/settings-validation";

export const Route = createFileRoute("/reset-password")({
  validateSearch: z.object({ token: z.string().optional(), email: z.string().email().optional() }),
  component: ResetPasswordPage,
});

export function ResetPasswordPage() {
  const { token, email } = Route.useSearch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", passwordConfirmation: "" },
  });

  const submit = async (values: ResetPasswordValues) => {
    if (!token || !email) {
      toast.error("This reset link is incomplete. Request a new one.");
      return;
    }
    try {
      const result = await resetPassword({ ...values, token, email });
      toast.success(result.message);
      await navigate({ to: "/login" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not reset the password.");
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      description={`Set a new password for ${email ?? "your account"}.`}
    >
      {token && email ? (
        <form className="space-y-4" noValidate onSubmit={handleSubmit(submit)}>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              className="h-11"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password && (
              <p className="text-sm text-destructive" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              className="h-11"
              aria-invalid={!!errors.passwordConfirmation}
              {...register("passwordConfirmation")}
            />
            {errors.passwordConfirmation && (
              <p className="text-sm text-destructive" role="alert">
                {errors.passwordConfirmation.message}
              </p>
            )}
          </div>
          <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <LoaderCircle className="animate-spin" /> Saving…
              </>
            ) : (
              "Reset password"
            )}
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-destructive">This reset link is incomplete or invalid.</p>
          <Button asChild className="w-full">
            <Link to="/forgot-password">Request another link</Link>
          </Button>
        </div>
      )}
    </AuthShell>
  );
}
