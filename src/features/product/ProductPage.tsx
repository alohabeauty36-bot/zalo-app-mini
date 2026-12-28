import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { Bones, Loading } from "../../components/Loading";
import { LoadError } from "../../components/Notice";
import { Photo } from "../../components/Photo";
import { Row } from "../../components/Row";
import { Screen } from "../../components/Screen";
import { Stepper } from "../../components/Stepper";
import { useChat } from "../../hooks/useChat";
import { useLoad } from "../../hooks/useLoad";
import { useSlides } from "../../hooks/useSlides";
import { getProduct, type ProductCard, type ProductDetail } from "../../services/api";
import { money } from "../../utils/format";
import { MAX_QUANTITY } from "../cart/CartProvider";
import { Heart } from "../favorites/FavoritesProvider";
import { openLine } from "../shop/ShopPage";
import { cardOf, lineClass, lineOf, pick, saleEnds } from "./catalog";
import { Price } from "./Price";
import { useAddToCart } from "./ProductTile";
import { useShare } from "./useShare";

export function ProductPage() {
  const { id = "" } = useParams();
  const { data, error, reload } = useLoad(() => getProduct(encodeURIComponent(id)), [id], `product:${id}`);
  // Mở từ trang chủ thì đã biết tên, ảnh, giá: hiện ngay, phần mô tả tới sau.
  const card = data ?? (error ? undefined : cardOf(id));
  if (card) return <Detail key={id} card={card} full={data} />;
  return (
    <Screen title="Sản phẩm" back tabs>
      {error ? <LoadError error={error} onRetry={reload} /> : <Bones />}
    </Screen>
  );
}

function Detail({ card: p, full }: { card: ProductCard; full?: ProductDetail }) {
  const navigate = useNavigate();
  const chat = useChat();
  const share = useShare();
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const [variantId, setVariantId] = useState<number>();
  const chosen = pick(p, variantId) ?? pick(p)!; // loại vừa bị xóa thì về loại mặc định
  const { track, index, onScroll, show } = useSlides();
  const images = full?.images.length ? full.images : [p.image];
  const line = lineOf(p);
  const details = (
    [
      ["Thành phần", full?.ingredients],
      ["Quy cách", full?.pack_spec],
      ["Khối lượng", full?.weight],
      ["Thương hiệu", full?.brand],
      ["Xuất xứ", full?.origin],
      ["Hạn dùng", full?.shelf_life],
      ["Nhà sản xuất", full?.maker_name],
      ["Địa chỉ sản xuất", full?.maker_address],
    ] as const
  ).filter(([, value]) => value);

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
        <div className="gallery" data-photo={p.id}>
          <div className="gallery-track" ref={track} onScroll={onScroll}>
            {images.map((src, i) => (
              <Photo key={i} src={src} alt={i ? "" : p.name} before={i ? undefined : cardOf(p.id)?.image} />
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
          <button type="button" className="heart share" aria-label={`Chia sẻ ${p.name}`} onClick={() => share(p)}>
            <span>
              <Icon name="share" size={20} />
            </span>
          </button>
        </div>
        <div className="product-head">
          <span className="line-name">{line}</span>
          <h2>{p.name}</h2>
          <Price of={chosen} />
          {chosen.in_stock && saleEnds(chosen) && <span className="ends">Giá giảm: {saleEnds(chosen).toLowerCase()}</span>}
          {!!p.variants?.length && (
            <div className="variants" role="group" aria-label={p.variant_name || "Phân loại"}>
              <span>{p.variant_name || "Phân loại"}</span>
              {p.variants.map((v) => (
                <button key={v.id} type="button" aria-pressed={v.id === chosen.variant_id} disabled={!v.in_stock} onClick={() => setVariantId(v.id)}>
                  <b>{v.name}</b>
                  <small>{v.in_stock ? money(v.price) : "Hết hàng"}</small>
                </button>
              ))}
            </div>
          )}
          {!p.in_stock && <span className="error">Tạm hết hàng, bạn xem món khác cùng kệ nhé.</span>}
        </div>
      </div>
      <div className="stack">
        {!full && <Loading />}
        {full?.description && <Description text={full.description} />}
        {details.length > 0 && (
          <div className="card specs arrive">
            <h2>Trên nhãn ghi gì</h2>
            {details.map(([label, value]) => (
              <Row key={label} label={label}>
                {value}
              </Row>
            ))}
          </div>
        )}
        <button type="button" className="btn second" onClick={() => chat(`Mình muốn hỏi về ${chosen.name}.`)}>
          <Icon name="chat" size={20} /> Nhắn cửa hàng về món này
        </button>
      </div>
    </Screen>
  );
}

/** Mô tả dài thì chỉ hiện vài dòng đầu, khách bấm Xem thêm mới mở hết. */
function Description({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const p = box.current!.firstElementChild!;
    if (open) return;
    const check = () => setLong(p.scrollHeight > p.clientHeight + 2);
    check();
    const watch = new ResizeObserver(check); // xoay máy hoặc font tải xong thì số dòng đổi
    watch.observe(p);
    return () => watch.disconnect();
  }, [text, open]);
  const toggle = () => {
    setOpen(!open);
    // Đang đọc ở cuối mà thu gọn thì đưa khách về đầu phần mô tả.
    if (open) requestAnimationFrame(() => box.current?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <div className="card about arrive" ref={box}>
      <p className={`prose${open ? "" : " short"}${long && !open ? " faded" : ""}`}>{text}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={toggle}>
          {open ? "Thu gọn" : "Xem thêm"} <Icon name="right" size={16} />
        </button>
      )}
    </div>
  );
}
