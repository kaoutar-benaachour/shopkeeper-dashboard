import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Command, ShieldCheck, Store } from "lucide-react";

import { LoginForm } from "@/components/shop/LoginForm";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in | Atelier Shop Manager" },
      { name: "description", content: "Sign in to the Atelier shop management demo." },
      { property: "og:title", content: "Sign in | Atelier Shop Manager" },
      { property: "og:description", content: "Sign in to the Atelier shop management demo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const demoEmail = import.meta.env["VITE_DEMO_EMAIL"];
  const demoPassword = import.meta.env["VITE_DEMO_PASSWORD"];

  useEffect(() => {
    const dark = window.localStorage.getItem("atelier-theme") === "dark";
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground sm:px-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-primary" />

      <div className="relative w-full max-w-[430px]">
        <header className="mb-7 flex flex-col items-center text-center">
          <span className="mb-4 grid size-12 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Command className="size-6" aria-hidden="true" />
          </span>
          <p className="font-display text-xl font-extrabold">Atelier</p>
          <p className="mt-1 text-xs font-semibold uppercase text-muted-foreground">
            SHOP MANAGEMENT
          </p>
        </header>

        <section
          className="border border-border bg-card px-5 py-6 shadow-sm sm:px-8 sm:py-8"
          aria-labelledby="login-heading"
        >
          <div className="mb-6 text-center sm:text-left">
            <h1 id="login-heading" className="font-display text-2xl font-bold">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">Sign in to manage your shop.</p>
          </div>
          {demoEmail && demoPassword && (
            <div className="mb-5 space-y-1 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm">
              <p className="font-semibold">Demo access</p>
              <p>
                <span className="text-muted-foreground">Email: </span>
                <code>{demoEmail}</code>
              </p>
              <p>
                <span className="text-muted-foreground">Password: </span>
                <code>{demoPassword}</code>
              </p>
              <p className="pt-1 text-xs text-muted-foreground">
                This is a shared demo account with sample data.
              </p>
            </div>
          )}
          <LoginForm />
        </section>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5" />
          <span>Secure sign-in · demo mode</span>
        </div>
        <div className="mt-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Store className="size-3.5" />
          <span>Atelier Shop Manager</span>
        </div>
      </div>
    </main>
  );
}
