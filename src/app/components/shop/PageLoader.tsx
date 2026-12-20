import { CircularProgress } from "@mui/material";
import { useShop } from "./ShopContext";

/** Shown while a page's code is downloading. */
export default function PageLoader() {
  const { t } = useShop();
  return (
    <main className="ls-page ls-page--center" aria-busy="true">
      <CircularProgress aria-label={t("common.loading")} />
    </main>
  );
}
