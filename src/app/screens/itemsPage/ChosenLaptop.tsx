import { useEffect, useRef, useState } from "react";
import { CircularProgress, Rating } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { FreeMode, Navigation } from "swiper/modules";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RemoveRedEyeOutlinedIcon from "@mui/icons-material/RemoveRedEyeOutlined";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import { useNavigate, useParams } from "react-router-dom";
import "swiper/css";
import "swiper/css/navigation";
import type { CartItem } from "../../../lib/types/cart";
import type { Item } from "../../../lib/types/item";
import type { ReviewSummary } from "../../../lib/types/review";
import type { TKey } from "../../../lib/i18n";
import { LaptopStatus } from "../../../lib/enums/item.enum";
import ItemService from "../../services/ProductService";
import { resolveAssetUrl } from "../../../lib/config";
import { useShop } from "../../components/shop/ShopContext";
import { formatStorage } from "../homePage/laptopFormat";
import ProductReviews from "./ProductReviews";
import { fallbackImage } from "../../../lib/fallbackImage";

const itemService = new ItemService();

interface ItemProps {
  handleAddToCart: (product: CartItem) => void;
}

export default function ChosenLaptop({ handleAddToCart }: ItemProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fetched, setFetched] = useState<{ id: string; item: Item | null } | null>(null);
  const [addedId, setAddedId] = useState("");
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const mainSwiperRef = useRef<SwiperType | null>(null);
  const { laptopId } = useParams<{ laptopId: string }>();
  const navigate = useNavigate();
  const { t, price, isWished, toggleWish, isComparing, toggleCompare } = useShop();

  useEffect(() => {
    if (!laptopId) return;
    let active = true;
    itemService
      .getItem(laptopId)
      .then((data) => active && setFetched({ id: laptopId, item: data ?? null }))
      .catch((error) => {
        console.error(error);
        if (active) setFetched({ id: laptopId, item: null });
      });
    return () => {
      active = false;
    };
  }, [laptopId]);

  const loading = Boolean(laptopId) && fetched?.id !== laptopId;
  const item = fetched?.id === laptopId ? fetched.item : null;

  if (loading) {
    return (
      <div className="ls-page--center">
        <CircularProgress />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="xl-container ls-checkout-gate">
        <h1>{t("detail.notFound")}</h1>
        <button type="button" className="xl-btn xl-btn--red" onClick={() => navigate("/laptops")}>
          {t("detail.back")}
        </button>
      </div>
    );
  }

  const specs: { label: TKey; value: string }[] = [
    { label: "detail.cpu", value: item.laptopCpu || "—" },
    { label: "detail.ram", value: `${item.laptopRam}GB` },
    { label: "detail.storage", value: `${formatStorage(Number(item.laptopStorage))} SSD` },
    { label: "detail.display", value: `${item.laptopDisplaySize}"` },
    { label: "detail.gpu", value: item.laptopGpu || t("detail.integrated") },
    { label: "detail.category", value: t(`category.${item.laptopCategory}` as TKey) },
  ];

  const inStock = item.laptopStatus === LaptopStatus.PROCESS && item.laptopLeftCount > 0;
  const images = item.laptopImages.length > 0 ? item.laptopImages : [""];
  const wished = isWished(item._id);
  const added = addedId === item._id;
  const comparing = isComparing(item._id);

  const addToCart = () => {
    handleAddToCart({ ...item, quantity: 1 } as CartItem);
    setAddedId(item._id);
  };

  return (
    <section className="ls-detail">
      <div className="xl-container">
        <button type="button" className="ls-back" onClick={() => navigate("/laptops")}>
          <ArrowBackIcon fontSize="small" /> {t("detail.back")}
        </button>

        <div className="ls-detail__body">
          <div className="ls-gallery">
            <div className="ls-gallery__main">
              <Swiper
                spaceBetween={10}
                navigation
                modules={[FreeMode, Navigation]}
                onSwiper={(swiper) => (mainSwiperRef.current = swiper)}
                onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
              >
                {images.map((src, index) => (
                  <SwiperSlide key={index}>
                    <img onError={fallbackImage} src={resolveAssetUrl(src)} alt={`${item.laptopName} ${index + 1}`} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
            {images.length > 1 && (
              <div className="ls-gallery__thumbs">
                {images.map((src, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`ls-gallery__thumb${activeIndex === index ? " is-active" : ""}`}
                    onClick={() => {
                      mainSwiperRef.current?.slideTo(index);
                      setActiveIndex(index);
                    }}
                    aria-label={`${item.laptopName} ${index + 1}`}
                  >
                    <img onError={fallbackImage} src={resolveAssetUrl(src)} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ls-buybox">
            <div className="ls-buybox__tags">
              <span className="xl-tag">{item.laptopBrand}</span>
              <span className="xl-tag">{t(`condition.${item.laptopCondition}` as TKey)}</span>
              <span className={`ls-badge ${inStock ? "ls-badge--ok" : "ls-badge--bad"}`}>
                {inStock ? t("detail.inStock") : t("detail.outOfStock")}
              </span>
            </div>

            <h1 className="ls-buybox__name">{item.laptopName}</h1>

            <div className="ls-buybox__meta">
              <a href="#reviews" className="ls-buybox__rating">
                <Rating value={summary?.averageRating ?? 0} precision={0.1} readOnly size="small" />
                <span>
                  {summary && summary.totalReviews > 0
                    ? `${summary.averageRating.toFixed(1)} · ${t("reviews.count", { count: summary.totalReviews })}`
                    : t("detail.noReviews")}
                </span>
              </a>
              <span className="ls-buybox__views">
                <RemoveRedEyeOutlinedIcon fontSize="inherit" /> {t("product.views", { count: item.laptopViews })}
              </span>
              <span className="xl-mono xl-muted">
                {t("detail.sku")} {item.laptopBrand.slice(0, 3)}-{item._id.slice(-6).toUpperCase()}
              </span>
            </div>

            <div className="ls-buybox__price">
              <strong>{price(item.laptopPrice)}</strong>
              <span>{t("detail.vatIncluded")}</span>
              {inStock && item.laptopLeftCount <= 5 && (
                <span className="ls-low">{t("product.left", { count: item.laptopLeftCount })}</span>
              )}
            </div>

            <dl className="ls-specs">
              {specs.map((spec) => (
                <div key={spec.label} className="ls-specs__row">
                  <dt>{t(spec.label)}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>

            {item.laptopDesc && <p className="ls-buybox__desc">{item.laptopDesc}</p>}

            <div className="ls-buybox__actions">
              <button
                type="button"
                className={`xl-btn xl-btn--lg ${added ? "xl-btn--dark" : "xl-btn--outline"}`}
                disabled={!inStock}
                onClick={addToCart}
              >
                {added ? <CheckIcon fontSize="small" /> : <AddShoppingCartIcon fontSize="small" />}
                {added ? t("detail.added") : t("detail.addToCart")}
              </button>
              <button
                type="button"
                className="xl-btn xl-btn--red xl-btn--lg"
                disabled={!inStock}
                onClick={() => {
                  if (!added) addToCart();
                  navigate("/checkout");
                }}
              >
                {t("detail.buyNow")}
              </button>
            </div>
            <div className="ls-buybox__secondary">
              <button
                type="button"
                className={`ls-text-btn${wished ? " is-on" : ""}`}
                aria-pressed={wished}
                onClick={() => void toggleWish(item._id)}
              >
                {wished ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                {wished ? t("product.wishRemove") : t("product.wishAdd")}
              </button>
              <button
                type="button"
                className={`ls-text-btn${comparing ? " is-on" : ""}`}
                aria-pressed={comparing}
                onClick={() => toggleCompare(item)}
              >
                <CompareArrowsIcon fontSize="small" />
                {comparing ? t("product.compareRemove") : t("product.compareAdd")}
              </button>
            </div>

            <ul className="ls-perks">
              <li>
                <StorefrontOutlinedIcon fontSize="small" /> {t("detail.perks.pickup")}
              </li>
              <li>
                <VerifiedUserOutlinedIcon fontSize="small" /> {t("detail.perks.warranty")}
              </li>
              <li>
                <AutorenewOutlinedIcon fontSize="small" /> {t("detail.perks.returns")}
              </li>
            </ul>
          </div>
        </div>

        <ProductReviews itemId={item._id} onSummary={setSummary} />
      </div>
    </section>
  );
}
