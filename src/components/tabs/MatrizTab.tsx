import { useState } from "react";
import type { Riesgo } from "../../types";
import { countByLevel, filterRisks, nid } from "../../lib/risk";
import { barsCanvas, heatCanvas } from "../../lib/charts";
import { useConfirm } from "../../hooks/useConfirm";
import { useRiskFilters } from "../../hooks/useRiskFilters";
import ActionBar from "../ui/ActionBar";
import Button from "../ui/Button";
import Card from "../ui/Card";
import ImageButtons, { fileName } from "../ui/ImageButtons";
import BarsChart from "../matriz/BarsChart";
import FiltersCard from "../matriz/FiltersCard";
import HeatMap from "../matriz/HeatMap";
import LevelSummary from "../matriz/LevelSummary";
import RisksTable from "../matriz/RisksTable";

interface Props {
  nombre: string;
  R: Riesgo[];
  setR: (fn: (prev: Riesgo[]) => Riesgo[]) => void;
}

export default function MatrizTab({ nombre, R, setR }: Props) {
  const { filters, setQ, setTipo, toggleNivel, reset } = useRiskFilters();
  const { armed, confirm } = useConfirm();
  const [newId, setNewId] = useState<string | null>(null);

  const update = (id: string, patch: Partial<Riesgo>) =>
    setR((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const remove = (id: string) => setR((prev) => prev.filter((r) => r.id !== id));

  const add = () => {
    const x: Riesgo = { id: nid(), t: "Otro", r: "", p: 1, i: 1, m: "Prevención", c: "", ord: Date.now() };
    setNewId(x.id);
    setR((prev) => [...prev, x]);
    reset();
  };

  const clearAll = () => confirm(() => setR(() => []));

  return (
    <>
      <FiltersCard filters={filters} onQuery={setQ} onTipo={setTipo} onToggleNivel={toggleNivel} />

      <Card
        title="Matriz de riesgos"
        description="Riesgo = Probabilidad × Impacto (escala 1 a 5). Marginal 1–4 · Apreciable 5–9 · Importante 10–14 · Muy grave 15–25."
      >
        <RisksTable rows={filterRisks(R, filters)} newId={newId} onUpdate={update} onRemove={remove} />
        <ActionBar>
          <Button onClick={add}>+ Agregar riesgo</Button>
          <Button variant="outline" onClick={clearAll}>{armed ? "Toca otra vez para confirmar" : "Borrar todo"}</Button>
        </ActionBar>
      </Card>

      <Card title="Mapa de calor" description="Los círculos azules son los números de riesgo de la tabla.">
        <HeatMap R={R} />
        <ImageButtons build={() => heatCanvas(R, nombre)} file={fileName(nombre, "mapa_de_calor")} />
      </Card>

      <Card title="Gráfico de barras" description="Valor de cada riesgo (eje X = N° de riesgo).">
        <BarsChart R={R} />
        <LevelSummary counts={countByLevel(R)} />
        <ImageButtons build={() => barsCanvas(R, nombre)} file={fileName(nombre, "grafico_barras")} />
      </Card>
    </>
  );
}
