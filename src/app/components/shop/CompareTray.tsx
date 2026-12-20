import { Dialog, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { CartItem } from "../../../lib/types/cart";
import type { Item } from "../../../lib/types/item";
import type { TKey } from "../../../lib/i18n";
import { resolveAssetUrl } from "../../../lib/config";
import { formatStorage } from "../../screens/homePage/laptopFormat";
import { useShop } from "./ShopContext";
import { fallbackImage } from "../../../lib/fallbackImage";

interface Row {
  label: TKey;
  value: (item: Item) => string;
  /** Highlight the best value in the row. */
  best?: (items: Item[]) => number | undefined;
}

export default function CompareTray({ onAdd }: { onAdd: (item: CartItem) => void }) {
  const {
    t,
    price,
    compareItems,
    toggleCompare,
    clearCompare,
    compareOpen,
    setCompareOpen,
  } = useShop();
  const navigate = useNavigate();

  if (compareItems.length === 0) return null;

  const rows: Row[] = [
    {
      label: "compare.price",
      value: (item) => price(item.laptopPrice),
      best: (items) => Math.min(...items.map((item) => item.laptopPrice)),
    },
    { label: "compare.brand", value: (item) => item.laptopBrand },
    { label: "detail.category", value: (item) => t(`category.${item.laptopCategory}` as TKey) },
    { label: "compare.condition", value: (item) => t(`condition.${item.laptopCondition}` as TKey) },
    { label: "detail.cpu", value: (item) => item.laptopCpu || "—" },
    { label: "detail.gpu", value: (item) => item.laptopGpu || t("detail.integrated") },
    {
      label: "detail.ram",
      value: (item) => `${item.laptopRam}GB`,
      best: (items) => Math.max(...items.map((item) => Number(item.laptopRam))),
    },
    {
      label: "detail.storage",
      value: (item) => formatStorage(item.laptopStorage),
      best: (items) => Math.max(...items.map((item) => Number(item.laptopStorage))),
    },
    { label: "detail.display", value: (item) => `${item.laptopDisplaySize}"` },
    {
      label: "compare.stock",
      value: (item) =>
        item.laptopLeftCount > 0 ? t("product.left", { count: item.laptopLeftCount }) : t("product.outOfStock"),
    },
  ];

  const isBest = (row: Row, item: Item) => {
    if (!row.best || compareItems.length < 2) return false;
    const target = row.best(compareItems);
    const raw =
      row.label === "compare.price"
        ? item.laptopPrice
        : row.label === "detail.ram"
          ? Number(item.laptopRam)
          : Number(item.laptopStorage);
    return raw === target;
  };

  const open = () => {
    if (compareItems.length < 2) {
      toast.message(t("compare.needTwo"));
      return;
    }
    setCompareOpen(true);
  };

  return (
    <>
      <div className="ls-compare-tray" role="region" aria-label={t("compare.title")}>
        <div className="xl-container ls-compare-tray__inner">
          <span className="ls-compare-tray__label">
            <CompareArrowsIcon fontSize="small" /> {t("compare.tray", { count: compareItems.length })}
          </span>
          <div className="ls-compare-tray__items">
            {compareItems.map((item) => (
              <span key={item._id} className="ls-compare-chip">
                <img onError={fallbackImage} src={resolveAssetUrl(item.laptopImages[0])} alt="" />
                <span>{item.laptopName}</span>
                <button
                  type="button"
                  aria-label={`${t("compare.remove")} ${item.laptopName}`}
                  onClick={() => toggleCompare(item)}
                >
                  <CloseIcon fontSize="inherit" />
                </button>
              </span>
            ))}
          </div>
          <div className="ls-compare-tray__actions">
            <button type="button" className="ls-text-btn ls-text-btn--light" onClick={clearCompare}>
              {t("compare.clear")}
            </button>
            <button type="button" className="xl-btn xl-btn--red xl-btn--sm" onClick={open}>
              {t("compare.open")}
            </button>
          </div>
        </div>
      </div>

      <Dialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        maxWidth="lg"
        fullWidth
        slotProps={{ paper: { className: "ls-compare" } }}
      >
        <div className="ls-compare__head">
          <h2>{t("compare.title")}</h2>
          <IconButton onClick={() => setCompareOpen(false)} aria-label={t("compare.close")}>
            <CloseIcon />
          </IconButton>
        </div>
        <div className="ls-compare__scroll">
          <table className="ls-compare__table">
            <thead>
              <tr>
                <th scope="col" />
                {compareItems.map((item) => (
                  <th key={item._id} scope="col">
                    <button
                      type="button"
                      className="ls-compare__product"
                      onClick={() => {
                        setCompareOpen(false);
                        navigate(`/laptops/${item._id}`);
                      }}
                    >
                      <img onError={fallbackImage} src={resolveAssetUrl(item.laptopImages[0])} alt="" />
                      <span>{item.laptopName}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{t(row.label)}</th>
                  {compareItems.map((item) => (
                    <td key={item._id} className={isBest(row, item) ? "is-best" : undefined}>
                      {row.value(item)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" />
                {compareItems.map((item) => (
                  <td key={item._id}>
                    <div className="ls-compare__actions">
                      <button
                        type="button"
                        className="xl-btn xl-btn--red xl-btn--sm"
                        disabled={item.laptopLeftCount === 0}
                        onClick={() => onAdd({ ...item, quantity: 1 })}
                      >
                        {item.laptopLeftCount === 0 ? t("product.outOfStock") : t("product.addToCart")}
                      </button>
                      <button
                        type="button"
                        className="ls-text-btn"
                        onClick={() => toggleCompare(item)}
                      >
                        {t("compare.remove")}
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Dialog>
    </>
  );
}
