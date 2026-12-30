import { useLocation, useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError } from "../../components/Notice";
import { Sheet } from "../../components/Sheet";
import { useLoad } from "../../hooks/useLoad";
import { getArticle, type Plant } from "../../services/api";
import { ArticleView } from "../news/ArticleView";
import { Cover } from "../news/Cover";

/** Bài giới thiệu từng loại cây có trong sản phẩm. Chỉ bài mục Cỏ cây: bài chữa bệnh đặt cạnh nút mua là quảng cáo thực phẩm như thuốc. */
export function ProductPlants({ plants = [] }: { plants?: Plant[] }) {
  const navigate = useNavigate();
  // Bảng đọc bài nằm trong lịch sử trang, nên nút Quay lại của điện thoại đóng bảng chứ không rời trang sản phẩm.
  const { state } = useLocation() as { state?: { plant?: number } | null };
  const open = plants.find((p) => p.id === state?.plant);
  if (!plants.length) return null;
  return (
    <section className="block plants arrive">
      <h2>Thảo mộc trong sản phẩm</h2>
      <p>Chạm vào từng loại để đọc về cây.</p>
      <div className="shelf-row">
        {plants.map((p) => (
          <button key={p.id} type="button" onClick={() => navigate(".", { state: { plant: p.id }, animate: false })}>
            <Cover image={p.image} topic="herb" />
            <b>{p.name}</b>
            {p.summary && <small>{p.summary}</small>}
          </button>
        ))}
      </div>
      {open && <PlantSheet key={open.id} plant={open} onClose={() => navigate(-1)} />}
    </section>
  );
}

function PlantSheet({ plant, onClose }: { plant: Plant; onClose: () => void }) {
  const { data, error, reload } = useLoad(() => getArticle(String(plant.id)), [plant.id], `article:${plant.id}`);
  return (
    <Sheet title={plant.name} onClose={onClose}>
      <div className="sheet-article">{data ? <ArticleView article={data} /> : error ? <LoadError error={error} onRetry={reload} /> : <Bones />}</div>
    </Sheet>
  );
}
