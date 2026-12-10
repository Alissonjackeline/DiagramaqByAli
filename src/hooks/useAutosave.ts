import { useEffect, useRef, useState } from "react";

export interface SaveState {
  text: string;
  kind: "ok" | "warn";
}

/**
 * Guarda `value` mediante `onSave` unos ms después del último cambio (omite la carga inicial).
 * No conoce localStorage: quien lo usa decide cómo se guarda.
 */
export function useAutosave<T>(value: T, onSave: (value: T) => void, initial: SaveState, delay = 300) {
  const [status, setStatus] = useState<SaveState>(initial);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = window.setTimeout(() => {
      try {
        onSave(value);
        setStatus({ text: "Guardado automáticamente en este navegador.", kind: "ok" });
      } catch {
        setStatus({ text: "No se pudo guardar en este navegador.", kind: "warn" });
      }
    }, delay);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return status;
}
