import { describe, expect, it } from "vitest";
import { checkContact } from "../app/screens/helpPage/contactRules";

const ok = { name: "김민수", email: "buyer@example.com", phone: "", orderCode: "", message: "재고 있나요?" };

describe("checkContact", () => {
  it("accepts a valid message with email or phone", () => {
    expect(checkContact(ok)).toBeNull();
    expect(checkContact({ ...ok, email: "", phone: "010-1234-5678" })).toBeNull();
    expect(checkContact({ ...ok, orderCode: "ls-261217-3185" })).toBeNull();
  });

  it.each([
    [{ name: " " }, "help.err.name"],
    [{ email: "", phone: "" }, "help.err.reply"],
    [{ email: "buyer@" }, "help.err.email"],
    [{ email: "", phone: "12" }, "help.err.phone"],
    [{ orderCode: "12345" }, "help.err.orderCode"],
    [{ message: "hi" }, "help.err.message"],
  ])("flags %o", (change, key) => {
    expect(checkContact({ ...ok, ...change })).toBe(key);
  });
});
