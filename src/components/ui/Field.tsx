import type { InputHTMLAttributes, LabelHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

const FIELD =
  "rounded-[10px] border border-borde bg-white text-[.85rem] text-ink outline-none " +
  "hover:border-[#8a93a0] focus:border-azul focus:ring-[3px] focus:ring-azul/15 " +
  "disabled:cursor-not-allowed disabled:bg-soft disabled:text-mut";

const MONO = "font-mono text-[.8rem]";

export function Label({ className, ...rest }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-[.8rem] font-semibold", className)} {...rest} />;
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(FIELD, "w-full px-2.5 py-2", className)} {...rest} />;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Versión angosta para escalas numéricas (1–5) */
  narrow?: boolean;
}

export function Select({ narrow, className, ...rest }: SelectProps) {
  return (
    <select
      className={cn(FIELD, narrow ? "w-[62px] px-1.5 py-[5px] max-md:w-[84px]" : "w-full px-2.5 py-2", className)}
      {...rest}
    />
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  mono?: boolean;
}

export function Textarea({ mono, className, ...rest }: TextareaProps) {
  return (
    <textarea
      className={cn(FIELD, "min-h-[58px] w-full resize-y px-2.5 py-2 leading-[1.35]", mono && MONO, className)}
      {...rest}
    />
  );
}

/** Rejilla responsive para agrupar campos */
export function FieldGrid({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5", className)}>{children}</div>;
}
