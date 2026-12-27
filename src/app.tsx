import { Routes } from "react-router-dom";
import { App as ZaloApp, Route, SnackbarProvider, useLocation, useNavigate, ZMPRouter } from "zmp-ui";
import { CartProvider, useCart } from "./cart";
import { FavoritesProvider } from "./favorites";
import { Icon, type IconName } from "./icons";
import { MemberProvider } from "./member";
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
                <Routes>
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
                <Tabs />
              </ZMPRouter>
            </FavoritesProvider>
          </CartProvider>
        </MemberProvider>
      </SnackbarProvider>
    </ZaloApp>
  );
}

// Zalo cho tối đa 4 mục ở thanh dưới.
const TABS: [string, string, IconName][] = [
  ["/", "Cửa hàng", "shop"],
  ["/gio-hang", "Giỏ hàng", "bag"],
  ["/don-hang", "Đơn hàng", "note"],
  ["/tai-khoan", "Tài khoản", "user"],
];

function Tabs() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { items } = useCart();
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  if (!TABS.some(([path]) => path === pathname)) return null;
  return (
    <nav className="tabs" aria-label="Mục chính">
      {TABS.map(([path, name, icon]) => (
        <button key={path} type="button" aria-current={path === pathname ? "page" : undefined} onClick={() => navigate(path, { replace: true, animate: false })}>
          <Icon name={icon} />
          {name}
          {path === "/gio-hang" && count > 0 && <b className="badge">{count > 99 ? "99+" : count}</b>}
        </button>
      ))}
    </nav>
  );
}
