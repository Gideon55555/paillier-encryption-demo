import { cryptoRandomBigIntBetween, gcd, lcm, modInv, modPow } from "./bigintMath";
import type {
  PaillierKeyPair,
  PaillierPrivateKey,
  PaillierPublicKey,
} from "../types";

function L(u: bigint, n: bigint): bigint {
  return (u - 1n) / n;
}

export function generateKeyPairFromPrimes(p: bigint, q: bigint): PaillierKeyPair {
  if (p === q) throw new Error("p and q must be different primes");
  const n = p * q;
  const nSquared = n * n;

  // Standard choice for Paillier
  const g = n + 1n;

  const lambda = lcm(p - 1n, q - 1n);
  const u = modPow(g, lambda, nSquared);
  const l = L(u, n);
  const mu = modInv(l, n);

  const publicKey: PaillierPublicKey = { n, g, nSquared };
  const privateKey: PaillierPrivateKey = { lambda, mu };

  return { publicKey, privateKey, p, q };
}

export function encrypt(
  publicKey: PaillierPublicKey,
  m: bigint,
): { ciphertext: bigint; r: bigint } {
  const { n, g, nSquared } = publicKey;
  if (m < 0n || m >= n) throw new Error("message out of range");

  let r = 0n;
  while (true) {
    r = cryptoRandomBigIntBetween(1n, n - 1n);
    if (gcd(r, n) === 1n) break;
  }

  // c = g^m * r^n mod n^2
  const c1 = modPow(g, m, nSquared);
  const c2 = modPow(r, n, nSquared);
  const ciphertext = (c1 * c2) % nSquared;

  return { ciphertext, r };
}

export function decrypt(
  publicKey: PaillierPublicKey,
  privateKey: PaillierPrivateKey,
  ciphertext: bigint,
): bigint {
  const { n, nSquared } = publicKey;
  const { lambda, mu } = privateKey;

  const u = modPow(ciphertext, lambda, nSquared);
  const l = L(u, n);
  return (l * mu) % n;
}

export function homomorphicAddCiphertexts(
  publicKey: PaillierPublicKey,
  ciphertexts: bigint[],
): bigint {
  const { nSquared } = publicKey;
  return ciphertexts.reduce((acc, c) => (acc * c) % nSquared, 1n);
}
