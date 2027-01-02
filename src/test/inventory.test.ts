import { describe, expect, it } from "vitest";

import { getInventoryStatus } from "@/lib/inventory";

describe("inventory status", () => {
  it("marks zero quantity as out of stock", () => {
    expect(getInventoryStatus(0, 5)).toBe("Out of stock");
  });

  it("marks quantities from one through five as low stock", () => {
    expect(getInventoryStatus(1, 5)).toBe("Low stock");
    expect(getInventoryStatus(5, 5)).toBe("Low stock");
  });

  it("marks quantities above five as in stock", () => {
    expect(getInventoryStatus(6, 5)).toBe("In stock");
  });

  it("follows the threshold saved in the shop settings", () => {
    expect(getInventoryStatus(8, 10)).toBe("Low stock");
    expect(getInventoryStatus(3, 2)).toBe("In stock");
    expect(getInventoryStatus(0, 0)).toBe("Out of stock");
    expect(getInventoryStatus(1, 0)).toBe("In stock");
  });
});
