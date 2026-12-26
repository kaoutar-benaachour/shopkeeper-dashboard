import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  Command,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings2,
  Sun,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useShopData } from "@/components/shop/ShopDataProvider";

const navItems = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Products", to: "/products", icon: Boxes },
  { title: "Sales", to: "/sales", icon: ChartNoAxesCombined },
  { title: "Settings", to: "/settings", icon: Settings2 },
] as const;

type AppLayoutProps = {
  title: string;
  subtitle: string;
  search: string;
  onSearchChange: (value: string) => void;
  children: ReactNode;
};

function NavigationLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main navigation" className="space-y-1">
      {navItems.map(({ title, to, icon: Icon }) => {
        const active = pathname === to;
        return (
          <NavigationLink
            key={to}
            to={to}
            title={title}
            Icon={Icon}
            active={active}
            onNavigate={onNavigate}
          />
        );
      })}
    </nav>
  );
}

function NavigationLink({
  to,
  title,
  Icon,
  active,
  onNavigate,
}: {
  to: "/" | "/products" | "/sales" | "/settings";
  title: string;
  Icon: (typeof navItems)[number]["icon"];
  active: boolean;
  onNavigate: (() => void) | undefined;
}) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`group flex h-10 items-center gap-3 px-3 text-sm font-medium transition-colors ${active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground"}`}
    >
      <Icon className={`size-[18px] shrink-0 ${active ? "text-primary" : ""}`} aria-hidden="true" />
      <span>{title}</span>
      {active && <span className="ml-auto h-5 w-0.5 bg-primary" aria-hidden="true" />}
    </Link>
  );
}

export function AppLayout({ title, subtitle, search, onSearchChange, children }: AppLayoutProps) {
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const navigate = useNavigate();
  const { signOut, authReady, isAuthenticated, loadError, profile, shopSettings } = useShopData();

  // Use saved account/shop values, with demo labels while they load.
  const shopName = shopSettings?.shop_name ?? "Atelier";
  const userName = profile?.name ?? "Store owner";
  const firstName = userName.split(" ")[0];
  const initials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("atelier-theme");
    setDark(savedTheme === "dark");
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  useEffect(() => {
    if (!authReady) return;

    if (isAuthenticated) {
      setAuthChecked(true);
    } else {
      setAuthChecked(false);
      void navigate({ to: "/login", replace: true });
    }
  }, [authReady, isAuthenticated, navigate]);

  const toggleTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem("atelier-theme", nextDark ? "dark" : "light");
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      toast.error("The server could not revoke the token. This browser is signed out.");
    }

    await navigate({ to: "/login" });
  };

  if (!authChecked) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-background text-muted-foreground"
        aria-busy="true"
      >
        <p>Checking your session...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex ${collapsed ? "w-[76px]" : "w-[248px]"}`}
      >
        <div
          className={`flex h-[72px] items-center border-b border-sidebar-border ${collapsed ? "justify-center px-2" : "gap-3 px-6"}`}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <Command className="size-[18px]" aria-hidden="true" />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-display text-[15px] font-bold leading-tight">{shopName}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">SHOP MANAGEMENT</p>
            </div>
          )}
        </div>
        <div className={`px-3 pt-7 ${collapsed ? "px-2" : ""}`}>
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-bold uppercase text-muted-foreground">
              Workspace
            </p>
          )}
          <NavigationLinks pathname={pathname} />
        </div>
        <div className="mt-auto p-3">
          <Separator className="mb-3" />
          <div className={`flex items-center gap-3 px-2 py-2 ${collapsed ? "justify-center" : ""}`}>
            <Avatar className="size-9 rounded-md">
              <AvatarImage src={profile?.profile_photo_url ?? undefined} alt="" />
              <AvatarFallback className="rounded-md bg-info-soft text-xs font-semibold text-primary">
                {initials || "U"}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{userName}</p>
                <p className="text-xs text-muted-foreground">Store owner</p>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full justify-center text-muted-foreground"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronDown
              className={`size-4 transition-transform ${collapsed ? "-rotate-90" : "rotate-90"}`}
            />
            {!collapsed && <span className="text-xs">Collapse sidebar</span>}
          </Button>
        </div>
      </aside>

      <div
        className={`min-h-screen transition-[margin] duration-200 ${collapsed ? "lg:ml-[76px]" : "lg:ml-[248px]"}`}
      >
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation"
                >
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] bg-sidebar p-0">
                <SheetTitle className="sr-only">Main navigation</SheetTitle>
                <div className="flex h-[72px] items-center gap-3 border-b border-sidebar-border px-6">
                  <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
                    <Command className="size-[18px]" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-bold">{shopName}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">SHOP MANAGEMENT</p>
                  </div>
                </div>
                <div className="px-4 pt-7">
                  <p className="mb-3 px-3 text-[10px] font-bold uppercase text-muted-foreground">
                    Workspace
                  </p>
                  <NavigationLinks pathname={pathname} onNavigate={() => setMobileNavOpen(false)} />
                </div>
                <div className="absolute inset-x-0 bottom-0 border-t border-sidebar-border p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9 rounded-md">
                      <AvatarImage src={profile?.profile_photo_url ?? undefined} alt="" />
                      <AvatarFallback className="rounded-md bg-info-soft text-xs font-semibold text-primary">
                        {initials || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{userName}</p>
                      <p className="text-xs text-muted-foreground">Store owner</p>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold sm:text-xl">{title}</h1>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden w-[220px] md:block lg:w-[260px]">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search products and sales"
                placeholder="Search products and sales"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                className="h-9 border-transparent bg-muted/75 pl-9 text-sm shadow-none focus-visible:border-input"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              title={dark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-1.5 sm:px-2">
                  <Avatar className="size-8 rounded-md">
                    <AvatarImage src={profile?.profile_photo_url ?? undefined} alt="" />
                    <AvatarFallback className="rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                      {initials || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium sm:block">{firstName}</span>
                  <ChevronDown className="hidden size-3 text-muted-foreground sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <p>{userName}</p>
                  <p className="mt-1 text-xs font-normal text-muted-foreground">Store owner</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/settings">
                    <Settings2 /> Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void handleSignOut()}>
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={toggleTheme}>
                  {dark ? <Sun /> : <Moon />}
                  {dark ? "Light appearance" : "Dark appearance"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-5 relative md:hidden">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search products and sales"
              placeholder="Search products and sales"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-10 bg-card pl-9"
            />
          </div>
          {loadError && (
            <div
              role="alert"
              className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {loadError}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
