interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_DON_VI: string;
  readonly VITE_DIA_CHI: string;
  readonly VITE_OA_ID: string;
  /** Hiện ở màn hình Chính sách. Luật buộc công khai: mã số thuế; doanh nghiệp thêm số, ngày, nơi cấp đăng ký và người đại diện. */
  readonly VITE_MA_SO_THUE?: string;
  readonly VITE_DAI_DIEN?: string;
  readonly VITE_EMAIL?: string;
  /** Chỉ có khi chạy thử trên máy bằng chay-local.bat. */
  readonly VITE_ACCESS_TOKEN_THU: string;
  readonly VITE_CHUYEN_KHOAN?: string;
}
