import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Controller, useForm, type UseFormRegister } from "react-hook-form";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { profileSchema, securitySchema, shopSettingsSchema, type ProfileValues, type SecurityValues, type ShopSettingsValues } from "@/lib/settings-validation";

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return <p id={id} className="text-sm text-destructive" role="alert">{children}</p>;
}

function SaveButton({ loading = false }: { loading?: boolean }) {
  return <Button type="submit" disabled={loading}>{loading ? <><LoaderCircle className="animate-spin" /> Saving…</> : "Save changes"}</Button>;
}

function SecurityPasswordField({ id, label, field, shown, toggle, error, register }: { id: string; label: string; field: "currentPassword" | "newPassword" | "confirmPassword"; shown: boolean; toggle: () => void; error: string | undefined; register: UseFormRegister<SecurityValues> }) {
  return (
    <div className="space-y-2"><Label htmlFor={id}>{label}</Label><div className="relative"><Input id={id} type={shown ? "text" : "password"} autoComplete={field === "currentPassword" ? "current-password" : "new-password"} className="h-11 pr-11" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...register(field)} /><Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground" onClick={toggle} aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}>{shown ? <EyeOff /> : <Eye />}</Button></div>{error && <FieldError id={`${id}-error`}>{error}</FieldError>}</div>
  );
}

export function ProfileSettingsForm() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "Salma Benali", email: "salma@atelier.ma", phone: "+212 6 12 34 56 78" },
  });

  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const updatePhoto = (event: FormEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Choose an image file.");
      event.currentTarget.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Choose an image smaller than 5 MB.");
      event.currentTarget.value = "";
      return;
    }
    setPhotoError("");
    setPhotoUrl(URL.createObjectURL(file));
    event.currentTarget.value = "";
  };

  const save = (values: ProfileValues) => {
    void values;
    toast.success("Profile saved", { description: "Your profile changes were saved for this demo." });
  };

  return (
    <form className="max-w-2xl space-y-6" noValidate onSubmit={handleSubmit(save)}>
      <div><h2 className="font-display text-lg font-bold">Personal profile</h2><p className="mt-1 text-sm text-muted-foreground">Your details as they appear in the shop workspace.</p></div>
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-6">
        <Avatar className="size-[72px] rounded-full border border-border"><AvatarImage src={photoUrl ?? undefined} alt="Profile preview" /><AvatarFallback className="bg-info-soft text-lg font-semibold text-primary">SB</AvatarFallback></Avatar>
        <div className="space-y-1.5"><Label htmlFor="profile-photo" className="sr-only">Profile photo</Label><Button type="button" variant="outline" size="sm" onClick={() => document.getElementById("profile-photo")?.click()}><Camera /> Upload photo</Button><input id="profile-photo" type="file" accept="image/*" className="sr-only" onChange={updatePhoto} /><p className="text-xs text-muted-foreground">JPG, PNG, or WEBP · up to 5 MB</p>{photoError && <FieldError id="photo-error">{photoError}</FieldError>}</div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="profile-name">Full name</Label><Input id="profile-name" autoComplete="name" {...register("name")} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "profile-name-error" : undefined} />{errors.name && <FieldError id="profile-name-error">{errors.name.message}</FieldError>}</div>
        <div className="space-y-2"><Label htmlFor="profile-email">Email address</Label><Input id="profile-email" type="email" autoComplete="email" {...register("email")} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "profile-email-error" : undefined} />{errors.email && <FieldError id="profile-email-error">{errors.email.message}</FieldError>}</div>
        <div className="space-y-2"><Label htmlFor="profile-phone">Phone number</Label><Input id="profile-phone" type="tel" autoComplete="tel" placeholder="+212 6 00 00 00 00" {...register("phone")} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "profile-phone-error" : undefined} />{errors.phone && <FieldError id="profile-phone-error">{errors.phone.message}</FieldError>}</div>
      </div>
      <SaveButton loading={isSubmitting} />
    </form>
  );
}

export function ShopSettingsForm() {
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<ShopSettingsValues>({
    resolver: zodResolver(shopSettingsSchema),
    defaultValues: { shopName: "Atelier", city: "Marrakech", currency: "MAD", lowStockThreshold: 5 },
  });

  const save = (values: ShopSettingsValues) => {
    void values;
    toast.success("Shop settings saved", { description: "Your shop preferences were saved for this demo." });
  };

  return (
    <form className="max-w-2xl space-y-6" noValidate onSubmit={handleSubmit(save)}>
      <div><h2 className="font-display text-lg font-bold">Shop details</h2><p className="mt-1 text-sm text-muted-foreground">Set your storefront details and inventory preferences.</p></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="shop-name">Shop name</Label><Input id="shop-name" autoComplete="organization" {...register("shopName")} aria-invalid={Boolean(errors.shopName)} aria-describedby={errors.shopName ? "shop-name-error" : undefined} />{errors.shopName && <FieldError id="shop-name-error">{errors.shopName.message}</FieldError>}</div>
        <div className="space-y-2"><Label htmlFor="shop-city">City</Label><Input id="shop-city" autoComplete="address-level2" {...register("city")} aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? "shop-city-error" : undefined} />{errors.city && <FieldError id="shop-city-error">{errors.city.message}</FieldError>}</div>
        <div className="space-y-2"><Label htmlFor="shop-currency">Currency</Label><Controller name="currency" control={control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger id="shop-currency" aria-label="Currency"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="MAD">MAD · Moroccan dirham</SelectItem><SelectItem value="EUR">EUR · Euro</SelectItem><SelectItem value="USD">USD · US dollar</SelectItem></SelectContent></Select>} />{errors.currency && <FieldError id="shop-currency-error">{errors.currency.message}</FieldError>}</div>
        <div className="space-y-2"><Label htmlFor="low-stock-threshold">Low-stock threshold</Label><Input id="low-stock-threshold" type="number" min="0" step="1" {...register("lowStockThreshold")} aria-invalid={Boolean(errors.lowStockThreshold)} aria-describedby={errors.lowStockThreshold ? "low-stock-threshold-error" : undefined} /><p className="text-xs text-muted-foreground">Products at or below this quantity are marked low stock.</p>{errors.lowStockThreshold && <FieldError id="low-stock-threshold-error">{errors.lowStockThreshold.message}</FieldError>}</div>
      </div>
      <SaveButton loading={isSubmitting} />
    </form>
  );
}

export function SecuritySettingsForm() {
  const [visible, setVisible] = useState({ current: false, next: false, confirm: false });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SecurityValues>({
    resolver: zodResolver(securitySchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const save = (values: SecurityValues) => {
    void values;
    toast.success("Password updated", { description: "The demo password change was accepted." });
    reset();
  };

  return (
    <form className="max-w-xl space-y-5" noValidate onSubmit={handleSubmit(save)}>
      <div><h2 className="font-display text-lg font-bold">Change password</h2><p className="mt-1 text-sm text-muted-foreground">Choose a strong password for your shop account.</p></div>
      <SecurityPasswordField id="current-password" label="Current password" field="currentPassword" shown={visible.current} toggle={() => setVisible((state) => ({ ...state, current: !state.current }))} error={errors.currentPassword?.message} register={register} />
      <SecurityPasswordField id="new-password" label="New password" field="newPassword" shown={visible.next} toggle={() => setVisible((state) => ({ ...state, next: !state.next }))} error={errors.newPassword?.message} register={register} />
      <SecurityPasswordField id="confirm-password" label="Confirm new password" field="confirmPassword" shown={visible.confirm} toggle={() => setVisible((state) => ({ ...state, confirm: !state.confirm }))} error={errors.confirmPassword?.message} register={register} />
      <p className="text-xs text-muted-foreground">Use at least 8 characters. Your new password must differ from your current one.</p>
      <SaveButton loading={isSubmitting} />
    </form>
  );
}