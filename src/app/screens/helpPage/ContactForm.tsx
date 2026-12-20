import { useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import type { TKey } from "../../../lib/i18n";
import { useShop } from "../../components/shop/ShopContext";
import { useGlobals } from "../../components/hooks/useGlobals";
import InquiryService from "../../services/InquiryService";
import { checkContact } from "./contactRules";
import type { InquiryTopic } from "../../services/InquiryService";

const TOPICS: InquiryTopic[] = ["ORDER", "PRODUCT", "PAYMENT", "STORE", "OTHER"];
const MAX_MESSAGE = 2000;

export default function ContactForm() {
  const { t, lang } = useShop();
  const { authMember } = useGlobals();
  const [form, setForm] = useState(() => ({
    name: authMember?.memberNick ?? "",
    email: "",
    phone: authMember?.memberPhone ?? "",
    topic: "ORDER" as InquiryTopic,
    orderCode: "",
    message: "",
    website: "",
  }));
  const [error, setError] = useState<TKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = checkContact(form);
    setError(problem);
    if (problem) return;
    try {
      setBusy(true);
      await new InquiryService().createInquiry({ ...form, lang });
      setSent(true);
    } catch (err) {
      console.log(err);
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      setError(status === 429 ? "help.err.tooMany" : status === 400 ? "help.err.invalid" : "help.err.failed");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div
        className="ls-card ls-stack ls-contact-done"
        role="status"
        // The thank-you card is shorter than the form: bring it back into view.
        ref={(node) => node?.scrollIntoView({ block: "nearest", behavior: "smooth" })}
      >
        <CheckCircleOutlineIcon className="ls-contact-done__icon" />
        <h2 className="ls-card__title">{t("help.sentTitle")}</h2>
        <p className="xl-section__sub">{t("help.sent")}</p>
        <button
          type="button"
          className="xl-btn xl-btn--outline"
          onClick={() => {
            setForm((current) => ({ ...current, orderCode: "", message: "" }));
            setSent(false);
          }}
        >
          {t("help.another")}
        </button>
      </div>
    );
  }

  return (
    <form className="ls-card ls-stack" onSubmit={submit} noValidate>
      <h2 className="ls-card__title">{t("help.send")}</h2>
      <label className="ls-field">
        <span>{t("help.name")}</span>
        <input name="name" value={form.name} onChange={set("name")} maxLength={60} autoComplete="name" required placeholder={t("help.namePh")} />
      </label>
      <div className="ls-grid-2">
        <label className="ls-field">
          <span>{t("help.email")}</span>
          <input name="email" type="email" value={form.email} onChange={set("email")} maxLength={120} autoComplete="email" placeholder={t("help.emailPh")} />
        </label>
        <label className="ls-field">
          <span>{t("help.phone")}</span>
          <input name="phone" type="tel" value={form.phone} onChange={set("phone")} maxLength={20} autoComplete="tel" placeholder="010-0000-0000" />
        </label>
      </div>
      <p className="ls-hint">{t("help.replyHint")}</p>
      <div className="ls-grid-2">
        <label className="ls-field">
          <span>{t("help.topic")}</span>
          <select name="topic" value={form.topic} onChange={set("topic")}>
            {TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {t(`help.topic.${topic}` as TKey)}
              </option>
            ))}
          </select>
        </label>
        <label className="ls-field">
          <span>{t("help.orderCode")}</span>
          <input name="orderCode" value={form.orderCode} onChange={set("orderCode")} maxLength={20} placeholder="LS-261217-0000" />
        </label>
      </div>
      <label className="ls-field">
        <span>{t("help.message")}</span>
        <textarea name="message" rows={5} value={form.message} onChange={set("message")} maxLength={MAX_MESSAGE} required placeholder={t("help.messagePh")} />
        <small className="ls-hint ls-hint--end">
          {form.message.length} / {MAX_MESSAGE}
        </small>
      </label>
      {/* Hidden from people; automated spam fills it in. */}
      <input className="ls-honeypot" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} aria-hidden="true" />
      {error && (
        <p className="ls-form-error" role="alert">
          {t(error)}
        </p>
      )}
      <button type="submit" className="xl-btn xl-btn--red" disabled={busy}>
        {busy ? t("help.sending") : t("help.submit")}
      </button>
    </form>
  );
}
