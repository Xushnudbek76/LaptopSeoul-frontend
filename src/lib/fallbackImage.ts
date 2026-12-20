import type { SyntheticEvent } from "react";

/** Neutral laptop drawing shown when a product photo is missing. */
export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f5f5f5"/><rect x="110" y="85" width="180" height="115" rx="6" fill="none" stroke="#b8bcc4" stroke-width="6"/><path d="M85 215h230l-14 16H99z" fill="#b8bcc4"/></svg>`,
  );

/** onError handler for product images: swap in the placeholder once. */
export const fallbackImage = (event: SyntheticEvent<HTMLImageElement>) => {
  const img = event.currentTarget;
  if (img.dataset.fallback) return;
  img.dataset.fallback = "1";
  img.src = PLACEHOLDER_IMAGE;
};
