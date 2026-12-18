/* Mesin "Jelasin Tren": Google Trends Indonesia -> saring topik uang/layanan publik -> AI menulis karosel
   HANYA dari cuplikan berita yang menyertai tren -> diperiksa otomatis sebelum masuk antrean.
   Kunci AI (salah satu) di GitHub Secrets: GEMINI_API_KEY atau GROQ_API_KEY. Tanpa kunci, tren dilewati. */

const RSS = ['https://trends.google.com/trending/rss?geo=ID', 'https://trends.google.co.id/trending/rss?geo=ID'];

/* topik yang relevan dengan uang, harga, pekerjaan, layanan publik, perusahaan */
const COCOK = /\b(harga|bbm|pertalite|pertamax|solar|lpg|elpiji|listrik|tarif|gaji|umr|ump|thr|pajak|pph|ppn|coretax|npwp|bansos|blt|pip|kip|pkh|bpjs|cpns|pppk|asn|bkn|pns|pegawai negeri|calon pegawai|perlinsos|perlindungan sosial|pensiun|pinjol|paylater|utang|hutang|kredit|cicilan|kpr|bank|bunga|bi rate|suku bunga|rupiah|dolar|kurs|emas|antam|saham|ihsg|dividen|ipo|ojk|investasi|reksadana|obligasi|sbn|ori|sukuk|inflasi|daya beli|ekonomi|phk|lowongan|kerja|promo|diskon|belanja|jsm|harbolnas|tiket|mudik|tol|kereta|krl|mrt|transjakarta|ojol|tarif ojol|beras|cabai|minyak goreng|gula|telur|pangan|subsidi|dana|gopay|ovo|shopee|tokopedia|qris|e-wallet|dompet digital|token|pulsa|tagihan|penagih|debt collector|tilang|samsat|stnk|sim|e-ktp|ktp|kk|dukcapil|haji|umrah|unilever|telkom|pln|garuda|blok|tambang|nikel|timah|batu bara|sawit|kopi|startup|bisnis|umkm)\b/i;

/* topik yang tidak boleh diangkat otomatis */
const TOLAK = /\b(korupsi|tersangka|terdakwa|ditangkap|penangkapan|polisi|polri|polda|propam|kapolri|kpk|kejaksaan|jaksa|vonis|sidang|bunuh|pembunuhan|tewas|meninggal|wafat|korban|kecelakaan|tabrak|kebakaran|gempa|banjir bandang|longsor|tsunami|cabul|pemerkosaan|asusila|narkoba|sabu|judi|judol|teroris|bom|perang|partai|pilkada|pilpres|pemilu|caleg|presiden|wakil presiden|menteri|dpr|mpr|gubernur|bupati|wali kota|demo|unjuk rasa|kerusuhan|agama|kafir|penistaan|lgbt|selingkuh|cerai|perselingkuhan|skandal|viral video|video syur|vs|liga|klasemen|skor|timnas|piala|ucl|uecl|nba|motogp|f1)\b/i;

const ambil = async (u, opsi = {}) => { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 joy-konten/1.0' }, ...opsi }); if (!r.ok) throw new Error(`HTTP ${r.status} ${u.split('?')[0]}`); return r.text(); };
const unesc = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').trim();
const tag = (s, t) => { const m = s.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)); return m ? unesc(m[1]) : ''; };

async function daftarTren() {
  let xml = '';
  for (const u of RSS) { try { xml = await ambil(u); break; } catch (e) { console.log(`[tren] ${e.message}`); } }
  if (!xml) return [];
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
    const s = m[1];
    const berita = [...s.matchAll(/<ht:news_item>([\s\S]*?)<\/ht:news_item>/g)].map(n => ({
      judul: tag(n[1], 'ht:news_item_title'), cuplikan: tag(n[1], 'ht:news_item_snippet'), url: tag(n[1], 'ht:news_item_url'), sumber: tag(n[1], 'ht:news_item_source')
    })).filter(b => b.judul);
    const lalu = tag(s, 'ht:approx_traffic').replace(/[^0-9]/g, '');
    return { kata: tag(s, 'title'), volume: +lalu || 0, waktu: tag(s, 'pubDate'), berita };
  }).filter(t => t.kata);
}


/* ---------- sumber tambahan: topik ramai di X Indonesia (trends24) + bahan dari Google News ---------- */
async function trenX() {
  try {
    const html = await ambil('https://trends24.in/indonesia/');
    const blok = (html.match(/<ol class="trend-card__list"[^>]*>([\s\S]*?)<\/ol>/) || [])[1] || (html.match(/<ol[^>]*>([\s\S]*?)<\/ol>/) || [])[1] || '';
    if (process.env.DEBUG_TREN) console.log(`[tren] X html ${html.length} huruf, blok ${blok.length}, contoh: ${blok.slice(0, 300).replace(/\s+/g, ' ')}`);
    return [...new Set([...blok.matchAll(/<a[^>]*>([^<]+)<\/a>/g)].map(m => unesc(m[1]).replace(/^#/, '').replace(/([a-z])([A-Z])/g, '$1 $2').trim()))].filter(x => x.length > 2).slice(0, 30);
  } catch (e) { console.log(`[tren] X: ${e.message}`); return []; }
}
async function beritaGoogleNews(kata) {
  try {
    const xml = await ambil(`https://news.google.com/rss/search?q=${encodeURIComponent(kata + ' when:2d')}&hl=id&gl=ID&ceid=ID:id`);
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 5).map(m => {
      const judulPenuh = tag(m[1], 'title'), sumber = tag(m[1], 'source') || (judulPenuh.split(' - ').pop());
      return { judul: judulPenuh.replace(/ - [^-]+$/, ''), cuplikan: judulPenuh.replace(/ - [^-]+$/, ''), url: tag(m[1], 'link'), sumber };
    }).filter(b => b.judul);
  } catch (e) { return []; }
}
async function daftarTrenX(pola = COCOK) {
  const mentah = await trenX(); const kata = mentah.filter(k => pola.test(k) && !TOLAK.test(k));
  console.log(`[tren] X Indonesia mentah (${mentah.length}): ${mentah.slice(0, 15).join(', ')}`);
  const hasil = [];
  for (const k of kata.slice(0, 6)) { const berita = await beritaGoogleNews(k); if (berita.length >= 2) hasil.push({ kata: k, volume: 0, berita, asal: 'Topik yang sedang ramai di X (Twitter) Indonesia' }); }
  console.log(`[tren] X Indonesia: ${kata.length} topik relevan, ${hasil.length} punya bahan berita`);
  return hasil;
}

function saring(daftar, pola = COCOK) {
  return daftar.map(t => {
    const teks = [t.kata, ...t.berita.map(b => b.judul + ' ' + b.cuplikan)].join(' ');
    const judulCocok = t.berita.filter(b => pola.test(b.judul)).length;
    return { ...t, teks, cocok: pola.test(t.kata) || judulCocok >= 2, tolak: TOLAK.test(teks) };  /* kata kunci tren sendiri harus relevan, atau minimal 2 judul berita */
  }).filter(t => t.cocok && !t.tolak && t.berita.length).sort((a, b) => b.volume - a.volume);
}

/* ---------- AI (Gemini atau Groq), keluaran wajib JSON ---------- */
async function tanyaAI(prompt) {
  if (process.env.GEMINI_API_KEY) {
    /* nama model Gemini berubah-ubah: coba berurutan, dan ikuti saran model dari pesan galat Google */
    const antre = [process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean);
    const dicoba = new Set(); let galat = '';
    while (antre.length) {
      const model = antre.shift(); if (dicoba.has(model)) continue; dicoba.add(model);
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, responseMimeType: 'application/json' } })
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.candidates) { if (model !== antre[0]) console.log(`[tren] model Gemini: ${model}`); return JSON.parse(j.candidates[0].content.parts.map(p => p.text).join('')); }
      galat = (j.error && j.error.message) || String(r.status);
      const saran = (galat.match(/models\/([a-z0-9.\-]+)/g) || []).map(x => x.slice(7)).filter(x => x !== model);
      if (r.status === 404 || /no longer available|not found|not supported/i.test(galat)) { antre.unshift(...saran); continue; }
      if ((r.status === 503 || r.status === 429 || /high demand|overloaded|try again/i.test(galat)) && !dicoba.has(model + '#ulang')) { dicoba.add(model + '#ulang'); dicoba.delete(model); antre.unshift(model); await new Promise(x => setTimeout(x, 8000)); continue; }
      break;
    }
    throw new Error('Gemini: ' + galat);
  }
  if (process.env.GROQ_API_KEY) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + process.env.GROQ_API_KEY },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', temperature: 0.4, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] })
    });
    const j = await r.json(); if (!r.ok) throw new Error('Groq: ' + (j.error && j.error.message || r.status));
    return JSON.parse(j.choices[0].message.content);
  }
  return null;
}
const adaAI = () => !!(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY);

function promptTren(t, gaya) {
  const bahan = t.berita.slice(0, 5).map((b, i) => `[${i + 1}] ${b.sumber}: ${b.judul}. ${b.cuplikan}`).join('\n');
  return `Kamu redaktur Facebook Page "${gaya.nama}" (${gaya.sifat}). ${t.asal || 'Topik sedang tren di Google Indonesia'}: "${t.kata}".
Bahan berita (SATU-SATUNYA sumber fakta yang boleh dipakai):
${bahan}

Tugas: buat karosel 5 slide yang MENJELASKAN kenapa topik ini ramai dan apa artinya bagi orang biasa.${t.sudut ? ' Sudut yang diminta: ' + t.sudut + '.' : ''}
Aturan wajib:
- Pakai HANYA fakta dan angka yang tertulis di bahan. Dilarang menambah angka, tanggal, nama, atau klaim lain dari pengetahuanmu.
- Kalau bahan tidak cukup jelas, atau topik menyangkut tuduhan terhadap orang, politik, kriminal, korban, SARA, atau gosip: isi "layak": false.
- Kalau sumber-sumber menyebut angka berbeda untuk hal yang sama, JANGAN pakai angka itu; jelaskan tanpa angka.
- Jangan menjabarkan singkatan kecuali kepanjangannya tertulis persis di bahan.
- Sudut pandang nasional; jangan menyebut daerah tertentu kecuali topiknya memang tentang daerah itu.
- Jangan menyimpulkan lebih jauh dari isi bahan (tanpa "diklaim", "kemungkinan", spekulasi).
- Tidak boleh ada ajakan membeli/menjual saham atau aset, target harga, atau janji untung.
- Bahasa Indonesia santai tapi sopan, kalimat pendek, untuk pembaca awam. Tanpa emoji di slide.
- Slide 1 = judul pemancing rasa ingin tahu (maks 60 huruf) + subjudul 1 kalimat. Slide 2-4 = penjelasan (judul maks 40 huruf, isi maks 220 huruf). Slide 5 = "Artinya buat kamu" (isi maks 220 huruf).
- Caption 2-4 kalimat, diakhiri satu pertanyaan sungguhan untuk pembaca (bukan "like/share jika setuju").
Balas JSON persis: {"layak":true|false,"alasan":"...","slides":[{"judul":"...","isi":"..."} x5],"caption":"...","sumber_dipakai":[nomor bahan],"topik_saham":true|false}`;
}

/* angka di hasil AI wajib ada di bahan (pengaman dari angka karangan) */
function cekAngka(hasil, t) {
  const bahan = t.teks.replace(/\./g, '').replace(/,/g, '.');
  const teks = [...hasil.slides.map(s => s.judul + ' ' + s.isi), hasil.caption].join(' ');
  const angka = (teks.match(/\d[\d.,]*/g) || []).map(a => a.replace(/\./g, '').replace(/,/g, '.').replace(/\.$/, '')).filter(a => a.length && !/^[1-5]$/.test(a));
  const asing = angka.filter(a => !bahan.includes(a));
  return asing;
}
function periksa(hasil, t) {
  const salah = [];
  if (!hasil || !hasil.layak) return ['AI menilai tidak layak: ' + (hasil && hasil.alasan || 'tanpa alasan')];
  if (!Array.isArray(hasil.slides) || hasil.slides.length !== 5) salah.push('jumlah slide bukan 5');
  else if (hasil.slides.some(s => !s.judul || !s.isi || s.isi.length > 320 || s.judul.length > 90)) salah.push('slide kosong atau terlalu panjang');
  if (!hasil.caption || hasil.caption.length > 900) salah.push('caption kosong/terlalu panjang');
  if (salah.length) return salah;
  const semua = [...hasil.slides.map(s => s.judul + ' ' + s.isi), hasil.caption].join(' ');
  if (TOLAK.test(semua)) salah.push('memuat kata yang dilarang');
  if (/\b(pasti (naik|untung|cuan)|wajib beli|segera beli|beli sekarang|jual sekarang|target harga|cuan besar|untung pasti)\b/i.test(semua)) salah.push('bahasa ajakan/janji untung');
  if (/like (dan|&) share|like jika|share jika|bagikan jika/i.test(semua)) salah.push('pancingan interaksi');
  const asing = cekAngka(hasil, t); if (asing.length) salah.push('angka tidak ada di bahan: ' + asing.slice(0, 5).join(', '));
  return salah;
}

/* pemeriksaan kedua: AI memeriksa setiap kalimat terhadap bahan (seperti redaktur pemeriksa fakta) */
async function verifikasi(hasil, t) {
  const bahan = t.berita.slice(0, 5).map((b, i) => `[${i + 1}] ${b.sumber}: ${b.judul}. ${b.cuplikan}`).join('\n');
  const isi = hasil.slides.map((x, i) => `Slide ${i + 1}: ${x.judul} — ${x.isi}`).join('\n') + '\nCaption: ' + hasil.caption;
  const v = await tanyaAI(`Kamu pemeriksa fakta yang sangat ketat. Bahan berita:\n${bahan}\n\nKonten yang akan diterbitkan:\n${isi}\n\nPeriksa setiap klaim. Tandai sebagai MASALAH bila: tidak didukung bahan, angka berbeda dari bahan, angka yang saling bertentangan ditampilkan, singkatan dijabarkan tanpa dasar di bahan, menyebut daerah/orang yang tidak relevan, atau menyesatkan. Pertanyaan untuk pembaca dan kalimat ajakan cek data resmi BUKAN masalah.\nBalas JSON: {"lolos":true|false,"masalah":["..."]}`);
  return v && v.lolos === true && !(v.masalah || []).length ? [] : (v && v.masalah && v.masalah.length ? v.masalah : ['pemeriksa fakta tidak meloloskan']);
}

/* tulis satu karosel dari satu topik (tren Google atau ide Hermes), lalu dua lapis pemeriksaan */
async function tulisKarosel(t, gaya) {
  const hasil = await tanyaAI(promptTren(t, gaya));
  const salah = periksa(hasil, t);
  if (salah.length) return { tolak: salah };
  const cek = await verifikasi(hasil, t);
  if (cek.length) return { tolak: ['pemeriksa fakta: ' + cek.slice(0, 3).join('; ')] };
  const dipakai = (hasil.sumber_dipakai || []).map(i => t.berita[i - 1]).filter(Boolean);
  const sumber = [...new Set((dipakai.length ? dipakai : t.berita.slice(0, 2)).map(b => b.sumber))].slice(0, 3);
  return { tren: t, hasil, sumber };
}

/* pilih tren teratas yang lolos semua pemeriksaan; mencoba sampai 4 kandidat */
async function jelasinTren({ gaya, sudah = new Set(), pola }) {
  const semua = (await daftarTren()).concat(await daftarTrenX(pola || COCOK)); console.log(`[tren] ${semua.length} kandidat tren (Google Trends + X Indonesia)`);
  const calon = saring(semua, pola).filter(t => !sudah.has(t.kata.toLowerCase()));
  console.log(`[tren] lolos saringan topik: ${calon.map(t => `${t.kata} (${t.volume}+)`).join('; ') || '-'}`);
  if (!adaAI()) { console.log('[tren] kunci AI (GEMINI_API_KEY / GROQ_API_KEY) belum dipasang: tren belum bisa ditulis'); return null; }
  for (const t of calon.slice(0, 4)) {
    try {
      const r = await tulisKarosel(t, gaya);
      if (r.tolak) { console.log(`[tren] "${t.kata}" ditolak: ${r.tolak.join('; ')}`); continue; }
      return r;
    } catch (e) { console.log(`[tren] "${t.kata}" gagal: ${e.message}`); }
  }
  return null;
}

module.exports = { tanyaAI, daftarTren, saring, jelasinTren, tulisKarosel,  periksa, cekAngka, promptTren, COCOK, TOLAK, adaAI };
