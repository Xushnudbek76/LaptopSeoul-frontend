import type { Dispatch } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SportsEsportsOutlinedIcon from "@mui/icons-material/SportsEsportsOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import LaptopMacOutlinedIcon from "@mui/icons-material/LaptopMacOutlined";
import ComputerOutlinedIcon from "@mui/icons-material/ComputerOutlined";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import CompanyVideo from "./CompanyVideo";
import MostPopular from "./MostPopular";
import News from "./New";
import NewLaptops from "./Newlaptops";
import ActiveUsers from "./TopUsers";
import { setNewLaptops, setTopLaptops, setTopUsers } from "./slice";
import type { Item } from "../../../lib/types/item";
import type { Member } from "../../../lib/types/member";
import ItemService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import type { CartItem } from "../../../lib/types/cart";
import { LaptopCategory } from "../../../lib/enums/item.enum";
import Hero from "./Hero";
import SeoulStores from "../../components/shop/SeoulStores";
import { useShop } from "../../components/shop/ShopContext";
import "../../../css/home.css";

interface HomePageProps {
  onAdd: (item: CartItem) => void;
  onSignup?: () => void;
}

const categories = [
  { value: LaptopCategory.GAMING, Icon: SportsEsportsOutlinedIcon },
  { value: LaptopCategory.BUSINESS, Icon: WorkOutlineIcon },
  { value: LaptopCategory.ULTRABOOK, Icon: LaptopMacOutlinedIcon },
  { value: LaptopCategory.WORKSTATION, Icon: ComputerOutlinedIcon },
  { value: LaptopCategory.BUDGET, Icon: SavingsOutlinedIcon },
];

const actionDispatch = (dispatch: Dispatch) => ({
  setTopLaptops: (data: Item[]) => dispatch(setTopLaptops(data)),
  setNewLaptops: (data: Item[]) => dispatch(setNewLaptops(data)),
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
});

export default function HomePage(props: HomePageProps) {
  const { onAdd, onSignup } = props;
  const navigate = useNavigate();
  const { t } = useShop();
  const { setTopLaptops, setNewLaptops, setTopUsers } = actionDispatch(useDispatch());

  useEffect(() => {
    const item = new ItemService();
    item
      .getItems({ page: 1, limit: 3, order: "laptopViews" })
      .then((data) => setTopLaptops(data))
      .catch((err) => console.log(err));

    item
      .getItems({ page: 1, limit: 4, order: "createdAt" })
      .then((data) => setNewLaptops(data))
      .catch((err) => console.log(err));

    const member = new MemberService();
    member
      .getTopUsers()
      .then((data) => setTopUsers(data))
      .catch((err) => console.log(err));
  }, [setNewLaptops, setTopLaptops, setTopUsers]);

  return (
    <main className="xl-home">
      <Hero onSignup={onSignup} />
      <section aria-label={t("home.categories")} className="xl-categories">
        <div className="xl-container xl-categories__grid">
          {categories.map(({ value, Icon }) => (
            <button
              key={value}
              type="button"
              className="xl-categories__item"
              onClick={() => navigate(`/laptops?category=${value}`)}
            >
              <Icon className="xl-categories__icon" aria-hidden="true" />
              <span>{t(`category.${value}`)}</span>
            </button>
          ))}
        </div>
      </section>

      <MostPopular handleAddToCart={onAdd} />
      <NewLaptops handleAddToCart={onAdd} />
      <CompanyVideo />
      <ActiveUsers />
      <SeoulStores />
      <News />
    </main>
  );
}
