import { lazy, Suspense, useCallback, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { toast, Toaster } from "sonner";
import SiteHeader from "./components/header/SiteHeader";
import HomePage from "./screens/homePage";
import Footer from "./components/footer";
import PageLoader from "./components/shop/PageLoader";

// Every page except the home page loads on demand, so the first visit downloads less.
const ItemsPage = lazy(() => import("./screens/itemsPage"));
const CheckoutPage = lazy(() => import("./screens/checkoutPage"));
const OrderCompletePage = lazy(() => import("./screens/checkoutPage/OrderComplete"));
const OrdersPage = lazy(() => import("./screens/ordersPage"));
const OrderDetailPage = lazy(() => import("./screens/orderDetail"));
const MemberPage = lazy(() => import("./screens/userPage"));
const HelpPage = lazy(() => import("./screens/helpPage"));
const NotFoundPage = lazy(() => import("./screens/notFound"));
import CompareTray from "./components/shop/CompareTray";
import useBasket from "./components/hooks/useBasket";
import AuthenticationModal from "./components/auth";
import MemberService from "./services/MemberService";
import { useGlobals } from "./components/hooks/useGlobals";
import { useShop } from "./components/shop/ShopContext";
import "../css/home.css";
import "../css/site.css";
import "../css/auth.css";

function App() {
  const {
    cartItems,
    handleAddToCart,
    handleRemoveFromCart,
    handleDeleteFromCart,
    handleDeleteAll,
  } = useBasket();

  const [signupOpen, setSignupOpen] = useState<boolean>(false);
  const [loginOpen, setLoginOpen] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const { setAuthMember } = useGlobals();
  const { t } = useShop();

  const handleSignupClose = () => setSignupOpen(false);
  const handleLoginClose = () => setLoginOpen(false);

  const handleLogoutClick = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleCloseLogout = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const handleLogoutRequest = async () => {
    try {
      await new MemberService().logout();
      toast.success(t("auth.loggedOut"));
      setAuthMember(null);
    } catch (error) {
      console.log(error);
      toast.error(t("auth.logoutFailed"));
    }
  };

  return (
    <>
      <SiteHeader
        cartItems={cartItems}
        onAdd={handleAddToCart}
        onRemove={handleRemoveFromCart}
        onDelete={handleDeleteFromCart}
        onDeleteAll={handleDeleteAll}
        setSignupOpen={setSignupOpen}
        setLoginOpen={setLoginOpen}
        anchorEl={anchorEl}
        handleLogoutClick={handleLogoutClick}
        handleCloseLogout={handleCloseLogout}
        handleLogoutRequest={handleLogoutRequest}
      />
      <Toaster position="top-right" richColors />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage onAdd={handleAddToCart} onSignup={() => setSignupOpen(true)} />} />
          <Route path="/laptops/*" element={<ItemsPage onAdd={handleAddToCart} />} />
          <Route
            path="/checkout"
            element={
              <CheckoutPage
                cartItems={cartItems}
                onClearCart={handleDeleteAll}
                onRequireLogin={() => setLoginOpen(true)}
              />
            }
          />
          <Route
            path="/checkout/complete/:orderId"
            element={<OrderCompletePage onRequireLogin={() => setLoginOpen(true)} />}
          />
          <Route
            path="/orders"
            element={
              <OrdersPage
                onRequireLogin={() => setLoginOpen(true)}
                onRequireSignup={() => setSignupOpen(true)}
              />
            }
          />
          <Route
            path="/orders/:orderId"
            element={
              <OrderDetailPage
                onRequireLogin={() => setLoginOpen(true)}
                onRequireSignup={() => setSignupOpen(true)}
              />
            }
          />
          <Route
            path="/member-page"
            element={
              <MemberPage
                onAdd={handleAddToCart}
                onRequireLogin={() => setLoginOpen(true)}
                onRequireSignup={() => setSignupOpen(true)}
              />
            }
          />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <CompareTray onAdd={handleAddToCart} />
      <Footer />
      <AuthenticationModal
        signupOpen={signupOpen}
        loginOpen={loginOpen}
        handleLoginClose={handleLoginClose}
        handleSignupClose={handleSignupClose}
      />
    </>
  );
}

export default App;
