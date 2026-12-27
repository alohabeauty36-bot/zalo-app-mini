import { useState } from "react";
import { useNavigate, useParams } from "zmp-ui";
import { getProduct, type ProductDetail } from "../api";
import { MAX_QUANTITY } from "../cart";
import { lineClass, lineOf } from "../catalog";
import { Heart } from "../favorites";
import { Icon } from "../icons";
import { useAddToCart } from "../tile";
import { Loading, LoadError, money, Photo, Row, Screen, Stepper, useChat, useLoad, useSlides } from "../ui";
import { openLine } from "./shop";

export function ProductPage() {
  const { id = "" } = useParams();
  const { data, error, reload } = useLoad(() => getProduct(encodeURIComponent(id)), [id]);
  if (data) return <Detail key={data.id} product={data} />;
  return (
    <Screen title="Sản phẩm" back>
      {error ? <LoadError error={error} onRetry={reload} /> : <Loading />}
    </Screen>
  );
}

function Detail({ product: p }: { product: ProductDetail }) {
  const navigate = useNavigate();
  const chat = useChat();
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const { track, index, onScroll, show } = useSlides();
  const images = p.images.length ? p.images : [p.image];
  const line = lineOf(p);
  const details = (
    [
      ["Thành phần", p.ingredients],
      ["Quy cách", p.pack_spec],
      ["Khối lượng", p.weight],
      ["Thương hiệu", p.brand],
      ["Xuất xứ", p.origin],
      ["Hạn dùng", p.shelf_life],
      ["Nhà sản xuất", p.maker_name],
      ["Địa chỉ sản xuất", p.maker_address],
    ] as const
  ).filter(([, value]) => value);

  return (
    <Screen
      title="Sản phẩm"
      back
      footer={
        p.in_stock ? (
          <>
            <Stepper value={quantity} max={MAX_QUANTITY} onChange={setQuantity} />
            <button type="button" className="btn grow" onClick={() => addToCart(p.id, quantity) && setQuantity(1)}>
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
        <div className="gallery">
          <div className="gallery-track" ref={track} onScroll={onScroll}>
            {images.map((src, i) => (
              <Photo key={i} src={src} alt={i ? "" : p.name} />
            ))}
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, i) => (
                <button key={i} type="button" aria-label={`Xem ảnh ${i + 1}`} aria-current={i === index} onClick={() => show(i)}>
                  <Photo src={src} />
                </button>
              ))}
            </div>
          )}
          <Heart id={p.id} name={p.name} />
        </div>
        <div className="product-head">
          <span className="line-name">{line}</span>
          <h2>{p.name}</h2>
          <b className="price">{money(p.price)}</b>
          {!p.in_stock && <span className="error">Tạm hết hàng, bạn xem món khác cùng kệ nhé.</span>}
        </div>
      </div>
      <div className="stack">
        {p.description && <div className="card prose">{p.description}</div>}
        {details.length > 0 && (
          <div className="card specs">
            <h2>Trên nhãn ghi gì</h2>
            {details.map(([label, value]) => (
              <Row key={label} label={label}>
                {value}
              </Row>
            ))}
          </div>
        )}
        <button type="button" className="btn second" onClick={() => chat(`Mình muốn hỏi về ${p.name}.`)}>
          <Icon name="chat" size={20} /> Nhắn cửa hàng về món này
        </button>
      </div>
    </Screen>
  );
}
