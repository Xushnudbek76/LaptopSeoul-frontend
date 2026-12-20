import { describe, expect, it } from "vitest";
import {
  deliveryFeeKrw,
  formatItemPrice,
  formatLines,
  formatOrderAmount,
  usdToKrw,
} from "../lib/money";

describe("money", () => {
  it("converts catalogue USD to KRW rounded to ₩1,000 like the server", () => {
    expect(usdToKrw(600)).toBe(840000);
    expect(usdToKrw(1334)).toBe(1868000);
  });

  it("formats prices in the chosen currency", () => {
    expect(formatItemPrice(1000, "KRW")).toBe("₩1,400,000");
    expect(formatItemPrice(1000, "USD")).toBe("$1,000");
  });

  it("totals cart lines per unit, matching the order total", () => {
    expect(formatLines([{ usd: 1334, qty: 2 }, { usd: 600, qty: 1 }], "KRW")).toBe("₩4,576,000");
  });

  it("shows KRW orders as charged and converts legacy USD orders", () => {
    expect(formatOrderAmount(840000, "KRW", "KRW")).toBe("₩840,000");
    expect(formatOrderAmount(600, undefined, "KRW")).toBe("₩840,000");
    expect(formatOrderAmount(600, undefined, "USD")).toBe("$600");
  });

  it("charges delivery only on small delivered orders", () => {
    expect(deliveryFeeKrw(420000, false)).toBe(5000);
    expect(deliveryFeeKrw(500000, false)).toBe(0);
    expect(deliveryFeeKrw(100000, true)).toBe(0);
  });
});
