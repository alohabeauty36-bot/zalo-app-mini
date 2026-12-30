import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { Loading } from "../../components/Loading";
import { Screen } from "../../components/Screen";
import { Stepper } from "../../components/Stepper";
import { useChat } from "../../hooks/useChat";
import type { ProductCard, ProductDetail } from "../../services/api";
import { MAX_QUANTITY, useCart } from "../cart/CartProvider";
import { ProductReviews } from "../reviews/ProductReviews";
import { openLine } from "../shop/useShopView";
import { lineOf, pick, saleEnds, saleOff, saleSoon, soldText } from "./catalog";
import { Countdown } from "./Countdown";
import { Description } from "./Description";
import { Gallery } from "./Gallery";
import { Price } from "./Price";
import { ProductPlants } from "./ProductPlants";
import { ProductSpecs } from "./ProductSpecs";
import { useAddToCart } from "./useAddToCart";
import { VariantPicker } from "./VariantPicker";

/** Trang một sản phẩm. full trống là mới có tên, ảnh, giá từ trang chủ, phần còn lại đang tải. */
export function ProductDetails({ card: p, full }: { card: ProductCard; full?: ProductDetail }) {
  const navigate = useNavigate();
  const chat = useChat();
  const { openSnackbar } = useSnackbar();
  const { buy } = useCart();
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const [variantId, setVariantId] = useState<number>();
  const chosen = pick(p, variantId) ?? pick(p)!; // loại vừa bị xóa thì về loại mặc định
  const soon = saleSoon(chosen);
  const off = saleOff(chosen);
  const buyNow = () => {
    const problem = buy({ product_id: p.id, variant_id: chosen.variant_id, quantity });
    if (problem) openSnackbar({ type: "warning", text: problem });
    else navigate("/dat-hang");
  };

  return (
    <Screen
      title={p.name}
      back
      tabs
      over
      footer={
        <>
          <button type="button" className="chat-btn" onClick={() => chat(`Mình muốn hỏi về ${chosen.name}.`)}>
            <Icon name="chat" size={23} /> Chat
          </button>
          {chosen.in_stock ? (
            <>
              <button type="button" className="btn second grow" onClick={(e) => addToCart(p.id, e.currentTarget, quantity, chosen.variant_id) && setQuantity(1)}>
                Thêm vào giỏ
              </button>
              <button type="button" className="btn grow" onClick={buyNow}>
                Mua ngay
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn second grow"
              onClick={() => {
                openLine(lineOf(p));
                navigate("/danh-muc", { replace: true });
              }}
            >
              Xem món cùng danh mục
            </button>
          )}
        </>
      }
    >
      <Gallery product={p} images={full?.images.length ? full.images : [p.image]} />
      <div className="product-head">
        {chosen.in_stock && soon && (
          <div className="flash-bar">
            <strong>Flash Sale</strong>
            <span>Kết thúc sau</span>
            <Countdown until={soon} />
          </div>
        )}
        <div className="block">
          <div className="big-price">
            <Price of={chosen} />
            {off > 0 && <span className="sale">-{off}%</span>}
          </div>
          <h2 className="product-name">{p.name}</h2>
          {(soldText(p) || !!chosen.left) && (
            <span className="stock-line">
              {soldText(p) && <small>{soldText(p)}</small>}
              {!!chosen.left && <b>Chỉ còn {chosen.left}</b>}
            </span>
          )}
          {chosen.in_stock && !soon && saleEnds(chosen) && <span className="ends">Giá giảm: {saleEnds(chosen).toLowerCase()}</span>}
          {!p.in_stock && <span className="error">Tạm hết hàng, bạn xem món khác cùng danh mục nhé.</span>}
        </div>
      </div>
      {chosen.in_stock && (
        <div className="block options">
          <VariantPicker product={p} chosen={chosen.variant_id} onPick={setVariantId} />
          <div className="quantity">
            <h2>Số lượng</h2>
            <Stepper value={quantity} max={MAX_QUANTITY} onChange={setQuantity} />
          </div>
        </div>
      )}
      {!full && <Loading />}
      {full?.description && <Description text={full.description} />}
      <ProductSpecs product={full} />
      <ProductPlants plants={full?.plants} />
      <ProductReviews product={p} />
    </Screen>
  );
}
