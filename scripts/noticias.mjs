// Reúne titulares, fecha y enlace de los medios locales y los guarda en noticias.json.
// No copia el texto ni las fotos de las noticias.
import { readFile, writeFile } from 'node:fs/promises';

const WEBS = [{ name: 'Marchena Secreta', url: 'https://marchenasecreta.com/feed/' },
  { name: 'RTV Marchena', url: 'https://rtvmarchena.es/feed/' }];
// Vídeos: API oficial de YouTube. Necesita el secreto YT_API_KEY del repositorio.
const CHANNELS = [{ name: 'RTV Marchena', ids: ['UCo4rlRz_8JA1amfv1qM7a4Q', 'UCaoVxtEFWnttsFAzc44hkpQ'] }];
const PER_SOURCE = 12;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…' };
export const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&(\w+);/g, (m, n) => ENT[n] ?? m).trim();

export function parseRss(xml, source) {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].map(([item]) => {
    const tag = t => decode(item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? '');
    const date = new Date(tag('pubDate'));
    return { source, type: 'noticia', title: tag('title'), url: tag('link'), date: isNaN(date) ? '' : date.toISOString() };
  }).filter(n => n.title && n.date && n.url.startsWith('https://')).slice(0, PER_SOURCE);
}

async function getText(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'MarchenaHoy/1.0 (titulares con enlace)' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

async function videos(channel, key) {
  const all = [];
  for (const id of channel.ids) {
    const api = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    api.search = new URLSearchParams({ part: 'snippet', playlistId: 'UU' + id.slice(2), maxResults: PER_SOURCE, key });
    try {
      const data = JSON.parse(await getText(api));
      all.push(...data.items.map(({ snippet: s }) => ({ source: channel.name, type: 'video', title: s.title,
        url: 'https://www.youtube.com/watch?v=' + s.resourceId.videoId, date: s.publishedAt })));
    } catch (e) { console.warn(`${channel.name} ${id}: ${e.message}`); }
  }
  if (!all.length) throw new Error('sin vídeos');
  return all.sort((a, b) => b.date.localeCompare(a.date)).slice(0, PER_SOURCE);
}

async function main() {
  const before = JSON.parse(await readFile('noticias.json', 'utf8').catch(() => '[]'));
  const jobs = WEBS.map(w => [w.name, async () => parseRss(await getText(w.url), w.name)]);
  if (process.env.YT_API_KEY) jobs.push(...CHANNELS.map(c => [c.name, () => videos(c, process.env.YT_API_KEY)]));
  let ok = 0;
  const out = [];
  for (const [name, run] of jobs) {
    try {
      const items = await run();
      if (!items.length) throw new Error('lista vacía');
      out.push(...items); ok++;
    } catch (e) { // si una fuente falla, se conserva lo que ya había
      console.warn(`${name}: ${e.message}`);
      out.push(...before.filter(n => n.source === name));
    }
  }
  out.sort((a, b) => b.date.localeCompare(a.date));
  await writeFile('noticias.json', JSON.stringify(out, null, 1) + '\n');
  if (!ok) throw new Error('Ninguna fuente ha respondido');
}
if (process.argv[1]?.endsWith('noticias.mjs')) await main();
