import { useParams } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { getProduct } from "../../services/api";
import { cardOf } from "./catalog";
import { ProductDetails } from "./ProductDetails";

export function ProductPage() {
  const { id = "" } = useParams();
  const { data, error, reload } = useLoad(() => getProduct(encodeURIComponent(id)), [id], `product:${id}`);
  // Mở từ trang chủ thì đã biết tên, ảnh, giá: hiện ngay, phần mô tả tới sau.
  const card = data ?? (error ? undefined : cardOf(id));
  if (card) return <ProductDetails key={id} card={card} full={data} />;
  return (
    <Screen title="Sản phẩm" back tabs>
      {error ? <LoadError error={error} onRetry={reload} /> : <Bones />}
    </Screen>
  );
}
