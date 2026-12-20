import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ShopContext, buildHelpers, type ShopState } from "./ShopContext";
import { useGlobals } from "../hooks/useGlobals";
import WishlistService from "../../services/WishlistService";
import type { Lang } from "../../../lib/i18n";
import type { Currency } from "../../../lib/money";
import type { Item } from "../../../lib/types/item";

const LANG_KEY = "laptopseoul_lang";
const CURRENCY_KEY = "laptopseoul_currency";
const COMPARE_KEY = "laptopseoul_compare";
const MAX_COMPARE = 3;

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function ShopProvider({ children }: { children: ReactNode }) {
  const { authMember } = useGlobals();

  const [lang, setLangState] = useState<Lang>(() =>
    localStorage.getItem(LANG_KEY) === "en" ? "en" : "ko",
  );
  const [currency, setCurrencyState] = useState<Currency>(() =>
    localStorage.getItem(CURRENCY_KEY) === "USD" ? "USD" : "KRW",
  );
  // The wishlist belongs to whoever loaded it; it disappears on logout.
  const [wishlist, setWishlist] = useState<{ owner: string; ids: string[] }>({ owner: "", ids: [] });
  const wishlistIds = useMemo(
    () => (authMember && wishlist.owner === authMember._id ? wishlist.ids : []),
    [authMember, wishlist],
  );
  const [compareItems, setCompareItems] = useState<Item[]>(() =>
    readJson<Item[]>(COMPARE_KEY, []).slice(0, MAX_COMPARE),
  );
  const [compareOpen, setCompareOpen] = useState(false);

  const helpers = useMemo(() => buildHelpers(lang, currency), [lang, currency]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === "ko" ? "랩탑서울 | LaptopSeoul" : "LaptopSeoul | 랩탑서울";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    localStorage.setItem(LANG_KEY, next);
    setLangState(next);
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    localStorage.setItem(CURRENCY_KEY, next);
    setCurrencyState(next);
  }, []);

  // Load the member's wishlist when they log in; forget it when they log out.
  useEffect(() => {
    if (!authMember) return;
    const owner = authMember._id;
    let active = true;
    new WishlistService()
      .getMyWishlist()
      .then((items) => active && setWishlist({ owner, ids: items.map((item) => item._id) }))
      .catch((err) => console.log(err));
    return () => {
      active = false;
    };
  }, [authMember]);

  const toggleWish = useCallback(
    async (itemId: string) => {
      if (!authMember) {
        toast.error(helpers.t("wishlist.loginFirst"));
        return;
      }
      try {
        const result = await new WishlistService().toggle(itemId);
        setWishlist({ owner: authMember._id, ids: result.itemIds });
        toast.success(helpers.t(result.saved ? "wishlist.added" : "wishlist.removed"));
      } catch (err) {
        console.log(err);
        toast.error(helpers.t("wishlist.failed"));
      }
    },
    [authMember, helpers],
  );

  const saveCompare = (items: Item[]) => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(items));
    return items;
  };

  const toggleCompare = useCallback(
    (item: Item) => {
      setCompareItems((prev) => {
        if (prev.some((entry) => entry._id === item._id)) {
          return saveCompare(prev.filter((entry) => entry._id !== item._id));
        }
        if (prev.length >= MAX_COMPARE) {
          toast.error(helpers.t("compare.full"));
          return prev;
        }
        return saveCompare([...prev, item]);
      });
    },
    [helpers],
  );

  const clearCompare = useCallback(() => {
    setCompareItems(saveCompare([]));
    setCompareOpen(false);
  }, []);

  const value: ShopState = {
    lang,
    setLang,
    currency,
    setCurrency,
    ...helpers,
    wishlistIds,
    isWished: (itemId) => wishlistIds.includes(itemId),
    toggleWish,
    compareItems,
    isComparing: (itemId) => compareItems.some((entry) => entry._id === itemId),
    toggleCompare,
    clearCompare,
    compareOpen,
    setCompareOpen,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
