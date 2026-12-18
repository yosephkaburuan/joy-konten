/* Template gambar 1080x1350 untuk Monas dan Jelas Berita. Satu fungsi HTML, beberapa varian.
   kartu = { tema:'monas'|'jelasberita', varian:'besar'|'daftar'|'cuaca'|'kata'|'slide'|'angka', label, judul, isi, poin[], baris[], sumber, nomor }
   Gambar dibuat dengan Playwright (sudah dipakai repo ini). */
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TEMA = {
  monas: { bg: '#fff7ec', tinta: '#1b1f3b', aksen: '#e4572e', lembut: '#ffe2cc', kaki: '#1b1f3b', nama: 'Monas', slogan: 'Jakarta hari ini' },
  jelasberita: { bg: '#f2f5ff', tinta: '#0d1b3d', aksen: '#ffc727', lembut: '#dfe6ff', kaki: '#0d1b3d', nama: 'Jelas Berita', slogan: 'Tren hari ini, dijelaskan dengan data' }
};

function ukuran(teks, besar, kecil, batas) { const n = String(teks || '').length; return n <= batas ? besar : Math.max(kecil, Math.round(besar * Math.sqrt(batas / n))); }

function html(k) {
  const t = TEMA[k.tema] || TEMA.monas;
  let tengah = '';
  if (k.varian === 'besar') {
    tengah = `<div class="besar" style="font-size:${ukuran(k.judul, 84, 50, 60)}px">${esc(k.judul)}</div>${k.isi ? `<div class="sub">${esc(k.isi)}</div>` : ''}`;
  } else if (k.varian === 'kata') {
    tengah = `<div class="kata">${esc(k.judul)}</div><div class="arti">artinya: <b>${esc(k.isi)}</b></div><div class="contoh">${esc(k.contoh || '')}</div>`;
  } else if (k.varian === 'angka') {
    tengah = `<div class="h1" style="font-size:${ukuran(k.judul, 64, 46, 34)}px">${esc(k.judul)}</div><div class="angka">${esc(k.angka)}</div><div class="isi">${esc(k.isi)}</div>${k.asumsi ? `<div class="kotak">Asumsi: ${esc(k.asumsi)}</div>` : ''}`;
  } else if (k.varian === 'daftar') {
    tengah = `<div class="h1" style="font-size:${ukuran(k.judul, 66, 48, 36)}px">${esc(k.judul)}</div><ol class="poin">${(k.poin || []).map(p => typeof p === 'string' ? `<li>${esc(p)}</li>` : `<li><b>${esc(p.nama)}</b><span>${esc(p.isi)}</span></li>`).join('')}</ol>${k.catatan ? `<div class="kotak">${esc(k.catatan)}</div>` : ''}`;
  } else if (k.varian === 'cuaca') {
    tengah = `<div class="h1" style="font-size:60px">${esc(k.judul)}</div><div class="sub2">${esc(k.isi || '')}</div><div class="tabel">${(k.baris || []).map(b => `<div class="r"><b>${esc(b.jam)}</b><span>${esc(b.ket)}</span><em>${esc(b.suhu)}</em></div>`).join('')}</div>${k.catatan ? `<div class="kotak">${esc(k.catatan)}</div>` : ''}`;
  } else { /* slide karosel */
    const sampul = k.nomor === 1;
    tengah = sampul
      ? `<div class="besar" style="font-size:${ukuran(k.judul, 82, 54, 55)}px">${esc(k.judul)}</div>${k.isi ? `<div class="sub">${esc(k.isi)}</div>` : ''}<div class="geser">Geser untuk penjelasannya →</div>`
      : `<div class="h1" style="font-size:${ukuran(k.judul, 62, 44, 40)}px">${esc(k.judul)}</div><div class="isi" style="font-size:${ukuran(k.isi, 40, 30, 260)}px">${esc(k.isi).replace(/\n/g, '<br>')}</div>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0;padding:0}body{width:1080px;height:1350px;background:${t.bg};color:${t.tinta};font-family:'Plus Jakarta Sans','Segoe UI',Arial,sans-serif;display:flex;flex-direction:column;overflow:hidden}
.top{display:flex;justify-content:space-between;align-items:center;padding:60px 76px 0}.top .lbl{background:${t.aksen};color:${k.tema === 'jelasberita' ? t.tinta : '#fff'};font-weight:800;font-size:28px;padding:12px 28px;border-radius:999px}.top .no{font-weight:800;font-size:28px;opacity:.55}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 76px}
.besar{font-weight:800;line-height:1.12;letter-spacing:-.02em}.sub{margin-top:36px;font-size:36px;line-height:1.4;font-weight:500;opacity:.8}.geser{margin-top:60px;font-size:30px;font-weight:800;color:${k.tema === 'jelasberita' ? t.tinta : t.aksen}}
.h1{font-weight:800;line-height:1.12;letter-spacing:-.02em;margin-bottom:40px}.isi{font-size:38px;line-height:1.45;font-weight:500}.sub2{font-size:32px;opacity:.7;margin:-20px 0 34px}
.poin{list-style:none;counter-reset:n}.poin li{counter-increment:n;position:relative;padding:0 0 30px 86px;font-size:36px;line-height:1.35;font-weight:600}.poin li:before{content:counter(n);position:absolute;left:0;top:-4px;width:60px;height:60px;border-radius:50%;background:${t.aksen};color:${k.tema === 'jelasberita' ? t.tinta : '#fff'};font-weight:800;font-size:32px;display:flex;align-items:center;justify-content:center}.poin li b{display:block}.poin li span{display:block;font-size:30px;font-weight:500;opacity:.75;margin-top:6px}
.kata{font-size:150px;font-weight:800;letter-spacing:-.03em;color:${t.aksen}}.arti{font-size:46px;margin-top:20px;font-weight:500}.contoh{margin-top:50px;font-size:38px;font-style:italic;opacity:.8;line-height:1.4}
.angka{font-size:120px;font-weight:800;letter-spacing:-.03em;color:${k.tema === 'jelasberita' ? t.tinta : t.aksen};background:${t.lembut};border-radius:28px;padding:30px 40px;margin-bottom:40px;display:inline-block}
.kotak{margin-top:34px;background:${t.lembut};border-radius:22px;padding:24px 30px;font-size:28px;line-height:1.4;font-weight:500}
.tabel .r{display:flex;align-items:center;padding:24px 0;border-bottom:2px solid ${t.lembut}}.tabel b{width:220px;font-size:36px}.tabel span{flex:1;font-size:36px;font-weight:500}.tabel em{font-style:normal;font-size:44px;font-weight:800;color:${t.aksen}}
.kaki{background:${t.kaki};color:#fff;padding:34px 76px;display:flex;justify-content:space-between;align-items:center}.kaki b{font-size:36px;font-weight:800}.kaki b i{font-style:normal;color:${t.aksen}}.kaki span{font-size:23px;opacity:.8;max-width:560px;text-align:right;line-height:1.35}
</style></head><body><div class="top"><div class="lbl">${esc(k.label || t.slogan)}</div>${k.nomor ? `<div class="no">${k.nomor}/${k.dari}</div>` : ''}</div>
<div class="mid">${tengah}</div><div class="kaki"><b>${esc(t.nama)}<i>.</i></b><span>${esc(k.sumber || t.slogan)}</span></div></body></html>`;
}

let BR = null;
async function gambar(kartu, berkas) {
  const fs = require('fs'), path = require('path');
  if (!BR) BR = await require('playwright').chromium.launch();
  const pg = await BR.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  try {
    await pg.setContent(html(kartu), { waitUntil: 'networkidle', timeout: 20000 }).catch(() => pg.setContent(html(kartu)));
    await pg.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    fs.mkdirSync(path.dirname(berkas), { recursive: true });
    await pg.screenshot({ path: berkas, type: 'jpeg', quality: 90 });
  } finally { await pg.close(); }
  return berkas;
}
async function tutup() { if (BR) { await BR.close(); BR = null; } }
module.exports = { html, gambar, tutup };
