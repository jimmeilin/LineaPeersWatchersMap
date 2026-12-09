// sanitize-peers.js
// Makes an enriched peers file safe to publish: one entry per IP, no IP or enode.
// Usage: node backend/sanitize-peers.js <input_enriched.json> <output_public.json>

import fs from 'fs'

const [, , inputPath, outputPath] = process.argv
if (!inputPath || !outputPath) {
  console.error('Usage: node backend/sanitize-peers.js <input_enriched.json> <output_public.json>')
  process.exit(1)
}

const PUBLIC_FIELDS = ['client', 'clientName', 'clientVersion', 'country', 'region', 'city', 'lat', 'lon']

const peers = JSON.parse(fs.readFileSync(inputPath, 'utf-8'))
const seenIps = new Set()
const sanitized = []

for (const peer of peers) {
  if (peer.ip) {
    if (seenIps.has(peer.ip)) continue
    seenIps.add(peer.ip)
  }
  sanitized.push(Object.fromEntries(PUBLIC_FIELDS.filter(k => k in peer).map(k => [k, peer[k]])))
}

fs.writeFileSync(outputPath, JSON.stringify(sanitized, null, 2) + '\n')
console.log(`Wrote ${sanitized.length} records to ${outputPath}`)
