# Konten otomatis Monas & Jelas Berita

Dibuat oleh `sosial-buat.js`, dijadwalkan `.github/workflows/sosial-fb.yml`, ditayangkan `tayang.js` (tiap 30 menit). Tanpa wajah, tanpa tautan, maksimal 2 kiriman per Halaman per hari.

| Jam (WIB) | Monas | Jelas Berita |
|---|---|---|
| 06.30 | Cuaca Jakarta hari ini (BMKG) | |
| siang | | Jelasin Tren: karosel 5 slide dari Google Trends + AI (dibuat 10.05, dicoba lagi 15.05) |
| 17.00 / 19.00 | Sen Semangat · Sel & Min Warga Jakarta Jawab · Rab Tahukah Kamu · Kam Jakarta Lagi Ramai (tren, cadangan: pertanyaan) · Jum Akhir Pekan ke Mana (17.00) · Sab Kamus Betawi | |
| 19.30 | | Sen & Jum Waspada Bodong · Rab & Sab Kalkulator Uang · Sel, Kam, Min Ngobrol Soal Uang |

Hari penting (tanggal tetap di `bank.js`, hari raya lain di `hari-penting.json`) menggantikan kiriman malam.

## Pengaman Jelasin Tren
1. Hanya topik uang, harga, pekerjaan, layanan publik, perusahaan (`COCOK` di `tren.js`).
2. Topik kriminal, politik, korban, SARA, gosip, olahraga ditolak (`TOLAK`).
3. AI hanya boleh memakai cuplikan berita yang menyertai tren; setiap angka di hasil dicek harus ada di cuplikan. Angka karangan = ditolak.
4. Kalimat ajakan beli/jual, janji untung, dan "like/share jika" ditolak.
5. Kalau tidak ada yang lolos, tidak ada kiriman tren hari itu (lebih baik kosong daripada salah).

## Yang perlu dipasang sekali
GitHub > Settings > Secrets and variables > Actions > New repository secret, salah satu:
- `GEMINI_API_KEY` (Google AI Studio, gratis), atau
- `GROQ_API_KEY` (console.groq.com, gratis).
Tanpa kunci, semua seri tetap jalan kecuali Jelasin Tren dan Jakarta Lagi Ramai.

## Menambah isi
Edit `sosial/bank.js` (kutipan, pertanyaan, fakta, kosakata Betawi, tempat, tips bodong, kalkulator). Isi tidak diulang dalam 60 hari selama stok cukup.

## Menghentikan
Nonaktifkan workflow "Konten Monas & Jelas Berita (otomatis)" di tab Actions, atau ubah status kiriman di `antrian-halaman.json` dari `baru` menjadi `dihentikan`.
