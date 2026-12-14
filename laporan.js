/* Laporan mingguan Facebook JOY: membaca angka tiap kiriman yang sudah tayang (dilihat, reaksi, komentar,
   dibagikan, klik) dari Facebook, lalu meringkas jenis konten mana yang paling diminati per Halaman.
   Hanya MEMBACA dari Facebook. Tidak menayangkan, tidak mengubah, tidak menghapus apa pun.
   Rahasia di GitHub sama dengan tayang.js: FB_PAGES = JSON {"ID_HALAMAN":"KUNCI_HALAMAN", ...}.
   Pakai:  node laporan.js            (7 hari terakhir)
           HARI=28 node laporan.js    (28 hari terakhir)
   Hasil:  laporan/<tanggal>.md (ringkasan) dan laporan/<tanggal>.json (angka per kiriman).
   Catatan: klik pada link di komentar pertama TIDAK dihitung Facebook sebagai klik kiriman.
   Kunjungan dari Facebook ke website hanya terlihat di alat pengukur website (mis. Cloudflare Web Analytics). */
const fs = require('fs'), path = require('path');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'halaman.json'), 'utf8'));
const QFILE = process.env.ANTRIAN_HALAMAN || 'antrian-halaman.json';
const VER = process.env.FB_API_VERSION || 'v27.0';
const HARI = +process.env.HARI || 7;
const OUT = process.env.OUT_DIR || 'laporan';
const G = `https://graph.facebook.com/${VER}`;
let PAGES = {}; try { PAGES = JSON.parse(process.env.FB_PAGES || '{}'); } catch (e) { console.error('[JOY] FB_PAGES bukan JSON yang valid'); }
const METRIK = ['post_media_view', 'post_total_media_view_unique', 'post_clicks', 'post_clicks_by_type'];
const metrikRusak = new Set();
const tidur = ms => new Promise(r => setTimeout(r, ms));
const wibTgl = d => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10);
const nf = new Intl.NumberFormat('id-ID');
const fmt = v => v == null ? '–' : nf.format(Math.round(v));

async function get(p, params) {
  const u = new URL(G + p); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  for (let coba = 1; ; coba++) {
    const r = await fetch(u); const j = await r.json().catch(() => ({}));
    if (r.ok && !j.error) return j;
    const e = j.error || {};
    if ([4, 17, 32, 613].includes(e.code) && coba < 3) { await tidur(60e3 * coba); continue; }   /* batas panggilan: tunggu lalu ulang */
    const err = new Error(`Facebook menolak (${r.status}): ${e.message || 'tanpa pesan'} [kode ${e.code || '-'}]`); err.kode = e.code; throw err;
  }
}
function nilai(ins, nama) {
  const m = (ins.data || []).find(x => x.name === nama); if (!m || !m.values || !m.values.length) return null;
  return m.values[m.values.length - 1].value;
}
async function insights(id, token) {
  const pakai = METRIK.filter(m => !metrikRusak.has(m)); const hasil = {};
  if (!pakai.length) return hasil;
  try { const j = await get(`/${id}/insights`, { metric: pakai.join(','), access_token: token }); pakai.forEach(m => { hasil[m] = nilai(j, m); }); return hasil; }
  catch (e) { if (e.kode !== 100) throw e; }
  for (const m of pakai) {                       /* ada metrik yang tidak lagi tersedia: coba satu per satu */
    try { const j = await get(`/${id}/insights`, { metric: m, access_token: token }); hasil[m] = nilai(j, m); }
    catch (e) { if (e.kode === 100) { metrikRusak.add(m); console.error(`[JOY] metrik ${m} tidak tersedia, dilewati`); } else throw e; }
  }
  return hasil;
}
const sudahCek = new Set();
async function angka(item, token) {
  const f = await get(`/${item.fbId}`, { fields: 'shares,comments.summary(true).limit(0),reactions.summary(true).limit(0)', access_token: token });
  const ins = await insights(item.fbId, token);
  if (process.env.CEK === '1' && !sudahCek.has(token)) { sudahCek.add(token); const raw = await get(`/${item.fbId}/insights`, { metric: METRIK.join(','), period: 'lifetime', access_token: token }).catch(e => ({ galat: e.message })); console.log('[CEK]', item.fbId, JSON.stringify({ reaksi: f.reactions, bagikan: f.shares, insights: raw }).slice(0, 1500)); }
  const byType = ins.post_clicks_by_type || {};
  return {
    dilihat: ins.post_media_view ?? null, orang: ins.post_total_media_view_unique ?? null,
    reaksi: f.reactions?.summary?.total_count ?? 0, komentar: f.comments?.summary?.total_count ?? 0, dibagikan: f.shares?.count ?? 0,
    klik: ins.post_clicks ?? null, klikLink: byType['link clicks'] ?? null, klikFoto: byType['photo view'] ?? null,
  };
}
const topik = x => { if (x.jenis !== 'ringkasan') return x.jenis; const t = String(x.sumberId || '').split('-'); return 'ringkasan: ' + (t[0] === 'f' ? t.slice(0, 2).join('-') : t[0]); };
const rata = (a, k) => { const v = a.map(x => x.m[k]).filter(v => v != null); return v.length ? v.reduce((s, n) => s + n, 0) / v.length : null; };
const skor = m => (m.reaksi || 0) + 2 * (m.komentar || 0) + 3 * (m.dibagikan || 0) + (m.klik || 0);

(async () => {
  const q = JSON.parse(fs.readFileSync(QFILE, 'utf8'));
  const kini = new Date(), batas = kini - HARI * 864e5, matang = kini - 24 * 36e5;   /* kiriman < 24 jam belum dihitung */
  const tgl = wibTgl(kini); fs.mkdirSync(OUT, { recursive: true });
  const md = [`# Laporan Facebook JOY · ${tgl}`, '', `Kiriman yang tayang ${HARI} hari terakhir (yang berumur kurang dari 24 jam belum dihitung). Angka dari Facebook, dibaca ${tgl}.`, ''];
  const semua = []; let adaKunci = false;
  for (const h of CFG.halaman) {
    const token = PAGES[h.id] || (process.env.FB_PAGE_ID === h.id ? process.env.FB_PAGE_TOKEN : '');
    const milik = q.filter(x => x.halaman === h.kunci && x.status === 'tayang' && x.fbId && Date.parse(x.tayangAt || x.jadwal) >= batas && Date.parse(x.tayangAt || x.jadwal) <= matang);
    if (!milik.length) continue;
    if (!token) { md.push(`## ${h.nama}`, '', 'Kunci Halaman tidak ada di rahasia GitHub, jadi angkanya tidak bisa dibaca.', ''); continue; }
    adaKunci = true; const baris = []; let gagal = 0;
    for (const x of milik) {
      try { baris.push({ id: x.id, fbId: x.fbId, jenis: x.jenis, topik: topik(x), tayang: x.tayangAt || x.jadwal, judul: (x.alt || x.caption || '').split('\n')[0].slice(0, 90), m: await angka(x, token) }); }
      catch (e) { gagal++; console.error(`[${h.nama}] ${x.id}: ${e.message}`); if ([190, 10, 200].includes(e.kode)) { md.push(`## ${h.nama}`, '', `Facebook menolak kunci Halaman ini: ${e.message}`, ''); break; } }
      await tidur(300);
    }
    if (!baris.length) continue;
    semua.push(...baris.map(b => ({ halaman: h.nama, ...b })));
    const jml = (k) => baris.reduce((s, b) => s + (b.m[k] || 0), 0);
    md.push(`## ${h.nama}`, '', `${baris.length} kiriman${gagal ? ` (${gagal} gagal dibaca)` : ''} · dilihat ${fmt(jml('dilihat'))} kali · reaksi ${fmt(jml('reaksi'))} · komentar ${fmt(jml('komentar'))} · dibagikan ${fmt(jml('dibagikan'))} · klik ${fmt(jml('klik'))}`, '');
    md.push('### Per jenis konten (rata-rata per kiriman)', '', '| Jenis | Kiriman | Dilihat | Reaksi | Komentar | Dibagikan | Klik |', '|---|---:|---:|---:|---:|---:|---:|');
    const grup = {}; baris.forEach(b => (grup[b.topik] = grup[b.topik] || []).push(b));
    Object.entries(grup).sort((a, b) => (rata(b[1], 'dilihat') || 0) - (rata(a[1], 'dilihat') || 0)).forEach(([k, a]) =>
      md.push(`| ${k} | ${a.length} | ${fmt(rata(a, 'dilihat'))} | ${fmt(rata(a, 'reaksi'))} | ${fmt(rata(a, 'komentar'))} | ${fmt(rata(a, 'dibagikan'))} | ${fmt(rata(a, 'klik'))} |`));
    md.push('', '### 5 kiriman paling diminati', '');
    baris.slice().sort((a, b) => skor(b.m) - skor(a.m)).slice(0, 5).forEach((b, i) =>
      md.push(`${i + 1}. ${b.judul} (${b.jenis}, ${wibTgl(new Date(b.tayang))}): dilihat ${fmt(b.m.dilihat)}, reaksi ${fmt(b.m.reaksi)}, komentar ${fmt(b.m.komentar)}, dibagikan ${fmt(b.m.dibagikan)}`));
    md.push('', '### 5 kiriman paling sepi', '');
    baris.slice().sort((a, b) => skor(a.m) - skor(b.m)).slice(0, 5).forEach((b, i) =>
      md.push(`${i + 1}. ${b.judul} (${b.jenis}, ${wibTgl(new Date(b.tayang))}): dilihat ${fmt(b.m.dilihat)}, reaksi ${fmt(b.m.reaksi)}`));
    md.push('');
  }
  if (metrikRusak.size) md.push(`Metrik yang tidak lagi disediakan Facebook dan dilewati: ${[...metrikRusak].join(', ')}.`, '');
  md.push('Klik pada link di komentar pertama tidak dihitung Facebook. Jumlah orang yang datang ke website dari Facebook terlihat di Cloudflare Web Analytics (sumber: facebook.com).');
  fs.writeFileSync(path.join(OUT, `${tgl}.md`), md.join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, `${tgl}.json`), JSON.stringify(semua, null, 1));
  console.log(md.join('\n'));
  if (!adaKunci) { console.error('[JOY] tidak ada kunci Halaman yang bisa dipakai'); process.exitCode = 1; }
})().catch(e => { console.error(e); process.exit(1); });
