import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const formMocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  navigate: vi.fn(),
  useSearch: vi.fn(),
  sendPasswordResetLink: vi.fn(),
  resetPassword: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

// These pages use router context and the shop provider. The tests replace those
// boundaries with small fakes so they can focus on form behavior and submissions.
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: Record<string, unknown>) => ({
    ...options,
    useSearch: formMocks.useSearch,
  }),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
  useNavigate: () => formMocks.navigate,
}));

vi.mock("@/components/shop/ShopDataProvider", () => ({
  useShopData: () => ({ signIn: formMocks.signIn }),
}));

vi.mock("@/lib/shop-api", () => ({
  sendPasswordResetLink: formMocks.sendPasswordResetLink,
  resetPassword: formMocks.resetPassword,
}));

vi.mock("sonner", () => ({
  toast: {
    error: formMocks.toastError,
    success: formMocks.toastSuccess,
  },
}));

import { LoginForm } from "@/components/shop/LoginForm";
import { ForgotPasswordPage } from "@/routes/forgot-password";
import { ResetPasswordPage } from "@/routes/reset-password";

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
  const values = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, String(value)),
      removeItem: (key: string) => values.delete(key),
      clear: () => values.clear(),
    },
  });
  window.localStorage.clear();
  formMocks.signIn.mockResolvedValue(undefined);
  formMocks.navigate.mockResolvedValue(undefined);
  formMocks.sendPasswordResetLink.mockResolvedValue({
    message: "If an account exists for that email, a reset link has been sent.",
  });
  formMocks.resetPassword.mockResolvedValue({ message: "Your password has been reset." });
  formMocks.useSearch.mockReturnValue({ token: "valid-token", email: "owner@example.com" });
});

describe("login form", () => {
  it("shows validation messages and does not call login for invalid values", async () => {
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "not-an-email" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "short" },
    });
    fireEvent.submit(screen.getByRole("button", { name: /sign in/i }).closest("form")!);

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters.")).toBeInTheDocument();
    expect(formMocks.signIn).not.toHaveBeenCalled();
  });

  it("submits valid credentials and navigates to the dashboard", async () => {
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "owner@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(formMocks.signIn).toHaveBeenCalledWith("owner@example.com", "correct-password");
      expect(formMocks.navigate).toHaveBeenCalledWith({ to: "/" });
    });
  });
});

describe("forgot-password form", () => {
  it("rejects an invalid email without calling the API", async () => {
    render(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(formMocks.sendPasswordResetLink).not.toHaveBeenCalled();
  });

  it("requests a reset link and shows the confirmation state", async () => {
    render(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "owner@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    await waitFor(() => {
      expect(formMocks.sendPasswordResetLink).toHaveBeenCalledWith("owner@example.com");
    });
    expect(
      await screen.findByText(/check your email or the laravel mail log/i),
    ).toBeInTheDocument();
    expect(formMocks.toastSuccess).toHaveBeenCalled();
  });
});

describe("reset-password form", () => {
  it("shows a validation error when the new passwords do not match", async () => {
    render(<ResetPasswordPage />);

    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "new-password-123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "different-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    expect(await screen.findByText("Passwords do not match.")).toBeInTheDocument();
    expect(formMocks.resetPassword).not.toHaveBeenCalled();
  });

  it("submits a valid reset and returns to sign in", async () => {
    render(<ResetPasswordPage />);

    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "new-password-123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "new-password-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    await waitFor(() => {
      expect(formMocks.resetPassword).toHaveBeenCalledWith({
        token: "valid-token",
        email: "owner@example.com",
        password: "new-password-123",
        passwordConfirmation: "new-password-123",
      });
      expect(formMocks.navigate).toHaveBeenCalledWith({ to: "/login" });
    });
    expect(formMocks.toastSuccess).toHaveBeenCalled();
  });
});
