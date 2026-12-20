import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import type { TKey } from "../../../lib/i18n";
import { useShop } from "./ShopContext";

interface LoginGateProps {
  title?: TKey;
  copy: TKey;
  onLogin?: () => void;
  onSignup?: () => void;
}

/** Shown in place of a members-only page when nobody is logged in. */
export default function LoginGate({ title = "checkout.loginTitle", copy, onLogin, onSignup }: LoginGateProps) {
  const { t } = useShop();
  return (
    <main className="ls-page">
      <div className="xl-container ls-checkout-gate">
        <LockOutlinedIcon className="ls-checkout-gate__icon" />
        <h1>{t(title)}</h1>
        <p>{t(copy)}</p>
        <div className="ls-checkout-gate__actions">
          <button type="button" className="xl-btn xl-btn--red" onClick={onLogin}>
            {t("nav.login")}
          </button>
          {onSignup && (
            <button type="button" className="xl-btn xl-btn--outline" onClick={onSignup}>
              {t("nav.signUp")}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
