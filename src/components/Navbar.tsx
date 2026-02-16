"use client";

import * as React from "react";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { Chip } from "@mui/material";

export function Navbar() {
  return (
    <div className="sticky top-0 z-50">
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-emerald-500/10 text-emerald-300">
              <ShieldOutlinedIcon fontSize="small" />
            </div>
            <div>
              <div className="text-xl font-bold leading-tight text-foreground">
                Paillier Encryption Demo
              </div>
              <div className="text-sm leading-tight text-muted-foreground">
                Homomorphic Voting System
              </div>
            </div>
          </div>

          <Chip
            size="small"
            label="Interactive Demo"
            variant="outlined"
            color="success"
            sx={{
              borderColor: "rgba(34, 197, 94, 0.55)",
              color: "#4ade80",
              backgroundColor: "rgba(34, 197, 94, 0.06)",
              fontWeight: 600,
            }}
          />
        </div>
      </div>
    </div>
  );
}
