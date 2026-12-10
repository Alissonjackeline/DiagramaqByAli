import { useState } from "react";
import type { RiskFilters } from "../lib/risk";

const NIVELES_INICIALES = [false, true, true, true, true];

export function useRiskFilters() {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [niveles, setNiveles] = useState(NIVELES_INICIALES);

  const toggleNivel = (k: number) => setNiveles((o) => o.map((v, j) => (j === k ? !v : v)));
  const reset = () => {
    setQ("");
    setTipo("");
    setNiveles(NIVELES_INICIALES);
  };

  const filters: RiskFilters = { q, tipo, niveles };
  return { filters, setQ, setTipo, toggleNivel, reset };
}
