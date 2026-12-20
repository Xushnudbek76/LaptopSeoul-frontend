import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { createSelector } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { retrieveNewLaptops } from "./selector";
import type { Item } from "../../../lib/types/item";
import { resolveAssetUrl } from "../../../lib/config";
import type { CartItem } from "../../../lib/types/cart";
import type { TKey } from "../../../lib/i18n";
import { specLine } from "./laptopFormat";
import { useShop } from "../../components/shop/ShopContext";
import CardActions from "../../components/shop/CardActions";
import { fallbackImage } from "../../../lib/fallbackImage";

const newLaptopsRetriever = createSelector(retrieveNewLaptops, (newLaptops) => ({ newLaptops }));

interface NewLaptopsProps {
  handleAddToCart: (item: CartItem) => void;
}

export default function NewLaptops({ handleAddToCart }: NewLaptopsProps) {
  const { newLaptops } = useSelector(newLaptopsRetriever);
  const navigate = useNavigate();
  const { t, price } = useShop();

  return (
    <section id="new-laptops" aria-labelledby="new-laptops-heading" className="xl-section">
      <div className="xl-container xl-section__inner">
        <div className="xl-section__head">
          <div>
            <h2 id="new-laptops-heading" className="xl-section__title">
              {t("home.new.title")}
            </h2>
            <p className="xl-section__sub">{t("home.new.sub")}</p>
          </div>
          <button type="button" className="xl-link xl-link--btn" onClick={() => navigate("/laptops")}>
            {t("home.new.all")} <ArrowForwardIcon fontSize="small" />
          </button>
        </div>

        {newLaptops.length === 0 ? (
          <div className="xl-empty">{t("product.noneFound")}</div>
        ) : (
          <div className="xl-grid xl-grid--2">
            {newLaptops.map((laptop: Item) => (
              <article key={laptop._id} className="xl-wide-card">
                <div className="xl-wide-card__media-wrap">
                  <button
                    type="button"
                    className="xl-wide-card__media"
                    onClick={() => navigate(`/laptops/${laptop._id}`)}
                    aria-label={t("product.view", { name: laptop.laptopName })}
                  >
                    <img onError={fallbackImage} src={resolveAssetUrl(laptop.laptopImages[0])} alt={laptop.laptopName} />
                  </button>
                  <CardActions item={laptop} className="xl-card-actions--overlay" />
                </div>
                <div className="xl-wide-card__body">
                  <div className="xl-wide-card__copy">
                    <div className="xl-product__meta">
                      <span className="xl-kicker">
                        {laptop.laptopCondition === "NEW"
                          ? t("home.new.badge")
                          : t(`condition.${laptop.laptopCondition}` as TKey)}
                      </span>
                      <span className="xl-mono xl-strong">{price(laptop.laptopPrice)}</span>
                    </div>
                    <h3
                      className="xl-product__name"
                      onClick={() => navigate(`/laptops/${laptop._id}`)}
                    >
                      {laptop.laptopName}
                    </h3>
                    <p className="xl-mono xl-muted">{specLine(laptop)}</p>
                    {laptop.laptopDesc && <p className="xl-product__desc">{laptop.laptopDesc}</p>}
                  </div>
                  <button
                    type="button"
                    className="xl-btn xl-btn--dark xl-btn--block"
                    disabled={laptop.laptopLeftCount === 0}
                    onClick={() => handleAddToCart({ ...laptop, quantity: 1 })}
                  >
                    <AddShoppingCartIcon fontSize="small" />
                    {laptop.laptopLeftCount === 0 ? t("product.outOfStock") : t("product.addToCart")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
