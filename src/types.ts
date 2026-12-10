export interface Riesgo {
  id: string;
  t: string; // tipo
  r: string; // riesgo
  p: number; // probabilidad 1-5
  i: number; // impacto 1-5
  m: string; // tratamiento
  c: string; // control
  ord: number;
}

export interface IshiCat {
  n: string;
  c: string;
}

export interface Ishi {
  e: string;
  cats: IshiCat[];
}

/** Datos de un diagrama: campo -> texto */
export type Dd = Record<string, string>;

export interface PlantState {
  t: string;
  c: Record<string, string>;
}

export interface DiagramDef {
  id: string;
  tab: string;
  t: string;
  h: string;
  /** [clave, etiqueta, filas (0 = input de una línea)] */
  f: [string, string, number][];
  v: Dd;
  draw: (d: Dd, name: string) => HTMLCanvasElement;
  b?: [string, (d: Dd, R: Riesgo[]) => Dd];
}
