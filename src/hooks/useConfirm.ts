import { useCallback, useEffect, useRef, useState } from "react";

/** Botón de "toca otra vez para confirmar": el primer clic arma, el segundo ejecuta. */
export function useConfirm(timeout = 3000) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const confirm = useCallback(
    (action: () => void) => {
      if (armed) {
        window.clearTimeout(timer.current);
        setArmed(false);
        action();
      } else {
        setArmed(true);
        timer.current = window.setTimeout(() => setArmed(false), timeout);
      }
    },
    [armed, timeout]
  );

  return { armed, confirm };
}
