import { useEffect, useRef, useState } from "react";
import type { PlantState } from "../../types";
import { PT, plantUrl } from "../../lib/plantuml";
import { downloadBlob } from "../../lib/canvas";
import { useMessage } from "../../hooks/useMessage";
import ActionBar from "../ui/ActionBar";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { FieldGrid, Label, Select, Textarea } from "../ui/Field";
import MsgText from "../ui/MsgText";

interface Props {
  plant: PlantState;
  setPlant: (fn: (prev: PlantState) => PlantState) => void;
}

export default function PlantUmlTab({ plant, setPlant }: Props) {
  const code = plant.c[plant.t] ?? PT[plant.t][1];
  const [src, setSrc] = useState("");
  const [estado, setEstado] = useState("");
  const lastSrc = useRef("");
  const { msg, say } = useMessage();

  // Genera la URL de la imagen 500 ms después del último cambio
  useEffect(() => {
    let vivo = true;
    setEstado("Generando…");
    const h = window.setTimeout(async () => {
      const u = await plantUrl("png", code);
      if (!vivo) return;
      if (u === lastSrc.current) setEstado("");
      lastSrc.current = u;
      setSrc(u);
    }, 500);
    return () => {
      vivo = false;
      window.clearTimeout(h);
    };
  }, [code]);

  /** Descarga la imagen; si el servidor bloquea fetch (CORS), se abre en otra pestaña */
  const getBlob = async (f: "png" | "svg") => {
    const u = await plantUrl(f, code);
    try {
      const r = await fetch(u);
      if (!r.ok) throw new Error("http");
      return await r.blob();
    } catch {
      window.open(u, "_blank");
      throw 1;
    }
  };

  const baseName = PT[plant.t][0].replace(/\W+/g, "_");

  const download = async (f: "png" | "svg") => {
    try {
      downloadBlob(await getBlob(f), `${baseName}.${f}`);
      say("Descargado.", true);
    } catch (e) {
      if (e === 1) say("Se abrió en otra pestaña; guárdala desde ahí.", false);
    }
  };

  const copyImage = async () => {
    if (!(navigator.clipboard && "ClipboardItem" in window)) {
      say("Tu navegador no permite copiar imágenes; usa Descargar.", false);
      return;
    }
    try {
      const b = await getBlob("png");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": b })]);
      say("Imagen copiada.", true);
    } catch (e) {
      if (e !== 1) say("No se pudo copiar; usa Descargar.", false);
    }
  };

  const copyCode = () =>
    navigator.clipboard.writeText(code).then(
      () => say("Código copiado.", true),
      () => say("No se pudo copiar el código.", false)
    );

  const restore = () =>
    setPlant((p) => {
      const c = { ...p.c };
      delete c[p.t];
      return { ...p, c };
    });

  return (
    <Card
      title="Diagramas PlantUML"
      description="Elige el tipo de diagrama, edita el código y la imagen se genera sola. Necesita internet: el código se envía al servidor público de PlantUML (plantuml.com) para dibujarlo."
    >
      <FieldGrid>
        <div>
          <Label htmlFor="pt">Tipo de diagrama</Label>
          <Select id="pt" value={plant.t} onChange={(e) => setPlant((p) => ({ ...p, t: e.target.value }))}>
            {Object.keys(PT).map((k) => <option key={k} value={k}>{PT[k][0]}</option>)}
          </Select>
        </div>
      </FieldGrid>

      <Label htmlFor="pc" className="mt-3.5">Código PlantUML</Label>
      <Textarea
        id="pc"
        mono
        rows={14}
        spellCheck={false}
        value={code}
        onChange={(e) => setPlant((p) => ({ ...p, c: { ...p.c, [p.t]: e.target.value } }))}
      />
      <ActionBar>
        <Button variant="outline" onClick={restore}>Restaurar ejemplo</Button>
        <Button variant="outline" onClick={copyCode}>Copiar código</Button>
      </ActionBar>

      <div className="mt-4 overflow-x-auto">
        {src && (
          <img
            src={src}
            alt="Diagrama PlantUML"
            className="rounded-[10px] border border-line bg-white p-2"
            onLoad={() => setEstado("")}
            onError={() => setEstado("No se pudo cargar la imagen. Revisa tu conexión a internet.")}
          />
        )}
        <div className="text-[.8rem] text-mut">{estado}</div>
      </div>

      <ActionBar>
        <Button variant="outline" onClick={copyImage}>Copiar imagen</Button>
        <Button onClick={() => download("png")}>Descargar PNG</Button>
        <Button variant="outline" onClick={() => download("svg")}>Descargar SVG</Button>
        <MsgText msg={msg} />
      </ActionBar>
    </Card>
  );
}
