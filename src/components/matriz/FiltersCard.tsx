import { NIVELES, TIPOS } from "../../lib/risk";
import type { RiskFilters } from "../../lib/risk";
import { cn } from "../../lib/cn";
import Card from "../ui/Card";
import { FieldGrid, Input, Label, Select } from "../ui/Field";

interface Props {
  filters: RiskFilters;
  onQuery: (q: string) => void;
  onTipo: (t: string) => void;
  onToggleNivel: (k: number) => void;
}

export default function FiltersCard({ filters, onQuery, onTipo, onToggleNivel }: Props) {
  return (
    <Card title="Filtros" description="Busca por texto o tipo, y activa los niveles que quieres ver en la tabla.">
      <FieldGrid>
        <div>
          <Label htmlFor="q">Búsqueda rápida</Label>
          <Input id="q" placeholder="Buscar riesgo o control…" value={filters.q} onChange={(e) => onQuery(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="ft">Tipo de riesgo</Label>
          <Select id="ft" value={filters.tipo} onChange={(e) => onTipo(e.target.value)}>
            <option value="">Todos</option>
            {TIPOS.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </div>
      </FieldGrid>
      <Label className="mt-3.5">Niveles visibles</Label>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => onToggleNivel(k)}
            className={cn(
              "cursor-pointer rounded-full border px-3 py-1.5 text-[.78rem] font-semibold",
              filters.niveles[k]
                ? "border-azul bg-[#f1eaff] text-azul after:content-['_×']"
                : "border-borde bg-white text-mut"
            )}
          >
            {NIVELES[k]}
          </button>
        ))}
      </div>
    </Card>
  );
}
