import { Row } from "../../components/Row";
import type { ProductDetail } from "../../services/api";

/** Thông tin in trên nhãn. Mục nào cửa hàng chưa điền thì bỏ qua. */
export function ProductSpecs({ product }: { product?: ProductDetail }) {
  const details = (
    [
      ["Thành phần", product?.ingredients],
      ["Quy cách", product?.pack_spec],
      ["Khối lượng", product?.weight],
      ["Thương hiệu", product?.brand],
      ["Xuất xứ", product?.origin],
      ["Hạn dùng", product?.shelf_life],
      ["Nhà sản xuất", product?.maker_name],
      ["Địa chỉ sản xuất", product?.maker_address],
    ] as const
  ).filter(([, value]) => value);
  if (!details.length) return null;
  return (
    <div className="block specs arrive">
      <h2>Thông tin sản phẩm</h2>
      {details.map(([label, value]) => (
        <Row key={label} label={label}>
          {value}
        </Row>
      ))}
    </div>
  );
}
