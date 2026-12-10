import type { ReactNode } from "react";
import type { NavGroup } from "../components/ui/NavBar";
import type { Dd, Ishi, PlantState, Riesgo } from "../types";
import { DG } from "../lib/diagrams";
import DiagramTab from "../components/tabs/DiagramTab";
import IshikawaTab from "../components/tabs/IshikawaTab";
import MatrizTab from "../components/tabs/MatrizTab";
import PlantUmlTab from "../components/tabs/PlantUmlTab";

type SetFn<T> = (fn: (prev: T) => T) => void;

/** Todo el estado que una pestaña puede necesitar */
export interface TabContext {
  nombre: string;
  R: Riesgo[];
  setR: SetFn<Riesgo[]>;
  I: Ishi;
  setI: SetFn<Ishi>;
  plant: PlantState;
  setPlant: SetFn<PlantState>;
  D: Record<string, Dd>;
  setDd: (id: string, d: Dd) => void;
}

export interface TabDef {
  id: string;
  label: string;
  render: (ctx: TabContext) => ReactNode;
}

/**
 * Registro de pestañas. Para agregar una nueva solo se añade un elemento aquí
 * (o un diagrama en lib/diagrams); App y NavBar no cambian.
 */
export const TABS: TabDef[] = [
  { id: "matriz", label: "Matriz", render: (c) => <MatrizTab nombre={c.nombre} R={c.R} setR={c.setR} /> },
  { id: "ishi", label: "Ishikawa", render: (c) => <IshikawaTab nombre={c.nombre} I={c.I} setI={c.setI} /> },
  { id: "plant", label: "PlantUML", render: (c) => <PlantUmlTab plant={c.plant} setPlant={c.setPlant} /> },
  ...DG.map(
    (g): TabDef => ({
      id: g.id,
      label: g.tab,
      render: (c) => (
        <DiagramTab g={g} data={c.D[g.id]} onChange={(d) => c.setDd(g.id, d)} R={c.R} nombre={c.nombre} />
      ),
    })
  ),
];

/**
 * Agrupación del navbar: cada grupo es un menú desplegable.
 * Los ids deben existir en TABS (ver arriba y lib/diagrams).
 */
const GROUPS: { id: string; label: string; ids: string[] }[] = [
  { id: "evaluacion", label: "Evaluación", ids: ["matriz", "foda", "bia", "radar"] },
  { id: "causas", label: "Causas y amenazas", ids: ["ishi", "pareto", "fta", "ata", "bow"] },
  { id: "flujos", label: "Flujos y respuesta", ids: ["frie", "plant", "finc", "red", "gantt"] },
];

export const NAV_GROUPS: NavGroup[] = GROUPS.map((g) => ({
  id: g.id,
  label: g.label,
  items: g.ids.flatMap((id) => {
    const t = TABS.find((x) => x.id === id);
    return t ? [{ id: t.id, label: t.label }] : [];
  }),
}));
