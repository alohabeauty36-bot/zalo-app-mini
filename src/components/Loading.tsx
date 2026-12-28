export const Loading = () => (
  <div className="loading" role="status">
    <i />
    Đang tải
  </div>
);

/** Khung xám giữ chỗ trong lúc tải danh sách, để nội dung thật thay vào không làm nhảy trang. */
export const Bones = ({ rows = 3 }: { rows?: number }) => (
  <div className="stack bones" role="status" aria-label="Đang tải">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="card">
        <i />
        <span>
          <i />
          <i />
        </span>
      </div>
    ))}
  </div>
);
