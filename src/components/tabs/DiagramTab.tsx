import { useRef } from "react";
import type { DiagramDef, Dd, Riesgo } from "../../types";
import { useCanvasDraw } from "../../hooks/useCanvasDraw";
import ActionBar from "../ui/ActionBar";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { FieldGrid, Input, Label, Textarea } from "../ui/Field";
import ImageButtons, { fileName } from "../ui/ImageButtons";

interface Props {
  g: DiagramDef;
  data: Dd;
  onChange: (d: Dd) => void;
  R: Riesgo[];
  nombre: string;
}

export default function DiagramTab({ g, data, onChange, R, nombre }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useCanvasDraw(ref, () => g.draw(data, nombre), [g, data, nombre]);

  const set = (k: string, value: string) => onChange({ ...data, [k]: value });

  return (
    <Card title={g.t} description={<span dangerouslySetInnerHTML={{ __html: g.h }} />}>
      <FieldGrid>
        {g.f.map(([k, label, rows]) => (
          <div key={k}>
            <Label>{label}</Label>
            {rows ? (
              <Textarea mono rows={rows} spellCheck={false} value={data[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
            ) : (
              <Input value={data[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
            )}
          </div>
        ))}
      </FieldGrid>
      {g.b && (
        <ActionBar>
          <Button variant="outline" onClick={() => onChange(g.b![1](data, R))}>{g.b[0]}</Button>
        </ActionBar>
      )}
      <div className="mt-4 overflow-x-auto">
        <canvas ref={ref} />
      </div>
      <ImageButtons build={() => g.draw(data, nombre)} file={fileName(nombre, g.id)} />
    </Card>
  );
}
