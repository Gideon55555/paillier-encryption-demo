"use client";

import * as React from "react";
import {
  Button,
  Collapse,
  FormControl,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import { Panel } from "@/components/Panel";
import { lcm, modInv, modPow } from "../lib/bigintMath";
import type { PaillierKeyPair } from "../types";

export function KeyGenerationPanel({
  min,
  max,
  onChangeMin,
  onChangeMax,
  selectedP,
  selectedQ,
  onChangeP,
  onChangeQ,
  primes,
  onGenerate,
  keyPair,
}: {
  min: number;
  max: number;
  onChangeMin: (n: number) => void;
  onChangeMax: (n: number) => void;
  selectedP?: number;
  selectedQ?: number;
  onChangeP: (p: number) => void;
  onChangeQ: (q: number) => void;
  primes: number[];
  onGenerate: () => void;
  keyPair?: PaillierKeyPair;
}) {
  const [showPublicDerivation, setShowPublicDerivation] = React.useState(false);
  const [showPrivateDerivation, setShowPrivateDerivation] = React.useState(false);

  const sortedPrimes = React.useMemo(() => [...primes].sort((a, b) => a - b), [primes]);
  const found = sortedPrimes.length;
  const rangeLabel = `[${Math.max(2, min)}, ${Math.max(min, max)}]`;

  const { pOptions, qOptions } = React.useMemo(() => {
    if (sortedPrimes.length === 0) return { pOptions: [], qOptions: [] };
    if (sortedPrimes.length === 1) {
      return {
        pOptions: sortedPrimes[0] === 2 ? [] : sortedPrimes,
        qOptions: [],
      };
    }

    const p: number[] = [];
    const q: number[] = [];
    for (let i = 0; i < sortedPrimes.length; i += 1) {
      const prime = sortedPrimes[i];
      if (i % 2 === 0) {
        if (prime !== 2) p.push(prime);
      }
      else q.push(prime);
    }

    // Always include the largest prime in both lists.
    const last = sortedPrimes[sortedPrimes.length - 1];
    if (last !== 2 && !p.includes(last)) p.push(last);
    if (!q.includes(last)) q.push(last);

    return { pOptions: p, qOptions: q };
  }, [sortedPrimes]);

  const canPickP = pOptions.length > 0;
  const canPickQ = qOptions.length > 0;

  const publicKey = keyPair?.publicKey;
  const privateKey = keyPair?.privateKey;
  const p = keyPair?.p ?? (selectedP ? BigInt(selectedP) : undefined);
  const q = keyPair?.q ?? (selectedQ ? BigInt(selectedQ) : undefined);

  const publicDerivationText = React.useMemo(() => {
    if (!showPublicDerivation) return "";

    if (!p || !q) {
      return "Select p and q to show the public key derivation.";
    }

    try {
      const n = p * q;
      const g = n + 1n;
      const nSquared = n * n;
      return [
        `n = p × q = ${p.toString()} × ${q.toString()} = ${n.toString()}`,
        "",
        `g = n + 1 = ${n.toString()} + 1 = ${g.toString()}`,
        "",
        `n² = ${n.toString()} × ${n.toString()} = ${nSquared.toString()}`,
      ].join("\n");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      return `Failed to compute derivation: ${msg}`;
    }
  }, [p, q, showPublicDerivation]);

  const privateDerivationText = React.useMemo(() => {
    // Avoid any expensive / failure-prone math unless the derivation is actually visible.
    if (!showPrivateDerivation) return "";

    if (!p || !q) {
      return "Select p and q to show the private key derivation.";
    }

    try {
      const n = p * q;
      const g = n + 1n;
      const nSquared = n * n;

      const pMinus1 = p - 1n;
      const qMinus1 = q - 1n;
      const lambda = lcm(pMinus1, qMinus1);

      const gl = modPow(g, lambda, nSquared);
      const l = (gl - 1n) / n;
      const mu = modInv(l, n);

      return [
        "λ = lcm(p-1, q-1)",
        "",
        `λ = lcm(${pMinus1.toString()}, ${qMinus1.toString()}) = ${lambda.toString()}`,
        "",
        "μ = L(g^λ mod n²)^-1 mod n",
        "",
        `g^λ mod n² = ${g.toString()}^${lambda.toString()} mod ${nSquared.toString()} = ${gl.toString()}`,
        "",
        `L(${gl.toString()}) = (${gl.toString()} - 1) / ${n.toString()} = ${l.toString()}`,
        "",
        `μ = ${l.toString()}^-1 mod ${n.toString()} = ${mu.toString()}`,
      ].join("\n");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      return [
        "This (p, q) selection cannot derive μ for Paillier with g = n + 1.",
        "",
        `Reason: ${msg}`,
        "",
        "Try selecting a different range or a different p.",
      ].join("\n");
    }
  }, [p, q, showPrivateDerivation]);

  return (
    <Panel
      title="Key Generation"
      icon={<KeyOutlinedIcon fontSize="small" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-muted-foreground">Min Range</div>
            <TextField
              hiddenLabel
              aria-label="Min Range"
              size="small"
              type="number"
              value={min}
              onChange={(e) => onChangeMin(Number(e.target.value))}
              inputProps={{ min: 2 }}
              fullWidth
            />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-muted-foreground">Max Range</div>
            <TextField
              hiddenLabel
              aria-label="Max Range"
              size="small"
              type="number"
              value={max}
              onChange={(e) => onChangeMax(Number(e.target.value))}
              inputProps={{ min: 3 }}
              fullWidth
            />
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          Found <span className="font-semibold">{found}</span> primes in range{" "}
          <span className="font-semibold">{rangeLabel}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-muted-foreground">Select p</div>
            <FormControl size="small" fullWidth>
              <Select
                displayEmpty
                value={selectedP ?? ""}
                onChange={(e) => onChangeP(Number(e.target.value))}
                inputProps={{ "aria-label": "Select p" }}
                disabled={!canPickP}
              >
                <MenuItem value="" disabled>
                  Choose prime p
                </MenuItem>
                {pOptions.map((p) => (
                  <MenuItem key={p} value={p}>
                    {p}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-semibold text-muted-foreground">Select q</div>
            <FormControl size="small" fullWidth>
              <Select
                displayEmpty
                value={selectedQ ?? ""}
                onChange={(e) => onChangeQ(Number(e.target.value))}
                inputProps={{ "aria-label": "Select q" }}
                disabled={!canPickQ}
              >
                <MenuItem value="" disabled>
                  Choose prime q
                </MenuItem>
                {qOptions
                  .filter((q) => q !== selectedP)
                  .map((q) => (
                    <MenuItem key={q} value={q}>
                      {q}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          </div>
        </div>

        <Button
          variant="contained"
          color="success"
          fullWidth
          onClick={onGenerate}
          disabled={
            found < 2 ||
            !selectedP ||
            !selectedQ ||
            selectedP === selectedQ ||
            !pOptions.includes(selectedP) ||
            !qOptions.includes(selectedQ)
          }
        >
          Generate Key Pair
        </Button>

        <div
          className="mt-5 h-px w-full"
          style={{ backgroundColor: "hsl(var(--border))", opacity: 0.55 }}
        />

        <div className="mt-5 space-y-5">
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <LockOutlinedIcon fontSize="inherit" /> Public Key (n, g)
            </div>

            {publicKey ? (
              <div className="space-y-2 font-mono text-xs text-emerald-300">
                <div>
                  n = <span className="text-emerald-200">{publicKey.n.toString()}</span>
                </div>
                <div>
                  g = <span className="text-emerald-200">{publicKey.g.toString()}</span>
                </div>
                <div>
                  n² = <span className="text-emerald-200">{publicKey.nSquared.toString()}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                Generate keys to display public parameters.
              </div>
            )}

            <button
              type="button"
              className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground focus:outline-none focus-visible:outline-none"
              onClick={() => setShowPublicDerivation((s) => !s)}
            >
              <KeyboardArrowDownRoundedIcon
                fontSize="inherit"
                className={showPublicDerivation ? "rotate-180" : ""}
              />
              {showPublicDerivation ? "Hide derivation" : "Show derivation"}
            </button>

            <Collapse in={showPublicDerivation}>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-border bg-card p-3 font-mono text-xs text-muted-foreground">
                {publicDerivationText}
              </pre>
            </Collapse>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <LockOutlinedIcon fontSize="inherit" /> Private Key (λ, μ)
            </div>

            {privateKey ? (
              <div className="space-y-2 font-mono text-xs text-emerald-300">
                <div>
                  λ = <span className="text-emerald-200">{privateKey.lambda.toString()}</span>
                </div>
                <div>
                  μ = <span className="text-emerald-200">{privateKey.mu.toString()}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                Generate keys to display private parameters.
              </div>
            )}

            <button
              type="button"
              className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground focus:outline-none focus-visible:outline-none"
              onClick={() => setShowPrivateDerivation((s) => !s)}
            >
              <KeyboardArrowDownRoundedIcon
                fontSize="inherit"
                className={showPrivateDerivation ? "rotate-180" : ""}
              />
              {showPrivateDerivation ? "Hide derivation" : "Show derivation"}
            </button>

            <Collapse in={showPrivateDerivation}>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-border bg-card p-3 font-mono text-xs text-muted-foreground">
                {privateDerivationText}
              </pre>
            </Collapse>
          </div>
        </div>
      </div>
    </Panel>
  );
}
