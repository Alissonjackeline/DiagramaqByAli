export type Ctx = CanvasRenderingContext2D;

export const FONT = 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif';
export const BG = ["", "#d8f5e2", "#fff1b8", "#ffd9b0", "#ffc8cb"];
export const BD = ["", "#a8ecbd", "#f1dc7a", "#f6c58f", "#f7b9bd"];
export const PAL = ["#7c3aed", "#146bfd", "#00892a", "#e63941", "#b45a00", "#0e9aa7", "#c026d3", "#797979"];

/** Crea un canvas con escala x2 (nitidez) y fondo blanco */
export function mk(w: number, h: number) {
  const c = document.createElement("canvas");
  const s = 2;
  c.width = w * s;
  c.height = h * s;
  const x = c.getContext("2d")!;
  x.scale(s, s);
  x.fillStyle = "#fff";
  x.fillRect(0, 0, w, h);
  x.textBaseline = "middle";
  return { c, x };
}

/** Copia un canvas dentro del canvas visible */
export function show(p: HTMLCanvasElement, c: HTMLCanvasElement) {
  p.width = c.width;
  p.height = c.height;
  p.style.width = c.width / 2 + "px";
  p.style.height = c.height / 2 + "px";
  p.getContext("2d")!.drawImage(c, 0, 0);
}

export function rr(x: Ctx, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}

export function title(x: Ctx, t: string, sub: string) {
  x.fillStyle = "#14161a";
  x.font = `700 18px ${FONT}`;
  x.textAlign = "left";
  x.fillText(t, 20, 26);
  x.fillStyle = "#6b7280";
  x.font = `400 12px ${FONT}`;
  x.fillText(sub, 20, 46);
}

export function ln(x: Ctx, a: number, b: number, c: number, d: number, col = "#9aa3af", w = 1.5, dash: number[] = []) {
  x.strokeStyle = col;
  x.lineWidth = w;
  x.setLineDash(dash);
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(c, d);
  x.stroke();
  x.setLineDash([]);
}

export function box(x: Ctx, a: number, b: number, w: number, h: number, f: string, s: string, r = 8) {
  rr(x, a, b, w, h, r);
  x.fillStyle = f;
  x.fill();
  x.strokeStyle = s;
  x.lineWidth = 1.3;
  x.stroke();
}

export function fit(x: Ctx, t: string | number | null | undefined, w: number) {
  let s = String(t ?? "");
  if (x.measureText(s).width <= w) return s;
  while (s.length > 1 && x.measureText(s + "…").width > w) s = s.slice(0, -1);
  return s + "…";
}

export function wrap(x: Ctx, t: string, w: number, max: number) {
  const ws = String(t || "").split(/\s+/).filter(Boolean);
  let ls: string[] = [];
  let l = "";
  ws.forEach((s) => {
    const u = l ? l + " " + s : s;
    if (x.measureText(u).width > w && l) {
      ls.push(l);
      l = s;
    } else l = u;
  });
  if (l) ls.push(l);
  if (ls.length > max) {
    ls = ls.slice(0, max);
    ls[max - 1] = fit(x, ls[max - 1] + "…", w);
  }
  return ls;
}

export function txt(x: Ctx, t: string, cx: number, cy: number, w: number, mx = 3, font = `500 12px ${FONT}`, col = "#14161a", lh = 15) {
  x.font = font;
  x.fillStyle = col;
  x.textAlign = "center";
  const ls = wrap(x, t, w, mx);
  ls.forEach((s, k) => x.fillText(s, cx, cy + (k - (ls.length - 1) / 2) * lh));
}

export function arrow(x: Ctx, a: number, b: number, c: number, d: number, col = "#6b7280", dash: number[] = []) {
  ln(x, a, b, c, d, col, 1.6, dash);
  const n = Math.atan2(d - b, c - a);
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(c, d);
  x.lineTo(c - 9 * Math.cos(n - 0.4), d - 9 * Math.sin(n - 0.4));
  x.lineTo(c - 9 * Math.cos(n + 0.4), d - 9 * Math.sin(n + 0.4));
  x.closePath();
  x.fill();
}

export function poly(x: Ctx, P: [number, number][]) {
  x.beginPath();
  P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
}

export function emptyCanvas(t: string, m: string, name: string) {
  const o = mk(560, 140);
  title(o.x, t, name);
  o.x.fillStyle = "#6b7280";
  o.x.font = `400 13px ${FONT}`;
  o.x.textAlign = "left";
  o.x.fillText(m, 20, 100);
  return o.c;
}

/** Texto multilínea -> líneas no vacías */
export const L = (s?: string) =>
  String(s || "")
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);

export const S = (s: string, sp = ";") => s.split(sp).map((t) => t.trim());

export function downloadBlob(bl: Blob, name: string) {
  const u = URL.createObjectURL(bl);
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}
