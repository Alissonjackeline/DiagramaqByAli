import { RefObject, useEffect, useState } from "react";
import { show } from "../lib/canvas";

/** Dibuja en un <canvas> visible cada vez que cambian las dependencias (y cuando carga la fuente). */
export function useCanvasDraw(ref: RefObject<HTMLCanvasElement>, build: () => HTMLCanvasElement, deps: unknown[]) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    document.fonts?.ready.then(() => setTick((t) => t + 1));
  }, []);
  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    try {
      show(p, build());
    } catch (e) {
      console.error(e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
}
