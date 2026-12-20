import { Route, Routes } from "react-router-dom";
import ChosenLaptop from "./ChosenLaptop";
import LaptopList from "./LaptopList";
import SeoulStores from "../../components/shop/SeoulStores";
import type { CartItem } from "../../../lib/types/cart";

interface ItemsPageProps {
  onAdd: (item: CartItem) => void;
}

export default function ItemsPage({ onAdd }: ItemsPageProps) {
  return (
    <main className="ls-page ls-page--catalog">
      <Routes>
        <Route path=":laptopId" element={<ChosenLaptop handleAddToCart={onAdd} />} />
        <Route
          index
          element={
            <>
              <LaptopList handleAddToCart={onAdd} />
              <SeoulStores />
            </>
          }
        />
      </Routes>
    </main>
  );
}
