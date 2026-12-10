import type { Ishi, Riesgo } from "../types";

export const TIPOS = ["Físico", "Lógico", "Humano", "Tecnológico", "Financiero", "Legal", "Estratégico", "Operacional", "Natural", "Otro"];
export const TRAT = ["Prevención", "Mitigación", "Transferencia", "Aceptación"];
export const NIVELES = ["", "Marginal", "Apreciable", "Importante", "Muy grave"];

/** Nivel según Probabilidad × Impacto (1–25) */
export const lvl = (v: number) => (v >= 15 ? 4 : v >= 10 ? 3 : v >= 5 ? 2 : 1);
/** Nivel según escala 1–5 */
export const lvl5 = (v: number) => (v >= 5 ? 4 : v >= 4 ? 3 : v >= 3 ? 2 : 1);

export const nid = () => "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export function defaultRisks(): Riesgo[] {
  const base = [
    { t: "Lógico", r: "Acceso no autorizado a datos", p: 3, i: 5, m: "Prevención", c: "Doble factor" },
    { t: "Físico", r: "Falla de energía eléctrica", p: 4, i: 4, m: "Mitigación", c: "UPS" },
    { t: "Humano", r: "Errores al ingresar información", p: 4, i: 3, m: "Mitigación", c: "Capacitación" },
  ];
  return base.map((x, k) => ({ ...x, id: "l" + k, ord: k }));
}

export function defaultIshi(): Ishi {
  return {
    e: "Retrasos en la entrega del proyecto",
    cats: [
      { n: "Método", c: "Procesos poco definidos\nFalta de planificación" },
      { n: "Mano de obra", c: "Poca capacitación\nSobrecarga de trabajo" },
      { n: "Máquina", c: "Equipos desactualizados\nFallas frecuentes" },
      { n: "Material", c: "Insumos de baja calidad\nProveedores con retraso" },
      { n: "Medición", c: "Sin indicadores de avance\nControles poco frecuentes" },
      { n: "Medio ambiente", c: "Ambiente de trabajo ruidoso\nCortes de energía" },
    ],
  };
}

export interface RiskFilters {
  q: string;
  tipo: string;
  /** niveles[k] = true si el nivel k (1–4) está visible */
  niveles: boolean[];
}

export interface IndexedRisk {
  x: Riesgo;
  /** posición en la lista completa (número de riesgo = i + 1) */
  i: number;
}

/** Riesgos que cumplen los filtros, conservando su posición original */
export function filterRisks(R: Riesgo[], f: RiskFilters): IndexedRisk[] {
  const ql = f.q.toLowerCase();
  return R.map((x, i) => ({ x, i })).filter(({ x }) => {
    if (!f.niveles[lvl(x.p * x.i)]) return false;
    if (f.tipo && x.t !== f.tipo) return false;
    if (ql && ((x.r || "") + (x.c || "")).toLowerCase().indexOf(ql) < 0) return false;
    return true;
  });
}

/** Cantidad de riesgos por nivel (índices 1–4) */
export function countByLevel(R: Riesgo[]): number[] {
  const cnt = [0, 0, 0, 0, 0];
  R.forEach((x) => cnt[lvl(x.p * x.i)]++);
  return cnt;
}

export const ESCALA = [1, 2, 3, 4, 5];
