import { useEffect, type ReactNode } from "react";

import { LogoMark, ZelligeWall } from "@/components/shop/Zellige";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ title, description, children }: AuthShellProps) {
  useEffect(() => {
    const dark = window.localStorage.getItem("atelier-theme") === "dark";
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  return (
    <main className="grid min-h-screen bg-background text-foreground lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative h-28 overflow-hidden bg-zellige lg:h-auto">
        <div className="absolute inset-0">
          <ZelligeWall />
        </div>
        <div className="absolute inset-x-0 bottom-0 hidden bg-sidebar p-10 text-sidebar-foreground lg:block xl:p-14">
          <p className="max-w-[18ch] font-display text-4xl font-bold leading-[1.08] tracking-tight xl:text-5xl">
            The whole shop, on one screen.
          </p>
          <p className="mt-4 max-w-[46ch] text-sidebar-foreground/75">
            Atelier keeps products, stock and sales together, so a small shop always knows what sold
            and what to reorder.
          </p>
        </div>
      </div>

      <div className="flex items-start justify-center px-5 py-10 sm:px-8 lg:items-center">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-sidebar">
              <LogoMark className="size-6" />
            </span>
            <p className="font-display text-xl font-bold">Atelier</p>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mb-7 mt-2 text-muted-foreground">{description}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
