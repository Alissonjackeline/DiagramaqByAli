import type { Ishi, Riesgo } from "../types";
import { BD, BG, FONT, mk, rr, title, wrap, fit } from "./canvas";
import { NIVELES, lvl } from "./risk";
import { causes } from "./ishikawa";

export function heatCanvas(R: Riesgo[], name: string) {
  const pad = 20, top = 64, lw = 76, cw = 100, ch = 64, g = 4;
  const W = pad * 2 + lw + 5 * (cw + g);
  const H = top + 28 + 5 * (ch + g) + pad;
  const { c, x } = mk(W, H);
  title(x, name, "Mapa de calor · Probabilidad × Impacto");
  x.font = `500 12px ${FONT}`;
  x.fillStyle = "#6b7280";
  x.textAlign = "center";
  for (let m = 1; m <= 5; m++) x.fillText("Impacto " + m, pad + lw + (m - 1) * (cw + g) + cw / 2, top + 12);
  for (let p = 5; p >= 1; p--) {
    const y = top + 28 + (5 - p) * (ch + g);
    x.textAlign = "left";
    x.fillStyle = "#6b7280";
    x.font = `500 12px ${FONT}`;
    x.fillText("Prob. " + p, pad, y + ch / 2);
    for (let m = 1; m <= 5; m++) {
      const cx = pad + lw + (m - 1) * (cw + g);
      const l = lvl(p * m);
      rr(x, cx, y, cw, ch, 8);
      x.fillStyle = BG[l];
      x.fill();
      const ds: number[] = [];
      R.forEach((r, k) => {
        if (r.p === p && r.i === m) ds.push(k + 1);
      });
      if (!ds.length) {
        x.fillStyle = "#4b5563";
        x.font = `400 13px ${FONT}`;
        x.textAlign = "center";
        x.fillText(String(p * m), cx + cw / 2, y + ch / 2);
      } else {
        const per = Math.floor((cw - 6) / 26);
        const rows = Math.min(Math.ceil(ds.length / per), 2);
        ds.slice(0, per * 2).forEach((n, k) => {
          const rw = Math.floor(k / per);
          const inrow = Math.min(per, ds.length - rw * per);
          const px = cx + cw / 2 + ((k % per) - (inrow - 1) / 2) * 26;
          const py = y + ch / 2 + (rw - (rows - 1) / 2) * 26;
          x.beginPath();
          x.arc(px, py, 11, 0, Math.PI * 2);
          x.fillStyle = "#7c3aed";
          x.fill();
          x.fillStyle = "#fff";
          x.font = `700 11px ${FONT}`;
          x.textAlign = "center";
          x.fillText(String(n), px, py + 0.5);
        });
      }
    }
  }
  return c;
}

export function barsCanvas(R: Riesgo[], name: string) {
  const n = R.length, pad = 24;
  const W = Math.max(640, pad * 2 + n * 40);
  const top = 64, ph = 240;
  const H = top + ph + 30 + 44 + pad;
  const { c, x } = mk(W, H);
  const base = top + ph;
  const cnt = [0, 0, 0, 0, 0];
  title(x, name, "Valor de cada riesgo (eje X = N° de riesgo)");
  x.strokeStyle = "#cfd4db";
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(pad, base + 0.5);
  x.lineTo(W - pad, base + 0.5);
  x.stroke();
  if (!n) {
    x.fillStyle = "#6b7280";
    x.font = `400 13px ${FONT}`;
    x.textAlign = "center";
    x.fillText("Sin riesgos para mostrar.", W / 2, top + ph / 2);
  }
  const slot = (W - pad * 2) / Math.max(n, 1);
  const bw = Math.min(46, slot - 8);
  R.forEach((r, k) => {
    const v = r.p * r.i, l = lvl(v), h = (v / 25) * (ph - 24), bx = pad + k * slot + (slot - bw) / 2;
    cnt[l]++;
    x.fillStyle = BG[l];
    x.fillRect(bx, base - h, bw, h);
    x.strokeStyle = "rgba(0,0,0,.12)";
    x.strokeRect(bx + 0.5, base - h + 0.5, bw - 1, h - 1);
    x.fillStyle = "#14161a";
    x.font = `600 12px ${FONT}`;
    x.textAlign = "center";
    x.fillText(String(v), bx + bw / 2, base - h - 10);
    x.fillStyle = "#6b7280";
    x.fillText(String(k + 1), bx + bw / 2, base + 16);
  });
  let lx = pad;
  const ly = base + 44;
  x.textAlign = "left";
  x.font = `500 12px ${FONT}`;
  for (let l = 1; l <= 4; l++) {
    x.fillStyle = BG[l];
    x.fillRect(lx, ly - 6, 12, 12);
    x.strokeStyle = BD[l];
    x.strokeRect(lx + 0.5, ly - 5.5, 11, 11);
    x.fillStyle = "#14161a";
    const t = NIVELES[l] + ": " + cnt[l];
    x.fillText(t, lx + 18, ly);
    lx += 18 + x.measureText(t).width + 22;
  }
  return c;
}

export function ishiCanvas(I: Ishi, name: string) {
  const cats = I.cats, m = cats.length, pad = 24, headW = 200, headH = 96, titleH = 56;
  const nT = Math.ceil(m / 2), nB = m - nT, per = Math.max(nT, nB, 1);
  let mc = 1;
  cats.forEach((c) => {
    mc = Math.max(mc, causes(c.c).length);
  });
  const half = Math.max(190, mc * 30 + 90);
  const sx0 = pad + 90;
  const W = Math.max(1000, per * 210 + headW + sx0 + pad + 20);
  const H = titleH + half * 2 + pad;
  const { c: cv, x } = mk(W, H);
  const sy = titleH + half, sx1 = W - pad - headW, sl = sx1 - sx0;
  title(x, "Diagrama de Ishikawa", name);
  x.strokeStyle = "#14161a";
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(sx0, sy);
  x.lineTo(sx1, sy);
  x.stroke();
  rr(x, sx1, sy - headH / 2, headW, headH, 12);
  x.fillStyle = "#7c3aed";
  x.fill();
  x.font = `700 14px ${FONT}`;
  x.fillStyle = "#fff";
  x.textAlign = "center";
  const hl = wrap(x, I.e || "Problema", headW - 24, 4);
  hl.forEach((t, k) => x.fillText(t, sx1 + headW / 2, sy + (k - (hl.length - 1) / 2) * 18));
  if (!m) {
    x.fillStyle = "#6b7280";
    x.font = `400 13px ${FONT}`;
    x.fillText("Agrega categorías para ver el diagrama.", sx0 + sl / 2, sy - 30);
  }
  const yT = titleH, yB = titleH + half * 2;
  cats.forEach((c, k) => {
    const top = k % 2 === 0;
    const idx = Math.floor(k / 2);
    const cs = top ? nT : nB;
    const slot = sl / cs;
    const ax = sx0 + slot * (idx + 1) - 35;
    const lx = ax - 90;
    const y1 = top ? yT + 28 : yB - 28;
    const ll = Math.min(slot - 24, 190);
    const ls = causes(c.c);
    const n = ls.length;
    x.strokeStyle = "#7c3aed";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(lx, y1);
    x.lineTo(ax, sy);
    x.stroke();
    const ry = top ? yT : yB - 28;
    rr(x, lx - 65, ry, 130, 28, 8);
    x.fillStyle = "#f1eaff";
    x.fill();
    x.strokeStyle = "#7c3aed";
    x.lineWidth = 1.2;
    x.stroke();
    x.fillStyle = "#7c3aed";
    x.font = `700 13px ${FONT}`;
    x.textAlign = "center";
    x.fillText(fit(x, c.n || "Categoría", 118), lx, ry + 14.5);
    ls.forEach((t, j) => {
      const f = (j + 1) / (n + 1);
      const px = lx + (ax - lx) * f;
      const py = y1 + (sy - y1) * f;
      x.strokeStyle = "#9aa3af";
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(px - ll, py);
      x.lineTo(px, py);
      x.stroke();
      x.beginPath();
      x.arc(px, py, 2.5, 0, Math.PI * 2);
      x.fillStyle = "#7c3aed";
      x.fill();
      x.fillStyle = "#14161a";
      x.font = `400 12px ${FONT}`;
      x.textAlign = "left";
      x.fillText(fit(x, t, ll - 4), px - ll + 3, py - 8);
    });
  });
  return cv;
}
