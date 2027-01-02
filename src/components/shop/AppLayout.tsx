import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ChevronsUpDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Settings2,
  Sun,
} from "lucide-react";
import { toast } from "sonner";

import { useShopData } from "@/components/shop/ShopDataProvider";
import { getInitials } from "@/lib/initials";
import { LogoMark } from "@/components/shop/Zellige";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const navItems = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Products", to: "/products", icon: Package },
  { title: "Sales", to: "/sales", icon: Receipt },
  { title: "Settings", to: "/settings", icon: Settings2 },
] as const;

type AppLayoutProps = {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
};

type SidebarProps = {
  collapsed?: boolean;
  dark: boolean;
  onToggleTheme: () => void;
  onSignOut: () => void;
  onNavigate?: () => void;
};

function Sidebar({ collapsed = false, dark, onToggleTheme, onSignOut, onNavigate }: SidebarProps) {
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const { profile, shopSettings } = useShopData();

  // Use saved account/shop values, with demo labels while they load.
  const shopName = shopSettings?.shop_name ?? "Atelier";
  const userName = profile?.name ?? "Store owner";
  const initials = getInitials(userName);

  return (
    <div className="flex h-full flex-col bg-sidebar px-3 py-5 text-sidebar-foreground">
      <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : "px-3"}`}>
        <LogoMark />
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold leading-tight">{shopName}</p>
            {shopSettings?.city && (
              <p className="truncate text-xs text-sidebar-foreground/65">{shopSettings.city}</p>
            )}
          </div>
        )}
      </div>

      <nav aria-label="Main navigation" className="mt-9 space-y-1">
        {navItems.map(({ title, to, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={() => onNavigate?.()}
              aria-current={active ? "page" : undefined}
              aria-label={title}
              title={collapsed ? title : undefined}
              className={`flex h-11 items-center gap-3 rounded-lg text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring ${collapsed ? "justify-center" : "px-3"} ${active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
            >
              <Icon
                className={`size-[18px] shrink-0 ${active ? "text-saffron" : ""}`}
                aria-hidden="true"
              />
              {!collapsed && title}
            </Link>
          );
        })}
      </nav>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Account menu"
            className={`mt-auto flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left outline-none transition-colors hover:bg-sidebar-accent/60 focus-visible:ring-2 focus-visible:ring-sidebar-ring ${collapsed ? "justify-center" : ""}`}
          >
            <Avatar className="size-9">
              <AvatarImage src={profile?.profile_photo_url ?? undefined} alt="" />
              <AvatarFallback className="bg-saffron text-xs font-bold text-sidebar">
                {initials || "U"}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{userName}</span>
                  <span className="block truncate text-xs text-sidebar-foreground/65">
                    {profile?.is_demo ? "Shared demo" : "Store owner"}
                  </span>
                </span>
                <ChevronsUpDown className="size-4 text-sidebar-foreground/60" aria-hidden="true" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" className="w-56">
          <DropdownMenuItem onSelect={onToggleTheme}>
            {dark ? <Sun /> : <Moon />}
            {dark ? "Switch to light theme" : "Switch to dark theme"}
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/settings" onClick={() => onNavigate?.()}>
              <Settings2 /> Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onSignOut}>
            <LogOut /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function AppLayout({ title, subtitle, actions, children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigate = useNavigate();
  const { signOut, authReady, isAuthenticated, loadError, shopSettings } = useShopData();

  useEffect(() => {
    const savedDark = window.localStorage.getItem("atelier-theme") === "dark";
    setDark(savedDark);
    document.documentElement.classList.toggle("dark", savedDark);
    setCollapsed(window.localStorage.getItem("atelier-sidebar") === "collapsed");
  }, []);

  useEffect(() => {
    if (authReady && !isAuthenticated) void navigate({ to: "/login", replace: true });
  }, [authReady, isAuthenticated, navigate]);

  const toggleTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem("atelier-theme", nextDark ? "dark" : "light");
  };

  const toggleSidebar = () => {
    window.localStorage.setItem("atelier-sidebar", collapsed ? "open" : "collapsed");
    setCollapsed(!collapsed);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      toast.error("The server could not revoke the token. This browser is signed out.");
    }

    await navigate({ to: "/login" });
  };

  if (!isAuthenticated) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-background text-muted-foreground"
        aria-busy="true"
      >
        <p>Checking your session…</p>
      </main>
    );
  }

  const sidebarProps = {
    dark,
    onToggleTheme: toggleTheme,
    onSignOut: () => void handleSignOut(),
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-200 lg:block ${collapsed ? "w-[76px]" : "w-[248px]"}`}
      >
        <Sidebar collapsed={collapsed} {...sidebarProps} />
      </aside>

      <div
        className={`transition-[margin] duration-200 ${collapsed ? "lg:ml-[76px]" : "lg:ml-[248px]"}`}
      >
        <div className="sticky top-0 z-20 flex h-14 items-center gap-3 bg-sidebar px-3 text-sidebar-foreground lg:hidden">
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-11 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                aria-label="Open navigation"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[280px] border-0 p-0 [&>button]:text-sidebar-foreground"
            >
              <SheetTitle className="sr-only">Main navigation</SheetTitle>
              <Sidebar {...sidebarProps} onNavigate={() => setMobileNavOpen(false)} />
            </SheetContent>
          </Sheet>
          <LogoMark className="size-6" />
          <p className="truncate font-display font-bold">{shopSettings?.shop_name ?? "Atelier"}</p>
        </div>

        <main className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 items-start gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="-ml-3 mt-0.5 hidden text-muted-foreground lg:inline-flex"
                onClick={toggleSidebar}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
              </Button>
              <div className="min-w-0">
                <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
                <p className="mt-1 text-muted-foreground">{subtitle}</p>
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </header>
          {loadError && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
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
