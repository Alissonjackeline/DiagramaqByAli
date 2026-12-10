import Tag from "../ui/Tag";

/** Cantidad de riesgos por nivel; `counts` es el resultado de countByLevel */
export default function LevelSummary({ counts }: { counts: number[] }) {
  return (
    <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
      {[4, 3, 2, 1].map((k) => (
        <div key={k} className="flex items-center justify-between rounded-[10px] border border-line bg-soft px-3.5 py-3">
          <Tag level={k} />
          <b className="text-[1.4rem]">{counts[k]}</b>
        </div>
      ))}
    </div>
  );
}
