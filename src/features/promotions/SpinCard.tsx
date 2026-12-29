import { useNavigate } from "zmp-ui";

/** Đơn vừa giao xong còn một lượt quay. */
export function SpinCard() {
  const navigate = useNavigate();
  return (
    <div className="card">
      <h2>Đơn này được quay một lượt</h2>
      <p className="hint">Lượt nào cũng trúng mã giảm giá cho đơn sau.</p>
      <button type="button" className="btn" onClick={() => navigate("/vong-quay")}>
        Quay ngay
      </button>
    </div>
  );
}
