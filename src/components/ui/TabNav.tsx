import { cn } from "../../lib/cn";

interface Tab {
  id: string;
  label: string;
}

interface Props {
  tabs: Tab[];
  active: string;
  onSelect: (id: string) => void;
}

export default function TabNav({ tabs, active, onSelect }: Props) {
  return (
    <nav aria-label="Secciones" className="sticky top-0 z-[5] mb-1 flex gap-1.5 overflow-x-auto border-b border-line bg-fondo py-2">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className={cn(
            "flex-none cursor-pointer whitespace-nowrap rounded-full border px-[13px] py-[7px] text-[.8rem] font-semibold",
            active === id ? "border-azul bg-[#f1eaff] text-azul" : "border-borde bg-white text-mut"
          )}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
