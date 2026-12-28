import { useSnackbar } from "zmp-ui";
import { copyText } from "../utils/copyText";
import { Icon } from "./Icon";

/** Nút chép. label: tên thứ được chép, để báo cho khách. */
export function CopyButton({ label, value }: { label: string; value: string }) {
  const { openSnackbar } = useSnackbar();
  const copy = async () => {
    const ok = await copyText(value);
    openSnackbar(ok ? { type: "success", text: `Đã chép ${label}` } : { type: "error", text: `Không chép được. ${value}` });
  };
  return (
    <button type="button" className="icon-btn" aria-label={`Chép ${label}`} onClick={copy}>
      <Icon name="copy" size={20} />
    </button>
  );
}
