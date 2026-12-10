import type { DiagramDef, Dd, Riesgo } from "../types";
import { BD, BG, FONT, L, PAL, S, arrow, box, emptyCanvas, fit, ln, mk, poly, title, txt } from "./canvas";
import { lvl5 } from "./risk";

/* ---------- Pareto ---------- */
function dPareto(d: Dd, name: string) {
  const a = L(d.d)
    .map((s) => {
      const p = S(s);
      return { n: p[0], v: +p[1] || 0 };
    })
    .sort((p, q) => q.v - p.v);
  const n = a.length;
  if (!n) return emptyCanvas("Diagrama de Pareto", "Agrega causas (nombre;valor).", name);
  const tot = a.reduce((s, o) => s + o.v, 0) || 1;
  const pl = 60, W = Math.max(720, n * 84 + pl * 2), top = 76, ph = 260, H = top + ph + 84;
  const { c: cv, x } = mk(W, H);
  const mx = a[0].v || 1, base = top + ph, slot = (W - pl * 2) / n, bw = Math.min(54, slot - 14);
  let c = 0;
  const pts: [number, number, number][] = [];
  title(x, "Diagrama de Pareto", name);
  x.font = `400 11px ${FONT}`;
  x.fillStyle = "#6b7280";
  for (let k = 0; k <= 5; k++) {
    const y = base - (ph * k) / 5;
    ln(x, pl, y, W - pl, y, "#eceff3", 1);
    x.textAlign = "right";
    x.fillText(String(Math.round(((mx * k) / 5) * 10) / 10), pl - 8, y);
    x.textAlign = "left";
    x.fillText(k * 20 + "%", W - pl + 8, y);
  }
  a.forEach((r, i) => {
    const h = (r.v / mx) * ph, bx = pl + i * slot + (slot - bw) / 2, pv = c / tot;
    c += r.v;
    x.fillStyle = pv < 0.8 ? "#7c3aed" : "#c4b5fd";
    x.fillRect(bx, base - h, bw, h);
    x.fillStyle = "#14161a";
    x.font = `600 11px ${FONT}`;
    x.textAlign = "center";
    x.fillText(String(r.v), bx + bw / 2, base - h - 9);
    txt(x, r.n, bx + bw / 2, base + 24, slot - 6, 3, `400 11px ${FONT}`, "#14161a", 13);
    pts.push([bx + bw / 2, base - (c / tot) * ph, Math.round((c / tot) * 100)]);
  });
  ln(x, pl, base - ph * 0.8, W - pl, base - ph * 0.8, "#e63941", 1, [5, 4]);
  x.strokeStyle = "#e63941";
  x.lineWidth = 2;
  x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.stroke();
  pts.forEach((p) => {
    x.beginPath();
    x.arc(p[0], p[1], 3.5, 0, Math.PI * 2);
    x.fillStyle = "#e63941";
    x.fill();
    x.fillStyle = "#e63941";
    x.font = `600 10px ${FONT}`;
    x.textAlign = "center";
    x.fillText(p[2] + "%", p[0] + 2, p[1] - 10);
  });
  return cv;
}

/* ---------- Árboles (FTA / ataques) ---------- */
interface TNode {
  t: string;
  g: string;
  c: TNode[];
  dp: number;
  x: number;
}

function dTree(d: Dd, kind: "fta" | "ata", name: string) {
  let root: TNode | null = null;
  const st: TNode[] = [];
  const fta = kind === "fta";
  const col = fta ? "#e63941" : "#14161a";
  for (const s of String(d.t || "").split("\n")) {
    if (!s.trim()) continue;
    const dep = Math.floor(s.match(/^[ \t]*/)![0].replace(/\t/g, "  ").length / 2);
    let t = s.trim();
    let g = "O";
    const m = t.match(/^([YyOo]):\s*(.*)$/);
    if (m) {
      g = m[1].toUpperCase();
      t = m[2];
    }
    const nd: TNode = { t, g, c: [], dp: 0, x: 0 };
    st.length = Math.min(dep, st.length);
    const par = st[st.length - 1];
    if (par) par.c.push(nd);
    else if (!root) root = nd;
    else (root as TNode).c.push(nd);
    st.push(nd);
  }
  const tt = fta ? "Árbol de fallos (FTA)" : "Árbol de ataques";
  if (!root) return emptyCanvas(tt, "Escribe el árbol, un nodo por línea.", name);
  const rt: TNode = root;
  const cw = 170, lh = 118, nh = 46, pad = 24, top = 64;
  let nx = 0, md = 0;
  const lay = (n: TNode, dp: number): void => {
    n.dp = dp;
    md = Math.max(md, dp);
    if (!n.c.length) {
      n.x = nx++;
      return;
    }
    n.c.forEach((c) => lay(c, dp + 1));
    n.x = (n.c[0].x + n.c[n.c.length - 1].x) / 2;
  };
  lay(rt, 0);
  const W = Math.max(640, nx * cw + pad * 2), H = top + md * lh + nh + pad;
  const { c: cv, x } = mk(W, H);
  title(x, tt, name);
  const X = (n: TNode) => pad + ((n.x + 0.5) * (W - pad * 2)) / nx;
  const Y = (n: TNode) => top + n.dp * lh;
  const dr = (n: TNode): void => {
    const px = X(n), py = Y(n), bw = cw - 18;
    if (n.c.length) {
      const k = n.c.length > 1, gy = py + nh + 20, my = py + lh - 24;
      n.c.forEach((c) => dr(c));
      ln(x, px, py + nh, px, k ? gy - 13 : my, "#6b7280", 1.5);
      if (k) {
        ln(x, px, gy + 13, px, my, "#6b7280", 1.5);
        ln(x, X(n.c[0]), my, X(n.c[n.c.length - 1]), my, "#6b7280", 1.5);
        x.beginPath();
        x.arc(px, gy, 13, 0, Math.PI * 2);
        x.fillStyle = "#fff";
        x.fill();
        x.strokeStyle = col;
        x.lineWidth = 1.8;
        x.stroke();
        x.fillStyle = col;
        x.font = `700 12px ${FONT}`;
        x.textAlign = "center";
        x.fillText(n.g, px, gy + 0.5);
      } else ln(x, px, my, X(n.c[0]), my, "#6b7280", 1.5);
      n.c.forEach((c) => ln(x, X(c), my, X(c), Y(c), "#6b7280", 1.5));
    }
    const r = n === rt;
    box(x, px - bw / 2, py, bw, nh, r ? col : n.c.length ? "#f7f8fa" : "#fff", r ? col : "#9aa3af", fta && !n.c.length ? 22 : 8);
    txt(x, n.t, px, py + nh / 2, bw - 14, 3, `500 12px ${FONT}`, r ? "#fff" : "#14161a", 14);
  };
  dr(rt);
  return cv;
}

/* ---------- FODA ---------- */
function dFoda(d: Dd, name: string) {
  const q: [string, string, string, string][] = [
    ["Fortalezas", "f", "#00892a", "#e6f9ec"],
    ["Debilidades", "d", "#b45a00", "#fff0e0"],
    ["Oportunidades", "o", "#146bfd", "#e8f0ff"],
    ["Amenazas", "a", "#e63941", "#fdecee"],
  ];
  const W = 900, cw = 430, top = 64;
  let m = 0;
  const ls = q.map((z) => L(d[z[1]]));
  ls.forEach((l) => {
    m = Math.max(m, l.length);
  });
  const ch = Math.max(170, m * 24 + 64), H = top + ch * 2 + 50;
  const { c: cv, x } = mk(W, H);
  title(x, "Análisis FODA", name);
  q.forEach((z, i) => {
    const bx = 20 + (i % 2) * (cw + 20), by = top + Math.floor(i / 2) * (ch + 16);
    box(x, bx, by, cw, ch, z[3], z[2], 12);
    x.fillStyle = z[2];
    x.font = `700 15px ${FONT}`;
    x.textAlign = "left";
    x.fillText(z[0], bx + 16, by + 24);
    ls[i].forEach((t, k) => {
      x.fillStyle = "#14161a";
      x.font = `400 13px ${FONT}`;
      x.textAlign = "left";
      x.fillText(fit(x, "• " + t, cw - 32), bx + 16, by + 54 + k * 24);
    });
  });
  x.fillStyle = "#6b7280";
  x.font = `400 11px ${FONT}`;
  x.textAlign = "left";
  x.fillText("Arriba: factores internos · Abajo: factores externos", 20, H - 18);
  return cv;
}

/* ---------- BIA ---------- */
function dBia(d: Dd, name: string) {
  const a = L(d.d)
    .map((s) => {
      const p = S(s);
      return { n: p[0], rto: +p[1] || 0, rpo: +p[2] || 0, i: Math.min(5, Math.max(1, +p[3] || 1)) };
    })
    .sort((p, q) => q.i - p.i || p.rto - q.rto);
  const cs = [300, 90, 90, 110, 200];
  const W = cs.reduce((s, v) => s + v, 0) + 40, rh = 36, top = 64, H = top + rh * (a.length + 1) + 30;
  const { c: cv, x } = mk(W, H);
  const hd = ["Proceso", "RTO (h)", "RPO (h)", "Impacto", "Prioridad"];
  title(x, "Análisis de impacto al negocio (BIA)", name);
  x.fillStyle = "#f7f8fa";
  x.fillRect(20, top, W - 40, rh);
  const cx = (j: number) => {
    let s = 20;
    for (let k = 0; k < j; k++) s += cs[k];
    return s;
  };
  hd.forEach((h, j) => {
    x.fillStyle = "#6b7280";
    x.font = `600 12px ${FONT}`;
    x.textAlign = "left";
    x.fillText(h, cx(j) + 10, top + rh / 2);
  });
  a.forEach((r, i) => {
    const y = top + rh * (i + 1), l = lvl5(r.i);
    ln(x, 20, y, W - 20, y, "#e3e6eb", 1);
    x.fillStyle = "#14161a";
    x.font = `500 13px ${FONT}`;
    x.textAlign = "left";
    x.fillText(fit(x, r.n, cs[0] - 20), cx(0) + 10, y + rh / 2);
    x.fillText(String(r.rto), cx(1) + 10, y + rh / 2);
    x.fillText(String(r.rpo), cx(2) + 10, y + rh / 2);
    box(x, cx(3) + 8, y + 6, cs[3] - 30, rh - 12, BG[l], BD[l], 10);
    x.fillStyle = "#14161a";
    x.font = `700 12px ${FONT}`;
    x.textAlign = "center";
    x.fillText(r.i + " / 5", cx(3) + 8 + (cs[3] - 30) / 2, y + rh / 2);
    x.fillStyle = BD[l];
    x.fillRect(cx(4) + 10, y + 11, ((cs[4] - 30) * r.i) / 5, rh - 22);
  });
  return cv;
}

/* ---------- Bow-Tie ---------- */
function dBow(d: Dd, name: string) {
  const th = L(d.t), pv = L(d.p), cn = L(d.c), mt = L(d.m);
  const r = Math.max(th.length, cn.length, pv.length > 3 ? 4 : 1, 1), rh = 62, top = 84;
  const bh = Math.max(r * rh, 200), H = top + bh + 30, W = 1160;
  const { c: cv, x } = mk(W, H);
  const cy = top + bh / 2;
  title(x, "Diagrama Bow-Tie", name);
  const ys = (n: number, i: number) => top + ((i + 0.5) * bh) / n;
  th.forEach((_, i) => ln(x, 190, ys(th.length, i), 480, cy, "#f6c58f", 2));
  cn.forEach((_, i) => ln(x, 680, cy, 970, ys(cn.length, i), "#f7b9bd", 2));
  x.font = `600 11px ${FONT}`;
  x.fillStyle = "#6b7280";
  x.textAlign = "center";
  (
    [
      ["Amenazas", 105],
      ["Barreras preventivas", 340],
      ["Evento", 580],
      ["Barreras de mitigación", 820],
      ["Consecuencias", 1055],
    ] as [string, number][]
  ).forEach((h) => x.fillText(h[0], h[1], top - 14));
  const col = (arr: string[], bx: number, f: string, s: string) =>
    arr.forEach((t, i) => {
      const y = ys(arr.length, i);
      box(x, bx, y - 24, 170, 48, f, s, 8);
      txt(x, t, bx + 85, y, 154, 2, `500 12px ${FONT}`, "#14161a", 14);
    });
  col(th, 20, "#fff0e0", "#f6c58f");
  col(cn, 970, "#fdecee", "#f7b9bd");
  const bars = (arr: string[], x0: number, f: string, s: string) =>
    arr.forEach((t, i) => {
      const bx = x0 + ((i + 0.5) * 260) / arr.length - 17;
      box(x, bx, top, 34, bh, f, s, 8);
      x.save();
      x.translate(bx + 17, top + bh / 2);
      x.rotate(-Math.PI / 2);
      x.fillStyle = "#14161a";
      x.font = `600 12px ${FONT}`;
      x.textAlign = "center";
      x.fillText(fit(x, t, bh - 16), 0, 0);
      x.restore();
    });
  bars(pv, 210, "#e6f9ec", "#a8ecbd");
  bars(mt, 690, "#e8f0ff", "#9db9f5");
  box(x, 480, cy - 45, 200, 90, "#e63941", "#e63941", 14);
  txt(x, d.e || "Evento", 580, cy, 176, 4, `700 14px ${FONT}`, "#fff", 18);
  return cv;
}

/* ---------- Radar ---------- */
function dRadar(d: Dd, name: string) {
  const f = (v: string) => Math.min(5, Math.max(0, +v || 0));
  const a = L(d.d).map((s) => {
    const p = S(s);
    return { n: p[0], a: f(p[1]), b: p[2] === undefined || p[2] === "" ? null : f(p[2]) };
  });
  const n = a.length;
  if (n < 3) return emptyCanvas("Diagrama de araña / radar", "Necesitas al menos 3 dominios (nombre;actual;objetivo).", name);
  const W = 720, H = 600;
  const { c: cv, x } = mk(W, H);
  const cx = W / 2, cy = 325, R = 185;
  const hb = a.some((r) => r.b != null);
  title(x, "Diagrama de araña / radar", name);
  const pt = (i: number, v: number): [number, number] => {
    const an = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + (Math.cos(an) * R * v) / 5, cy + (Math.sin(an) * R * v) / 5];
  };
  for (let r = 1; r <= 5; r++) {
    poly(x, a.map((_, i) => pt(i, r)));
    x.strokeStyle = "#dfe3e8";
    x.lineWidth = 1;
    x.stroke();
    x.fillStyle = "#9aa3af";
    x.font = `400 10px ${FONT}`;
    x.textAlign = "left";
    x.fillText(String(r), cx + 4, cy - (R * r) / 5);
  }
  a.forEach((s, i) => {
    const e = pt(i, 5), l = pt(i, 5.55);
    ln(x, cx, cy, e[0], e[1], "#dfe3e8", 1);
    x.fillStyle = "#14161a";
    x.font = `600 12px ${FONT}`;
    x.textAlign = Math.abs(l[0] - cx) < 10 ? "center" : l[0] > cx ? "left" : "right";
    x.fillText(fit(x, s.n, 150), l[0], l[1]);
  });
  const ser = (k: "a" | "b", fl: string, s: string, dash: number[] = []) => {
    poly(x, a.map((r, i) => pt(i, r[k] || 0)));
    x.fillStyle = fl;
    x.fill();
    x.strokeStyle = s;
    x.lineWidth = 2.2;
    x.setLineDash(dash);
    x.stroke();
    x.setLineDash([]);
    a.forEach((r, i) => {
      const p = pt(i, r[k] || 0);
      x.beginPath();
      x.arc(p[0], p[1], 3.5, 0, Math.PI * 2);
      x.fillStyle = s;
      x.fill();
    });
  };
  if (hb) ser("b", "rgba(0,137,42,.08)", "#00892a", [6, 4]);
  ser("a", "rgba(124,58,237,.25)", "#7c3aed");
  x.font = `500 12px ${FONT}`;
  x.textAlign = "left";
  x.fillStyle = "#7c3aed";
  x.fillRect(cx - 90, H - 28, 14, 10);
  x.fillStyle = "#14161a";
  x.fillText("Actual", cx - 70, H - 23);
  if (hb) {
    x.fillStyle = "#00892a";
    x.fillRect(cx + 10, H - 28, 14, 10);
    x.fillStyle = "#14161a";
    x.fillText("Objetivo", cx + 30, H - 23);
  }
  return cv;
}

/* ---------- Flujos ---------- */
function dFlow(d: Dd, tt: string, f: string, s: string, name: string) {
  const a = L(d.d), n = a.length;
  if (!n) return emptyCanvas(tt, "Escribe los pasos, uno por línea.", name);
  const per = 4, cw = 190, ch = 86, gx = 64, gy = 56, pad = 24, top = 70;
  const rows = Math.ceil(n / per);
  const W = pad * 2 + per * cw + (per - 1) * gx, H = top + rows * ch + (rows - 1) * gy + pad;
  const { c: cv, x } = mk(W, H);
  const ps: [number, number][] = [];
  title(x, tt, name);
  a.forEach((_, i) => {
    const r = Math.floor(i / per);
    let c = i % per;
    if (r % 2) c = per - 1 - c;
    ps.push([pad + c * (cw + gx), top + r * (ch + gy)]);
  });
  ps.forEach((p, i) => {
    if (i >= n - 1) return;
    const q = ps[i + 1];
    if (q[1] === p[1]) {
      const dr = q[0] > p[0];
      arrow(x, dr ? p[0] + cw : p[0], p[1] + ch / 2, dr ? q[0] : q[0] + cw, q[1] + ch / 2);
    } else arrow(x, p[0] + cw / 2, p[1] + ch, q[0] + cw / 2, q[1]);
  });
  a.forEach((t, i) => {
    const p = ps[i], dc = /\?$/.test(t), cx = p[0] + cw / 2, cy = p[1] + ch / 2;
    if (dc) {
      x.beginPath();
      x.moveTo(cx, p[1]);
      x.lineTo(p[0] + cw, cy);
      x.lineTo(cx, p[1] + ch);
      x.lineTo(p[0], cy);
      x.closePath();
      x.fillStyle = "#fff8d6";
      x.fill();
      x.strokeStyle = "#d9b800";
      x.lineWidth = 1.5;
      x.stroke();
      txt(x, t, cx, cy, cw - 80, 3, `600 12px ${FONT}`);
    } else {
      box(x, p[0], p[1], cw, ch, f, s, 12);
      txt(x, t, cx, cy + 4, cw - 30, 3, `600 13px ${FONT}`);
      x.beginPath();
      x.arc(p[0] + 16, p[1] + 16, 10, 0, Math.PI * 2);
      x.fillStyle = s;
      x.fill();
      x.fillStyle = "#fff";
      x.font = `700 11px ${FONT}`;
      x.textAlign = "center";
      x.fillText(String(i + 1), p[0] + 16, p[1] + 16.5);
    }
  });
  return cv;
}

/* ---------- Red y controles ---------- */
function dNet(d: Dd, name: string) {
  const sp = (v?: string) => (v || "").split(",").map((t) => t.trim()).filter(Boolean);
  const z = L(d.d).map((s) => {
    const p = S(s, "|");
    return { n: p[0], nd: sp(p[1]), c: sp(p[2]) };
  });
  const n = z.length;
  if (!n) return emptyCanvas("Diagrama de red / arquitectura con controles", "Escribe las zonas (Zona | nodos | controles).", name);
  const cw = 210, gx = 60, pad = 24, top = 64;
  let m = 1, mc = 0;
  z.forEach((q) => {
    m = Math.max(m, q.nd.length);
    mc = Math.max(mc, q.c.length);
  });
  const nh = 44, ng = 12, y0 = top + 46, yc = y0 + m * (nh + ng) + 8;
  const H = yc + 30 + mc * 32 + pad, W = pad * 2 + n * cw + (n - 1) * gx;
  const { c: cv, x } = mk(W, H);
  title(x, "Diagrama de red / arquitectura con controles", name);
  z.forEach((q, i) => {
    const bx = pad + i * (cw + gx);
    box(x, bx, top, cw, H - top - pad, "#f7f8fa", "#cfd4db", 14);
    x.fillStyle = "#7c3aed";
    x.font = `700 14px ${FONT}`;
    x.textAlign = "center";
    x.fillText(fit(x, q.n, cw - 20), bx + cw / 2, top + 22);
    q.nd.forEach((t, k) => {
      const y = y0 + k * (nh + ng);
      box(x, bx + 16, y, cw - 32, nh, "#fff", "#9aa3af", 8);
      txt(x, t, bx + cw / 2, y + nh / 2, cw - 50, 2, `500 12px ${FONT}`, "#14161a", 14);
    });
    if (q.c.length) {
      x.fillStyle = "#6b7280";
      x.font = `600 11px ${FONT}`;
      x.textAlign = "left";
      x.fillText("CONTROLES", bx + 16, yc + 8);
    }
    q.c.forEach((t, k) => {
      const y = yc + 22 + k * 32;
      box(x, bx + 16, y, cw - 32, 26, "#e6f9ec", "#a8ecbd", 13);
      x.fillStyle = "#00892a";
      x.font = `600 11px ${FONT}`;
      x.textAlign = "center";
      x.fillText(fit(x, t, cw - 50), bx + cw / 2, y + 13.5);
    });
    if (i < n - 1) arrow(x, bx + cw, y0 + (m * (nh + ng)) / 2, bx + cw + gx, y0 + (m * (nh + ng)) / 2, "#7c3aed");
  });
  return cv;
}

/* ---------- Gantt ---------- */
function dGantt(d: Dd, name: string) {
  const a = L(d.d).map((s) => {
    const p = S(s);
    return { n: p[0], s: Math.max(1, +p[1] || 1), d: Math.max(1, +p[2] || 1) };
  });
  if (!a.length) return emptyCanvas("Diagrama de Gantt", "Escribe las tareas (tarea;semana inicio;duración).", name);
  let wk = 1;
  a.forEach((t) => {
    wk = Math.max(wk, t.s + t.d - 1);
  });
  const lw = 230, cw = 34, rh = 34, top = 64, pad = 24, gx = pad + lw;
  const W = Math.max(720, gx + wk * cw + pad), H = top + 30 + a.length * rh + pad;
  const { c: cv, x } = mk(W, H);
  title(x, "Diagrama de Gantt", name);
  for (let k = 0; k < wk; k++) {
    x.fillStyle = "#6b7280";
    x.font = `600 11px ${FONT}`;
    x.textAlign = "center";
    x.fillText("S" + (k + 1), gx + k * cw + cw / 2, top + 12);
    ln(x, gx + k * cw, top + 28, gx + k * cw, H - pad, "#eceff3", 1);
  }
  ln(x, pad, top + 28, W - pad, top + 28, "#cfd4db", 1);
  a.forEach((t, i) => {
    const y = top + 30 + i * rh;
    if (i % 2) {
      x.fillStyle = "#f7f8fa";
      x.fillRect(pad, y, W - pad * 2, rh);
    }
    x.fillStyle = "#14161a";
    x.font = `500 12px ${FONT}`;
    x.textAlign = "left";
    x.fillText(fit(x, t.n, lw - 12), pad + 4, y + rh / 2);
    box(x, gx + (t.s - 1) * cw + 2, y + 6, t.d * cw - 4, rh - 12, PAL[i % 8], PAL[i % 8], 6);
    x.fillStyle = "#fff";
    x.font = `600 11px ${FONT}`;
    x.textAlign = "center";
    if (t.d * cw > 40) x.fillText(t.d + " sem", gx + (t.s - 1) * cw + (t.d * cw) / 2, y + rh / 2);
  });
  return cv;
}

/* ---------- Definiciones de las pestañas ---------- */
const riesgosAPareto = (v: Dd, R: Riesgo[]): Dd => ({
  ...v,
  d: R.map((r) => (r.r || "Riesgo").replace(/;/g, ",") + ";" + r.p * r.i).join("\n"),
});

export const DG: DiagramDef[] = [
  {
    id: "pareto", tab: "Pareto", t: "Diagrama de Pareto",
    h: "Una causa por línea: <code>nombre;valor</code>. Se ordenan solas; las barras oscuras son el ~80% de impacto.",
    f: [["d", "Causas (nombre;valor)", 8]],
    v: { d: "Acceso no autorizado;30\nErrores de ingreso;22\nFalla eléctrica;15\nMalware;10\nPérdida de equipos;5\nOtros;3" },
    draw: dPareto,
    b: ["Usar riesgos de la matriz", riesgosAPareto],
  },
  {
    id: "fta", tab: "Árbol de fallos", t: "Árbol de fallos (FTA)",
    h: "Un nodo por línea; sangra 2 espacios por nivel. <code>Y:</code> u <code>O:</code> al inicio define la compuerta de sus hijos (por defecto O).",
    f: [["t", "Árbol", 10]],
    v: { t: "Pérdida de disponibilidad del sistema\n  O: Falla de infraestructura\n    Corte de energía\n    Falla de hardware\n  Y: Ataque de denegación de servicio\n    Sin protección anti-DDoS\n    Ancho de banda saturado" },
    draw: (d, n) => dTree(d, "fta", n),
  },
  {
    id: "ata", tab: "Árbol de ataques", t: "Árbol de ataques",
    h: "Igual que el FTA: sangra 2 espacios por nivel, <code>Y:</code> / <code>O:</code> para la compuerta de los hijos.",
    f: [["t", "Árbol", 10]],
    v: { t: "Robar datos de clientes\n  O: Acceder a la base de datos\n    Y: Explotar vulnerabilidad web\n      Encontrar inyección SQL\n      Evadir el WAF\n    Usar credenciales robadas\n  Phishing a empleados" },
    draw: (d, n) => dTree(d, "ata", n),
  },
  {
    id: "foda", tab: "FODA", t: "Análisis FODA",
    h: "Un elemento por línea en cada cuadrante.",
    f: [["f", "Fortalezas", 5], ["d", "Debilidades", 5], ["o", "Oportunidades", 5], ["a", "Amenazas", 5]],
    v: {
      f: "Personal capacitado\nProcesos documentados",
      d: "Presupuesto limitado\nEquipos antiguos",
      o: "Nuevas herramientas en la nube\nAlianzas con proveedores",
      a: "Ciberataques\nCambios normativos",
    },
    draw: dFoda,
  },
  {
    id: "bia", tab: "BIA", t: "Análisis de impacto al negocio (BIA)",
    h: "Una línea por proceso: <code>proceso;RTO horas;RPO horas;impacto 1-5</code>.",
    f: [["d", "Procesos", 7]],
    v: { d: "Facturación;4;1;5\nCorreo electrónico;8;4;3\nIntranet;24;12;2\nSitio web;12;6;4" },
    draw: dBia,
  },
  {
    id: "bow", tab: "Bow-Tie", t: "Diagrama Bow-Tie",
    h: "Evento central, amenazas y barreras preventivas a la izquierda; barreras de mitigación y consecuencias a la derecha. Una por línea.",
    f: [["e", "Evento central", 0], ["t", "Amenazas", 4], ["p", "Barreras preventivas", 4], ["m", "Barreras de mitigación", 4], ["c", "Consecuencias", 4]],
    v: {
      e: "Fuga de información",
      t: "Phishing\nMalware\nEmpleado descuidado",
      p: "Doble factor\nCapacitación",
      m: "Plan de respuesta\nBackups",
      c: "Multas legales\nPérdida de clientes\nDaño a la reputación",
    },
    draw: dBow,
  },
  {
    id: "radar", tab: "Radar", t: "Diagrama de araña / radar",
    h: "Una línea por dominio: <code>dominio;actual;objetivo</code> (escala 0 a 5; el objetivo es opcional).",
    f: [["d", "Dominios", 8]],
    v: { d: "Gobierno;3;4\nIdentificación;2;4\nProtección;3;5\nDetección;2;4\nRespuesta;2;4\nRecuperación;1;3" },
    draw: dRadar,
  },
  {
    id: "frie", tab: "Flujo de riesgos", t: "Flujo de gestión de riesgos",
    h: "Un paso por línea. Si termina en <code>?</code> se dibuja como decisión.",
    f: [["d", "Pasos", 9]],
    v: { d: "Establecer el contexto\nIdentificar riesgos\nAnalizar riesgos\nEvaluar riesgos\n¿Riesgo aceptable?\nTratar el riesgo\nMonitorear y revisar\nComunicar y consultar" },
    draw: (d, n) => dFlow(d, "Flujo de gestión de riesgos", "#f1eaff", "#7c3aed", n),
  },
  {
    id: "finc", tab: "Respuesta a incidentes", t: "Flujo de respuesta a incidentes",
    h: "Un paso por línea. Si termina en <code>?</code> se dibuja como decisión.",
    f: [["d", "Pasos", 9]],
    v: { d: "Detección y reporte\nTriage y clasificación\n¿Incidente confirmado?\nContención\nErradicación\nRecuperación\nLecciones aprendidas" },
    draw: (d, n) => dFlow(d, "Flujo de respuesta a incidentes", "#fdecee", "#e63941", n),
  },
  {
    id: "red", tab: "Red y controles", t: "Diagrama de red / arquitectura con controles",
    h: "Una zona por línea: <code>Zona | nodo, nodo | control, control</code>. Las zonas se conectan de izquierda a derecha.",
    f: [["d", "Zonas", 8]],
    v: { d: "Internet | Usuarios externos, Atacante | Anti-DDoS, CDN\nDMZ | Servidor web, Proxy inverso | WAF, Firewall perimetral\nRed interna | Estaciones, Servidor de archivos | EDR, Segmentación VLAN\nDatos | Base de datos, Respaldo | Cifrado, Control de acceso, Backups offline" },
    draw: dNet,
  },
  {
    id: "gantt", tab: "Gantt", t: "Diagrama de Gantt",
    h: "Una tarea por línea: <code>tarea;semana de inicio;duración en semanas</code>.",
    f: [["d", "Tareas", 8]],
    v: { d: "Identificar activos;1;2\nAnalizar riesgos;3;3\nDefinir controles;6;2\nImplementar controles;8;4\nMonitoreo y revisión;12;2" },
    draw: dGantt,
  },
];
