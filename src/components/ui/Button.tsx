import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type Variant = "solid" | "outline" | "danger";

const BASE = "cursor-pointer rounded-[10px] border font-semibold max-md:flex-[1_1_100%]";

const VARIANTS: Record<Variant, string> = {
  solid: "border-azul bg-azul px-4 py-[9px] text-[.85rem] text-white",
  outline: "border-azul bg-white px-4 py-[9px] text-[.85rem] text-azul",
  danger: "border-[#f7b9bd] bg-white px-2.5 py-[5px] text-[.85rem] text-rojo",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export default function Button({ variant = "solid", className, type = "button", ...rest }: Props) {
  return <button type={type} className={cn(BASE, VARIANTS[variant], className)} {...rest} />;
}
