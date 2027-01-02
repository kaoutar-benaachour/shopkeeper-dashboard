import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, LoaderCircle, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginValues } from "@/lib/settings-validation";

import { useShopData } from "@/components/shop/ShopDataProvider";

const demoEmail = import.meta.env["VITE_DEMO_EMAIL"];
const demoPassword = import.meta.env["VITE_DEMO_PASSWORD"];

export function LoginForm() {
  const navigate = useNavigate();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { signIn } = useShopData();

  useEffect(() => {
    const rememberedEmail = window.localStorage.getItem("atelier-demo-email");
    if (rememberedEmail) {
      setValue("email", rememberedEmail);
      setRememberMe(true);
    }
  }, [setValue]);

  const submit = async ({ email, password }: LoginValues) => {
    setLoading(true);

    try {
      await signIn(email, password);

      if (rememberMe) {
        window.localStorage.setItem("atelier-demo-email", email);
      } else {
        window.localStorage.removeItem("atelier-demo-email");
      }

      await navigate({ to: "/" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  const openDemo = async () => {
    setLoading(true);

    try {
      await signIn(demoEmail, demoPassword);
      await navigate({ to: "/" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open the demo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit(submit)}>
      {demoEmail && demoPassword && (
        <div>
          <Button
            type="button"
            className="h-12 w-full justify-between bg-saffron px-5 text-base font-semibold text-sidebar hover:bg-saffron/85"
            disabled={loading}
            onClick={() => void openDemo()}
          >
            Explore the live demo <ArrowRight />
          </Button>
          <p className="mt-2 text-sm text-muted-foreground">
            Opens a shared shop with sample data. No account needed.
          </p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-muted px-4 py-3 text-sm">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="select-all break-all font-medium">{demoEmail}</dd>
            <dt className="text-muted-foreground">Password</dt>
            <dd className="select-all break-all font-medium">{demoPassword}</dd>
          </dl>
          <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or sign in
            <span className="h-px flex-1 bg-border" />
          </div>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="login-email">Email address</Label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@yourshop.com"
            className="h-11 pl-10"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p id="login-email-error" className="text-sm text-destructive" role="alert">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="login-password">Password</Label>
          <Link
            to="/forgot-password"
            className="text-xs text-primary underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="login-password"
            type={passwordVisible ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="h-11 pr-11"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            {...register("password")}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground"
            onClick={() => setPasswordVisible((visible) => !visible)}
            aria-label={passwordVisible ? "Hide password" : "Show password"}
          >
            {passwordVisible ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        {errors.password && (
          <p id="login-password-error" className="text-sm text-destructive" role="alert">
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <Checkbox
          id="remember-me"
          checked={rememberMe}
          onCheckedChange={(value) => setRememberMe(value === true)}
        />
        <Label
          htmlFor="remember-me"
          className="cursor-pointer text-sm font-normal text-muted-foreground"
        >
          Remember me
        </Label>
      </div>

      <Button type="submit" className="h-11 w-full" disabled={loading}>
        {loading ? (
          <>
            <LoaderCircle className="animate-spin" /> Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </Button>
    </form>
  );
}
