import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(255, "Email is too long."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
});

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(255, "Email is too long."),
  phone: z.string().trim().max(30, "Phone number must be 30 characters or fewer."),
});

export const shopSettingsSchema = z.object({
  shopName: z
    .string()
    .trim()
    .min(2, "Enter a shop name.")
    .max(100, "Shop name must be 100 characters or fewer."),
  city: z.string().trim().min(2, "Enter a city.").max(100, "City must be 100 characters or fewer."),
  currency: z.enum(["MAD", "USD", "EUR"], { message: "Choose a currency." }),
  lowStockThreshold: z.coerce
    .number()
    .int("Enter a whole number.")
    .min(0, "Threshold cannot be negative.")
    .max(9999, "Threshold must be 9,999 or less."),
});

export const securitySchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(128, "Password is too long."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    message: "Choose a new password that differs from your current one.",
    path: ["newPassword"],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type ShopSettingsValues = z.infer<typeof shopSettingsSchema>;
export type SecurityValues = z.infer<typeof securitySchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(255, "Email is too long."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password is too long."),
    passwordConfirmation: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    message: "Passwords do not match.",
    path: ["passwordConfirmation"],
  });

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
