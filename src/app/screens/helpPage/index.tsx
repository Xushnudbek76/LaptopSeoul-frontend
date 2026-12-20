import { useSearchParams } from "react-router-dom";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import { faq } from "../../../lib/data/faq";
import { privacy, terms } from "../../../lib/data/terms";
import { STORE } from "../../../lib/store";
import type { TKey } from "../../../lib/i18n";
import { useShop } from "../../components/shop/ShopContext";
import SeoulStores from "../../components/shop/SeoulStores";
import ContactForm from "./ContactForm";

type Tab = "faq" | "terms" | "privacy" | "contact";
const TABS: { id: Tab; label: TKey }[] = [
  { id: "faq", label: "help.faq" },
  { id: "terms", label: "help.terms" },
  { id: "privacy", label: "help.privacy" },
  { id: "contact", label: "help.contact" },
];
const isTab = (value: string | null): value is Tab => TABS.some((entry) => entry.id === value);

export default function HelpPage() {
  const { t, lang } = useShop();
  // The tab lives in the URL (?tab=terms), so footer links work while already on this page.
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab: Tab = isTab(requested) ? requested : "faq";
  const setTab = (next: Tab) => setParams(next === "faq" ? {} : { tab: next }, { replace: true });

  return (
    <main className="ls-page">
      <div className="xl-container ls-help">
        <header className="ls-page__head ls-page__head--stack">
          <h1 className="ls-page__title">{t("help.title")}</h1>
          <p className="xl-section__sub">{t("help.subtitle")}</p>
        </header>

        <div className="ls-tabs" role="tablist">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`ls-tab${tab === id ? " is-on" : ""}`}
              onClick={() => setTab(id)}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {tab === "faq" && (
          <div className="ls-faq" role="tabpanel">
            {faq[lang].map((item) => (
              <details key={item.question} className="ls-faq__item">
                <summary>
                  {item.question}
                  <ExpandMoreIcon className="ls-faq__icon" aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        )}

        {tab === "terms" && (
          <ol className="ls-card ls-terms" role="tabpanel">
            {terms[lang].map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ol>
        )}

        {tab === "privacy" && (
          <ol className="ls-card ls-terms" role="tabpanel">
            {privacy[lang].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        )}

        {tab === "contact" && (
          <div className="ls-contact" role="tabpanel">
            <div className="ls-card">
              <h2 className="ls-card__title">{t("help.getInTouch")}</h2>
              <p className="xl-section__sub">{t("help.getInTouchCopy")}</p>
              <ul className="ls-contact__list">
                <li>
                  <EmailOutlinedIcon /> <span>{t("help.email")}</span>
                  <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
                </li>
                <li>
                  <PhoneOutlinedIcon /> <span>{t("help.phone")}</span>
                  <a href={`tel:${STORE.phone}`}>{STORE.phone}</a>
                </li>
                <li>
                  <ScheduleOutlinedIcon /> <span>{t("help.hours")}</span>
                  <span>{STORE.hours[lang]}</span>
                </li>
              </ul>
            </div>
            <ContactForm />
          </div>
        )}
      </div>
      <SeoulStores />
    </main>
  );
}
