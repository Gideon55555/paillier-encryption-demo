"use client";

import * as React from "react";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { StepsBar } from "@/components/StepsBar";
import { Navbar } from "@/components/Navbar";
import { primesInRange } from "@/features/paillier/lib/primes";
import { generateKeyPairFromPrimes, decrypt, encrypt, homomorphicAddCiphertexts } from "@/features/paillier/lib/paillier";
import type { PaillierKeyPair, Voter } from "@/features/paillier/types";
import { KeyGenerationPanel } from "@/features/paillier/components/KeyGenerationPanel";
import { VotingBoothPanel } from "@/features/paillier/components/VotingBoothPanel";
import { TallyPanel } from "@/features/paillier/components/TallyPanel";

function newId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export default function Home() {
  const [min, setMin] = React.useState(2);
  const [max, setMax] = React.useState(15);
  const primes = React.useMemo(() => primesInRange(min, max), [min, max]);

  // Demo defaults (placeholders)
  const [selectedP, setSelectedP] = React.useState<number | undefined>(7);
  const [selectedQ, setSelectedQ] = React.useState<number | undefined>(11);

  const selectedPRef = React.useRef<number | undefined>(selectedP);
  const selectedQRef = React.useRef<number | undefined>(selectedQ);

  React.useEffect(() => {
    selectedPRef.current = selectedP;
  }, [selectedP]);

  React.useEffect(() => {
    selectedQRef.current = selectedQ;
  }, [selectedQ]);

  const { pOptions, qOptions } = React.useMemo(() => {
    const sorted = [...primes].sort((a, b) => a - b);
    if (sorted.length === 0) return { pOptions: [] as number[], qOptions: [] as number[] };
    if (sorted.length === 1) return { pOptions: sorted[0] === 2 ? [] : sorted, qOptions: [] as number[] };

    const p: number[] = [];
    const q: number[] = [];
    for (let i = 0; i < sorted.length; i += 1) {
      const prime = sorted[i];
      if (i % 2 === 0) {
        if (prime !== 2) p.push(prime);
      }
      else q.push(prime);
    }

    const last = sorted[sorted.length - 1];
    if (last !== 2 && !p.includes(last)) p.push(last);
    if (!q.includes(last)) q.push(last);
    return { pOptions: p, qOptions: q };
  }, [primes]);

  const [keyPair, setKeyPair] = React.useState<PaillierKeyPair | undefined>();
  const [voters, setVoters] = React.useState<Voter[]>([]);
  const [error, setError] = React.useState<string | undefined>();
  const [encryptedSum, setEncryptedSum] = React.useState<bigint | undefined>();
  const [decryptedSum, setDecryptedSum] = React.useState<bigint | undefined>();

  React.useEffect(() => {
    const preferredP = 7;
    const preferredQ = 11;

    const currentP = selectedPRef.current;
    const currentQ = selectedQRef.current;

    const pNext = (() => {
      if (currentP !== undefined && pOptions.includes(currentP)) return currentP;
      if (pOptions.includes(preferredP)) return preferredP;
      return pOptions[0];
    })();

    const qNext = (() => {
      if (qOptions.length === 0) return undefined;
      if (currentQ !== undefined && qOptions.includes(currentQ) && currentQ !== pNext) return currentQ;
      if (qOptions.includes(preferredQ) && preferredQ !== pNext) return preferredQ;
      return qOptions.find((q) => q !== pNext) ?? undefined;
    })();

    setSelectedP(pNext);
    setSelectedQ(qNext);

    // Changing the range invalidates prior keys/votes
    setKeyPair(undefined);
    setVoters([]);
    setError(undefined);
    setEncryptedSum(undefined);
    setDecryptedSum(undefined);
  }, [pOptions, qOptions]);

  function normalizeRange(nextMinRaw: number, nextMaxRaw: number): { nextMin: number; nextMax: number } {
    const nextMin = Math.max(2, Math.floor(Number.isFinite(nextMinRaw) ? nextMinRaw : 2));
    const baseMax = Math.max(3, Math.floor(Number.isFinite(nextMaxRaw) ? nextMaxRaw : 3));
    const nextMax = Math.max(baseMax, nextMin);
    return { nextMin, nextMax };
  }

  const ciphertexts = React.useMemo(
    () => voters.filter((v) => v.hasVoted && v.ciphertext !== undefined).map((v) => v.ciphertext as bigint),
    [voters],
  );

  const actualYesVotes = React.useMemo(
    () => voters.filter((v) => v.hasVoted && v.choice === 1).length,
    [voters],
  );

  function onGenerate() {
    setError(undefined);
    try {
      if (!selectedP || !selectedQ) return;
      if (selectedP === selectedQ) return;
      const kp = generateKeyPairFromPrimes(BigInt(selectedP), BigInt(selectedQ));
      setKeyPair(kp);
      setVoters([]);
      setEncryptedSum(undefined);
      setDecryptedSum(undefined);
    } catch (e) {
      const raw = e instanceof Error ? e.message : "Failed to generate keys";
      const friendly = raw === "inverse does not exist"
        ? "Cannot compute μ (modular inverse) for this (p, q) pair. Pick a different p or change the range."
        : raw;
      setError(friendly);
      setKeyPair(undefined);
    }
  }

  function onAddVoter() {
    setError(undefined);
    setEncryptedSum(undefined);
    setDecryptedSum(undefined);
    setVoters((prev) => [
      ...prev,
      { id: newId(), choice: 1, hasVoted: false },
    ]);
  }

  function onRemoveVoter(id: string) {
    setEncryptedSum(undefined);
    setDecryptedSum(undefined);
    setVoters((prev) => prev.filter((v) => v.id !== id));
  }

  function onVote(id: string, choice: 0 | 1) {
    setError(undefined);
    if (!keyPair) return;

    setEncryptedSum(undefined);
    setDecryptedSum(undefined);

    setVoters((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        if (v.hasVoted) return v;

        // Selecting Yes/No immediately encrypts and marks as voted
        const nextChoice = choice;

        try {
          const { ciphertext, r } = encrypt(keyPair.publicKey, BigInt(nextChoice));
          return { ...v, choice: nextChoice, hasVoted: true, ciphertext, r };
        } catch (e) {
          setError(e instanceof Error ? e.message : "Failed to encrypt vote");
          return v;
        }
      }),
    );
  }

  function onComputeEncryptedSum() {
    setError(undefined);
    if (!keyPair) return;
    if (ciphertexts.length === 0) return;
    try {
      const sum = homomorphicAddCiphertexts(keyPair.publicKey, ciphertexts);
      setEncryptedSum(sum);
      setDecryptedSum(undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to compute encrypted sum");
    }
  }

  function onDecryptSum() {
    setError(undefined);
    if (!keyPair || encryptedSum === undefined) return;
    try {
      const m = decrypt(keyPair.publicKey, keyPair.privateKey, encryptedSum);
      setDecryptedSum(m);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to decrypt sum");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900/20 to-zinc-950">
      <Navbar />
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-6">
        <div className="mt-5 rounded-2xl border border-border bg-card-main p-7 backdrop-blur-md">
          <div className="mb-2 flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-800/40">
              <InfoOutlinedIcon fontSize="inherit" />
            </span>
            What is Paillier Homomorphic Encryption?
          </div>
          <div className="text-sm leading-relaxed text-muted-foreground">
            The Paillier cryptosystem is a probabilistic asymmetric algorithm that supports{" "}
            <span className="font-semibold text-emerald-400">additive homomorphic operations</span>.
            This means you can perform addition on encrypted data without decrypting it first.
            In this demo, we use it to tally encrypted votes — the sum is computed entirely on ciphertexts,
            and only the final result is decrypted.
          </div>
        </div>

        {error ? (
          <div className="mt-4 rounded-xl border border-red-900/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-[420px_1fr]">
          <div className="space-y-5">
            <KeyGenerationPanel
              min={min}
              max={max}
              onChangeMin={(n) => {
                const { nextMin, nextMax } = normalizeRange(n, max);
                setMin(nextMin);
                setMax(nextMax);
                setKeyPair(undefined);
                setVoters([]);
                setError(undefined);
              }}
              onChangeMax={(n) => {
                const { nextMin, nextMax } = normalizeRange(min, n);
                setMin(nextMin);
                setMax(nextMax);
                setKeyPair(undefined);
                setVoters([]);
                setError(undefined);
              }}
              selectedP={selectedP}
              selectedQ={selectedQ}
              onChangeP={(p) => {
                setSelectedP(p);
                setKeyPair(undefined);
                setVoters([]);
                setError(undefined);
                setEncryptedSum(undefined);
                setDecryptedSum(undefined);
              }}
              onChangeQ={(q) => {
                setSelectedQ(q);
                setKeyPair(undefined);
                setVoters([]);
                setError(undefined);
                setEncryptedSum(undefined);
                setDecryptedSum(undefined);
              }}
              primes={primes}
              onGenerate={onGenerate}
              keyPair={keyPair}
            />
          </div>

          <div className="space-y-5">
            <VotingBoothPanel
              voters={voters}
              onAddVoter={onAddVoter}
              onRemoveVoter={onRemoveVoter}
              onVote={onVote}
              disabled={!keyPair}
            />

            <TallyPanel
              hasVotes={ciphertexts.length > 0}
              encryptedSum={encryptedSum}
              decryptedSum={decryptedSum}
              totalVotes={ciphertexts.length}
              actualYesVotes={actualYesVotes}
              onComputeEncryptedSum={onComputeEncryptedSum}
              onDecryptSum={onDecryptSum}
            />
          </div>
        </div>

        <StepsBar
          steps={[
            {
              index: 1,
              title: "Key Generation",
              description:
                "Choose primes p, q to compute n = pq, g = n+1, and derive λ, μ",
            },
            {
              index: 2,
              title: "Encryption",
              description:
                "Each vote m ∈ {0,1} is encrypted: c = g^m × r^n mod n²",
            },
            {
              index: 3,
              title: "Homomorphic Sum",
              description:
                "Multiply ciphertexts: c₁ × c₂ × … mod n² = E(m₁ + m₂ + …)",
            },
            {
              index: 4,
              title: "Decryption",
              description:
                "Decrypt once to reveal total YES votes without seeing individual ballots",
            },
          ]}
        />
      </div>
    </div>
  );
}
