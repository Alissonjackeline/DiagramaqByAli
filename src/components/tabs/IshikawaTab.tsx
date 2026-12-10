import { useRef } from "react";
import type { Ishi } from "../../types";
import { ishiCanvas } from "../../lib/charts";
import { useCanvasDraw } from "../../hooks/useCanvasDraw";
import ActionBar from "../ui/ActionBar";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { FieldGrid, Input, Label, Textarea } from "../ui/Field";
import ImageButtons, { fileName } from "../ui/ImageButtons";

interface Props {
  nombre: string;
  I: Ishi;
  setI: (fn: (prev: Ishi) => Ishi) => void;
}

export default function IshikawaTab({ nombre, I, setI }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useCanvasDraw(ref, () => ishiCanvas(I, nombre), [I, nombre]);

  const setCat = (k: number, patch: Partial<Ishi["cats"][number]>) =>
    setI((p) => ({ ...p, cats: p.cats.map((c, j) => (j === k ? { ...c, ...patch } : c)) }));

  return (
    <Card
      title="Diagrama de Ishikawa"
      description="Escribe el problema (efecto) y las causas de cada categoría, una por línea. El diagrama se dibuja solo."
    >
      <Label htmlFor="ie">Problema o efecto</Label>
      <Input
        id="ie"
        placeholder="Ej.: Retrasos en la entrega del proyecto"
        value={I.e}
        onChange={(e) => setI((p) => ({ ...p, e: e.target.value }))}
      />

      <FieldGrid className="mt-3.5">
        {I.cats.length === 0 && <div className="p-4 text-center text-mut">Sin categorías. Agrega una.</div>}
        {I.cats.map((c, k) => (
          <div key={k} className="flex flex-col gap-2 rounded-[10px] border border-line bg-soft p-3">
            <div className="flex gap-2">
              <Input className="font-semibold" value={c.n} placeholder="Categoría" aria-label="Categoría" onChange={(e) => setCat(k, { n: e.target.value })} />
              <Button
                variant="danger"
                className="flex-none max-md:flex-none"
                onClick={() => setI((p) => ({ ...p, cats: p.cats.filter((_, j) => j !== k) }))}
              >
                Eliminar
              </Button>
            </div>
            <Textarea rows={4} placeholder="Una causa por línea" aria-label="Causas" value={c.c} onChange={(e) => setCat(k, { c: e.target.value })} />
          </div>
        ))}
      </FieldGrid>

      {I.cats.length < 8 && (
        <ActionBar>
          <Button variant="outline" onClick={() => setI((p) => ({ ...p, cats: [...p.cats, { n: "Nueva categoría", c: "" }] }))}>
            + Agregar categoría
          </Button>
        </ActionBar>
      )}

      <div className="mt-4 overflow-x-auto">
        <canvas ref={ref} aria-label="Diagrama de Ishikawa" />
      </div>
      <ImageButtons build={() => ishiCanvas(I, nombre)} file={fileName(nombre, "ishikawa")} />
    </Card>
  );
}
