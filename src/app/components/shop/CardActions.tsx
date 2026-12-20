import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import type { Item } from "../../../lib/types/item";
import { useShop } from "./ShopContext";

/** Wishlist heart and compare toggle shown on product cards. */
export default function CardActions({ item, className = "" }: { item: Item; className?: string }) {
  const { t, isWished, toggleWish, isComparing, toggleCompare } = useShop();
  const wished = isWished(item._id);
  const comparing = isComparing(item._id);

  return (
    <div className={`xl-card-actions ${className}`.trim()}>
      <button
        type="button"
        className={`xl-icon-btn${wished ? " is-on" : ""}`}
        aria-pressed={wished}
        aria-label={t(wished ? "product.wishRemove" : "product.wishAdd")}
        title={t(wished ? "product.wishRemove" : "product.wishAdd")}
        onClick={(e) => {
          e.stopPropagation();
          void toggleWish(item._id);
        }}
      >
        {wished ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
      </button>
      <button
        type="button"
        className={`xl-icon-btn${comparing ? " is-on" : ""}`}
        aria-pressed={comparing}
        aria-label={t(comparing ? "product.compareRemove" : "product.compareAdd")}
        title={t(comparing ? "product.compareRemove" : "product.compareAdd")}
        onClick={(e) => {
          e.stopPropagation();
          toggleCompare(item);
        }}
      >
        <CompareArrowsIcon fontSize="small" />
      </button>
    </div>
  );
}
