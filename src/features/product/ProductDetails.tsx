import { useState } from "react";
import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { Loading } from "../../components/Loading";
import { Screen } from "../../components/Screen";
import { Stepper } from "../../components/Stepper";
import { useChat } from "../../hooks/useChat";
import type { ProductCard, ProductDetail } from "../../services/api";
import { MAX_QUANTITY } from "../cart/CartProvider";
import { openLine } from "../shop/useShopView";
import { lineClass, lineOf, pick, saleEnds } from "./catalog";
import { Description } from "./Description";
import { Gallery } from "./Gallery";
import { Price } from "./Price";
import { ProductSpecs } from "./ProductSpecs";
import { useAddToCart } from "./useAddToCart";
import { VariantPicker } from "./VariantPicker";

/** Trang một sản phẩm. full trống là mới có tên, ảnh, giá từ trang chủ, phần còn lại đang tải. */
export function ProductDetails({ card: p, full }: { card: ProductCard; full?: ProductDetail }) {
  const navigate = useNavigate();
  const chat = useChat();
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const [variantId, setVariantId] = useState<number>();
  const chosen = pick(p, variantId) ?? pick(p)!; // loại vừa bị xóa thì về loại mặc định
  const line = lineOf(p);

  return (
    <Screen
      title="Sản phẩm"
      back
      tabs
      footer={
        chosen.in_stock ? (
          <>
            <Stepper value={quantity} max={MAX_QUANTITY} onChange={setQuantity} />
            <button type="button" className="btn grow" onClick={(e) => addToCart(p.id, e.currentTarget, quantity, chosen.variant_id) && setQuantity(1)}>
              Thêm vào giỏ
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn second grow"
            onClick={() => {
              openLine(line);
              navigate("/", { replace: true });
            }}
          >
            Xem món khác cùng kệ
          </button>
        )
      }
    >
      <div className={lineClass(line)}>
        <Gallery product={p} images={full?.images.length ? full.images : [p.image]} />
        <div className="product-head">
          <span className="line-name">{line}</span>
          <h2>{p.name}</h2>
          <Price of={chosen} />
          {chosen.in_stock && saleEnds(chosen) && <span className="ends">Giá giảm: {saleEnds(chosen).toLowerCase()}</span>}
          <VariantPicker product={p} chosen={chosen.variant_id} onPick={setVariantId} />
          {!p.in_stock && <span className="error">Tạm hết hàng, bạn xem món khác cùng kệ nhé.</span>}
        </div>
      </div>
      <div className="stack">
        {!full && <Loading />}
        {full?.description && <Description text={full.description} />}
        <ProductSpecs product={full} />
        <button type="button" className="btn second" onClick={() => chat(`Mình muốn hỏi về ${chosen.name}.`)}>
          <Icon name="chat" size={20} /> Nhắn cửa hàng về món này
        </button>
      </div>
    </Screen>
  );
}
