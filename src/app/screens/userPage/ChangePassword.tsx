import { type FormEvent, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import MemberService from "../../services/MemberService";
import { useShop } from "../../components/shop/ShopContext";
import type { TKey } from "../../../lib/i18n";

const EMPTY = { current: "", next: "", confirm: "" };

export default function ChangePassword() {
  const { t } = useShop();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<TKey | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (key: keyof typeof EMPTY) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setError(null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.next.length < 6) return setError("password.tooShort");
    if (form.next === form.current) return setError("password.same");
    if (form.next !== form.confirm) return setError("password.mismatch");

    setBusy(true);
    try {
      await new MemberService().changePassword(form.current, form.next);
      setForm(EMPTY);
      toast.success(t("password.done"));
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      setError(status === 401 ? "password.wrong" : "password.failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="ls-stack ls-password" onSubmit={submit} noValidate>
      <label className={`ls-field${error === "password.wrong" ? " has-error" : ""}`}>
        <span>{t("password.current")}</span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={form.current}
          onChange={update("current")}
        />
      </label>
      <div className="ls-grid-2">
        <label className="ls-field">
          <span>{t("password.new")}</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            maxLength={64}
            value={form.next}
            onChange={update("next")}
          />
        </label>
        <label className={`ls-field${error === "password.mismatch" ? " has-error" : ""}`}>
          <span>{t("password.confirm")}</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={form.confirm}
            onChange={update("confirm")}
          />
        </label>
      </div>
      <p className={error ? "ls-form-error" : "ls-muted-note"} role={error ? "alert" : undefined}>
        {t(error ?? "password.hint")}
      </p>
      <button
        type="submit"
        className="xl-btn xl-btn--dark ls-password__submit"
        disabled={busy || !form.current || !form.next || !form.confirm}
      >
        <LockResetOutlinedIcon fontSize="small" />
        {t("password.submit")}
      </button>
    </form>
  );
}
