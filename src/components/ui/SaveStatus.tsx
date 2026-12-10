import type { SaveState } from "../../hooks/useAutosave";

const STYLES: Record<SaveState["kind"], string> = {
  ok: "bg-[#e6f9ec] text-[#00892a]",
  warn: "bg-[#fff0e0] text-[#b45a00]",
};

export default function SaveStatus({ text, kind }: SaveState) {
  return <span className={`inline-block rounded-full px-3 py-1 text-[.78rem] font-semibold ${STYLES[kind]}`}>{text}</span>;
}
