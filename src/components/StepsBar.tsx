import * as React from "react";

export type StepItem = {
  index: number;
  title: string;
  description: string;
};

export function StepsBar({ steps }: { steps: StepItem[] }) {
  return (
    <div className="mt-6 rounded-xl border border-border bg-card-main p-5">
      <div className="mb-4 text-sm font-semibold text-foreground">How It Works</div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <div
            key={s.index}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-700/40">
                {s.index}
              </div>
              <div className="text-xs font-semibold text-foreground">
                {s.title}
              </div>
            </div>
            <div className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {s.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
