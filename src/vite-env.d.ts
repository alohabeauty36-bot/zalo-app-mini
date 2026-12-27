interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_DON_VI: string;
  readonly VITE_DIA_CHI: string;
  readonly VITE_OA_ID: string;
  /** Chỉ có khi chạy thử trên máy bằng chay-local.bat. */
  readonly VITE_ACCESS_TOKEN_THU: string;
  readonly VITE_CHUYEN_KHOAN?: string;
}
