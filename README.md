# TONCOIN

Network coin scripts for hash mining and totalsats relay reporting.

## Files
- `miner.js` — SHA256 proof-of-work hash generator for the TONCOIN network
- `relay.js` — Totalsats relay reporter (recent + top wallets by totalSats)

## Usage
```bash
# Mine a network hash
node miner.js [prevHash] [timestamp]

# Recent totalsats relay
node relay.js recent

# Top N wallets by totalSats
node relay.js top 10
```

## Security
No private keys, wallets, or secrets are stored in this repository.
