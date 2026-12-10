import type { Msg } from "../../hooks/useMessage";
import { cn } from "../../lib/cn";

export default function MsgText({ msg }: { msg: Msg | null }) {
  return (
    <span className={cn("m-0 flex-auto self-center text-[.8rem]", msg?.ok ? "text-[#00892a]" : "text-[#b45a00]")}>
      {msg?.t ?? ""}
    </span>
  );
}
