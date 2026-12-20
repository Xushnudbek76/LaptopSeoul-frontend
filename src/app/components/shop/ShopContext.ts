import { createContext, useContext } from "react";
import type { Lang, TKey } from "../../../lib/i18n";
import { translate } from "../../../lib/i18n";
import type { Currency } from "../../../lib/money";
import { formatItemPrice, formatKrw, formatLines, formatOrderAmount } from "../../../lib/money";
import type { Item } from "../../../lib/types/item";

export interface ShopState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
  /** A catalogue (USD) price in the visitor's currency. */
  price: (usd: number) => string;
  /** Sum of catalogue lines (unit USD × qty) in the visitor's currency. */
  lines: (lines: { usd: number; qty: number }[]) => string;
  /** An amount recorded on an order, in the visitor's currency. */
  orderAmount: (amount: number, orderCurrency?: Currency) => string;
  /** An amount that is always charged in KRW (checkout, invoices). */
  krw: (amount: number) => string;

  wishlistIds: string[];
  isWished: (itemId: string) => boolean;
  toggleWish: (itemId: string) => Promise<void>;

  compareItems: Item[];
  isComparing: (itemId: string) => boolean;
  toggleCompare: (item: Item) => void;
  clearCompare: () => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
}

const makeHelpers = (lang: Lang, currency: Currency) => ({
  t: (key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
  price: (usd: number) => formatItemPrice(usd, currency),
  lines: (lines: { usd: number; qty: number }[]) => formatLines(lines, currency),
  orderAmount: (amount: number, orderCurrency?: Currency) =>
    formatOrderAmount(amount, orderCurrency, currency),
  krw: formatKrw,
});

export const buildHelpers = makeHelpers;

/** Korean / KRW defaults, so components also render outside the provider (tests). */
const defaultState: ShopState = {
  lang: "ko",
  setLang: () => undefined,
  currency: "KRW",
  setCurrency: () => undefined,
  ...makeHelpers("ko", "KRW"),
  wishlistIds: [],
  isWished: () => false,
  toggleWish: async () => undefined,
  compareItems: [],
  isComparing: () => false,
  toggleCompare: () => undefined,
  clearCompare: () => undefined,
  compareOpen: false,
  setCompareOpen: () => undefined,
};

export const ShopContext = createContext<ShopState>(defaultState);

export const useShop = (): ShopState => useContext(ShopContext);
