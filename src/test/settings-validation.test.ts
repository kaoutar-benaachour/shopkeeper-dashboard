import { describe, expect, it } from "vitest";

import {
  loginSchema,
  profileSchema,
  securitySchema,
  shopSettingsSchema,
} from "@/lib/settings-validation";

describe("login validation", () => {
  it("requires a valid email and a password of at least eight characters", () => {
    expect(
      loginSchema.safeParse({ email: "owner@atelier.ma", password: "password8" }).success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "owner-at-atelier", password: "password8" }).success,
    ).toBe(false);
    expect(loginSchema.safeParse({ email: "owner@atelier.ma", password: "short" }).success).toBe(
      false,
    );
  });
});

describe("settings validation", () => {
  it("rejects profile names shorter than two characters and malformed email", () => {
    expect(
      profileSchema.safeParse({ name: "S", email: "owner@atelier.ma", phone: "" }).success,
    ).toBe(false);
    expect(
      profileSchema.safeParse({ name: "Salma Benali", email: "not-an-email", phone: "" }).success,
    ).toBe(false);
  });

  it("keeps MAD as an accepted currency and rejects negative stock thresholds", () => {
    expect(
      shopSettingsSchema.safeParse({
        shopName: "Atelier",
        city: "Marrakech",
        currency: "MAD",
        lowStockThreshold: 5,
      }).success,
    ).toBe(true);
    expect(
      shopSettingsSchema.safeParse({
        shopName: "Atelier",
        city: "Marrakech",
        currency: "MAD",
        lowStockThreshold: -1,
      }).success,
    ).toBe(false);
  });

  it("requires a different new password that matches its confirmation", () => {
    expect(
      securitySchema.safeParse({
        currentPassword: "current-pass",
        newPassword: "new-password",
        confirmPassword: "new-password",
      }).success,
    ).toBe(true);
    expect(
      securitySchema.safeParse({
        currentPassword: "current-pass",
        newPassword: "new-password",
        confirmPassword: "different-pass",
      }).success,
    ).toBe(false);
    expect(
      securitySchema.safeParse({
        currentPassword: "same-pass",
        newPassword: "same-pass",
        confirmPassword: "same-pass",
      }).success,
    ).toBe(false);
  });
});
