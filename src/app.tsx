import { useEffect } from "react";
import { Routes } from "react-router-dom";
import { App as ZaloApp, Route, SnackbarProvider, useNavigate, ZMPRouter } from "zmp-ui";
import { Icon, type IconName } from "./components/Icon";
import { hasTabs, TAB_PATHS, useShownLocation } from "./components/motion";
import { ReceiverPage } from "./features/address/ReceiverPage";
import { CartPage } from "./features/cart/CartPage";
import { BagBadge, CartProvider } from "./features/cart/CartProvider";
import { CheckoutPage } from "./features/checkout/CheckoutPage";
import { FavoritesPage } from "./features/favorites/FavoritesPage";
import { FavoritesProvider } from "./features/favorites/FavoritesProvider";
import { AccountPage } from "./features/member/AccountPage";
import { MemberProvider } from "./features/member/MemberProvider";
import { ArticlePage } from "./features/news/ArticlePage";
import { NewsPage } from "./features/news/NewsPage";
import { OrderPage } from "./features/orders/OrderPage";
import { OrdersPage } from "./features/orders/OrdersPage";
import { PointsPage } from "./features/points/PointsPage";
import { ProductPage } from "./features/product/ProductPage";
import { keepInviter } from "./features/promotions/referral";
import { ReferralPage } from "./features/promotions/ReferralPage";
import { WheelPage } from "./features/promotions/WheelPage";
import { MyReviewsPage } from "./features/reviews/MyReviewsPage";
import { ReviewsPage } from "./features/reviews/ReviewsPage";
import { WriteReviewPage } from "./features/reviews/WriteReviewPage";
import { CategoryPage } from "./features/shop/CategoryPage";
import { ShopPage } from "./features/shop/ShopPage";
import { ContactPage } from "./features/store/ContactPage";
import { PolicyDetailPage } from "./features/store/PolicyDetailPage";
import { PolicyPage } from "./features/store/PolicyPage";

export function App() {
  return (
    <ZaloApp theme="light">
      <SnackbarProvider>
        <MemberProvider>
          <CartProvider>
            <FavoritesProvider>
              <ZMPRouter>
                <Stage />
              </ZMPRouter>
            </FavoritesProvider>
          </CartProvider>
        </MemberProvider>
      </SnackbarProvider>
    </ZaloApp>
  );
}

function Stage() {
  const shown = useShownLocation();
  useEffect(() => keepInviter(shown.search), [shown.search]);
  return (
    <>
      <Routes location={shown}>
        <Route path="/" element={<ShopPage />} />
        <Route path="/danh-muc" element={<CategoryPage />} />
        <Route path="/san-pham/:id" element={<ProductPage />} />
        <Route path="/gio-hang" element={<CartPage />} />
        <Route path="/dat-hang" element={<CheckoutPage />} />
        <Route path="/don-hang" element={<OrdersPage />} />
        <Route path="/don-hang/:code" element={<OrderPage />} />
        <Route path="/tai-khoan" element={<AccountPage />} />
        <Route path="/diem" element={<PointsPage />} />
        <Route path="/vong-quay" element={<WheelPage />} />
        <Route path="/gioi-thieu" element={<ReferralPage />} />
        <Route path="/danh-gia" element={<MyReviewsPage />} />
        <Route path="/danh-gia/:id" element={<ReviewsPage />} />
        <Route path="/viet-danh-gia/:id" element={<WriteReviewPage />} />
        <Route path="/yeu-thich" element={<FavoritesPage />} />
        <Route path="/tin-tuc" element={<NewsPage />} />
        <Route path="/tin-tuc/:id" element={<ArticlePage />} />
        <Route path="/nhan-tin" element={<ContactPage />} />
        <Route path="/nguoi-nhan" element={<ReceiverPage />} />
        <Route path="/chinh-sach" element={<PolicyPage />} />
        <Route path="/chinh-sach/:id" element={<PolicyDetailPage />} />
        <Route path="*" element={<ShopPage />} />
      </Routes>
      <Tabs pathname={shown.pathname} />
    </>
  );
}

// Zalo cho tối đa 4 mục ở thanh dưới.
const TABS: [string, string, IconName][] = [
  ["/", "Trang chủ", "home"],
  ["/danh-muc", "Danh mục", "grid"],
  ["/gio-hang", "Giỏ hàng", "cart"],
  ["/tai-khoan", "Tài khoản", "user"],
];

function Tabs({ pathname }: { pathname: string }) {
  const navigate = useNavigate();
  if (!hasTabs(pathname)) return null;
  const onTab = TAB_PATHS.includes(pathname);
  return (
    <nav className="tabs" aria-label="Mục chính">
      {TABS.map(([path, name, icon]) => (
        <button key={path} type="button" aria-current={path === (onTab ? pathname : "/") ? "page" : undefined} onClick={() => navigate(path, { replace: onTab || path === "/", animate: false })}>
          <span className="tab-icon" data-bag={path === "/gio-hang" || undefined}>
            <Icon name={icon} />
            {path === "/gio-hang" && <BagBadge />}
          </span>
          {name}
        </button>
      ))}
    </nav>
  );
}
