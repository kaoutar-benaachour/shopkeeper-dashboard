import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/shop/AuthShell";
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
  return (
    <AuthShell title="Welcome back" description="Sign in to manage your shop.">
      <LoginForm />
    </AuthShell>
  );
}
