import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { createSelector } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { retrieveTopLaptops } from "./selector";
import type { Item } from "../../../lib/types/item";
import { resolveAssetUrl } from "../../../lib/config";
import type { CartItem } from "../../../lib/types/cart";
import type { TKey } from "../../../lib/i18n";
import { specLine } from "./laptopFormat";
import { useShop } from "../../components/shop/ShopContext";
import CardActions from "../../components/shop/CardActions";
import { fallbackImage } from "../../../lib/fallbackImage";

const topLaptopsRetriever = createSelector(retrieveTopLaptops, (topLaptops) => ({ topLaptops }));

interface MostPopularProps {
  handleAddToCart: (item: CartItem) => void;
}

export default function MostPopular({ handleAddToCart }: MostPopularProps) {
  const { topLaptops } = useSelector(topLaptopsRetriever);
  const navigate = useNavigate();
  const { t, price } = useShop();

  return (
    <section
      id="most-popular"
      aria-labelledby="most-popular-heading"
      className="xl-section xl-section--muted"
    >
      <div className="xl-container xl-section__inner">
        <div className="xl-section__head">
          <div>
            <h2 id="most-popular-heading" className="xl-section__title">
              {t("home.popular.title")}
            </h2>
            <p className="xl-section__sub">{t("home.popular.sub")}</p>
          </div>
          <span className="xl-mono xl-muted">
            {t("home.popular.count", { count: topLaptops.length })}
          </span>
        </div>

        {topLaptops.length === 0 ? (
          <div className="xl-empty">{t("product.noneFound")}</div>
        ) : (
          <div className="xl-grid xl-grid--3">
            {topLaptops.map((item: Item, index: number) => (
              <article key={item._id} className="xl-product">
                <div className="xl-product__top">
                  <div className="xl-product__meta">
                    <span className="xl-tag">
                      {index < 3 ? t(`home.badge.${index}` as TKey) : item.laptopBrand}
                    </span>
                    <span className="xl-mono xl-strong">{price(item.laptopPrice)}</span>
                  </div>
                  <div className="xl-product__media-wrap">
                    <button
                      type="button"
                      className="xl-product__media"
                      onClick={() => navigate(`/laptops/${item._id}`)}
                      aria-label={t("product.view", { name: item.laptopName })}
                    >
                      <img onError={fallbackImage} src={resolveAssetUrl(item.laptopImages[0])} alt={item.laptopName} />
                    </button>
                    <CardActions item={item} className="xl-card-actions--overlay" />
                  </div>
                  <div className="xl-product__copy">
                    <h3
                      className="xl-product__name"
                      onClick={() => navigate(`/laptops/${item._id}`)}
                    >
                      {item.laptopName}
                    </h3>
                    <p className="xl-mono xl-muted">{specLine(item)}</p>
                    {item.laptopDesc && <p className="xl-product__desc">{item.laptopDesc}</p>}
                  </div>
                </div>
                <div className="xl-product__footer">
                  <button
                    type="button"
                    className="xl-btn xl-btn--red xl-btn--block"
                    disabled={item.laptopLeftCount === 0}
                    onClick={() => handleAddToCart({ ...item, quantity: 1 })}
                  >
                    <AddShoppingCartIcon fontSize="small" />
                    {item.laptopLeftCount === 0 ? t("product.outOfStock") : t("product.addToCart")}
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
