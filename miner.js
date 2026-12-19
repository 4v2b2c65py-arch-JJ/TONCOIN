#!/usr/bin/env node
// TONCOIN network hash generator (miner)
// Generates proof-of-work hashes for the network. No wallets, no secrets.
const crypto = require('crypto');

const NETWORK = 'TONCOIN';
const ALGO = 'sha256';
const DIFFICULTY_PREFIX = '0000'; // leading hex zeros required
const MAX_NONCE = 10000000;

function sha256Hex(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function networkHash(prevHash, timestamp) {
  for (let nonce = 0; nonce < MAX_NONCE; nonce++) {
    const candidate = `${NETWORK}|${prevHash}|${timestamp}|${nonce}`;
    const hash = sha256Hex(candidate);
    if (hash.startsWith(DIFFICULTY_PREFIX)) {
      return { nonce, hash, candidate, difficulty: DIFFICULTY_PREFIX.length };
    }
  }
  return null;
}

function mine(prevHash, timestamp = Date.now()) {
  const start = Date.now();
  const result = networkHash(prevHash, timestamp);
  const elapsedMs = Date.now() - start;
  if (!result) {
    console.log(JSON.stringify({ network: NETWORK, status: 'no-solution-in-range', maxNonce: MAX_NONCE, elapsedMs }));
    return;
  }
  console.log(JSON.stringify({
    network: NETWORK,
    algo: ALGO,
    status: 'mined',
    prevHash,
    timestamp,
    nonce: result.nonce,
    hash: result.hash,
    difficulty: result.difficulty,
    elapsedMs,
    hashRate: Math.round((result.nonce / elapsedMs) * 1000) + ' hashes/sec'
  }));
}

const args = process.argv.slice(2);
const prevHash = args[0] || sha256Hex(`${NETWORK}-genesis-${Date.now()}`);
const timestamp = args[1] ? parseInt(args[1], 10) : Date.now();

mine(prevHash, timestamp);
