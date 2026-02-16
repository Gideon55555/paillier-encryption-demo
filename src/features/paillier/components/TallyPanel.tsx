"use client";

import * as React from "react";
import SummarizeOutlinedIcon from "@mui/icons-material/SummarizeOutlined";
import FunctionsOutlinedIcon from "@mui/icons-material/FunctionsOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import { Button } from "@mui/material";
import { Panel } from "@/components/Panel";

export function TallyPanel({
  hasVotes,
  encryptedSum,
  decryptedSum,
  totalVotes,
  actualYesVotes,
  onComputeEncryptedSum,
  onDecryptSum,
}: {
  hasVotes: boolean;
  encryptedSum?: bigint;
  decryptedSum?: bigint;
  totalVotes: number;
  actualYesVotes: number;
  onComputeEncryptedSum: () => void;
  onDecryptSum: () => void;
}) {
  const [showSteps, setShowSteps] = React.useState(false);
  const verified = decryptedSum !== undefined && decryptedSum === BigInt(actualYesVotes);

  return (
    <Panel
      title="Homomorphic Vote Tally"
      icon={<SummarizeOutlinedIcon fontSize="small" />}
    >
      <div className="space-y-5">
        {!hasVotes ? (
          <div className="py-7 text-center text-sm text-muted-foreground">
            No votes cast yet. Cast votes in the voting booth above.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                Step 1
              </span>
              <div className="text-sm font-semibold text-foreground">Homomorphic Addition</div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="text-sm text-muted-foreground">
                Multiply all ciphertexts to compute encrypted sum:
              </div>
              <div className="mt-3 font-mono text-sm text-muted-foreground">
                {totalVotes <= 1
                  ? "C_sum = c₁  mod  n²"
                  : "C_sum = c₁ × c₂ × … × c_n  mod  n²"}
              </div>
            </div>

            <Button
              variant="outlined"
              onClick={onComputeEncryptedSum}
              fullWidth
              startIcon={<FunctionsOutlinedIcon className="text-emerald-400" />}
              sx={{
                textTransform: "none",
                fontWeight: 800,
                borderRadius: 2,
                py: 1.3,
                borderColor: "hsl(var(--border))",
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                backgroundImage: "none",
                "&:hover": {
                  borderColor: "hsl(var(--border))",
                  backgroundColor: "hsl(var(--card))",
                  backgroundImage: "none",
                },
                "&.Mui-disabled": {
                  borderColor: "hsl(var(--border))",
                },
              }}
            >
              Compute Encrypted Sum
            </Button>

            {encryptedSum !== undefined ? (
              <div className="rounded-xl border border-emerald-500/30 bg-card p-5">
                <div className="text-sm text-muted-foreground">
                  Encrypted Sum (C_sum):
                </div>
                <div className="mt-3 font-mono text-sm text-emerald-300">
                  {encryptedSum.toString()}
                </div>
              </div>
            ) : null}

            {encryptedSum !== undefined && (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    Step 2
                  </span>
                  <div className="text-sm font-semibold text-foreground">Decrypt Result</div>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                  <div className="text-sm text-muted-foreground">
                    Decrypt the sum using the private key.
                  </div>
                  <div className="mt-3 font-mono text-sm text-muted-foreground">
                    m = L(C_sum^λ mod n²) × μ mod n
                  </div>
                </div>

                <Button
                  variant="contained"
                  color="success"
                  onClick={onDecryptSum}
                  fullWidth
                  sx={{
                    textTransform: "none",
                    fontWeight: 800,
                    borderRadius: 2,
                    py: 1.4,
                  }}
                >
                  Decrypt Vote Sum
                </Button>

                {decryptedSum !== undefined ? (
                  <>
                    <div className="border-t border-border" />

                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        Result
                      </span>
                      <div className="text-sm font-semibold text-foreground">Decryption Result</div>
                    </div>

                    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_72px_1fr]">
                      <div className="rounded-xl border border-border bg-card p-6 text-center">
                        <div className="text-xs text-muted-foreground">Decrypted Sum</div>
                        <div className="mt-4 text-4xl font-extrabold text-emerald-300">
                          {decryptedSum.toString()}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">Yes votes</div>
                      </div>

                      <div className="hidden justify-center md:flex">
                        <ArrowForwardRoundedIcon sx={{ fontSize: 34, color: "hsl(var(--muted-foreground))" }} />
                      </div>

                      <div className="rounded-xl border border-border bg-card p-6 text-center">
                        <div className="text-xs text-muted-foreground">Actual Yes Votes</div>
                        <div className="mt-4 text-4xl font-extrabold text-foreground">
                          {actualYesVotes}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">(counted plaintext)</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowSteps((s) => !s)}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <span
                        className={
                          "inline-flex " + (showSteps ? "rotate-180" : "rotate-0")
                        }
                      >
                        <KeyboardArrowDownRoundedIcon fontSize="small" />
                      </span>
                      Show calculation steps
                    </button>

                    {showSteps ? (
                      <div className="rounded-xl border border-border bg-card p-5">
                        <div className="space-y-2 font-mono text-xs text-muted-foreground">
                          <div>1) C_sum = Π c_i  mod  n²</div>
                          <div>2) u = C_sum^λ  mod  n²</div>
                          <div>3) m = L(u) × μ  mod  n</div>
                        </div>
                      </div>
                    ) : null}

                    {verified ? (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                        <div className="flex items-center justify-center gap-2 text-sm font-semibold text-emerald-300">
                          <CheckCircleOutlineRoundedIcon fontSize="small" />
                          Decryption Verified!
                        </div>
                      </div>
                    ) : null}

                    <div className="text-sm text-muted-foreground">
                      The homomorphic encryption correctly computed the sum of all votes without ever decrypting individual ballots!
                    </div>
                  </>
                ) : null}
              </div>
            )}
          </div>
        )}
      </div>
    </Panel>
  );
}
