/** Causas: una por línea, sin vacías */
export const causes = (c: string) =>
  String(c || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
