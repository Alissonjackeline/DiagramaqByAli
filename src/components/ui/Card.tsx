import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

/** Tarjeta (sección) con título y descripción opcional */
export default function Card({ title, description, children }: Props) {
  return (
    <section className="my-[18px] rounded-[14px] border border-line bg-white p-5 shadow-[0_1px_2px_rgba(20,22,26,.04)] max-md:my-3.5 max-md:p-4">
      <h2 className="mb-0.5 text-[1.15rem] font-bold">{title}</h2>
      {description && <p className="mb-4 text-[.8rem] text-mut">{description}</p>}
      {children}
    </section>
  );
}
