import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface NavItem {
  id: string;
  label: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

interface Props {
  /** Zona izquierda (logo + nombre del proyecto) */
  brand: ReactNode;
  groups: NavGroup[];
  active: string;
  onSelect: (id: string) => void;
  /** Zona derecha opcional (botones de acción) */
  actions?: ReactNode;
}

const Chevron = ({ open }: { open: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={cn("transition-transform", open && "rotate-180")}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function NavBar({ brand, groups, active, onSelect, actions }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [alignRight, setAlignRight] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Si el menú se sale por la derecha de la pantalla, lo alinea al borde derecho de su botón
  useLayoutEffect(() => {
    if (!open) return;
    setAlignRight(false);
  }, [open]);
  useLayoutEffect(() => {
    if (!open || alignRight || !menuRef.current) return;
    const r = menuRef.current.getBoundingClientRect();
    if (r.right > window.innerWidth - 8) setAlignRight(true);
  }, [open, alignRight]);

  // Cierra el menú al hacer clic fuera o presionar Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 max-md:px-3">
        <div className="flex shrink-0 items-center max-md:w-full">{brand}</div>

        <nav ref={navRef} aria-label="Herramientas de análisis" className="flex flex-wrap items-center gap-1 md:flex-1 md:justify-center">
          {groups.map((g) => {
            const current = g.items.find((i) => i.id === active);
            const isOpen = open === g.id;
            return (
              <div key={g.id} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  onClick={() => setOpen(isOpen ? null : g.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-[.85rem] font-medium transition-colors",
                    current ? "bg-[#eaf1ff] text-azul" : "text-mut hover:bg-soft hover:text-ink"
                  )}
                >
                  {current ? `${g.label}: ${current.label}` : g.label}
                  <Chevron open={isOpen} />
                </button>

                {isOpen && (
                  <div
                    ref={menuRef}
                    role="menu"
                    className={cn(
                      "absolute z-40 mt-1 w-60 max-w-[calc(100vw-1.5rem)] rounded-xl border border-line bg-white p-1 shadow-lg",
                      alignRight ? "right-0" : "left-0"
                    )}
                  >
                    {g.items.map((it) => {
                      const sel = it.id === active;
                      return (
                        <button
                          key={it.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onSelect(it.id);
                            setOpen(null);
                          }}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[.85rem] font-medium",
                            sel ? "bg-[#eaf1ff] text-azul" : "text-ink hover:bg-soft"
                          )}
                        >
                          {it.label}
                          {sel && <Check />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {actions ? <div className="flex items-center gap-2">{actions}</div> : <div className="max-md:hidden md:w-[180px]" aria-hidden="true" />}
      </div>
    </header>
  );
}