// The discovery log: every scan, find and delivery the survey records, with
// the sol and clock time it happened at. The log is the game's memory.
export function createLog() {
  return { entries: [] };
}

export function logEntry(log, sol, text, kind) {
  log.entries.push({ sol, text: text.length > 160 ? text.slice(0, 159) + '…' : text, kind: kind || 'info' });
  if (log.entries.length > 40) log.entries.shift();
}

export function logScan(log, sol, planet) {
  logEntry(log, sol, `Scanned ${planet.name}: He-3 vein ${planet.helium} units. ${planet.hazard}`, 'scan');
  if (planet.anomaly) logEntry(log, sol, `Anomaly on ${planet.name}: ${planet.anomaly}`, 'find');
}

export function logDelivery(log, sol, earned, delivered) {
  logEntry(log, sol, `Delivered ${delivered} He-3 to Hearth Station — +${earned} credits.`, 'good');
}

export function logDiscovery(log, sol, text) {
  logEntry(log, sol, text, 'find');
}

export function lastEntries(log, count) {
  return log.entries.slice(-count);
}
