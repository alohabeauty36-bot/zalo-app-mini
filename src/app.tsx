import { Routes } from "react-router-dom";
import { App as ZaloApp, Route, SnackbarProvider, useNavigate, ZMPRouter } from "zmp-ui";
import { BagBadge, CartProvider } from "./cart";
import { FavoritesProvider } from "./favorites";
import { Icon, type IconName } from "./icons";
import { MemberProvider } from "./member";
import { hasTabs, TAB_PATHS, useShownLocation } from "./motion";
import { AccountPage } from "./pages/account";
import { CartPage } from "./pages/cart";
import { CheckoutPage } from "./pages/checkout";
import { ContactPage } from "./pages/contact";
import { FavoritesPage } from "./pages/favorites";
import { OrderPage } from "./pages/order";
import { OrdersPage } from "./pages/orders";
import { PointsPage } from "./pages/points";
import { PolicyPage } from "./pages/policy";
import { ProductPage } from "./pages/product";
import { ReceiverPage } from "./pages/receiver";
import { ShopPage } from "./pages/shop";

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
  return (
    <>
      <Routes location={shown}>
        <Route path="/" element={<ShopPage />} />
        <Route path="/san-pham/:id" element={<ProductPage />} />
        <Route path="/gio-hang" element={<CartPage />} />
        <Route path="/dat-hang" element={<CheckoutPage />} />
        <Route path="/don-hang" element={<OrdersPage />} />
        <Route path="/don-hang/:code" element={<OrderPage />} />
        <Route path="/tai-khoan" element={<AccountPage />} />
        <Route path="/diem" element={<PointsPage />} />
        <Route path="/yeu-thich" element={<FavoritesPage />} />
        <Route path="/nhan-tin" element={<ContactPage />} />
        <Route path="/nguoi-nhan" element={<ReceiverPage />} />
        <Route path="/chinh-sach" element={<PolicyPage />} />
        <Route path="*" element={<ShopPage />} />
      </Routes>
      <Tabs pathname={shown.pathname} />
    </>
  );
}

// Zalo cho tối đa 4 mục ở thanh dưới.
const TABS: [string, string, IconName][] = [
  ["/", "Cửa hàng", "shop"],
  ["/gio-hang", "Giỏ hàng", "bag"],
  ["/don-hang", "Đơn hàng", "note"],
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
