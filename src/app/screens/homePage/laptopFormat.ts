import type { Item } from "../../../lib/types/item";

export const formatStorage = (gb: number): string => (gb >= 1000 ? `${gb / 1000}TB` : `${gb}GB`);

export const specLine = (item: Item): string =>
  [item.laptopCpu, `${item.laptopRam}GB`, `${formatStorage(item.laptopStorage)} SSD`]
    .filter(Boolean)
    .join(" · ");
