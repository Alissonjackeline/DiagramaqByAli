import type { ReactNode } from "react";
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
 * (o un diagrama en lib/diagrams); App y TabNav no cambian.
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
