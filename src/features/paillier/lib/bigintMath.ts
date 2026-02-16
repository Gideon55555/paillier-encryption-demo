export function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return (a / gcd(a, b)) * b;
}

export function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  if (modulus <= 0n) throw new Error("modulus must be positive");
  if (exponent < 0n) throw new Error("exponent must be non-negative");

  let result = 1n;
  let b = mod(base, modulus);
  let e = exponent;

  while (e > 0n) {
    if (e & 1n) result = (result * b) % modulus;
    e >>= 1n;
    b = (b * b) % modulus;
  }

  return result;
}

export function modInv(a: bigint, modulus: bigint): bigint {
  const { g, x } = egcd(mod(a, modulus), modulus);
  if (g !== 1n) throw new Error("inverse does not exist");
  return mod(x, modulus);
}

export function mod(a: bigint, m: bigint): bigint {
  const r = a % m;
  return r < 0n ? r + m : r;
}

function egcd(a: bigint, b: bigint): { g: bigint; x: bigint; y: bigint } {
  if (b === 0n) return { g: a, x: 1n, y: 0n };
  const { g, x: x1, y: y1 } = egcd(b, a % b);
  return { g, x: y1, y: x1 - (a / b) * y1 };
}

export function cryptoRandomBigIntBetween(min: bigint, max: bigint): bigint {
  if (max < min) throw new Error("max must be >= min");
  if (min === max) return min;

  const range = max - min + 1n;
  const bits = bitLength(range);
  const bytes = Math.ceil(bits / 8);

  while (true) {
    const buf = new Uint8Array(bytes);
    crypto.getRandomValues(buf);

    let value = 0n;
    for (const byte of buf) value = (value << 8n) + BigInt(byte);

    const candidate = value % range;
    return min + candidate;
  }
}

function bitLength(n: bigint): number {
  let x = n;
  let bits = 0;
  while (x > 0n) {
    x >>= 1n;
    bits += 1;
  }
  return Math.max(bits, 1);
}
