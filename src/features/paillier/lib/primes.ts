export function primesInRange(min: number, max: number): number[] {
  const lo = Math.max(2, Math.floor(min));
  const hi = Math.max(lo, Math.floor(max));
  const primes: number[] = [];

  for (let n = lo; n <= hi; n += 1) {
    if (isPrime(n)) primes.push(n);
  }

  return primes;
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}
