import { describe, expect, it } from "vitest";

import { evaluateExpression } from "@/lib/calculator";

describe("calculator arithmetic", () => {
  it("adds numbers", () => {
    expect(evaluateExpression("12 + 8")).toBe(20);
  });

  it("subtracts numbers", () => {
    expect(evaluateExpression("12 - 8")).toBe(4);
  });

  it("multiplies numbers", () => {
    expect(evaluateExpression("12 × 8")).toBe(96);
  });

  it("divides numbers", () => {
    expect(evaluateExpression("12 ÷ 4")).toBe(3);
  });

  it("applies multiplication before addition and supports decimals", () => {
    expect(evaluateExpression("1.5 + 2 × 3")).toBe(7.5);
  });

  it("supports unary negative values", () => {
    expect(evaluateExpression("5 × -2")).toBe(-10);
  });

  it("rejects division by zero", () => {
    expect(evaluateExpression("8 ÷ 0")).toBeNull();
  });

  it("rejects incomplete expressions", () => {
    expect(evaluateExpression("8 +")).toBeNull();
  });
});