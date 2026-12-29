import { Icon } from "../../components/Icon";
import { Photo } from "../../components/Photo";
import { useSlides } from "../../hooks/useSlides";
import type { ProductCard } from "../../services/api";
import { Heart } from "../favorites/Heart";
import { cardOf } from "./catalog";
import { useShare } from "./useShare";

/** Ảnh sản phẩm vuốt ngang, kèm nút yêu thích và chia sẻ. */
export function Gallery({ product: p, images }: { product: ProductCard; images: string[] }) {
  const share = useShare();
  const { track, index, onScroll } = useSlides();
  return (
    <div className="gallery" data-photo={p.id}>
      <div className="gallery-track" ref={track} onScroll={onScroll}>
        {images.map((src, i) => (
          <Photo key={i} src={src} alt={i ? `${p.name}, ảnh ${i + 1}` : p.name} before={i ? undefined : cardOf(p.id)?.image} />
        ))}
      </div>
      {images.length > 1 && (
        <span className="page-no" aria-label={`Ảnh ${index + 1} trên ${images.length}`}>
          {index + 1}/{images.length}
        </span>
      )}
      <Heart id={p.id} name={p.name} />
      <button type="button" className="heart share" aria-label={`Chia sẻ ${p.name}`} onClick={() => share(p)}>
        <span>
          <Icon name="share" size={20} />
        </span>
      </button>
    </div>
  );
}
