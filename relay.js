#!/usr/bin/env node
// TONCOIN network relay reporter
// Reports a relay for top wallets by totalSats (recent report).
// Reads public tracking data only; never exposes wallets or private keys.
const fs = require('fs');
const path = require('path');

const TRACKING_PATH = path.join(__dirname, '..', 'utxo ton', 'ton_tracking.json');

function loadTracking() {
  try {
    return JSON.parse(fs.readFileSync(TRACKING_PATH, 'utf8'));
  } catch (e) {
    return { sectors: [], summary: { totalSats: 0, totalBtc: '0', fundedCount: 0 } };
  }
}

function topWallets(limit = 10) {
  const tracking = loadTracking();
  const sectors = (tracking.sectors || [])
    .filter((s) => s.real && typeof s.real.sats === 'number')
    .map((s) => ({
      sector: s.sector,
      address: s.address,
      sats: s.real.sats,
      btc: s.real.btc || '0.00000000',
      validated: s.real.validated === true
    }))
    .sort((a, b) => b.sats - a.sats)
    .slice(0, limit);

  const totalSats = sectors.reduce((acc, s) => acc + s.sats, 0);
  return {
    network: 'TONCOIN',
    reportType: 'top-wallets-relay',
    generatedAt: new Date().toISOString(),
    limit,
    topWallets: sectors,
    totalSats,
    totalBtc: (totalSats / 1e8).toFixed(8),
    fundedCount: sectors.filter((s) => s.sats > 0).length,
    trackingSource: TRACKING_PATH
  };
}

function recentReport() {
  const tracking = loadTracking();
  return {
    network: 'TONCOIN',
    reportType: 'recent-relay',
    generatedAt: new Date().toISOString(),
    totalSats: tracking.summary ? tracking.summary.realTotalSats ?? tracking.summary.totalSats : 0,
    totalBtc: tracking.summary ? tracking.summary.realTotalBtc ?? tracking.summary.totalBtc : '0.00000000',
    fundedCount: tracking.summary ? tracking.summary.fundedRealCount ?? tracking.summary.fundedCount : 0,
    walletCount: (tracking.sectors || []).length,
    trackingSource: TRACKING_PATH
  };
}

const args = process.argv.slice(2);
const mode = args[0] || 'recent';
const limit = args[1] ? parseInt(args[1], 10) : 10;

if (mode === 'top') {
  console.log(JSON.stringify(topWallets(limit), null, 2));
} else {
  console.log(JSON.stringify(recentReport(), null, 2));
}
