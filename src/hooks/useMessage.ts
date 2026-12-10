import { useCallback, useEffect, useRef, useState } from "react";

export interface Msg {
  t: string;
  ok: boolean;
}

/** Mensaje temporal (3,5 s) junto a los botones */
export function useMessage() {
  const [msg, setMsg] = useState<Msg | null>(null);
  const tm = useRef<number | undefined>(undefined);
  const say = useCallback((t: string, ok: boolean) => {
    setMsg({ t, ok });
    window.clearTimeout(tm.current);
    tm.current = window.setTimeout(() => setMsg(null), 3500);
  }, []);
  useEffect(() => () => window.clearTimeout(tm.current), []);
  return { msg, say };
}
