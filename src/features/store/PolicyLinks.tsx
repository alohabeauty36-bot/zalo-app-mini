import { useNavigate } from "zmp-ui";
import { MenuRow } from "../../components/MenuRow";
import { policies } from "./policies";

/** Danh sách các chính sách, bấm để đọc từng cái. Luật buộc có ở màn hình chính nên Trang chủ cũng dùng. */
export function PolicyLinks() {
  const navigate = useNavigate();
  return (
    <>
      {policies().map((p) => (
        <MenuRow key={p.id} icon={p.icon} name={p.name} about={p.about} onClick={() => navigate(`/chinh-sach/${p.id}`)} />
      ))}
    </>
  );
}
