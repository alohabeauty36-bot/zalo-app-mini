import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { CopyButton } from "../../components/CopyButton";
import type { Order } from "../../services/api";
import { money } from "../../utils/format";

/** Mã QR và thông tin chuyển khoản. */
export function BankTransfer({ bank, total }: { bank: NonNullable<Order["bank"]>; total: number }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(bank.qr, { width: 480, margin: 2 }).then(setQr, () => setQr(""));
  }, [bank.qr]);

  const lines: [string, string, string][] = [
    ["Số tài khoản", bank.account_no, bank.account_no],
    ["Số tiền", String(total), money(total)],
    ["Nội dung", bank.content, bank.content],
  ];
  return (
    <div className="card bank">
      <h2>Quét mã để chuyển khoản</h2>
      {qr && <img src={qr} alt={`Mã QR chuyển ${money(total)} vào tài khoản ${bank.account_no}`} />}
      <div className="center">
        <strong>{money(total)}</strong>
        <small>
          {bank.bank}, {bank.account_name}
        </small>
      </div>
      <div>
        {lines.map(([label, value, shown]) => (
          <div key={label} className="copy-row">
            <span>{label}</span>
            <b>{shown}</b>
            <CopyButton label={label.toLowerCase()} value={value} />
          </div>
        ))}
      </div>
      <p className="tip">
        Ghi đúng nội dung <b>{bank.content}</b> để cửa hàng nhận ra tiền của bạn.
      </p>
    </div>
  );
}
