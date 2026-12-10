/** Une clases de Tailwind ignorando valores falsos */
export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");
