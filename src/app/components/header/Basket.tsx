import React from "react";
import { Drawer, IconButton } from "@mui/material";
import Badge from "@mui/material/Badge";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { resolveAssetUrl } from "../../../lib/config";
import type { CartItem } from "../../../lib/types/cart";
import { useGlobals } from "../hooks/useGlobals";
import { useShop } from "../shop/ShopContext";
import { fallbackImage } from "../../../lib/fallbackImage";

interface BasketProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  onRequireLogin?: () => void;
}

export default function Basket(props: BasketProps) {
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll, onRequireLogin } = props;
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const { authMember } = useGlobals();
  const { t, price, lines } = useShop();

  const itemCount = cartItems.reduce((sum, item) => sum + (item.quantity ?? 1), 0);
  const toLine = (item: CartItem) => ({ usd: item.laptopPrice ?? 0, qty: item.quantity ?? 1 });

  const goToCheckout = () => {
    setOpen(false);
    if (!authMember) {
      toast.error(t("cart.loginFirst"));
      onRequireLogin?.();
      return;
    }
    navigate("/checkout");
  };

  return (
    <>
      <IconButton
        onClick={() => setOpen(true)}
        size="small"
        className="basket-trigger"
        aria-label={t("cart.open")}
      >
        <Badge badgeContent={itemCount} color="error">
          <ShoppingCartOutlinedIcon className="basket-trigger__icon" />
        </Badge>
      </IconButton>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { className: "ls-cart" } }}
      >
        <div className="ls-cart__head">
          <div>
            <h2 className="ls-cart__title">{t("cart.title")}</h2>
            {itemCount > 0 && (
              <span className="ls-cart__count">{t("cart.count", { count: itemCount })}</span>
            )}
          </div>
          <div className="ls-cart__head-actions">
            {cartItems.length > 0 && (
              <button type="button" className="ls-text-btn" onClick={onDeleteAll}>
                {t("cart.clear")}
              </button>
            )}
            <IconButton onClick={() => setOpen(false)} size="small" aria-label={t("cart.close")}>
              <CloseIcon />
            </IconButton>
          </div>
        </div>

        <div className="ls-cart__body">
          {cartItems.length === 0 ? (
            <div className="ls-cart__empty">
              <ShoppingCartOutlinedIcon className="ls-cart__empty-icon" />
              <p>{t("cart.empty")}</p>
              <button
                type="button"
                className="xl-btn xl-btn--outline"
                onClick={() => {
                  setOpen(false);
                  navigate("/laptops");
                }}
              >
                {t("cart.browse")}
              </button>
            </div>
          ) : (
            <ul className="ls-cart__list">
              {cartItems.map((item: CartItem) => (
                <li key={item._id} className="ls-cart__item">
                  <img onError={fallbackImage}
                    src={resolveAssetUrl(item.laptopImages?.[0])}
                    alt={item.laptopName}
                    className="ls-cart__image"
                  />
                  <div className="ls-cart__info">
                    <span className="ls-cart__name">{item.laptopName}</span>
                    <span className="ls-cart__unit">{price(item.laptopPrice)}</span>
                    <div className="ls-qty">
                      <button
                        type="button"
                        onClick={() => onRemove(item)}
                        aria-label={t("cart.decrease")}
                      >
                        <RemoveIcon fontSize="inherit" />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onAdd(item)}
                        aria-label={t("cart.increase")}
                      >
                        <AddIcon fontSize="inherit" />
                      </button>
                    </div>
                  </div>
                  <div className="ls-cart__right">
                    <span className="ls-cart__line">
                      {lines([toLine(item)])}
                    </span>
                    <IconButton
                      size="small"
                      onClick={() => onDelete(item)}
                      aria-label={t("cart.remove")}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="ls-cart__foot">
            <div className="ls-cart__total">
              <span>{t("cart.subtotal")}</span>
              <strong>{lines(cartItems.map(toLine))}</strong>
            </div>
            <button type="button" className="xl-btn xl-btn--red xl-btn--block" onClick={goToCheckout}>
              {t("cart.checkout")}
            </button>
          </div>
        )}
      </Drawer>
    </>
  );
}
