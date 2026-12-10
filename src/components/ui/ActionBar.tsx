import type { ReactNode } from "react";

export default function ActionBar({ children }: { children: ReactNode }) {
  return <div className="mt-3.5 flex flex-wrap gap-2.5">{children}</div>;
}
