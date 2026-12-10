import { Fragment } from "react";
import type { Riesgo } from "../../types";
import { ESCALA, lvl } from "../../lib/risk";
import { LEVEL_BG } from "../../styles/levels";

const HEAD = "flex min-h-0 items-center justify-center text-[.72rem] text-mut max-md:text-[.62rem]";

export default function HeatMap({ R }: { R: Riesgo[] }) {
  return (
    <div className="grid max-w-[560px] grid-cols-[64px_repeat(5,1fr)] gap-1 max-md:grid-cols-[44px_repeat(5,minmax(0,1fr))] max-md:gap-[3px]">
      <div />
      {ESCALA.map((m) => <div key={m} className={HEAD}>Impacto {m}</div>)}
      {[5, 4, 3, 2, 1].map((p) => (
        <Fragment key={p}>
          <div className={HEAD}>Prob. {p}</div>
          {ESCALA.map((m) => {
            const dots = R.map((x, i) => ({ x, i })).filter(({ x }) => x.p === p && x.i === m);
            return (
              <div
                key={m}
                className={`flex min-h-[52px] flex-wrap items-center justify-center gap-[3px] rounded-lg p-[3px] text-[.78rem] text-[#4b5563] max-md:min-h-11 max-md:text-[.7rem] ${LEVEL_BG[lvl(p * m)]}`}
              >
                {dots.length
                  ? dots.map(({ x, i }) => (
                    <span
                      key={x.id}
                      className="inline-flex size-[22px] items-center justify-center rounded-full bg-azul text-[.7rem] font-bold text-white max-md:size-[19px] max-md:text-[.62rem]"
                    >
                      {i + 1}
                    </span>
                  ))
                  : p * m}
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}
