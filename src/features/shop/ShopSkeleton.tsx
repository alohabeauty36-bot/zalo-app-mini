/** Khung xám của trang chủ khi đang tải lần đầu. */
export const ShopSkeleton = () => (
  <div className="skeleton" role="status" aria-label="Đang tải sản phẩm">
    <i className="bone-banner" />
    {[1, 2].map((n) => (
      <div key={n}>
        <i className="bone-title" />
        <div className="bone-row">
          <i />
          <i />
          <i />
        </div>
      </div>
    ))}
  </div>
);
