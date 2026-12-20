import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginGate from "../../components/shop/LoginGate";
import { Avatar } from "@mui/material";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { Settings } from "./Settings";
import ChangePassword from "./ChangePassword";
import { useGlobals } from "../../components/hooks/useGlobals";
import { useShop } from "../../components/shop/ShopContext";
import CardActions from "../../components/shop/CardActions";
import WishlistService from "../../services/WishlistService";
import { resolveAssetUrl } from "../../../lib/config";
import type { Item } from "../../../lib/types/item";
import type { CartItem } from "../../../lib/types/cart";
import { specLine } from "../homePage/laptopFormat";
import { fallbackImage } from "../../../lib/fallbackImage";

interface UserPageProps {
  onAdd: (item: CartItem) => void;
  onRequireLogin?: () => void;
  onRequireSignup?: () => void;
}

export default function UserPage({ onAdd, onRequireLogin, onRequireSignup }: UserPageProps) {
  const navigate = useNavigate();
  const { authMember } = useGlobals();
  const { t, price, wishlistIds } = useShop();
  const [wishlist, setWishlist] = useState<Item[]>([]);

  // Reload the saved laptops whenever the heart is toggled anywhere.
  const wishKey = wishlistIds.join(",");
  useEffect(() => {
    if (!authMember) return;
    new WishlistService()
      .getMyWishlist()
      .then(setWishlist)
      .catch((err) => console.log(err));
  }, [authMember, wishKey]);

  if (!authMember) {
    return <LoginGate copy="gate.member" onLogin={onRequireLogin} onSignup={onRequireSignup} />;
  }

  return (
    <main className="ls-page">
      <div className="xl-container">
        <header className="ls-page__head">
          <h1 className="ls-page__title">{t("member.title")}</h1>
        </header>

        <div className="ls-member">
          <aside className="ls-member__side">
            <div className="ls-card ls-profile">
              <Avatar
                src={authMember.memberImage ? resolveAssetUrl(authMember.memberImage) : undefined}
                className="ls-profile__avatar"
              >
                {authMember.memberNick?.charAt(0).toUpperCase()}
              </Avatar>
              <h2 className="ls-profile__name">{authMember.memberNick}</h2>
              <span className="xl-tag">{authMember.memberType}</span>
              <ul className="ls-profile__info">
                {authMember.memberPhone && (
                  <li>
                    <PhoneOutlinedIcon fontSize="small" /> {authMember.memberPhone}
                  </li>
                )}
                <li>
                  <LocationOnOutlinedIcon fontSize="small" />{" "}
                  {authMember.memberAddress || t("member.noAddress")}
                </li>
              </ul>
              {authMember.memberDesc && <p className="ls-profile__desc">{authMember.memberDesc}</p>}
            </div>
            <div className="ls-card ls-points">
              <span>{t("member.points")}</span>
              <strong>{authMember.memberPoints.toLocaleString()}P</strong>
              <small>{t("member.available")}</small>
            </div>
          </aside>

          <div className="ls-member__main">
            <section id="wishlist" className="ls-card" aria-labelledby="wishlist-heading">
              <h2 id="wishlist-heading" className="ls-card__title">
                <FavoriteBorderIcon fontSize="small" /> {t("wishlist.title")}
                <span className="ls-count">{wishlist.length}</span>
              </h2>
              {wishlist.length === 0 ? (
                <div className="xl-empty">
                  <p>{t("wishlist.empty")}</p>
                  <button
                    type="button"
                    className="xl-btn xl-btn--outline xl-btn--sm"
                    onClick={() => navigate("/laptops")}
                  >
                    {t("cart.browse")}
                  </button>
                </div>
              ) : (
                <ul className="ls-wishlist">
                  {wishlist.map((item) => (
                    <li key={item._id} className="ls-wishlist__item">
                      <button
                        type="button"
                        className="ls-wishlist__media"
                        onClick={() => navigate(`/laptops/${item._id}`)}
                        aria-label={t("product.view", { name: item.laptopName })}
                      >
                        <img onError={fallbackImage} src={resolveAssetUrl(item.laptopImages[0])} alt="" />
                      </button>
                      <div className="ls-wishlist__body">
                        <button
                          type="button"
                          className="ls-wishlist__name"
                          onClick={() => navigate(`/laptops/${item._id}`)}
                        >
                          {item.laptopName}
                        </button>
                        <span className="xl-mono xl-muted">{specLine(item)}</span>
                        <strong>{price(item.laptopPrice)}</strong>
                      </div>
                      <div className="ls-wishlist__actions">
                        <CardActions item={item} />
                        <button
                          type="button"
                          className="xl-btn xl-btn--red xl-btn--sm"
                          disabled={item.laptopLeftCount === 0}
                          onClick={() => onAdd({ ...item, quantity: 1 })}
                        >
                          <AddShoppingCartIcon fontSize="small" />
                          {item.laptopLeftCount === 0 ? t("product.outOfStock") : t("product.addToCart")}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="ls-card" aria-labelledby="profile-heading">
              <h2 id="profile-heading" className="ls-card__title">
                {t("member.edit")}
              </h2>
              <Settings />
            </section>

            <section className="ls-card" aria-labelledby="password-heading">
              <h2 id="password-heading" className="ls-card__title">
                {t("password.title")}
              </h2>
              <ChangePassword />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
