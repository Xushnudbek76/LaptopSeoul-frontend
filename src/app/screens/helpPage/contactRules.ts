import type { TKey } from "../../../lib/i18n";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[0-9+\-\s()]{9,20}$/;
const ORDER_CODE = /^LS-\d{6}-\d{4}$/i;

/** Same rules as the server; returns the first problem, if any. */
export function checkContact(form: { name: string; email: string; phone: string; orderCode: string; message: string }): TKey | null {
  if (!form.name.trim()) return "help.err.name";
  if (!form.email.trim() && !form.phone.trim()) return "help.err.reply";
  if (form.email.trim() && !EMAIL.test(form.email.trim())) return "help.err.email";
  if (form.phone.trim() && !PHONE.test(form.phone.trim())) return "help.err.phone";
  if (form.orderCode.trim() && !ORDER_CODE.test(form.orderCode.trim())) return "help.err.orderCode";
  if (form.message.trim().length < 5) return "help.err.message";
  return null;
}
