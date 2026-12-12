import type { ReactNode } from "react";

type IslaPanelProps = {
  children: ReactNode;
  className?: string;
};

export function IslaPanel({ children, className = "" }: IslaPanelProps) {
  return (
    <section className={`dm-island flex flex-col min-h-0 ${className}`}>
      {children}
    </section>
  );
}
