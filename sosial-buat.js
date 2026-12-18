/* Generator konten otomatis Halaman Monas dan Jelas Berita (tanpa wajah, tanpa tautan).
   Menaruh kiriman di antrian-halaman.json; penayangan tetap oleh tayang.js (tiap 30 menit).
   Maksimal 5 kiriman per Halaman per hari: 2 tetap (mode harian) + 3 dinamis (mode dinamis: ide Hermes > tren Google > cadangan).

   MONAS (kalender mingguan, diadaptasi dari pola Inspirasi/Interaksi/Edukasi/Viral):
     06.30 Cuaca Jakarta hari ini (BMKG)                       -> tiap hari
     19.00 Senin Semangat · Selasa Warga Jakarta Jawab · Rabu Tahukah Kamu · Kamis Jakarta Lagi Ramai (tren)
           Jumat Akhir Pekan ke Mana · Sabtu Kamus Betawi · Minggu Warga Jakarta Jawab
   JELAS BERITA:
     siang  Jelasin Tren (Google Trends + AI, karosel 5 slide) -> tiap hari bila ada tren yang lolos pemeriksaan
     19.30 Senin & Jumat Waspada Bodong · Rabu & Sabtu Kalkulator Uang · Selasa, Kamis, Minggu Tanya Uang
   Hari penting (sosial/hari-penting.json + tanggal tetap di bank.js) menggantikan kiriman malam.

   Pakai:  node sosial-buat.js --mode=harian        (jalan 05.40 WIB)
           node sosial-buat.js --mode=dinamis       (jalan 07.05, 11.05, 15.05 WIB; satu slot per Halaman tiap jalan)
           tambahan: --uji (tanpa gambar, tanpa menulis), --tgl=2026-12-21 (tanggal lain), --halaman=monas */
const fs = require('fs'), path = require('path');
const B = require('./sosial/bank');
const R = require('./sosial/render');
const T = require('./sosial/tren');

const A = process.argv.slice(2), arg = (k, d) => { const m = A.find(x => x.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const UJI = A.includes('--uji'), MODE = arg('mode', 'harian'), HANYA = arg('halaman', '');
const QFILE = process.env.ANTRIAN_HALAMAN || 'antrian-halaman.json';
const SFILE = 'sosial/status.json', HFILE = 'sosial/hari-penting.json';
const OUT = process.env.OUT_HALAMAN || 'halaman';
const MAKS = 5, ULANG_HARI = 60;   /* 5 kiriman per Halaman per hari: 2 tetap (harian) + 3 dinamis */
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const load = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const wib = d => new Date(d.getTime() + 7 * 3600e3);
const now = new Date();
const hariIni = arg('tgl', wib(now).toISOString().slice(0, 10));
const dow = new Date(hariIni + 'T00:00:00Z').getUTCDay();
const tglPanjang = iso => { const d = new Date(iso + 'T00:00:00Z'); return `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BLN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const jam = (hhmm) => new Date(`${hariIni}T${hhmm}:00+07:00`);
const rp = x => 'Rp' + Math.round(x).toLocaleString('id-ID');

const antrean = load(QFILE, []);
const status = load(SFILE, { pakai: {}, tren: {} });
status.pakai = status.pakai || {}; status.tren = status.tren || {};
const baru = [];

/* pilih isi bank yang paling lama tidak dipakai (tidak mengulang dalam 60 hari bila stok cukup) */
function pilih(nama, daftar, kunci = (x, i) => String(i)) {
  const pk = status.pakai[nama] = status.pakai[nama] || {};
  const skor = daftar.map((x, i) => ({ x, k: kunci(x, i), t: pk[kunci(x, i)] || '0000-00-00' }));
  skor.sort((a, b) => a.t.localeCompare(b.t) || a.k.localeCompare(b.k));
  const p = skor[0];
  const umur = (Date.parse(hariIni) - Date.parse(p.t)) / 864e5;
  if (umur < ULANG_HARI && p.t !== '0000-00-00') console.log(`[catatan] stok "${nama}" sudah habis putaran; isi diulang (terakhir ${p.t}). Tambahkan isi baru di sosial/bank.js`);
  if (!UJI) pk[p.k] = hariIni;
  return p.x;
}
const milikHariIni = k => antrean.concat(baru).filter(x => x.halaman === k && x.tglPos === hariIni && x.sosial);
const sudahAda = id => antrean.concat(baru).some(x => x.id === id);

async function tambah(k, jenis, jadwal, kartu, caption, alt, slot) {
  const id = `${hariIni}_${k}_sosial_${slot || jenis}`;
  if (sudahAda(id)) { console.log(`[${k}] ${jenis}: sudah ada, dilewati`); return; }
  if (milikHariIni(k).length >= MAKS) { console.log(`[${k}] ${jenis}: kuota ${MAKS} kiriman hari ini penuh`); return; }
  const kartuList = Array.isArray(kartu) ? kartu : [kartu];
  const berkasList = kartuList.map((_, i) => `${OUT}/${hariIni}/sosial-${k}-${jenis}${kartuList.length > 1 ? '-' + (i + 1) : ''}.jpg`);
  const j = new Date(Math.max(jadwal.getTime(), now.getTime() + 10 * 60e3));
  if (UJI) { console.log(`\n=== UJI [${k}] ${jenis} | ${wib(j).toISOString().slice(0, 16).replace('T', ' ')} WIB | ${kartuList.length} gambar\n${caption}`); kartuList.forEach((c, i) => console.log(`  [gambar ${i + 1}] ${c.label || ''} | ${c.judul || ''} | ${(c.isi || (c.poin || []).map(p => p.nama || p).join(' / ') || '').toString().slice(0, 160)}`)); }
  else { for (let i = 0; i < kartuList.length; i++) await R.gambar(kartuList[i], berkasList[i]); }
  baru.push({ id, halaman: k, tglPos: hariIni, jenis: 'sosial-' + jenis, sosial: true, sumberId: 'sosial-' + jenis + '-' + hariIni, jadwal: j.toISOString(), status: 'baru',
    caption, komentar: '', berkas: berkasList[0], berkasList: berkasList.length > 1 ? berkasList : undefined, alt: (alt || caption).slice(0, 900), dibuat: now.toISOString() });
  console.log(`[${k}] ${jenis}: masuk antrean (${wib(j).toISOString().slice(11, 16)} WIB)`);
}

/* ---------------- hari penting ---------------- */
function hariPenting(k) {
  const tambahan = load(HFILE, {}); const kunci = hariIni.slice(5);
  const h = tambahan[hariIni] || B.hariTetap[kunci];
  return h && (!h.halaman || h.halaman.includes(k)) ? h : null;
}

/* ---------------- MONAS ---------------- */
async function cuacaJakarta() {
  const ADM = [{ kode: '31.71.01.1001', nama: 'Gambir, Jakarta Pusat' }, { kode: '31.71.03.1001', nama: 'Kemayoran, Jakarta Pusat' }];
  for (const a of ADM) {
    try {
      const r = await fetch(`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${a.kode}`, { headers: { 'user-agent': 'joy-konten/1.0' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      const slot = ((j.data && j.data[0] && j.data[0].cuaca) || []).flat()
        .filter(c => String(c.local_datetime || '').startsWith(hariIni))
        .filter(c => { const h = +String(c.local_datetime).slice(11, 13); return h >= 6 && h <= 22; }).slice(0, 6);
      if (slot.length < 3) throw new Error('data hari ini kurang');
      const baris = slot.map(c => ({ jam: String(c.local_datetime).slice(11, 16), ket: c.weather_desc || '-', suhu: Math.round(c.t) + '°C' }));
      const hujan = slot.some(c => /hujan|petir/i.test(c.weather_desc || ''));
      const suhu = slot.map(c => +c.t), maks = Math.max(...suhu), min = Math.min(...suhu);
      return { baris, hujan, maks, min, lokasi: a.nama };
    } catch (e) { console.log(`[monas] cuaca BMKG ${a.kode} gagal: ${e.message}`); }
  }
  return null;
}

async function monasHarian() {
  const k = 'monas';
  /* 06.30 cuaca */
  const c = UJI && !process.env.UJI_JARINGAN ? { baris: [{ jam: '07:00', ket: 'Berawan', suhu: '27°C' }, { jam: '10:00', ket: 'Cerah Berawan', suhu: '31°C' }, { jam: '13:00', ket: 'Hujan Ringan', suhu: '30°C' }], hujan: true, maks: 31, min: 27, lokasi: 'Gambir, Jakarta Pusat (contoh uji)' } : await cuacaJakarta();
  if (c) {
    await tambah(k, 'cuaca', jam('06:30'), { tema: k, varian: 'cuaca', label: 'Cuaca Jakarta Hari Ini', judul: tglPanjang(hariIni), isi: c.lokasi, baris: c.baris,
      catatan: c.hujan ? '☔ Ada potensi hujan. Bawa payung atau jas hujan.' : '😎 Tidak ada prakiraan hujan. Tetap minum air yang cukup.', sumber: 'Sumber: prakiraan BMKG' },
      `Cuaca Jakarta hari ini, ${tglPanjang(hariIni)} 🌤️\nSuhu sekitar ${c.min}–${c.maks}°C${c.hujan ? ', ada potensi hujan. Jangan lupa payung!' : '.'}\n\nDi daerahmu sekarang cuacanya gimana?\n\nSumber: prakiraan BMKG untuk ${c.lokasi}.\n#CuacaJakarta #Jakarta`);
  }
  /* 19.00 rotasi */
  const hp = hariPenting(k);
  if (hp) return tambah(k, 'hari-penting', jam('19:00'), { tema: k, varian: 'besar', label: tglPanjang(hariIni), judul: hp.judul, isi: hp.teks }, `${hp.judul} 🇮🇩\n${hp.teks}\n\n#Jakarta #Monas`);
  if (dow === 1) { const q = pilih('semangat', B.semangat); return tambah(k, 'semangat', jam('19:00'), { tema: k, varian: 'besar', label: 'Semangat Senin, Jakarta', judul: q }, `${q}\n\nSemangat untuk minggu ini, warga Jakarta! 💪\nApa satu target kecilmu minggu ini?\n\n#SemangatSenin #Jakarta`); }
  if (dow === 2 || dow === 0) { const q = pilih('tanyaJakarta', B.tanyaJakarta); return tambah(k, 'tanya', jam('19:00'), { tema: k, varian: 'besar', label: 'Warga Jakarta Jawab', judul: q, isi: 'Tulis jawabanmu di kolom komentar 👇' }, `${q}\n\nJawab di komentar, kita lihat jawaban terbanyak 😄\n\n#WargaJakarta #Jakarta`); }
  if (dow === 3) { const f = pilih('faktaJakarta', B.faktaJakarta); return tambah(k, 'fakta', jam('19:00'), { tema: k, varian: 'besar', label: 'Tahukah Kamu?', judul: f.teks, sumber: 'Sumber: ' + f.sumber }, `Tahukah kamu? 🤔\n${f.teks}\n\nSudah tahu belum sebelumnya?\n\nSumber: ${f.sumber}.\n#TahukahKamu #Jakarta`); }
  if (dow === 4) {
    const POLA_JKT = /\b(jakarta|dki|transjakarta|mrt|lrt|krl|jaklingko|monas|ancol|kota tua|ragunan|sudirman|thamrin|bundaran hi|ganjil genap|tol dalam kota|pemprov dki|ump dki|banjir jakarta|jabodetabek)\b/i;
    const t = await T.jelasinTren({ gaya: { nama: 'Monas', sifat: 'halaman warga Jakarta, utilitas dan info kota, ramah dan santai' }, sudah: new Set(Object.keys(status.tren)), pola: POLA_JKT }).catch(e => { console.log('[monas] tren gagal: ' + e.message); return null; });
    if (t) return kirimTren(k, 'ramai', jam('19:00'), t, 'Jakarta Lagi Ramai', '#JakartaHariIni #Jakarta');
    const q = pilih('tanyaJakarta', B.tanyaJakarta); return tambah(k, 'tanya', jam('19:00'), { tema: k, varian: 'besar', label: 'Warga Jakarta Jawab', judul: q, isi: 'Tulis jawabanmu di kolom komentar 👇' }, `${q}\n\nJawab di komentar ya 😄\n\n#WargaJakarta #Jakarta`);
  }
  if (dow === 5) {
    const semua = B.tempatAkhirPekan; const lima = []; for (let i = 0; i < 5; i++) { const p = pilih('tempat', semua.filter(x => !lima.includes(x)), x => x.nama); lima.push(p); }
    return tambah(k, 'akhir-pekan', jam('17:00'), { tema: k, varian: 'daftar', label: 'Akhir Pekan ke Mana?', judul: '5 Ide Jalan-Jalan di Jakarta', poin: lima, catatan: 'Cek jam buka dan tiket di kanal resmi sebelum berangkat.' },
      `Bingung akhir pekan mau ke mana? Ini 5 ide di Jakarta 👇\n${lima.map((p, i) => `${i + 1}. ${p.nama}`).join('\n')}\n\nKamu paling sering ke mana kalau weekend?\n\n#AkhirPekan #Jakarta`);
  }
  if (dow === 6) { const w = pilih('betawi', B.kosakataBetawi, x => x.kata); return tambah(k, 'betawi', jam('19:00'), { tema: k, varian: 'kata', label: 'Kamus Betawi', judul: w.kata, isi: w.arti, contoh: w.contoh }, `Kamus Betawi hari ini: "${w.kata}" = ${w.arti}.\nContoh: ${w.contoh}\n\nCoba bikin kalimat pakai kata ini di komentar 😄\n\n#Betawi #Jakarta`); }
}

/* ---------------- JELAS BERITA ---------------- */
async function jbHarian() {
  const k = 'jelasberita';
  const hp = hariPenting(k);
  if (hp) return tambah(k, 'hari-penting', jam('19:30'), { tema: k, varian: 'besar', label: tglPanjang(hariIni), judul: hp.judul, isi: hp.teks }, `${hp.judul}\n${hp.teks}`);
  if (dow === 1 || dow === 5) {
    const b = pilih('bodong', B.bodong, x => x.judul);
    return tambah(k, 'bodong', jam('19:30'), { tema: k, varian: 'daftar', label: 'Waspada!', judul: b.judul, poin: b.poin, catatan: 'Ragu? Tanya dulu ke Kontak OJK 157 sebelum transfer.' },
      `⚠️ ${b.judul}\n${b.poin.map(p => '• ' + p).join('\n')}\n\nSimpan postingan ini dan bagikan ke keluarga yang sering dapat tawaran "untung pasti".\nKamu pernah ditawari yang mirip seperti ini?\n\nSumber: imbauan OJK.\n#WaspadaInvestasiBodong #CekLegalitas`);
  }
  if (dow === 3 || dow === 6) {
    const c = pilih('kalkulator', B.kalkulator, x => x.id); const h = c.hitung();
    const angka = h.satuan ? `${String(h.angka).replace('.', ',')} ${h.satuan}` : rp(h.angka);
    return tambah(k, 'kalkulator', jam('19:30'), { tema: k, varian: 'angka', label: 'Kalkulator Uang', judul: c.judul, angka, isi: h.kalimat, asumsi: h.asumsi, sumber: 'Hitungan Jelas Berita' },
      `${c.judul} 🧮\n${h.kalimat}\n\nAsumsi: ${h.asumsi}\nAngkamu sendiri berapa? Tulis di komentar.\n\n#KeuanganPribadi #MelekFinansial`);
  }
  const q = pilih('tanyaUang', B.tanyaUang);
  return tambah(k, 'tanya', jam('19:30'), { tema: k, varian: 'besar', label: 'Ngobrol Soal Uang', judul: q, isi: 'Jawab di komentar, kita bahas jawaban paling menarik 👇' }, `${q}\n\nNggak ada jawaban salah, ceritakan versimu di komentar 👇\n\n#NgobrolUang #KeuanganPribadi`);
}

async function kirimTren(k, jenis, jadwal, t, label, tagar, slot) {
  const s = t.hasil.slides;
  const kartu = s.map((x, i) => ({ tema: k, varian: 'slide', label, nomor: i + 1, dari: s.length, judul: x.judul, isi: x.isi, sumber: 'Sumber: ' + t.sumber.join(', ') }));
  const cap = `${t.hasil.caption}\n\nSumber: ${t.sumber.join(', ')} (${tglPanjang(hariIni)}).${t.hasil.topik_saham ? '\nInformasi edukasi, bukan ajakan membeli atau menjual.' : ''}\n${tagar}`;
  status.tren[t.tren.kata.toLowerCase()] = hariIni;
  return tambah(k, jenis, jadwal, kartu, cap, s.map(x => x.judul + '. ' + x.isi).join(' '), slot);
}



/* ---------------- SLOT DINAMIS (3 per Halaman per hari) ----------------
   Urutan sumber: 1) ide dari Hermes (sosial/ide.json)  2) tren Google  3) cadangan dari bank konten.
   Ide Hermes = TOPIK viral (mis. dari Instagram) + fakta dan sumbernya. Isi dan desain selalu dibuat ulang di sini;
   gambar/teks unggahan orang lain tidak pernah dipakai. */
const IDIR = 'sosial/ide';
const ide = (fs.existsSync(IDIR) ? fs.readdirSync(IDIR) : []).filter(f => f.endsWith('.json') && !f.startsWith('_')).map(f => { const x = load(path.join(IDIR, f), null); if (x) { x._berkas = f; x._ubah = JSON.stringify({ ...x, _ubah: undefined }); } return x; }).filter(Boolean);
const GAYA = {
  monas: { nama: 'Monas', sifat: 'halaman warga Jakarta, utilitas dan info kota, ramah dan santai' },
  jelasberita: { nama: 'Jelas Berita', sifat: 'menjelaskan topik yang sedang ramai dengan data, untuk masyarakat umum, netral dan tidak menghakimi' }
};
const POLA_JKT = /\b(jakarta|dki|transjakarta|mrt|lrt|krl|jaklingko|monas|ancol|kota tua|ragunan|sudirman|thamrin|bundaran hi|ganjil genap|tol dalam kota|pemprov dki|ump dki|banjir jakarta|jabodetabek)\b/i;


/* buka setiap url bahan: halaman harus ada (HTTP 200) dan memuat angka/kata kunci dari "isi".
   Teks halaman asli dipakai sebagai bahan AI, jadi fakta karangan tidak bisa lolos. */
const PALSU = /1234567890|123456789|12345\b|xxxx|contoh|example|lorem|placeholder/i;
async function cekSumber(b) {
  if (PALSU.test(b.url)) return { ok: false, alasan: `url terlihat palsu/contoh: ${b.url}` };
  let html;
  try { const r = await fetch(b.url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; joy-konten/1.0)' }, redirect: 'follow' }); if (!r.ok) return { ok: false, alasan: `url tidak bisa dibuka (HTTP ${r.status}): ${b.url}` }; html = await r.text(); }
  catch (e) { return { ok: false, alasan: `url gagal dibuka: ${b.url}` }; }
  const teks = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ');
  const norm = x => x.toLowerCase().replace(/\./g, '').replace(/,/g, '.');
  const angka = (b.isi.match(/\d[\d.,]*/g) || []).map(a => norm(a).replace(/\.$/, '')).filter(a => a.length >= 3);
  const hilang = angka.filter(a => !norm(teks).includes(a));
  const kata = [...new Set(b.isi.toLowerCase().match(/[a-z]{6,}/g) || [])];
  const cocokKata = kata.filter(w => teks.toLowerCase().includes(w)).length;
  if (hilang.length) return { ok: false, alasan: `angka ${hilang.slice(0, 3).join(', ')} tidak ada di halaman ${b.url}` };
  if (kata.length && cocokKata / kata.length < 0.5) return { ok: false, alasan: `isi tidak cocok dengan halaman ${b.url}` };
  const par = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter(x => x.length > 60).join(' ');
  return { ok: true, kutipan: (par || teks).slice(0, 2500) };
}

async function dariIde(k, slot, jadwal) {
  const daftar = ide.filter(x => x.halaman === k && (x.status || 'baru') === 'baru').sort((a, b) => String(a.dibuat || '').localeCompare(String(b.dibuat || '')));
  for (const x of daftar) {
    x.status = 'diproses';
    if (x.format === 'tanya' && k === 'monas' && !POLA_JKT.test(x.teks) && !/\b(warga|kota|kampung|betawi|kantor|macet|komuter|ojek|bajaj|busway|halte|stasiun)\b/i.test(x.teks)) { x.status = 'ditolak'; x.alasan = 'pertanyaan Monas harus tentang kehidupan di Jakarta'; continue; }
    if (x.format === 'tanya' && x.teks && x.teks.length <= 200 && !T.TOLAK.test(x.teks)) {
      if (T.adaAI()) {
        const v = await T.tanyaAI(`Pertanyaan ini akan diposting ke Facebook Page "${GAYA[k].nama}" (${GAYA[k].sifat}):\n"${x.teks}"\nTolak bila pertanyaan memuat klaim fakta spesifik yang belum tentu benar (nama rute/layanan/tempat yang mungkin keliru, angka, tanggal, harga), menggiring, atau tidak sesuai karakter halaman. Pertanyaan pendapat/pengalaman umum yang akurat boleh.\nBalas JSON: {"aman":true|false,"alasan":"..."}`).catch(() => null);
        if (!v || v.aman !== true) { x.status = 'ditolak'; x.alasan = 'pemeriksa: ' + ((v && v.alasan) || 'tidak bisa diperiksa'); console.log(`[ide] tanya ditolak: ${x.alasan}`); continue; }
      }
      x.status = 'dipakai'; x.dipakai = hariIni;
      return tambah(k, 'ide-tanya', jadwal, { tema: k, varian: 'besar', label: k === 'monas' ? 'Warga Jakarta Jawab' : 'Ngobrol Soal Uang', judul: x.teks, isi: 'Tulis jawabanmu di kolom komentar 👇' }, `${x.teks}\n\nJawab di komentar ya 👇`, null, slot).then(() => true);
    }
    const bahan = (x.bahan || []).filter(b => b && b.isi && b.sumber && /^https?:\/\/[^\s/]+\.[^\s]+\/\S+/.test(b.url || ''));
    if (!x.topik || !bahan.length) { x.status = 'ditolak'; x.alasan = 'bahan wajib berisi fakta + nama sumber + url artikel/halaman resmi yang spesifik (bukan beranda situs)'; continue; }
    if (k === 'monas' && !POLA_JKT.test(x.topik + ' ' + (x.sudut || ''))) { x.status = 'ditolak'; x.alasan = 'ide Monas harus tentang Jakarta'; continue; }
    if (T.TOLAK.test(x.topik + ' ' + bahan.map(b => b.isi).join(' '))) { x.status = 'ditolak'; x.alasan = 'topik terlarang (politik/kriminal/korban/SARA/gosip/olahraga)'; continue; }
    if (!x.inspirasi || PALSU.test(x.inspirasi) || !/^https?:\/\/(www\.)?(instagram\.com|tiktok\.com|x\.com|twitter\.com|facebook\.com|youtube\.com)\//.test(x.inspirasi)) { x.status = 'ditolak'; x.alasan = 'inspirasi wajib tautan asli postingan viral (Instagram/TikTok/X/Facebook/YouTube), bukan tautan contoh'; continue; }
    if (!T.adaAI()) { x.status = 'baru'; console.log('[ide] kunci AI belum ada; ide menunggu'); return false; }
    const hasilCek = [];
    for (const b of bahan) hasilCek.push(await cekSumber(b));
    const gagal = hasilCek.filter(h => !h.ok);
    if (gagal.length) { x.status = 'ditolak'; x.alasan = 'sumber tidak terverifikasi: ' + gagal.map(h => h.alasan).join('; ').slice(0, 400); console.log(`[ide] "${x.topik}" ditolak: ${x.alasan}`); continue; }
    const t = { kata: x.topik, sudut: x.sudut, asal: 'Topik yang sedang viral di media sosial', berita: bahan.map((b, i) => ({ judul: x.topik, cuplikan: hasilCek[i].kutipan, sumber: b.sumber })), teks: x.topik + ' ' + hasilCek.map(h => h.kutipan).join(' ') };
    try {
      const r = await T.tulisKarosel(t, GAYA[k]);
      if (r.tolak) { x.status = 'ditolak'; x.alasan = r.tolak.join('; ').slice(0, 300); console.log(`[ide] "${x.topik}" ditolak: ${x.alasan}`); continue; }
      x.status = 'dipakai'; x.dipakai = hariIni;
      await kirimTren(k, 'ide', jadwal, r, k === 'monas' ? 'Jakarta Lagi Ramai' : 'Lagi Viral', k === 'monas' ? '#JakartaHariIni #Jakarta' : '#JelasBerita #LagiViral', slot);
      return true;
    } catch (e) { x.status = 'baru'; console.log(`[ide] "${x.topik}" gagal sementara: ${e.message}`); return false; }
  }
  return false;
}

async function dariTren(k, slot, jadwal) {
  const t = await T.jelasinTren({ gaya: GAYA[k], sudah: new Set(Object.keys(status.tren)), pola: k === 'monas' ? POLA_JKT : undefined }).catch(e => { console.log(`[${k}] tren gagal: ${e.message}`); return null; });
  if (!t) return false;
  await kirimTren(k, 'tren', jadwal, t, k === 'monas' ? 'Jakarta Lagi Ramai' : 'Jelasin Tren', k === 'monas' ? '#JakartaHariIni #Jakarta' : '#JelasBerita #TrenHariIni', slot);
  return true;
}

async function cadangan(k, slot, jadwal) {
  const sudah = milikHariIni(k).map(x => x.jenis);
  if (k === 'monas') {
    const pilihan = ['fakta', 'tanya', 'betawi', 'semangat'].filter(j => !sudah.includes('sosial-' + j));
    const j = pilihan[0] || 'tanya';
    if (j === 'fakta') { const f = pilih('faktaJakarta', B.faktaJakarta); return tambah(k, 'fakta', jadwal, { tema: k, varian: 'besar', label: 'Tahukah Kamu?', judul: f.teks, sumber: 'Sumber: ' + f.sumber }, `Tahukah kamu? 🤔\n${f.teks}\n\nSudah tahu belum sebelumnya?\n\nSumber: ${f.sumber}.\n#TahukahKamu #Jakarta`, null, slot); }
    if (j === 'betawi') { const w = pilih('betawi', B.kosakataBetawi, x => x.kata); return tambah(k, 'betawi', jadwal, { tema: k, varian: 'kata', label: 'Kamus Betawi', judul: w.kata, isi: w.arti, contoh: w.contoh }, `Kamus Betawi: "${w.kata}" = ${w.arti}.\nContoh: ${w.contoh}\n\nCoba bikin kalimat pakai kata ini di komentar 😄\n\n#Betawi #Jakarta`, null, slot); }
    if (j === 'semangat') { const q = pilih('semangat', B.semangat); return tambah(k, 'semangat', jadwal, { tema: k, varian: 'besar', label: 'Kata Hari Ini', judul: q }, `${q}\n\nSetuju nggak, warga Jakarta?\n\n#Jakarta`, null, slot); }
    const q = pilih('tanyaJakarta', B.tanyaJakarta); return tambah(k, 'tanya', jadwal, { tema: k, varian: 'besar', label: 'Warga Jakarta Jawab', judul: q, isi: 'Tulis jawabanmu di kolom komentar 👇' }, `${q}\n\nJawab di komentar ya 😄\n\n#WargaJakarta #Jakarta`, null, slot);
  }
  const pilihan = ['kalkulator', 'bodong', 'tanya'].filter(j => !sudah.includes('sosial-' + j));
  const j = pilihan[0] || 'tanya';
  if (j === 'bodong') { const b = pilih('bodong', B.bodong, x => x.judul); return tambah(k, 'bodong', jadwal, { tema: k, varian: 'daftar', label: 'Waspada!', judul: b.judul, poin: b.poin, catatan: 'Ragu? Tanya dulu ke Kontak OJK 157 sebelum transfer.' }, `⚠️ ${b.judul}\n${b.poin.map(p => '• ' + p).join('\n')}\n\nSimpan dan bagikan ke keluarga.\nKamu pernah ditawari yang mirip seperti ini?\n\nSumber: imbauan OJK.\n#WaspadaInvestasiBodong`, null, slot); }
  if (j === 'kalkulator') { const c = pilih('kalkulator', B.kalkulator, x => x.id); const h = c.hitung(); const angka = h.satuan ? `${String(h.angka).replace('.', ',')} ${h.satuan}` : rp(h.angka); return tambah(k, 'kalkulator', jadwal, { tema: k, varian: 'angka', label: 'Kalkulator Uang', judul: c.judul, angka, isi: h.kalimat, asumsi: h.asumsi, sumber: 'Hitungan Jelas Berita' }, `${c.judul} 🧮\n${h.kalimat}\n\nAsumsi: ${h.asumsi}\nAngkamu sendiri berapa?\n\n#KeuanganPribadi`, null, slot); }
  const q = pilih('tanyaUang', B.tanyaUang); return tambah(k, 'tanya', jadwal, { tema: k, varian: 'besar', label: 'Ngobrol Soal Uang', judul: q, isi: 'Jawab di komentar 👇' }, `${q}\n\nCeritakan versimu di komentar 👇\n\n#NgobrolUang`, null, slot);
}

async function dinamis() {
  for (const k of ['jelasberita', 'monas']) {
    if (HANYA && HANYA !== k) continue;
    const n = milikHariIni(k).filter(x => /_sosial_dinamis-\d$/.test(x.id)).length;
    if (n >= 3) { console.log(`[${k}] 3 slot dinamis hari ini sudah terisi`); continue; }
    const slot = `dinamis-${n + 1}`, jadwal = new Date(now.getTime() + (k === 'monas' ? 40 : 15) * 60e3);
    for (const [kata, tgl] of Object.entries(status.tren)) if ((Date.parse(hariIni) - Date.parse(tgl)) / 864e5 > 14) delete status.tren[kata];
    if (await dariIde(k, slot, jadwal)) continue;
    if (await dariTren(k, slot, jadwal)) continue;
    console.log(`[${k}] ${slot}: tidak ada ide/tren yang lolos, pakai cadangan`);
    await cadangan(k, slot, jadwal);
  }
}

(async () => {
  console.log(`[sosial] mode ${MODE}, ${tglPanjang(hariIni)}${UJI ? ' (uji)' : ''}`);
  try {
    if (MODE === 'harian') { if (!HANYA || HANYA === 'monas') await monasHarian(); if (!HANYA || HANYA === 'jelasberita') await jbHarian(); }
    else if (MODE === 'dinamis' || MODE === 'tren') await dinamis();
    else throw new Error('mode tidak dikenal: ' + MODE);
  } finally { await R.tutup(); }
  if (UJI) { console.log(`\n(uji) ${baru.length} kiriman, tidak ada yang disimpan`); return; }
  if (baru.length) fs.writeFileSync(QFILE, JSON.stringify(antrean.concat(baru), null, 1));
  fs.mkdirSync(path.dirname(SFILE), { recursive: true }); fs.writeFileSync(SFILE, JSON.stringify(status, null, 1));
  for (const x of ide) if (x._ubah !== JSON.stringify({ ...x, _ubah: undefined })) { const { _berkas, _ubah, ...isi } = x; fs.writeFileSync(path.join(IDIR, _berkas), JSON.stringify(isi, null, 1)); }
  console.log(`[sosial] ${baru.length} kiriman baru masuk antrean`);
})().catch(e => { console.error('[sosial] gagal: ' + (e.stack || e.message)); process.exitCode = 1; });
