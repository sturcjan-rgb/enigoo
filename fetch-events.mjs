// Stáhne akce z Enigoo External API a uloží public/volna-mista.json.
// Údaje bere z proměnných prostředí (v GitHubu z Secrets), nikdy je nezapisuje do výstupu.
import { writeFile, mkdir } from 'node:fs/promises';

const base    = (process.env.ENIGOO_BASE_URL || 'https://srsni.enigoo.cz').replace(/\/$/, '');
const id      = process.env.ENIGOO_CLIENT_ID;
const secret  = process.env.ENIGOO_CLIENT_SECRET;
const channel = process.env.ENIGOO_CHANNEL || '';
const out     = process.env.OUTPUT || 'public/volna-mista.json';

if (!id || !secret) { console.error('Chybí ENIGOO_CLIENT_ID / ENIGOO_CLIENT_SECRET'); process.exit(1); }

const tokRes = await fetch(`${base}/api/external/oauth/token`, {
  method: 'POST',
  headers: {
    Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'),
    'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json',
  },
  body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'events.list' }),
});
if (!tokRes.ok) { console.error(`Token: HTTP ${tokRes.status} ${await tokRes.text()}`); process.exit(1); }
const { access_token } = await tokRes.json();

const url = `${base}/api/external/v2/events/list` + (channel ? `?channel=${encodeURIComponent(channel)}` : '');
const evRes = await fetch(url, { headers: { Authorization: `Bearer ${access_token}`, Accept: 'application/json' } });
if (!evRes.ok) {
  console.error(`Events: HTTP ${evRes.status} ${await evRes.text()}`);
  if (evRes.status === 403) console.error('403 = chybí scope events.list, nebo Enigoo omezuje přístup podle IP adresy.');
  process.exit(1);
}
const body = await evRes.json();
const data = Array.isArray(body.data) ? body.data : [];
console.log(`Enigoo vrátilo ${data.length} akcí` + (Array.isArray(body.data) ? '' : `; klíče odpovědi: ${Object.keys(body).join(', ')}`));
for (const r of data.slice(0, 30)) {
  const e = r.event || {}, c = r.capacity || {};
  console.log(`  #${e.id} ${e.name} | start ${e.startTime} | enabled ${e.enabled} | volno ${c.available}/${c.total}`);
}

const cutoff = Date.now() - 3 * 3600 * 1000;   // vynechat zápasy, které už skončily
const events = data
  .filter(r => r.event)   // pozn.: Enigoo vrací enabled=false i u akcí v prodeji, proto se podle něj nefiltruje
  .filter(r => !r.event.startTime || isNaN(Date.parse(r.event.startTime)) || Date.parse(r.event.startTime) >= cutoff)
  .map(({ event: e, capacity: c = {} }) => ({
    id: e.id, name: e.name, startTime: e.startTime ?? null,
    available: c.available ?? null, total: c.total ?? null, sold: c.sold ?? null, enabled: e.enabled ?? null, labels: e.labels ?? [],
  }))
  .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));

await mkdir(out.replace(/\/[^/]*$/, ''), { recursive: true });
await writeFile(out, JSON.stringify({ updated: new Date().toISOString(), events }));
console.log(`OK: ${events.length} nadcházejících akcí`);
