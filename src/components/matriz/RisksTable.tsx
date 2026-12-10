import type { ReactNode } from "react";
import type { Riesgo } from "../../types";
import { ESCALA, TIPOS, TRAT, lvl } from "../../lib/risk";
import type { IndexedRisk } from "../../lib/risk";
import { cn } from "../../lib/cn";
import Button from "../ui/Button";
import { Input, Select, Textarea } from "../ui/Field";
import Tag from "../ui/Tag";

/** Celda: en pantallas chicas se muestra como "etiqueta + valor" */
function Cell({ label, center, children }: { label: string; center?: boolean; children: ReactNode }) {
  return (
    <td
      data-label={label}
      className={cn(
        "border-b border-line px-2 py-[7px] align-middle",
        center && "text-center max-md:text-left",
        "max-md:grid max-md:grid-cols-[92px_minmax(0,1fr)] max-md:items-center max-md:gap-2 max-md:border-0 max-md:px-0 max-md:py-[5px]",
        "before:hidden before:text-[.75rem] before:font-semibold before:text-mut before:content-[attr(data-label)] max-md:before:block"
      )}
    >
      {children}
    </td>
  );
}

const TH = "border-b border-line bg-soft px-2 py-[7px] text-left text-[.75rem] font-semibold text-mut";

interface Props {
  rows: IndexedRisk[];
  /** id del riesgo recién agregado (recibe el foco al aparecer) */
  newId: string | null;
  onUpdate: (id: string, patch: Partial<Riesgo>) => void;
  onRemove: (id: string) => void;
}

export default function RisksTable({ rows, newId, onUpdate, onRemove }: Props) {
  return (
    <div className="overflow-x-auto">
      <table id="tabla" className="w-full min-w-[940px] border-collapse text-[.84rem] max-md:block max-md:min-w-0">
        <thead className="max-md:hidden">
          <tr>
            <th className={cn(TH, "w-[1%] whitespace-nowrap")}>N°</th>
            <th className={cn(TH, "min-w-[120px]")}>Tipo</th>
            <th className={cn(TH, "w-[38%] min-w-[150px]")}>Riesgo</th>
            <th className={cn(TH, "w-[1%] whitespace-nowrap")}>Prob.</th>
            <th className={cn(TH, "w-[1%] whitespace-nowrap")}>Impacto</th>
            <th className={cn(TH, "w-[1%] whitespace-nowrap")}>Valor</th>
            <th className={cn(TH, "w-[1%] whitespace-nowrap")}>Nivel</th>
            <th className={cn(TH, "min-w-[130px]")}>Tratamiento</th>
            <th className={cn(TH, "w-[28%] min-w-[140px]")}>Control</th>
            <th className={cn(TH, "w-[1%] whitespace-nowrap")}></th>
          </tr>
        </thead>
        <tbody className="max-md:block">
          {rows.length === 0 && (
            <tr className="max-md:block">
              <td colSpan={10} className="p-4 text-center text-mut max-md:block">
                No hay riesgos para mostrar. Agrega uno o cambia los filtros.
              </td>
            </tr>
          )}
          {rows.map(({ x, i }) => {
            const v = x.p * x.i;
            return (
              <tr
                key={x.id}
                className="max-md:mb-3 max-md:block max-md:rounded-xl max-md:border max-md:border-line max-md:bg-soft max-md:px-3 max-md:py-2.5"
              >
                <Cell label="N°" center>{i + 1}</Cell>
                <Cell label="Tipo">
                  <Select value={x.t} onChange={(e) => onUpdate(x.id, { t: e.target.value })}>
                    {TIPOS.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Cell>
                <Cell label="Riesgo">
                  <Input
                    value={x.r}
                    placeholder="Describe el riesgo"
                    autoFocus={x.id === newId}
                    onChange={(e) => onUpdate(x.id, { r: e.target.value })}
                  />
                </Cell>
                <Cell label="Prob." center>
                  <Select narrow value={x.p} onChange={(e) => onUpdate(x.id, { p: +e.target.value })}>
                    {ESCALA.map((n) => <option key={n}>{n}</option>)}
                  </Select>
                </Cell>
                <Cell label="Impacto" center>
                  <Select narrow value={x.i} onChange={(e) => onUpdate(x.id, { i: +e.target.value })}>
                    {ESCALA.map((n) => <option key={n}>{n}</option>)}
                  </Select>
                </Cell>
                <Cell label="Valor" center><b>{v}</b></Cell>
                <Cell label="Nivel"><Tag level={lvl(v)} /></Cell>
                <Cell label="Tratamiento">
                  <Select value={x.m} onChange={(e) => onUpdate(x.id, { m: e.target.value })}>
                    {TRAT.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Cell>
                <Cell label="Control">
                  <Textarea rows={2} placeholder="Control propuesto" value={x.c} onChange={(e) => onUpdate(x.id, { c: e.target.value })} />
                </Cell>
                <td className="border-b border-line px-2 py-[7px] align-middle max-md:block max-md:border-0 max-md:px-0 max-md:pb-[5px] max-md:pt-2">
                  <Button variant="danger" aria-label="Eliminar" className="max-md:w-full" onClick={() => onRemove(x.id)}>
                    Eliminar
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
