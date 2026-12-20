import { useNavigate } from "react-router-dom";
import SearchOffOutlinedIcon from "@mui/icons-material/SearchOffOutlined";
import { useShop } from "../../components/shop/ShopContext";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { t } = useShop();
  return (
    <main className="ls-page">
      <div className="xl-container ls-checkout-gate">
        <SearchOffOutlinedIcon className="ls-checkout-gate__icon" />
        <span className="xl-mono xl-muted">404</span>
        <h1>{t("notFound.title")}</h1>
        <p>{t("notFound.copy")}</p>
        <div className="ls-checkout-gate__actions">
          <button type="button" className="xl-btn xl-btn--red" onClick={() => navigate("/")}>
            {t("notFound.home")}
          </button>
          <button type="button" className="xl-btn xl-btn--outline" onClick={() => navigate("/laptops")}>
            {t("cart.browse")}
          </button>
        </div>
      </div>
    </main>
  );
}
