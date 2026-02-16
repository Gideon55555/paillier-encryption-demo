import * as React from "react";

export function FormulaBlock({
  label,
  formula,
  note,
}: {
  label: string;
  formula: string;
  note?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-xs font-semibold text-muted-foreground">{label}</div>
      <div className="mt-2 font-mono text-sm text-emerald-300">{formula}</div>
      {note ? (
        <div className="mt-2 text-xs leading-relaxed text-muted-foreground">{note}</div>
      ) : null}
    </div>
  );
}
