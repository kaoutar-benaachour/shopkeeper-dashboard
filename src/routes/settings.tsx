import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Store, UserRound } from "lucide-react";

import { AppLayout } from "@/components/shop/AppLayout";
import { ProfileSettingsForm, SecuritySettingsForm, ShopSettingsForm } from "@/components/shop/SettingsForms";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings | Atelier Shop Manager" },
      { name: "description", content: "Manage your profile, shop details, and security settings." },
      { property: "og:title", content: "Settings | Atelier Shop Manager" },
      { property: "og:description", content: "Manage your profile, shop details, and security settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [search, setSearch] = useState("");

  return (
    <AppLayout title="Settings" subtitle="Manage your profile and shop preferences" search={search} onSearchChange={setSearch}>
      <div className="mb-6"><p className="text-sm text-muted-foreground">Your account and storefront preferences.</p><h2 className="mt-1 font-display text-xl font-bold">Settings</h2></div>
      <section className="border border-border bg-card" aria-label="Shop settings">
        <Tabs defaultValue="profile" className="w-full">
          <div className="border-b border-border px-3 pt-3 sm:px-5 sm:pt-4">
            <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-md bg-transparent p-0 sm:w-auto sm:justify-start sm:gap-2">
              <TabsTrigger value="profile" className="h-10 gap-2 rounded-sm border-b-2 border-transparent px-2 text-xs text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-muted/70 data-[state=active]:text-foreground sm:px-4 sm:text-sm"><UserRound className="size-4" /><span>Profile</span></TabsTrigger>
              <TabsTrigger value="shop" className="h-10 gap-2 rounded-sm border-b-2 border-transparent px-2 text-xs text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-muted/70 data-[state=active]:text-foreground sm:px-4 sm:text-sm"><Store className="size-4" /><span>Shop</span></TabsTrigger>
              <TabsTrigger value="security" className="h-10 gap-2 rounded-sm border-b-2 border-transparent px-2 text-xs text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-muted/70 data-[state=active]:text-foreground sm:px-4 sm:text-sm"><KeyRound className="size-4" /><span>Security</span></TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="profile" forceMount className="m-0 p-4 sm:p-6 lg:p-8"><ProfileSettingsForm /></TabsContent>
          <TabsContent value="shop" forceMount className="m-0 p-4 sm:p-6 lg:p-8"><ShopSettingsForm /></TabsContent>
          <TabsContent value="security" forceMount className="m-0 p-4 sm:p-6 lg:p-8"><SecuritySettingsForm /></TabsContent>
        </Tabs>
      </section>
    </AppLayout>
  );
}