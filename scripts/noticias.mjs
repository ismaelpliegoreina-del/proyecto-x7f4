// Reúne titulares, fecha y enlace de los medios locales y los guarda en noticias.json.
// No copia el texto ni las fotos de las noticias.
import { readFile, writeFile } from 'node:fs/promises';

const WEBS = [
  { name: 'Marchena Secreta', url: 'https://marchenasecreta.com/feed/' },
  { name: 'Diario Avanza', url: 'https://www.diarioavanza.es/rss/marchena/' },
];
// RTV Marchena carga sus informativos con JavaScript, así que hay que abrir la página en un navegador.
const RTV = { name: 'RTV Marchena', url: 'https://rtvmarchena.es/noticias-informativos/', max: 6 };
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

// Fecha "17-12-2026" y enlace al artículo de su web a partir del identificador del vídeo.
export const rtvItem = (title, day, id) => {
  const [d, m, y] = day.split('-');
  return { source: RTV.name, type: 'video', title: title.trim(), url: `https://rtvmarchena.es/articulo/?entrada=${id}`, date: `${y}-${m}-${d}T12:00:00.000Z` };
};

async function rtv() {
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.goto(RTV.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const cards = page.locator('h6').filter({ hasNot: page.locator('a') })
      .locator('xpath=self::*[parent::*[contains(., "-20")]]');
    await cards.first().waitFor({ timeout: 45000 });
    const out = [];
    for (let i = 0; i < Math.min(await cards.count(), 12) && out.length < RTV.max; i++) {
      const card = cards.nth(i);
      const title = (await card.innerText()).trim();
      const day = (await card.locator('xpath=..').innerText()).match(/\d{2}-\d{2}-\d{4}/)?.[0];
      if (!day) continue;
      // Al pulsar el titular se abre una ventana con los botones de compartir, que llevan el enlace.
      await card.click();
      const share = page.locator('a[href*="entrada"]:visible').first();
      await share.waitFor({ timeout: 15000 });
      const id = decodeURIComponent(await share.getAttribute('href')).match(/entrada=([\w-]{11})/)?.[1];
      if (id) out.push(rtvItem(title, day, id));
      await page.getByRole('button', { name: 'Close' }).click();
      await share.waitFor({ state: 'hidden', timeout: 15000 });
    }
    return out;
  } finally { await browser.close(); }
}

// Los fallos puntuales (web lenta, respuesta vacía) suelen pasar solos: se reintenta con pausa.
async function retry(fn, tries = 3) {
  for (let i = 1; ; i++) {
    try { return await fn(); }
    catch (e) { if (i >= tries) throw e; console.warn(`  intento ${i} fallido: ${e.message}`); await new Promise(r => setTimeout(r, 20000 * i)); }
  }
}

async function main() {
  const before = JSON.parse(await readFile('noticias.json', 'utf8').catch(() => '[]'));
  const jobs = WEBS.map(w => [w.name, async () => parseRss(await getText(w.url), w.name)]);
  jobs.push([RTV.name, rtv]);
  let ok = 0;
  const out = [];
  for (const [name, run] of jobs) {
    try {
      const items = await retry(async () => {
        const r = await run();
        if (!r.length) throw new Error('lista vacía');
        return r;
      });
      out.push(...items); ok++;
    } catch (e) { // si una fuente falla, se conserva lo que ya había
      console.warn(`${name}: ${e.message}`);
      out.push(...before.filter(n => n.source === name));
    }
  }
  out.sort((a, b) => b.date.localeCompare(a.date));
  console.log(out.map(n => `${n.source} | ${n.date.slice(0, 10)} | ${n.title}`).join('\n'));
  await writeFile('noticias.json', JSON.stringify(out, null, 1) + '\n');
  if (!ok) {
    // Con las fuentes caídas se conservan las noticias anteriores y no se molesta con un aviso,
    // salvo que lleven más de 3 días sin renovarse (señal de que algo se ha roto de verdad).
    const newest = out[0]?.date ?? '';
    const horas = newest ? (Date.now() - Date.parse(newest)) / 36e5 : Infinity;
    if (horas > 72) throw new Error('Ninguna fuente responde y las noticias llevan más de 3 días sin actualizarse');
    console.warn('Ninguna fuente ha respondido; se mantienen las noticias anteriores.');
  }
}
if (process.argv[1]?.endsWith('noticias.mjs')) await main();
