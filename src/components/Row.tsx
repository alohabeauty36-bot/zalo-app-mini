import type { ReactNode } from "react";

export const Row = ({ label, children, className = "" }: { label: ReactNode; children: ReactNode; className?: string }) => (
  <div className={`row ${className}`}>
    <span>{label}</span>
    <span>{children}</span>
  </div>
);
