import type { Riesgo } from "../../types";
import { lvl } from "../../lib/risk";
import { LEVEL_BG } from "../../styles/levels";

export default function BarsChart({ R }: { R: Riesgo[] }) {
  return (
    <>
      <div className="flex h-[230px] max-w-[760px] items-end gap-2 border-b border-borde px-1 pt-2.5 max-md:h-[190px] max-md:gap-1">
        {R.length === 0 && <div className="w-full p-4 text-center text-mut">Agrega riesgos para ver el gráfico.</div>}
        {R.map((x) => {
          const v = x.p * x.i;
          return (
            <div key={x.id} title={x.r} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end text-[.75rem] max-md:text-[.65rem]">
              <span>{v}</span>
              <i
                className={`block w-full max-w-[46px] rounded-t-md border border-black/10 ${LEVEL_BG[lvl(v)]}`}
                style={{ height: `${v * 4}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex max-w-[760px] gap-2 p-1 max-md:gap-1">
        {R.map((x, i) => (
          <span key={x.id} className="flex-1 text-center text-[.75rem] font-semibold text-mut">{i + 1}</span>
        ))}
      </div>
    </>
  );
}
