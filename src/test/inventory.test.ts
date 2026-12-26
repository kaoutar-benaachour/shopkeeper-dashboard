import { describe, expect, it } from "vitest";

import { getInventoryStatus } from "@/lib/inventory";

describe("inventory status", () => {
  it("marks zero quantity as out of stock", () => {
    expect(getInventoryStatus(0)).toBe("Out of stock");
  });

  it("marks quantities from one through five as low stock", () => {
    expect(getInventoryStatus(1)).toBe("Low stock");
    expect(getInventoryStatus(5)).toBe("Low stock");
  });

  it("marks quantities above five as in stock", () => {
    expect(getInventoryStatus(6)).toBe("In stock");
  });
});
