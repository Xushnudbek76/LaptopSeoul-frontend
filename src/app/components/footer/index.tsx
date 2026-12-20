import { useNavigate } from "react-router-dom";
import type { TKey } from "../../../lib/i18n";
import { BRANCHES, STORE } from "../../../lib/store";
import { useShop } from "../shop/ShopContext";

const columns: { title: TKey; links: { label: TKey; path: string }[] }[] = [
  {
    title: "footer.shop",
    links: [
      { label: "footer.allLaptops", path: "/laptops" },
      { label: "footer.gaming", path: "/laptops?category=GAMING" },
      { label: "footer.business", path: "/laptops?category=BUSINESS" },
      { label: "footer.ultrabooks", path: "/laptops?category=ULTRABOOK" },
    ],
  },
  {
    title: "footer.support",
    links: [
      { label: "footer.faq", path: "/help" },
      { label: "footer.terms", path: "/help?tab=terms" },
      { label: "help.privacy", path: "/help?tab=privacy" },
      { label: "footer.orders", path: "/orders" },
      { label: "help.contact", path: "/help?tab=contact" },
    ],
  },
];

export default function Footer() {
  const navigate = useNavigate();
  const { t, lang } = useShop();

  return (
    <footer className="xl-footer">
      <div className="xl-container">
        <div className="xl-footer__grid">
          <div className="xl-footer__brand">
            <span className="xl-wordmark__main">{t("brand.name")}</span>
            <span className="xl-wordmark__sub">{t("brand.sub")}</span>
            <p>{t("footer.copy")}</p>
            <a href={`mailto:${STORE.email}`} className="xl-footer__mail">
              {STORE.email}
            </a>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={t(column.title)}>
              <h2 className="xl-footer__title">{t(column.title)}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <button type="button" onClick={() => navigate(link.path)}>
                      {t(link.label)}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="xl-footer__title">{t("footer.stores")}</h2>
            <ul>
              {BRANCHES.map((branch) => (
                <li key={branch.id}>
                  <button type="button" onClick={() => navigate("/laptops#stores")}>
                    {branch.name[lang]}
                  </button>
                  <small>{branch.address[lang]}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="xl-footer__bottom">
          <span>{t("footer.rights", { year: new Date().getFullYear() })}</span>
          <span>{t("footer.bizInfo", {
              company: lang === "ko" ? STORE.companyKo : STORE.companyEn,
              ceo: STORE.ceo[lang],
              bizNo: STORE.businessNumber,
              mailOrder: STORE.mailOrderNumber,
              phone: STORE.phone,
            })}</span>
          <span>{t("footer.payments")}</span>
        </div>
      </div>
    </footer>
  );
}
