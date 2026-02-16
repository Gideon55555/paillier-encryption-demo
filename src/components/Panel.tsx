import * as React from "react";
import { Card, CardContent } from "@mui/material";

export function Panel({
  title,
  icon,
  actions,
  children,
}: {
  title: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card
      variant="outlined"
      className="border-border bg-card-main backdrop-blur-md"
      sx={{ overflow: "hidden", backgroundColor: "hsl(var(--card-main))", backgroundImage: "none" }}
    >
      <CardContent className="p-7">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {icon ? <span className="text-emerald-400">{icon}</span> : null}
            <div className="text-xl font-semibold text-foreground">{title}</div>
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}
