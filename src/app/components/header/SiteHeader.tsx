import { useEffect, useState, type FormEvent } from "react";
import {
  Avatar,
  Badge,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { useLocation, useNavigate } from "react-router-dom";
import type { CartItem } from "../../../lib/types/cart";
import type { TKey } from "../../../lib/i18n";
import Basket from "./Basket";
import { useGlobals } from "../hooks/useGlobals";
import { useShop } from "../shop/ShopContext";
import { resolveAssetUrl } from "../../../lib/config";

const navLinks: { key: TKey; path: string }[] = [
  { key: "nav.home", path: "/" },
  { key: "nav.laptops", path: "/laptops" },
  { key: "nav.help", path: "/help" },
];

const authNavLinks: { key: TKey; path: string }[] = [
  { key: "nav.orders", path: "/orders" },
  { key: "nav.myPage", path: "/member-page" },
];

const utilityLinks: { key: TKey; path: string }[] = [
  { key: "category.GAMING", path: "/laptops?category=GAMING" },
  { key: "category.BUSINESS", path: "/laptops?category=BUSINESS" },
  { key: "category.ULTRABOOK", path: "/laptops?category=ULTRABOOK" },
  { key: "category.WORKSTATION", path: "/laptops?category=WORKSTATION" },
];

export interface SiteHeaderProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  setSignupOpen: (isOpen: boolean) => void;
  setLoginOpen: (isOpen: boolean) => void;
  anchorEl: HTMLElement | null;
  handleLogoutClick: (e: React.MouseEvent<HTMLElement>) => void;
  handleCloseLogout: () => void;
  handleLogoutRequest: () => void;
}

function PrefToggles() {
  const { lang, setLang, currency, setCurrency, t } = useShop();
  return (
    <div className="xl-prefs">
      <div className="xl-seg" role="group" aria-label={t("nav.language")}>
        <button
          type="button"
          className={`xl-seg__btn${lang === "ko" ? " is-on" : ""}`}
          aria-pressed={lang === "ko"}
          onClick={() => setLang("ko")}
        >
          한국어
        </button>
        <button
          type="button"
          className={`xl-seg__btn${lang === "en" ? " is-on" : ""}`}
          aria-pressed={lang === "en"}
          onClick={() => setLang("en")}
        >
          EN
        </button>
      </div>
      <div className="xl-seg" role="group" aria-label={t("nav.currency")}>
        <button
          type="button"
          className={`xl-seg__btn${currency === "KRW" ? " is-on" : ""}`}
          aria-pressed={currency === "KRW"}
          onClick={() => setCurrency("KRW")}
        >
          ₩ KRW
        </button>
        <button
          type="button"
          className={`xl-seg__btn${currency === "USD" ? " is-on" : ""}`}
          aria-pressed={currency === "USD"}
          onClick={() => setCurrency("USD")}
        >
          $ USD
        </button>
      </div>
    </div>
  );
}

export default function SiteHeader(props: SiteHeaderProps) {
  const {
    cartItems,
    onAdd,
    onRemove,
    onDelete,
    onDeleteAll,
    setSignupOpen,
    setLoginOpen,
    anchorEl,
    handleLogoutClick,
    handleCloseLogout,
    handleLogoutRequest,
  } = props;

  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const { authMember } = useGlobals();
  const { t, wishlistIds } = useShop();

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
  const allLinks = authMember ? [...navLinks, ...authNavLinks] : navLinks;

  useEffect(() => {
    handleCloseLogout();
  }, [authMember, handleCloseLogout]);

  const avatarSrc = authMember?.memberImage
    ? resolveAssetUrl(authMember.memberImage)
    : "/icons/default-user.svg";

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const query = searchText.trim();
    navigate(query ? `/laptops?search=${encodeURIComponent(query)}` : "/laptops");
  };

  const go = (path: string) => {
    navigate(path);
    setDrawerOpen(false);
  };

  return (
    <div className="xl-header-shell">
      <div className="xl-utility">
        <div className="xl-container xl-utility__inner">
          <div className="xl-utility__group">
            <span className="xl-utility__label">{t("brand.tagline")}</span>
            <span className="xl-utility__divider" aria-hidden="true">
              |
            </span>
            {utilityLinks.map((link) => (
              <button
                key={link.key}
                type="button"
                className="xl-utility__link"
                onClick={() => navigate(link.path)}
              >
                {t(link.key)}
              </button>
            ))}
          </div>
          <div className="xl-utility__group">
            <button
              type="button"
              className="xl-utility__link"
              onClick={() => navigate("/laptops#stores")}
            >
              {t("nav.stores")}
            </button>
            <button type="button" className="xl-utility__link" onClick={() => navigate("/help")}>
              {t("nav.help")}
            </button>
            <PrefToggles />
            {!authMember && (
              <button
                type="button"
                className="xl-utility__link xl-utility__link--icon"
                onClick={() => setLoginOpen(true)}
              >
                <PersonOutlineIcon fontSize="inherit" />
                {t("nav.login")}
              </button>
            )}
          </div>
        </div>
      </div>

      <header className="xl-header">
        <nav aria-label={t("nav.primary")} className="xl-container xl-header__nav">
          <div className="xl-header__left">
            <button
              type="button"
              className="xl-wordmark"
              onClick={() => navigate("/")}
              aria-label={`${t("brand.name")} ${t("nav.home")}`}
            >
              <span className="xl-wordmark__main">{t("brand.name")}</span>
              <span className="xl-wordmark__sub">{t("brand.sub")}</span>
            </button>
            <div className="xl-header__links">
              {allLinks.map(({ key, path }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate(path)}
                  className={`xl-header__link${isActive(path) ? " is-active" : ""}`}
                >
                  {t(key)}
                </button>
              ))}
            </div>
          </div>

          <div className="xl-header__right">
            <form className="xl-search" role="search" onSubmit={submitSearch}>
              <SearchIcon className="xl-search__icon" aria-hidden="true" />
              <input
                type="search"
                aria-label={t("nav.searchLabel")}
                placeholder={t("nav.searchPlaceholder")}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="xl-search__input"
              />
            </form>

            {authMember && (
              <IconButton
                size="small"
                className="xl-header__icon"
                aria-label={t("nav.wishlist")}
                onClick={() => navigate("/member-page#wishlist")}
              >
                <Badge badgeContent={wishlistIds.length} color="error">
                  <FavoriteBorderIcon />
                </Badge>
              </IconButton>
            )}

            <div className="xl-header__cart">
              <Basket
                cartItems={cartItems}
                onAdd={onAdd}
                onRemove={onRemove}
                onDelete={onDelete}
                onDeleteAll={onDeleteAll}
                onRequireLogin={() => setLoginOpen(true)}
              />
            </div>

            {!authMember ? (
              <div className="xl-header__auth">
                <button
                  type="button"
                  className="xl-btn xl-btn--outline xl-btn--sm"
                  onClick={() => setSignupOpen(true)}
                >
                  {t("nav.signUp")}
                </button>
                <button
                  type="button"
                  className="xl-btn xl-btn--red xl-btn--sm"
                  onClick={() => setLoginOpen(true)}
                >
                  {t("nav.login")}
                </button>
              </div>
            ) : (
              <>
                <Avatar
                  src={avatarSrc}
                  onClick={handleLogoutClick}
                  className="xl-header__avatar"
                  alt={authMember.memberNick}
                />
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleCloseLogout}
                  slotProps={{ paper: { className: "xl-menu" } }}
                >
                  <MenuItem
                    onClick={() => {
                      navigate("/member-page");
                      handleCloseLogout();
                    }}
                  >
                    {t("nav.myPage")}
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      navigate("/orders");
                      handleCloseLogout();
                    }}
                  >
                    {t("nav.orders")}
                  </MenuItem>
                  <MenuItem onClick={handleLogoutRequest} className="xl-menu__danger">
                    <LogoutIcon fontSize="small" /> {t("nav.logout")}
                  </MenuItem>
                </Menu>
              </>
            )}

            <IconButton
              onClick={() => setDrawerOpen(true)}
              className="xl-header__hamburger"
              size="small"
              aria-label={t("nav.openMenu")}
            >
              <MenuIcon />
            </IconButton>
          </div>
        </nav>

        <div className="xl-promo">
          <p>
            {t("promo.text")}
            <button type="button" onClick={() => navigate("/laptops")} className="xl-promo__link">
              {t("promo.cta")}
            </button>
          </p>
        </div>
      </header>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { className: "xl-drawer" } }}
      >
        <div className="xl-drawer__top">
          {authMember ? (
            <div className="xl-drawer__user">
              <Avatar src={avatarSrc} />
              <span>{authMember.memberNick ?? t("nav.member")}</span>
            </div>
          ) : (
            <span className="xl-wordmark__main">{t("brand.name")}</span>
          )}
          <IconButton onClick={() => setDrawerOpen(false)} size="small" aria-label={t("nav.closeMenu")}>
            <CloseIcon />
          </IconButton>
        </div>

        <Divider />

        <List dense>
          {allLinks.map(({ key, path }) => (
            <ListItem key={key} disablePadding>
              <ListItemButton onClick={() => go(path)}>
                <ListItemText
                  primary={t(key)}
                  slotProps={{
                    primary: { className: `xl-drawer__link${isActive(path) ? " is-active" : ""}` },
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider />

        <div className="xl-drawer__prefs">
          <PrefToggles />
        </div>

        <div className="xl-drawer__actions">
          {!authMember ? (
            <>
              <button
                type="button"
                className="xl-btn xl-btn--outline xl-btn--block"
                onClick={() => {
                  setSignupOpen(true);
                  setDrawerOpen(false);
                }}
              >
                {t("nav.signUp")}
              </button>
              <button
                type="button"
                className="xl-btn xl-btn--red xl-btn--block"
                onClick={() => {
                  setLoginOpen(true);
                  setDrawerOpen(false);
                }}
              >
                {t("nav.login")}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="xl-btn xl-btn--outline xl-btn--block"
              onClick={handleLogoutRequest}
            >
              <LogoutIcon fontSize="small" /> {t("nav.logout")}
            </button>
          )}
        </div>
      </Drawer>
    </div>
  );
}
