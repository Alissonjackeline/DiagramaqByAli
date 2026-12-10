import type { Dd, Ishi, PlantState, Riesgo } from "../types";
import { DG } from "./diagrams";
import { defaultIshi, defaultRisks } from "./risk";
import { PT } from "./plantuml";

/** Misma clave que la versión HTML: los datos guardados se pueden reutilizar */
export const KEY = "matriz-riesgos-v1";

export interface AppData {
  nombre: string;
  R: Riesgo[];
  I: Ishi;
  D: Record<string, Dd>;
  plant: PlantState;
  okLS: boolean;
}

export function loadInitial(): AppData {
  let okLS = true;
  let nombre = "Nombre del proyecto";
  let R = defaultRisks();
  let I = defaultIshi();
  let saved: Record<string, any> = {};
  try {
    const s = localStorage.getItem(KEY);
    if (s) {
      const d = JSON.parse(s);
      if (d && Array.isArray(d.R)) {
        R = d.R;
        if (d.I && Array.isArray(d.I.cats)) I = d.I;
        if (d.D && typeof d.D === "object") saved = d.D;
        if (d.nombre != null) nombre = d.nombre;
      }
    }
  } catch {
    okLS = false;
  }
  const D: Record<string, Dd> = {};
  DG.forEach((g) => {
    D[g.id] = { ...g.v, ...(saved[g.id] ?? {}) };
  });
  const sp = saved.plant;
  const plant: PlantState = sp && PT[sp.t] ? { t: sp.t, c: sp.c ?? {} } : { t: "seq", c: {} };
  return { nombre, R, I, D, plant, okLS };
}

export function save(nombre: string, R: Riesgo[], I: Ishi, D: Record<string, Dd>, plant: PlantState) {
  localStorage.setItem(KEY, JSON.stringify({ nombre, R, I, D: { ...D, plant } }));
}
