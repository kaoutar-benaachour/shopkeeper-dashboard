import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Controller, useForm, type UseFormRegister } from "react-hook-form";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  profileSchema,
  securitySchema,
  shopSettingsSchema,
  type ProfileValues,
  type SecurityValues,
  type ShopSettingsValues,
} from "@/lib/settings-validation";
import {
  fetchShopSettings,
  updateShopSettings,
  fetchProfile,
  updateProfile,
  updatePassword,
} from "@/lib/shop-api";
import { ApiError } from "@/lib/api";
import { getInitials } from "@/lib/initials";
import { useShopData } from "@/components/shop/ShopDataProvider";

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-sm text-destructive" role="alert">
      {children}
    </p>
  );
}

function SaveButton({
  loading = false,
  disabled = false,
}: {
  loading?: boolean;
  disabled?: boolean;
}) {
  return (
    <Button type="submit" disabled={loading || disabled}>
      {loading ? (
        <>
          <LoaderCircle className="animate-spin" /> Saving…
        </>
      ) : (
        "Save changes"
      )}
    </Button>
  );
}

function SecurityPasswordField({
  id,
  label,
  field,
  shown,
  toggle,
  error,
  register,
}: {
  id: string;
  label: string;
  field: "currentPassword" | "newPassword" | "confirmPassword";
  shown: boolean;
  toggle: () => void;
  error: string | undefined;
  register: UseFormRegister<SecurityValues>;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={shown ? "text" : "password"}
          autoComplete={field === "currentPassword" ? "current-password" : "new-password"}
          className="h-11 pr-11"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...register(field)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground"
          onClick={toggle}
          aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {shown ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export function ProfileSettingsForm() {
  const { profile: savedProfile, setProfile } = useShopData();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [savedPhotoUrl, setSavedPhotoUrl] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: savedProfile?.name ?? "",
      email: savedProfile?.email ?? "",
      phone: savedProfile?.phone ?? "",
    },
  });

  useEffect(
    () => () => {
      if (photoUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(photoUrl);
      }
    },
    [photoUrl],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const profile = await fetchProfile();

        if (!cancelled) {
          reset({
            name: profile.name,
            email: profile.email,
            phone: profile.phone ?? "",
          });

          // Use the saved server URL until a new photo is selected.
          setPhotoUrl(profile.profile_photo_url);
          setSavedPhotoUrl(profile.profile_photo_url);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Could not load your profile.");
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [reset]);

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
    setPhotoFile(file);
    setPhotoUrl(URL.createObjectURL(file));
    event.currentTarget.value = "";
  };

  const save = async (values: ProfileValues) => {
    try {
      const profile = await updateProfile(values, photoFile ?? undefined);
      setProfile(profile);

      // Display the saved server photo after a successful update.
      setPhotoUrl(profile.profile_photo_url);
      setSavedPhotoUrl(profile.profile_photo_url);
      setPhotoFile(null);

      toast.success("Profile saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your profile.");
    }
  };

  return (
    <form className="max-w-2xl space-y-6" noValidate onSubmit={handleSubmit(save)}>
      <div>
        <h2 className="font-display text-lg font-bold">Personal profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your details as they appear in the shop workspace.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-6">
        <Avatar className="size-[72px] rounded-full border border-border">
          <AvatarImage src={photoUrl ?? undefined} alt="Profile preview" />
          <AvatarFallback className="bg-info-soft text-lg font-semibold text-primary">
            {getInitials(savedProfile?.name ?? "") || "U"}
          </AvatarFallback>
        </Avatar>
        <div className="space-y-1.5">
          <Label htmlFor="profile-photo" className="sr-only">
            Profile photo
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => document.getElementById("profile-photo")?.click()}
          >
            <Camera /> Upload photo
          </Button>
          <input
            id="profile-photo"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={updatePhoto}
          />
          <p className="text-xs text-muted-foreground">JPG, PNG, or WEBP · up to 5 MB</p>
          {photoError && <FieldError id="photo-error">{photoError}</FieldError>}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="profile-name">Full name</Label>
          <Input
            id="profile-name"
            autoComplete="name"
            {...register("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "profile-name-error" : undefined}
          />
          {errors.name && <FieldError id="profile-name-error">{errors.name.message}</FieldError>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-email">Email address</Label>
          <Input
            id="profile-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "profile-email-error" : undefined}
          />
          {errors.email && <FieldError id="profile-email-error">{errors.email.message}</FieldError>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-phone">Phone number</Label>
          <Input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+212 6 00 00 00 00"
            {...register("phone")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "profile-phone-error" : undefined}
          />
          {errors.phone && <FieldError id="profile-phone-error">{errors.phone.message}</FieldError>}
        </div>
      </div>
      <SaveButton loading={isSubmitting} disabled={loadingProfile} />
    </form>
  );
}

export function ShopSettingsForm() {
  const { setShopSettings } = useShopData();

  // True while the form is loading saved values from Laravel.
  const [loadingSettings, setLoadingSettings] = useState(true);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ShopSettingsValues>({
    resolver: zodResolver(shopSettingsSchema),

    // Show these values initially while the saved settings are loading.
    defaultValues: {
      shopName: "Atelier",
      city: "Marrakech",
      currency: "MAD",
      lowStockThreshold: 5,
    },
  });

  // Load saved settings when this form first appears.
  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const settings = await fetchShopSettings();

        // A number from the database may arrive as a string, so convert it.
        if (!cancelled) {
          reset({
            shopName: settings.shop_name,
            city: settings.city,
            currency: settings.currency,
            lowStockThreshold: Number(settings.low_stock_threshold),
          });
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Could not load shop settings.");
        }
      } finally {
        if (!cancelled) {
          setLoadingSettings(false);
        }
      }
    }

    void loadSettings();

    // Avoid updating React state if the user leaves the page before loading finishes.
    return () => {
      cancelled = true;
    };
  }, [reset]);

  // Validate the form, then send the values to Laravel.
  const save = async (values: ShopSettingsValues) => {
    try {
      const savedSettings = await updateShopSettings(values);
      setShopSettings(savedSettings);

      toast.success("Shop settings saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save shop settings.");
    }
  };

  return (
    <form className="max-w-2xl space-y-6" noValidate onSubmit={handleSubmit(save)}>
      <div>
        <h2 className="font-display text-lg font-bold">Shop details</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Set your storefront details and inventory preferences.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="shop-name">Shop name</Label>
          <Input
            id="shop-name"
            autoComplete="organization"
            {...register("shopName")}
            aria-invalid={Boolean(errors.shopName)}
            aria-describedby={errors.shopName ? "shop-name-error" : undefined}
          />
          {errors.shopName && (
            <FieldError id="shop-name-error">{errors.shopName.message}</FieldError>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="shop-city">City</Label>
          <Input
            id="shop-city"
            autoComplete="address-level2"
            {...register("city")}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? "shop-city-error" : undefined}
          />
          {errors.city && <FieldError id="shop-city-error">{errors.city.message}</FieldError>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="shop-currency">Currency</Label>
          <Controller
            name="currency"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="shop-currency" aria-label="Currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MAD">MAD · Moroccan dirham</SelectItem>
                  <SelectItem value="EUR">EUR · Euro</SelectItem>
                  <SelectItem value="USD">USD · US dollar</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.currency && (
            <FieldError id="shop-currency-error">{errors.currency.message}</FieldError>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="low-stock-threshold">Low-stock threshold</Label>
          <Input
            id="low-stock-threshold"
            type="number"
            min="0"
            step="1"
            {...register("lowStockThreshold")}
            aria-invalid={Boolean(errors.lowStockThreshold)}
            aria-describedby={errors.lowStockThreshold ? "low-stock-threshold-error" : undefined}
          />
          <p className="text-xs text-muted-foreground">
            Products at or below this quantity are marked low stock.
          </p>
          {errors.lowStockThreshold && (
            <FieldError id="low-stock-threshold-error">
              {errors.lowStockThreshold.message}
            </FieldError>
          )}
        </div>
      </div>

      <SaveButton loading={isSubmitting} disabled={loadingSettings} />
    </form>
  );
}

export function SecuritySettingsForm() {
  const [visible, setVisible] = useState({ current: false, next: false, confirm: false });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SecurityValues>({
    resolver: zodResolver(securitySchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const save = async (values: SecurityValues) => {
    try {
      // Wait for Laravel to confirm the password change.
      await updatePassword(values);

      toast.success("Password updated");

      // Clear the password fields only after the save succeeds.
      reset();
    } catch (error) {
      // Laravel validation responses may include a specific error,
      // such as an incorrect current password.
      const validationMessage =
        error instanceof ApiError ? Object.values(error.errors ?? {}).flat()[0] : undefined;

      toast.error(
        validationMessage ??
          (error instanceof Error ? error.message : "Could not update your password."),
      );
    }
  };

  return (
    <form className="max-w-xl space-y-5" noValidate onSubmit={handleSubmit(save)}>
      <div>
        <h2 className="font-display text-lg font-bold">Change password</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a strong password for your shop account.
        </p>
      </div>
      <SecurityPasswordField
        id="current-password"
        label="Current password"
        field="currentPassword"
        shown={visible.current}
        toggle={() => setVisible((state) => ({ ...state, current: !state.current }))}
        error={errors.currentPassword?.message}
        register={register}
      />
      <SecurityPasswordField
        id="new-password"
        label="New password"
        field="newPassword"
        shown={visible.next}
        toggle={() => setVisible((state) => ({ ...state, next: !state.next }))}
        error={errors.newPassword?.message}
        register={register}
      />
      <SecurityPasswordField
        id="confirm-password"
        label="Confirm new password"
        field="confirmPassword"
        shown={visible.confirm}
        toggle={() => setVisible((state) => ({ ...state, confirm: !state.confirm }))}
        error={errors.confirmPassword?.message}
        register={register}
      />
      <p className="text-xs text-muted-foreground">
        Use at least 8 characters. Your new password must differ from your current one.
      </p>
      <SaveButton loading={isSubmitting} />
    </form>
  );
}
