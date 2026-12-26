import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Store, UserRound } from "lucide-react";

import { AppLayout } from "@/components/shop/AppLayout";
import {
  ProfileSettingsForm,
  SecuritySettingsForm,
  ShopSettingsForm,
} from "@/components/shop/SettingsForms";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useShopData } from "@/components/shop/ShopDataProvider";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings | Atelier Shop Manager" },
      { name: "description", content: "Manage your profile, shop details, and security settings." },
      { property: "og:title", content: "Settings | Atelier Shop Manager" },
      {
        property: "og:description",
        content: "Manage your profile, shop details, and security settings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [search, setSearch] = useState("");
  const { profile, loading } = useShopData();
  const isDemoAccount = profile?.is_demo === true;
  const showSecurityTab = !loading && profile !== null && !isDemoAccount;

  return (
    <AppLayout
      title="Settings"
      subtitle="Manage your profile and shop preferences"
      search={search}
      onSearchChange={setSearch}
    >
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">Your account and storefront preferences.</p>
        <h2 className="mt-1 font-display text-xl font-bold">Settings</h2>
      </div>
      <section className="border border-border bg-card" aria-label="Shop settings">
        <Tabs defaultValue="profile" className="w-full">
          <div className="border-b border-border px-3 pt-3 sm:px-5 sm:pt-4">
            <TabsList
              className={`grid h-auto w-full ${showSecurityTab ? "grid-cols-3" : "grid-cols-2"} gap-1 rounded-md bg-transparent p-0 sm:w-auto sm:justify-start sm:gap-2`}
            >
              <TabsTrigger
                value="profile"
                className="h-10 gap-2 rounded-sm border-b-2 border-transparent px-2 text-xs text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-muted/70 data-[state=active]:text-foreground sm:px-4 sm:text-sm"
              >
                <UserRound className="size-4" />
                <span>Profile</span>
              </TabsTrigger>
              <TabsTrigger
                value="shop"
                className="h-10 gap-2 rounded-sm border-b-2 border-transparent px-2 text-xs text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-muted/70 data-[state=active]:text-foreground sm:px-4 sm:text-sm"
              >
                <Store className="size-4" />
                <span>Shop</span>
              </TabsTrigger>
              {showSecurityTab && (
                <TabsTrigger
                  value="security"
                  className="h-10 gap-2 rounded-sm border-b-2 border-transparent px-2 text-xs text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-muted/70 data-[state=active]:text-foreground sm:px-4 sm:text-sm"
                >
                  <KeyRound className="size-4" />
                  <span>Security</span>
                </TabsTrigger>
              )}
            </TabsList>
          </div>
          <TabsContent value="profile" className="m-0 p-4 sm:p-6 lg:p-8">
            {isDemoAccount ? (
              <div className="max-w-2xl rounded-md border border-border bg-muted/40 p-4">
                <h2 className="font-display text-lg font-bold">Shared demo profile</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Account details are read-only for the shared demo login.
                </p>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Name</dt>
                    <dd className="font-medium">{profile.name}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="font-medium">{profile.email}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="font-medium">{profile.phone || "Not set"}</dd>
                  </div>
                </dl>
              </div>
            ) : loading ? (
              <p className="text-sm text-muted-foreground">Loading profile settings…</p>
            ) : (
              <ProfileSettingsForm />
            )}
          </TabsContent>
          <TabsContent value="shop" className="m-0 p-4 sm:p-6 lg:p-8">
            <ShopSettingsForm />
          </TabsContent>
          {showSecurityTab && (
            <TabsContent value="security" className="m-0 p-4 sm:p-6 lg:p-8">
              <SecuritySettingsForm />
            </TabsContent>
          )}
        </Tabs>
      </section>
    </AppLayout>
  );
}
