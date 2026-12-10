import { downloadBlob } from "../../lib/canvas";
import { useMessage } from "../../hooks/useMessage";
import ActionBar from "./ActionBar";
import Button from "./Button";
import MsgText from "./MsgText";

interface Props {
  build: () => HTMLCanvasElement;
  file: string;
}

export default function ImageButtons({ build, file }: Props) {
  const { msg, say } = useMessage();
  const getBlob = () => new Promise<Blob | null>((res) => build().toBlob(res, "image/png"));

  const down = async () => {
    try {
      const bl = await getBlob();
      if (!bl) throw new Error("sin imagen");
      downloadBlob(bl, file);
      say("Imagen descargada.", true);
    } catch {
      say("No se pudo generar la imagen.", false);
    }
  };

  const copy = async () => {
    if (!(navigator.clipboard && "ClipboardItem" in window)) {
      say("Tu navegador no permite copiar imágenes; usa Descargar.", false);
      return;
    }
    try {
      const bl = await getBlob();
      if (!bl) throw new Error("sin imagen");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": bl })]);
      say("Imagen copiada al portapapeles.", true);
    } catch {
      say("No se pudo copiar; usa Descargar.", false);
    }
  };

  return (
    <ActionBar>
      <Button variant="outline" onClick={copy}>Copiar imagen</Button>
      <Button onClick={down}>Descargar imagen</Button>
      <MsgText msg={msg} />
    </ActionBar>
  );
}

export const fileName = (nombre: string, suffix: string) =>
  (nombre.replace(/[^\w\-]+/g, "_") || "matriz") + "_" + suffix + ".png";
