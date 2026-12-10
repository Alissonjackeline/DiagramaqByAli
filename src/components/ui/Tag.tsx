import { LEVEL_TAG } from "../../styles/levels";
import { NIVELES } from "../../lib/risk";

/** Pastilla con el nombre del nivel de riesgo (1–4) */
export default function Tag({ level }: { level: number }) {
  return (
    <span className={`inline-block w-fit whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[.72rem] font-semibold ${LEVEL_TAG[level]}`}>
      {NIVELES[level]}
    </span>
  );
}
