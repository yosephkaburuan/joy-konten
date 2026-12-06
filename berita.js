/* Berita iJOY Media -> semua Halaman Facebook di halaman.json.
   Membaca daftar berita 48 jam terakhir (www.ijoy.co.id/berita/news-sitemap.xml). Setiap berita yang belum pernah
   dikirim ke sebuah Halaman dimasukkan ke antrian-halaman.json, lalu ditayangkan tayang.js seperti kiriman lain:
   gambar kartu JOY artikel + judul dan ringkasan sebagai caption, tautan artikel di komentar pertama.
   Dijalankan tiap 30 menit (sebelum tayang.js), jadi berita baru biasanya tayang dalam 30-60 menit setelah terbit.
   Halaman yang tidak mau menerima berita: beri "berita": false di halaman.json.
   tglPos = tanggal kiriman dibuat (bukan tanggal tayang), supaya berita yang digeser ke esok pagi tidak membuat
   buat.js mengira antrean harian esok sudah ada.
   Pakai:  node berita.js          (masukkan ke antrean)
           node berita.js --uji    (hanya tampilkan, tanpa mengunduh gambar dan tanpa menulis antrean) */
const fs = require('fs'), path = require('path');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'halaman.json'), 'utf8'));
const MEDIA = (process.env.MEDIA_SITE || CFG.media || 'https://www.ijoy.co.id').replace(/\/$/, '');
const QFILE = process.env.ANTRIAN_HALAMAN || 'antrian-halaman.json';
const SFILE = process.env.STATUS_HALAMAN || 'status-halaman.json';
const OUT = process.env.OUT_HALAMAN || 'halaman';
const UJI = process.argv.includes('--uji');
const JARAK = +process.env.JARAK_BERITA_MENIT || 40;     /* jarak antar berita pada Halaman yang sama */
const UMUR = +process.env.UMUR_BERITA_JAM || 48;          /* berita lebih tua dari ini tidak dikirim */
const MULAI = 7 * 60 + 15, AKHIR = 21 * 60 + 40;          /* jendela jadwal berita, menit WIB (tayang.js jalan 07.11-21.41) */
const DISC = 'Data dan edukasi, bukan ajakan membeli atau menjual.';
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const wib = d => new Date(d.getTime() + 7 * 3600e3);
const load = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const unesc = s => String(s || '').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const tglPanjang = d => { const w = wib(d); return `${w.getUTCDate()} ${BLN[w.getUTCMonth()]} ${w.getUTCFullYear()}`; };
const ambil = async (u, jenis) => { const r = await fetch(u, { headers: { 'user-agent': 'joy-konten/1.0' } }); if (!r.ok) throw new Error(`HTTP ${r.status} ${u}`); return jenis === 'buf' ? Buffer.from(await r.arrayBuffer()) : r.text(); };
const meta = (html, k) => { const m = html.match(new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`)); return m ? unesc(m[1]).trim() : ''; };
/* ringkasan dipotong di akhir kalimat terdekat, maksimal ±320 huruf */
const potong = (s, max = 320) => { s = s.replace(/\s+/g, ' ').trim(); if (s.length <= max) return s; const t = s.slice(0, max), i = Math.max(t.lastIndexOf('. '), t.lastIndexOf('? ')); return i > 120 ? t.slice(0, i + 1) : t.replace(/\s+\S*$/, '') + '…'; };
/* waktu WIB (menit dari tengah malam) -> Date; menggeser ke esok pagi bila lewat jendela */
const jadwalBerikut = (dari) => {
  let w = wib(dari), menit = w.getUTCHours() * 60 + w.getUTCMinutes(), hari = w.toISOString().slice(0, 10);
  if (menit < MULAI) menit = MULAI;
  if (menit > AKHIR) { hari = new Date(Date.parse(hari + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10); menit = MULAI; }
  return new Date(Date.parse(hari + 'T00:00:00+07:00') + menit * 60e3);
};

function caption(a) {
  const tag = ['#BeritaSaham', '#SahamIndonesia', a.kode ? '#' + a.kode : '#IHSG'].join(' ');
  return [`📰 ${a.judul}`, '', a.ringkas, '', `Terbit ${tglPanjang(a.terbit)} di iJOY Media. Berita lengkap ada di komentar pertama 👇`, '',
    'Sumber: data BEI, KSEI, dan laporan keuangan emiten; diolah iJOY Media / JOY Capital Market.', '', tag, '', DISC].join('\n');
}
function aman(c) {
  const alasan = [];
  if (!/Sumber:/.test(c)) alasan.push('tanpa sumber');
  if (!/bukan ajakan/.test(c)) alasan.push('tanpa batasan');
  if (/\b(pasti naik|pasti cuan|wajib beli|segera beli|beli sekarang|akan naik)\b/i.test(c)) alasan.push('bahasa ajakan');
  return alasan;
}

(async () => {
  const now = new Date(), hariIni = wib(now).toISOString().slice(0, 10);
  const halaman = CFG.halaman.filter(h => h.berita !== false);
  let antrean = load(QFILE, []), status = load(SFILE, {}); status.berita = status.berita || {};
  /* catatan lebih dari 30 hari dibuang supaya berkas status tidak membengkak */
  for (const [k, v] of Object.entries(status.berita)) if ((now - Date.parse(v + 'T00:00:00Z')) / 864e5 > 30) delete status.berita[k];

  let xml;
  try { xml = await ambil(`${MEDIA}/berita/news-sitemap.xml?t=${now.getTime()}`); } catch (e) { console.log(`[berita] daftar berita tidak bisa dibaca (${e.message}); dicoba lagi 30 menit lagi`); return; }
  const daftar = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => {
    const loc = (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1] || '', t = (m[1].match(/<news:publication_date>([^<]+)</) || [])[1];
    return { url: unesc(loc).trim(), slug: (unesc(loc).match(/\/berita\/([a-z0-9-]+)\/?$/) || [])[1], terbit: new Date(t || 0) };
  }).filter(a => a.slug && (now - a.terbit) / 36e5 <= UMUR).sort((a, b) => a.terbit - b.terbit);
  console.log(`[berita] ${daftar.length} berita dalam ${UMUR} jam terakhir`);

  const sudah = (h, slug) => status.berita[`${h.kunci}:${slug}`] || antrean.some(x => x.halaman === h.kunci && x.sumberId === 'berita-' + slug);
  let tambah = 0;
  for (const a of daftar) {
    const perlu = halaman.filter(h => !sudah(h, a.slug));
    if (!perlu.length) continue;
    let html;
    try { html = await ambil(a.url); } catch (e) { console.log(`[berita] ${a.slug}: halaman gagal dibuka (${e.message})`); continue; }
    a.judul = meta(html, 'og:title'); a.ringkas = potong(meta(html, 'og:description') || meta(html, 'description'));
    const gbr = meta(html, 'og:image'); a.kode = ((gbr.match(/\/([A-Z]{4})\.jpg/) || [])[1]) || '';
    if (!a.judul || !a.ringkas || !gbr) { console.log(`[berita] ${a.slug}: dilewati (judul/ringkasan/gambar tidak ada)`); continue; }
    const cap = caption(a), gagal = aman(cap);
    if (gagal.length) { console.log(`[berita] ${a.slug}: ditolak (${gagal.join(', ')})`); continue; }
    const berkas = `${OUT}/${hariIni}/berita-${a.slug.slice(0, 70)}.jpg`;
    if (!UJI && !fs.existsSync(berkas)) {
      try {
        const buf = await ambil(gbr, 'buf');
        if (buf.length < 5000 || buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error('bukan JPEG');
        fs.mkdirSync(path.dirname(berkas), { recursive: true }); fs.writeFileSync(berkas, buf);
      } catch (e) { console.log(`[berita] ${a.slug}: gambar gagal diunduh (${e.message}), dicoba lagi nanti`); continue; }
    }
    for (const [hi, h] of perlu.entries()) {
      /* berita berikutnya di Halaman ini paling cepat JARAK menit setelah berita terakhir yang masih menunggu */
      const akhir = antrean.filter(x => x.halaman === h.kunci && x.jenis === 'berita' && x.status === 'baru').map(x => Date.parse(x.jadwal)).sort((p, q) => p - q).pop() || 0;
      const jad = jadwalBerikut(new Date(Math.max(now.getTime() + (5 + hi * 7) * 60e3, akhir + JARAK * 60e3)));
      const item = { id: `${hariIni}_${h.kunci}_berita_${a.slug.slice(0, 60)}`, halaman: h.kunci, tglPos: hariIni, jenis: 'berita', sumberId: 'berita-' + a.slug,
        jadwal: jad.toISOString(), status: 'baru', caption: cap,
        komentar: `Baca berita lengkapnya: ${a.url}?utm_source=facebook&utm_medium=social&utm_campaign=berita&utm_content=${h.kunci}_${a.slug.slice(0, 60)}\n\n${DISC}`,
        berkas, alt: `${a.judul}. ${a.ringkas}`.slice(0, 900), dibuat: now.toISOString() };
      if (UJI) { console.log(`\n=== ${h.nama} | ${wib(jad).toISOString().slice(0, 16).replace('T', ' ')} WIB | ${a.slug}\n${cap}\n--- komentar:\n${item.komentar}`); }
      antrean.push(item); status.berita[`${h.kunci}:${a.slug}`] = hariIni; tambah++;
    }
  }
  if (UJI) { console.log(`\n(uji) ${tambah} kiriman berita, tidak ada yang disimpan`); return; }
  if (tambah) { fs.writeFileSync(QFILE, JSON.stringify(antrean, null, 1)); fs.writeFileSync(SFILE, JSON.stringify(status, null, 1)); }
  console.log(`[berita] ${tambah} kiriman berita baru masuk antrean`);
})().catch(e => { console.error('[berita] gagal: ' + (e.stack || e.message)); process.exitCode = 1; });
