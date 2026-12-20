import { describe, expect, it } from "vitest";
import { dictionaries, translate } from "../lib/i18n";

describe("i18n", () => {
  it("has an English string for every Korean key and no extras", () => {
    expect(Object.keys(dictionaries.en).sort()).toEqual(Object.keys(dictionaries.ko).sort());
  });

  it("has no empty strings", () => {
    for (const lang of ["ko", "en"] as const) {
      for (const [key, value] of Object.entries(dictionaries[lang])) {
        expect(value.trim(), `${lang}:${key}`).not.toBe("");
      }
    }
  });

  it("uses the same placeholders in both languages", () => {
    const vars = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(dictionaries.ko) as (keyof typeof dictionaries.ko)[]) {
      expect(vars(dictionaries.en[key]), key).toEqual(vars(dictionaries.ko[key]));
    }
  });

  it("fills placeholders", () => {
    expect(translate("ko", "cart.count", { count: 3 })).toBe("3개");
    expect(translate("en", "cart.count", { count: 3 })).toBe("3 items");
  });
});
