import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { type Dispatch, createSelector } from "@reduxjs/toolkit";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { setProducts } from "./slice";
import type { Item, ProductInquiry } from "../../../lib/types/item";
import { retrieveProducts } from "./selector";
import { resolveAssetUrl } from "../../../lib/config";
import ItemService from "../../services/ProductService";
import {
  LaptopBrand,
  LaptopCategory,
  LaptopCondition,
  LaptopRam,
  LaptopStorage,
} from "../../../lib/enums/item.enum";
import type { CartItem } from "../../../lib/types/cart";
import type { TKey } from "../../../lib/i18n";
import { PRICE_RANGES, krwToUsd } from "../../../lib/money";
import { useShop } from "../../components/shop/ShopContext";
import CardActions from "../../components/shop/CardActions";
import { formatStorage, specLine } from "../homePage/laptopFormat";
import { fallbackImage } from "../../../lib/fallbackImage";

const PAGE_SIZE = 9;

/** Brands as their makers write them (HP, MSI and LG are all capitals). */
const BRAND_LABEL: Record<string, string> = {
  APPLE: "Apple", DELL: "Dell", HP: "HP", LENOVO: "Lenovo", ASUS: "ASUS", ACER: "Acer",
  MSI: "MSI", SAMSUNG: "Samsung", MICROSOFT: "Microsoft", HUAWEI: "Huawei", LG: "LG",
};

const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Item[]) => dispatch(setProducts(data)),
});

const productsRetriever = createSelector(retrieveProducts, (products) => ({ products }));

const numeric = <T extends object>(enumObject: T) =>
  Object.values(enumObject).filter((value): value is number => typeof value === "number");

const RAM_VALUES = numeric(LaptopRam);
const STORAGE_VALUES = numeric(LaptopStorage);

interface Filters {
  category?: LaptopCategory;
  brand?: LaptopBrand;
  condition?: LaptopCondition;
  ram?: number;
  storage?: number;
  priceRange: string;
  inStock: boolean;
  search: string;
  order: string;
  page: number;
}

const pickEnum = <T extends string>(values: T[], raw: string | null): T | undefined =>
  values.includes(raw as T) ? (raw as T) : undefined;

const filtersFromParams = (params: URLSearchParams): Filters => ({
  category: pickEnum(Object.values(LaptopCategory), params.get("category")),
  brand: pickEnum(Object.values(LaptopBrand), params.get("brand")),
  condition: undefined,
  ram: undefined,
  storage: undefined,
  priceRange: "all",
  inStock: false,
  search: params.get("search") ?? "",
  order: "createdAt",
  page: 1,
});

const toInquiry = (filters: Filters): ProductInquiry => {
  const range = PRICE_RANGES.find((entry) => entry.id === filters.priceRange);
  return {
    page: filters.page,
    limit: PAGE_SIZE,
    order: filters.order,
    laptopCategory: filters.category,
    laptopBrand: filters.brand,
    laptopCondition: filters.condition,
    laptopRam: filters.ram as LaptopRam | undefined,
    laptopStorage: filters.storage as LaptopStorage | undefined,
    minPrice: range?.minKrw !== undefined ? krwToUsd(range.minKrw) : undefined,
    maxPrice: range?.maxKrw !== undefined ? krwToUsd(range.maxKrw) : undefined,
    inStock: filters.inStock || undefined,
    search: filters.search,
  };
};

function ChipGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  getLabel,
}: {
  label: string;
  options: T[];
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  getLabel: (value: T) => string;
}) {
  const { t } = useShop();
  return (
    <fieldset className="ls-filter">
      <legend className="ls-filter__label">{label}</legend>
      <div className="ls-filter__chips">
        <button
          type="button"
          className={`ls-chip${value === undefined ? " is-on" : ""}`}
          aria-pressed={value === undefined}
          onClick={() => onChange(undefined)}
        >
          {t("list.all")}
        </button>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={`ls-chip${value === option ? " is-on" : ""}`}
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {getLabel(option)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

interface ItemsProps {
  handleAddToCart: (product: CartItem) => void;
}

export default function LaptopList({ handleAddToCart }: ItemsProps) {
  const { setProducts } = actionDispatch(useDispatch());
  const { products } = useSelector(productsRetriever);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, price } = useShop();

  const [filters, setFilters] = useState<Filters>(() => filtersFromParams(searchParams));
  const [searchText, setSearchText] = useState(filters.search);
  const [added, setAdded] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // A new search or category from the header resets the filters.
  const paramsKey = searchParams.toString();
  useEffect(() => {
    const next = filtersFromParams(new URLSearchParams(paramsKey));
    setFilters(next);
    setSearchText(next.search);
  }, [paramsKey]);

  const inquiryKey = JSON.stringify(toInquiry(filters));
  useEffect(() => {
    let active = true;
    setLoading(true);
    new ItemService()
      .getItems(JSON.parse(inquiryKey) as ProductInquiry)
      .then((data) => active && setProducts(data))
      .catch((err) => console.log(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inquiryKey]);

  const update = (patch: Partial<Filters>) =>
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));

  const reset = () => {
    setSearchText("");
    setFilters({ ...filtersFromParams(new URLSearchParams()), category: undefined });
  };

  const addToCart = (laptop: Item) => {
    handleAddToCart({ ...laptop, quantity: 1 });
    setAdded((prev) => (prev.includes(laptop._id) ? prev : [...prev, laptop._id]));
  };

  const activeCount = [
    filters.category,
    filters.brand,
    filters.condition,
    filters.ram,
    filters.storage,
    filters.priceRange !== "all" ? filters.priceRange : undefined,
    filters.inStock || undefined,
    filters.search || undefined,
  ].filter((value) => value !== undefined).length;

  return (
    <section className="ls-catalog">
      <div className="xl-container">
        <header className="ls-catalog__head">
          <div>
            <span className="xl-kicker">{t("list.kicker")}</span>
            <h1 className="ls-page__title">
              {filters.category ? t(`category.${filters.category}` as TKey) : t("list.title")}
            </h1>
          </div>
          <div className="ls-catalog__tools">
            <form
              className="ls-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                update({ search: searchText.trim() });
              }}
            >
              <SearchIcon className="ls-search__icon" aria-hidden="true" />
              <input
                type="search"
                value={searchText}
                aria-label={t("list.search")}
                placeholder={t("list.search")}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  if (e.target.value === "") update({ search: "" });
                }}
              />
              {searchText && (
                <button
                  type="button"
                  className="ls-search__clear"
                  aria-label={t("list.reset")}
                  onClick={() => {
                    setSearchText("");
                    update({ search: "" });
                  }}
                >
                  <CloseIcon fontSize="inherit" />
                </button>
              )}
            </form>
            <label className="ls-select">
              <span className="ls-visually-hidden">{t("list.sort.label")}</span>
              <select value={filters.order} onChange={(e) => update({ order: e.target.value })}>
                <option value="createdAt">{t("list.sort.newest")}</option>
                <option value="laptopPrice">{t("list.sort.priceLow")}</option>
                <option value="laptopPriceDesc">{t("list.sort.priceHigh")}</option>
                <option value="laptopViews">{t("list.sort.views")}</option>
              </select>
            </label>
            <button
              type="button"
              className="xl-btn xl-btn--outline xl-btn--sm ls-catalog__filter-toggle"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <TuneIcon fontSize="small" /> {t("list.filters")}
              {activeCount > 0 && <span className="ls-count">{activeCount}</span>}
            </button>
          </div>
        </header>

        <div className="ls-catalog__body">
          <aside className={`ls-filters${filtersOpen ? " is-open" : ""}`} aria-label={t("list.filters")}>
            <div className="ls-filters__head">
              <span className="ls-filters__title">
                <TuneIcon fontSize="small" /> {t("list.filters")}
              </span>
              <button type="button" className="ls-text-btn" onClick={reset}>
                {t("list.reset")}
              </button>
            </div>

            <label className="ls-toggle">
              <input
                type="checkbox"
                checked={filters.inStock}
                onChange={(e) => update({ inStock: e.target.checked })}
              />
              <span className="ls-toggle__track" aria-hidden="true" />
              {t("list.inStock")}
            </label>

            <ChipGroup
              label={t("list.category")}
              options={Object.values(LaptopCategory)}
              value={filters.category}
              onChange={(category) => update({ category })}
              getLabel={(value) => t(`category.${value}` as TKey)}
            />
            <ChipGroup
              label={t("list.brand")}
              options={Object.values(LaptopBrand)}
              value={filters.brand}
              onChange={(brand) => update({ brand })}
              getLabel={(value) => BRAND_LABEL[value] ?? value}
            />
            <fieldset className="ls-filter">
              <legend className="ls-filter__label">{t("list.price")}</legend>
              <div className="ls-filter__chips">
                {PRICE_RANGES.map((range) => (
                  <button
                    key={range.id}
                    type="button"
                    className={`ls-chip${filters.priceRange === range.id ? " is-on" : ""}`}
                    aria-pressed={filters.priceRange === range.id}
                    onClick={() => update({ priceRange: range.id })}
                  >
                    {t(`price.${range.id}` as TKey)}
                  </button>
                ))}
              </div>
            </fieldset>
            <ChipGroup
              label={t("list.condition")}
              options={Object.values(LaptopCondition)}
              value={filters.condition}
              onChange={(condition) => update({ condition })}
              getLabel={(value) => t(`condition.${value}` as TKey)}
            />
            <ChipGroup
              label={t("list.ram")}
              options={RAM_VALUES}
              value={filters.ram}
              onChange={(ram) => update({ ram })}
              getLabel={(value) => `${value}GB`}
            />
            <ChipGroup
              label={t("list.storage")}
              options={STORAGE_VALUES}
              value={filters.storage}
              onChange={(storage) => update({ storage })}
              getLabel={(value) => formatStorage(value)}
            />
          </aside>

          <div className="ls-catalog__results">
            <p className="ls-catalog__count" aria-live="polite">
              {loading
                ? t("common.loading")
                : filters.page === 1 && products.length < PAGE_SIZE
                  ? t("list.results", { count: products.length })
                  : t("list.showing", { count: products.length, page: filters.page })}
            </p>

            {!loading && products.length === 0 ? (
              <div className="xl-empty">
                <p>{t("list.empty")}</p>
                <button type="button" className="xl-btn xl-btn--outline xl-btn--sm" onClick={reset}>
                  {t("list.clear")}
                </button>
              </div>
            ) : (
              <div className="ls-grid">
                {products.map((laptop: Item) => {
                  const inStock = laptop.laptopLeftCount > 0;
                  const isAdded = added.includes(laptop._id);
                  return (
                    <article key={laptop._id} className="xl-product ls-product">
                      <div className="xl-product__top">
                        <div className="xl-product__meta">
                          <span className="xl-tag">{t(`condition.${laptop.laptopCondition}` as TKey)}</span>
                          <span className="xl-mono xl-muted">{laptop.laptopBrand}</span>
                        </div>
                        <div className="xl-product__media-wrap">
                          <button
                            type="button"
                            className="xl-product__media"
                            onClick={() => navigate(`/laptops/${laptop._id}`)}
                            aria-label={t("product.view", { name: laptop.laptopName })}
                          >
                            <img onError={fallbackImage} src={resolveAssetUrl(laptop.laptopImages[0])} alt={laptop.laptopName} />
                            {!inStock && <span className="ls-soldout">{t("product.outOfStock")}</span>}
                          </button>
                          <CardActions item={laptop} className="xl-card-actions--overlay" />
                        </div>
                        <div className="xl-product__copy">
                          <h2
                            className="xl-product__name"
                            onClick={() => navigate(`/laptops/${laptop._id}`)}
                          >
                            {laptop.laptopName}
                          </h2>
                          <p className="xl-mono xl-muted">{specLine(laptop)}</p>
                        </div>
                      </div>
                      <div className="ls-product__foot">
                        <div className="ls-product__price">
                          <strong>{price(laptop.laptopPrice)}</strong>
                          {inStock && laptop.laptopLeftCount <= 5 && (
                            <span className="ls-low">{t("product.left", { count: laptop.laptopLeftCount })}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          className={`xl-btn xl-btn--sm ${isAdded ? "xl-btn--dark" : "xl-btn--red"}`}
                          disabled={!inStock}
                          onClick={() => addToCart(laptop)}
                        >
                          {isAdded ? <CheckIcon fontSize="small" /> : <AddShoppingCartIcon fontSize="small" />}
                          {!inStock ? t("product.outOfStock") : isAdded ? t("product.added") : t("product.addToCart")}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <nav className="ls-pager" aria-label="pagination">
              <button
                type="button"
                className="xl-btn xl-btn--outline xl-btn--sm"
                disabled={filters.page === 1}
                onClick={() => update({ page: filters.page - 1 })}
              >
                <ChevronLeftIcon fontSize="small" /> {t("list.prev")}
              </button>
              <span className="xl-mono">{t("list.page", { page: filters.page })}</span>
              <button
                type="button"
                className="xl-btn xl-btn--outline xl-btn--sm"
                disabled={products.length < PAGE_SIZE}
                onClick={() => update({ page: filters.page + 1 })}
              >
                {t("list.next")} <ChevronRightIcon fontSize="small" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
