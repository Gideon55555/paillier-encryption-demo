"use client";

import * as React from "react";
import {
  Button,
  Chip,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import AddIcon from "@mui/icons-material/Add";
import CheckBoxOutlinedIcon from "@mui/icons-material/CheckBoxOutlined";
import ThumbUpOffAltOutlinedIcon from "@mui/icons-material/ThumbUpOffAltOutlined";
import ThumbDownOffAltOutlinedIcon from "@mui/icons-material/ThumbDownOffAltOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { Panel } from "@/components/Panel";
import { FormulaBlock } from "@/components/FormulaBlock";
import type { Voter } from "../types";

export function VotingBoothPanel({
  voters,
  onAddVoter,
  onRemoveVoter,
  onVote,
  disabled,
}: {
  voters: Voter[];
  onAddVoter: () => void;
  onRemoveVoter: (id: string) => void;
  onVote: (id: string, choice: 0 | 1) => void;
  disabled: boolean;
}) {
  const total = voters.length;
  const voted = voters.filter((v) => v.hasVoted).length;
  const yes = voters.filter((v) => v.hasVoted && v.choice === 1).length;
  const no = voters.filter((v) => v.hasVoted && v.choice === 0).length;

  return (
    <Panel
      title="Voting Booth"
      icon={<CheckBoxOutlinedIcon fontSize="small" />}
      actions={
        <Button
          variant="contained"
          color="success"
          size="small"
          startIcon={<AddIcon />}
          onClick={onAddVoter}
          disabled={disabled}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: 2,
            px: 2,
          }}
        >
          Add Voter
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip
            size="small"
            icon={<GroupsOutlinedIcon />}
            label={`${total} Voters`}
            variant="outlined"
            sx={{ borderColor: "rgba(255,255,255,0.12)" }}
          />
          <Chip
            size="small"
            label={`${voted} / ${total} Voted`}
            variant="outlined"
            sx={{ borderColor: "rgba(255,255,255,0.12)" }}
          />
          <Chip
            size="small"
            icon={<ThumbUpOffAltOutlinedIcon />}
            label={`${yes} Yes`}
            variant="outlined"
            sx={{
              borderColor: "rgba(34, 197, 94, 0.35)",
              color: "#4ade80",
              backgroundColor: "rgba(34, 197, 94, 0.06)",
            }}
          />
          <Chip
            size="small"
            icon={<ThumbDownOffAltOutlinedIcon />}
            label={`${no} No`}
            variant="outlined"
            sx={{
              borderColor: "rgba(239, 68, 68, 0.35)",
              color: "#fca5a5",
              backgroundColor: "rgba(239, 68, 68, 0.06)",
            }}
          />
        </div>

        <div className="rounded-xl border border-border bg-card">
          <div className="max-h-48 overflow-auto p-3">
            {voters.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No voters yet. Click "Add Voter" to begin.
              </div>
            ) : (
              <div className="space-y-2">
                <div className="hidden grid-cols-[120px_160px_90px_1fr_36px] items-center gap-3 px-3 pb-2 text-[11px] font-semibold text-muted-foreground md:grid">
                  <div>Voter</div>
                  <div>Vote</div>
                  <div>Random r</div>
                  <div>Ciphertext c</div>
                  <div />
                </div>

                {voters.map((v, idx) => (
                  <div
                    key={v.id}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-card p-3 md:grid-cols-[120px_160px_90px_1fr_36px] md:items-center md:gap-3"
                  >
                    <div className="flex items-center justify-between md:block">
                      <div className="text-sm font-medium text-foreground">Voter {idx + 1}</div>
                      <div className="text-xs text-muted-foreground md:mt-0.5">
                        {v.hasVoted ? "Voted" : "Not voted"}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ToggleButtonGroup
                        size="small"
                        value={v.hasVoted ? v.choice : null}
                        exclusive
                        onChange={(_, val) => {
                          if (val === null) return;
                          onVote(v.id, val as 0 | 1);
                        }}
                        disabled={disabled || v.hasVoted}
                      >
                        <ToggleButton value={1}>
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <ThumbUpOffAltOutlinedIcon fontSize="inherit" /> Yes
                          </span>
                        </ToggleButton>
                        <ToggleButton value={0}>
                          <span className="inline-flex items-center gap-1 text-red-300">
                            <ThumbDownOffAltOutlinedIcon fontSize="inherit" /> No
                          </span>
                        </ToggleButton>
                      </ToggleButtonGroup>
                    </div>

                    <div className="font-mono text-xs text-emerald-300">
                      {v.hasVoted && v.r !== undefined ? v.r.toString() : "—"}
                    </div>

                    <div className="font-mono text-xs text-foreground">
                      {v.hasVoted && v.ciphertext !== undefined ? v.ciphertext.toString() : "—"}
                    </div>

                    <div className="flex justify-end md:justify-center">
                      <IconButton
                        size="small"
                        onClick={() => onRemoveVoter(v.id)}
                        disabled={disabled}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <FormulaBlock
          label="Encryption Formula:"
          formula="c = g^m × r^n  mod  n²"
          note="Where m ∈ {0, 1} (No = 0, Yes = 1), r is random, and (n, g) is the public key."
        />
      </div>
    </Panel>
  );
}
