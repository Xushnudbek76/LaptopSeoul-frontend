import { DELIVERY_FEE_KRW, FREE_DELIVERY_FROM_KRW, KRW_PER_USD } from "./store";

export type Currency = "KRW" | "USD";

/**
 * Catalogue prices are stored in USD. The shop charges in KRW: each unit
 * price is converted and rounded to the nearest ₩1,000, exactly as the
 * backend does when it records an order.
 */
export const usdToKrw = (usd: number): number =>
  Math.round((Number(usd) * KRW_PER_USD) / 1000) * 1000;

export const krwToUsd = (krw: number): number => Number(krw) / KRW_PER_USD;

export const formatKrw = (krw: number): string =>
  `₩${Math.round(krw).toLocaleString("ko-KR")}`;

export const formatUsd = (usd: number): string =>
  `$${usd.toLocaleString("en-US", { maximumFractionDigits: usd < 100 ? 2 : 0 })}`;

/** A catalogue price (USD) shown in the visitor's currency. */
export const formatItemPrice = (usd: number, currency: Currency): string =>
  currency === "KRW" ? formatKrw(usdToKrw(usd)) : formatUsd(usd);

/** Total of several catalogue lines, rounded per unit like the server does. */
export const formatLines = (
  lines: { usd: number; qty: number }[],
  currency: Currency,
): string =>
  currency === "KRW"
    ? formatKrw(lines.reduce((sum, line) => sum + usdToKrw(line.usd) * line.qty, 0))
    : formatUsd(lines.reduce((sum, line) => sum + line.usd * line.qty, 0));

/**
 * An amount recorded on an order, shown in the visitor's currency. Orders
 * placed before KRW checkout carry no currency and are in USD.
 */
export const formatOrderAmount = (
  amount: number,
  orderCurrency: Currency | undefined,
  currency: Currency,
): string => {
  const source = orderCurrency ?? "USD";
  if (source === currency) return source === "KRW" ? formatKrw(amount) : formatUsd(amount);
  return currency === "KRW" ? formatKrw(usdToKrw(amount)) : formatUsd(krwToUsd(amount));
};

export const deliveryFeeKrw = (subtotalKrw: number, pickup: boolean): number =>
  pickup || subtotalKrw >= FREE_DELIVERY_FROM_KRW ? 0 : DELIVERY_FEE_KRW;

/** Price-range filters, in KRW, offered on the catalogue page. */
export const PRICE_RANGES: { id: string; minKrw?: number; maxKrw?: number }[] = [
  { id: "all" },
  { id: "under1m", maxKrw: 1000000 },
  { id: "1to2m", minKrw: 1000000, maxKrw: 2000000 },
  { id: "2to3m", minKrw: 2000000, maxKrw: 3000000 },
  { id: "over3m", minKrw: 3000000 },
];
