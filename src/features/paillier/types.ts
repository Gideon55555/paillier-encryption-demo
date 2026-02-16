export type PaillierPublicKey = {
  n: bigint;
  g: bigint;
  nSquared: bigint;
};

export type PaillierPrivateKey = {
  lambda: bigint;
  mu: bigint;
};

export type PaillierKeyPair = {
  publicKey: PaillierPublicKey;
  privateKey: PaillierPrivateKey;
  p: bigint;
  q: bigint;
};

export type Voter = {
  id: string;
  choice: 0 | 1;
  hasVoted: boolean;
  ciphertext?: bigint;
  r?: bigint;
};
