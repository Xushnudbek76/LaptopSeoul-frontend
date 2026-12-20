import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { plans } from "../../../lib/data";
import { useShop } from "../../components/shop/ShopContext";

export default function News() {
  const { t, lang } = useShop();
  const [lead, ...rest] = plans;
  const side = rest.slice(0, 2);

  return (
    <section id="news" aria-labelledby="news-heading" className="xl-section">
      <div className="xl-container xl-section__inner">
        <div className="xl-section__head">
          <div>
            <h2 id="news-heading" className="xl-section__title">
              {t("home.news.title")}
            </h2>
            <p className="xl-section__sub">{t("home.news.sub")}</p>
          </div>
        </div>

        <div className="xl-news">
          {lead && (
            <article className="xl-news__lead">
              <div className="xl-news__lead-media">
                <img src={lead.img} alt={lead.title[lang]} />
              </div>
              <div className="xl-news__lead-body">
                <div className="xl-news__copy">
                  <span className="xl-kicker">
                    {lead.date[lang]} · {lead.location[lang]}
                  </span>
                  <h3 className="xl-product__name">{lead.title[lang]}</h3>
                  <p className="xl-product__desc">{lead.desc[lang]}</p>
                </div>
                <span className="xl-link">
                  {t("home.news.read")} <ArrowForwardIcon fontSize="small" />
                </span>
              </div>
            </article>
          )}

          {side.map((item) => (
            <article key={item.title.en} className="xl-news__card">
              <div className="xl-news__copy">
                <span className="xl-label xl-muted">
                  {item.date[lang]} · {item.location[lang]}
                </span>
                <h3 className="xl-product__name">{item.title[lang]}</h3>
                <p className="xl-product__desc">{item.desc[lang]}</p>
              </div>
              <span className="xl-link">{t("home.news.read")} &gt;</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
