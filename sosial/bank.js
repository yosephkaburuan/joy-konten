/* Bank konten orisinal untuk Halaman Monas dan Jelas Berita.
   Semua kalimat di sini ditulis khusus untuk JOY (bukan salinan kalender konten pihak lain).
   Boleh ditambah kapan saja: generator memilih bergiliran dan tidak mengulang isi yang sama dalam 60 hari. */

/* ---------------- MONAS ---------------- */
const semangat = [
  'Jakarta tidak pernah benar-benar tidur. Mimpimu juga jangan.',
  'Macet itu pasti. Menyerah itu pilihan.',
  'Seperti KRL pagi: penuh sesak, tapi tetap sampai tujuan.',
  'Kota ini dibangun oleh orang-orang yang tetap berangkat walau hujan.',
  'Pelan-pelan asal sampai. Itu bukan kalah, itu strategi.',
  'Senin bukan musuh. Senin adalah kesempatan pertama minggu ini.',
  'Monas berdiri tegak sejak puluhan tahun. Kamu juga bisa bertahan satu minggu lagi.',
  'Jalan paling ramai pun ada ujungnya. Terus jalan.',
  'Mulai dari yang kecil: datang tepat waktu, senyum ke satpam, selesaikan satu tugas.',
  'Orang Jakarta itu tangguh. Buktinya kamu masih di sini.',
  'Kalau rencana A gagal, abjad masih banyak.',
  'Hari ini cukup lebih baik sedikit dari kemarin.',
  'Hujan reda, banjir surut, Jakarta bangkit lagi. Begitu juga kamu.',
  'Kerja keras tidak selalu terlihat. Tapi hasilnya selalu terasa.',
  'Jangan bandingkan bab satumu dengan bab dua puluh orang lain.',
  'Di kota sebesar ini, yang konsisten akan kelihatan.',
  'Bangun, ngopi, berangkat. Sisanya urusan nanti.',
  'Capek boleh. Berhenti jangan dulu.',
  'Setiap gedung tinggi di Jakarta dimulai dari satu tiang pancang.',
  'Tidak semua hari indah. Tapi selalu ada yang indah di setiap hari.',
  'Orang hebat juga pernah terjebak macet di Sudirman.',
  'Yang penting berangkat dulu. Semangat bisa dijemput di jalan.',
  'Kota ini keras, tapi kamu lebih keras kepala soal mimpi.',
  'Satu langkah hari ini lebih berarti dari seribu rencana besok.',
  'Jakarta mengajarkan sabar. Gunakan pelajaran itu.',
  'Minggu baru, tenaga baru. Gas pelan-pelan.'
];

const tanyaJakarta = [
  'Kerak telor atau soto Betawi?',
  'Naik MRT, KRL, atau Transjakarta? Kamu tim yang mana?',
  'Sebutkan satu jalan di Jakarta yang paling bikin kamu sabar.',
  'Kalau tamu dari luar kota datang, kamu ajak ke mana pertama kali?',
  'Nasi uduk pagi atau bubur ayam pagi?',
  'Kota Tua atau Ancol buat akhir pekan?',
  'Berapa lama perjalananmu dari rumah ke kantor? Jujur ya.',
  'Tempat makan murah meriah favoritmu di Jakarta di mana?',
  'Jakarta paling enak dinikmati jam berapa?',
  'Gado-gado atau ketoprak?',
  'Satu kata untuk menggambarkan Jakarta?',
  'Kamu asli Jakarta atau perantau? Sudah berapa tahun di sini?',
  'Mal favorit buat ngadem waktu Jakarta lagi panas-panasnya?',
  'Kalau bisa menambah satu fasilitas umum di Jakarta, kamu mau apa?',
  'Es selendang mayang atau es doger?',
  'Lebih suka Jakarta waktu mudik Lebaran (sepi) atau waktu biasa (ramai)?',
  'Taman kota favoritmu buat jalan pagi?',
  'Apa hal kecil di Jakarta yang bikin kamu senyum?',
  'Bajaj, ojek, atau jalan kaki buat jarak dekat?',
  'Pernah naik ke puncak Monas? Ceritain dong.',
  'Roti gambang atau kue rangi?',
  'Kalau pindah dari Jakarta, apa yang paling kamu rindukan?',
  'Weekend di rumah aja atau keliling kota?',
  'Sebutkan satu pedagang kaki lima langgananmu.',
  'Kopi sachet di warung atau kopi susu kekinian?',
  'Daerah mana di Jakarta yang menurutmu paling berubah 10 tahun terakhir?',
  'Hujan deras di Jakarta: kamu langsung pulang atau nunggu reda di kantor?',
  'Soto mi atau soto tangkar?',
  'Rute jalan kaki favoritmu di Jakarta?',
  'Lagu apa yang cocok jadi lagu tema Jakarta menurutmu?'
];

const faktaJakarta = [
  { teks: 'Tinggi Monas 132 meter, diukur dari dasar sampai puncak lidah api.', sumber: 'Pengelola Monas' },
  { teks: 'Pembangunan Monas dimulai 17 Agustus 1961 dan dibuka untuk umum pada 12 Juli 1975.', sumber: 'Pengelola Monas' },
  { teks: 'Lidah api di puncak Monas dilapisi emas. Awalnya sekitar 35 kg, lalu ditambah menjadi sekitar 50 kg pada 1995 untuk peringatan 50 tahun kemerdekaan.', sumber: 'Pengelola Monas' },
  { teks: 'Nama Jakarta berasal dari "Jayakarta", nama yang diberikan setelah Sunda Kelapa direbut pada 22 Juni 1527. Tanggal itu kini diperingati sebagai HUT Jakarta.', sumber: 'Pemprov DKI Jakarta' },
  { teks: 'Sebelum bernama Jakarta, kota ini pernah bernama Sunda Kelapa, Jayakarta, lalu Batavia di masa kolonial Belanda.', sumber: 'Pemprov DKI Jakarta' },
  { teks: 'MRT Jakarta rute Lebak Bulus–Bundaran HI mulai beroperasi komersial pada 1 April 2019. Ini MRT pertama di Indonesia.', sumber: 'PT MRT Jakarta' },
  { teks: 'Masjid Istiqlal dirancang oleh arsitek Frederich Silaban, yang beragama Kristen Protestan. Lokasinya berhadapan dengan Gereja Katedral.', sumber: 'Masjid Istiqlal' },
  { teks: 'Gereja Katedral Jakarta yang bergaya neo-gotik diresmikan pada 1901.', sumber: 'Gereja Katedral Jakarta' },
  { teks: 'Museum Fatahillah di Kota Tua dulunya adalah Balai Kota Batavia, yang selesai dibangun pada 1710.', sumber: 'Museum Sejarah Jakarta' },
  { teks: 'Monumen Selamat Datang di Bundaran HI dibangun untuk menyambut tamu Asian Games 1962.', sumber: 'Pemprov DKI Jakarta' },
  { teks: 'Kompleks Gelora Bung Karno dibangun untuk Asian Games IV tahun 1962 di Jakarta.', sumber: 'PPK GBK' },
  { teks: 'DKI Jakarta terdiri atas 5 kota administrasi dan 1 kabupaten administrasi, yaitu Kepulauan Seribu.', sumber: 'BPS DKI Jakarta' },
  { teks: 'Transjakarta mulai beroperasi pada 15 Januari 2004 dengan koridor pertama Blok M–Kota.', sumber: 'PT Transjakarta' },
  { teks: 'Kebun Binatang Ragunan berawal dari kebun binatang di Cikini yang berdiri pada 1864, lalu pindah ke Ragunan pada 1966.', sumber: 'Taman Margasatwa Ragunan' },
  { teks: 'Ondel-ondel, ikon budaya Betawi, biasanya dibuat setinggi sekitar 2,5 meter dan selalu tampil berpasangan laki-laki dan perempuan.', sumber: 'Dinas Kebudayaan DKI Jakarta' },
  { teks: 'Kerak telor dibuat dari beras ketan, telur, serundeng kelapa, dan ebi, lalu dimasak di wajan tanpa minyak dengan cara dibalik menghadap bara.', sumber: 'Dinas Kebudayaan DKI Jakarta' }
];

const kosakataBetawi = [
  { kata: 'Aye', arti: 'saya', contoh: '"Aye mah orang Kemayoran asli."' },
  { kata: 'Kagak', arti: 'tidak', contoh: '"Kagak usah repot-repot."' },
  { kata: 'Nyak', arti: 'ibu', contoh: '"Nyak lagi ke pasar."' },
  { kata: 'Babe', arti: 'bapak / ayah', contoh: '"Babe baru pulang narik."' },
  { kata: 'Engkong', arti: 'kakek', contoh: '"Engkong dulu jualan di Pasar Baru."' },
  { kata: 'Mpok', arti: 'kakak perempuan', contoh: '"Mpok, nasi uduknya satu ya."' },
  { kata: 'Encing', arti: 'paman atau bibi (adik dari orang tua)', contoh: '"Encing tinggal di Condet."' },
  { kata: 'Demen', arti: 'suka', contoh: '"Aye demen banget sama soto Betawi."' },
  { kata: 'Gocap', arti: '50 (biasanya Rp50.000 atau Rp50)', contoh: '"Ongkosnya gocap aja, Bang."' },
  { kata: 'Ceban', arti: '10.000 (biasanya Rp10.000)', contoh: '"Kerak telornya ceban satu."' },
  { kata: 'Gopek', arti: '500 (biasanya Rp500)', contoh: '"Dulu parkir cuma gopek."' },
  { kata: 'Cepek', arti: '100 (biasanya Rp100)', contoh: '"Permen cepek dapet dua."' },
  { kata: 'Ngejogrok', arti: 'duduk diam saja, tidak ke mana-mana', contoh: '"Dari pagi ngejogrok aje di teras."' },
  { kata: 'Nyablak', arti: 'bicara ceplas-ceplos', contoh: '"Orangnya nyablak, tapi baik hati."' },
  { kata: 'Ngebul', arti: 'mengepulkan asap (juga: ngebut)', contoh: '"Motornya ngebul terus dari tadi."' },
  { kata: 'Aje', arti: 'saja', contoh: '"Udeh, gitu aje."' }
];

const tempatAkhirPekan = [
  { nama: 'Monas & Taman Medan Merdeka', isi: 'Jalan pagi keliling taman, lihat rusa, lalu naik ke cawan Monas.' },
  { nama: 'Kota Tua', isi: 'Museum Fatahillah, sepeda ontel warna-warni, dan bangunan tua era Batavia.' },
  { nama: 'Tebet Eco Park', isi: 'Taman kota dengan jembatan gantung, area anak, dan jalur jogging.' },
  { nama: 'Taman Literasi Martha Christina Tiahahu', isi: 'Taman baca di Blok M, dekat stasiun MRT. Cocok buat santai sore.' },
  { nama: 'Hutan Kota GBK', isi: 'Hijau di tengah kota, enak buat piknik dan foto dengan latar gedung Sudirman.' },
  { nama: 'Lapangan Banteng', isi: 'Air mancur menari di malam hari dan Monumen Pembebasan Irian Barat.' },
  { nama: 'Taman Suropati', isi: 'Taman rindang di Menteng, sering ada warga latihan musik di akhir pekan.' },
  { nama: 'Museum Nasional', isi: 'Museum Gajah di Medan Merdeka Barat, koleksi arkeologi dan etnografi Nusantara.' },
  { nama: 'Taman Ismail Marzuki', isi: 'Pusat seni di Cikini: pertunjukan, planetarium, dan perpustakaan.' },
  { nama: 'Setu Babakan', isi: 'Perkampungan Budaya Betawi di Jagakarsa: danau, rumah Betawi, dan kuliner khas.' },
  { nama: 'Petak Sembilan, Glodok', isi: 'Jelajah kuliner dan klenteng tua di kawasan pecinan Jakarta.' },
  { nama: 'Pasar Baru', isi: 'Pusat belanja tertua di Jakarta, sekalian berburu kuliner legendaris.' },
  { nama: 'Taman Margasatwa Ragunan', isi: 'Kebun binatang luas dengan pohon rindang, seru untuk keluarga.' },
  { nama: 'Pantai Ancol', isi: 'Jalan di pinggir pantai dan lihat matahari terbenam di Teluk Jakarta.' },
  { nama: 'Taman Menteng', isi: 'Taman kecil dengan rumah kaca dan lapangan olahraga, dekat Menteng.' }
];

/* ---------------- JELAS BERITA ---------------- */
const tanyaUang = [
  'Gaji masuk, yang pertama kamu bayar apa?',
  'Lebih pilih nabung emas atau nabung di bank? Kenapa?',
  'Pengeluaran kecil yang diam-diam paling bikin boros menurutmu apa?',
  'Kalau dapat THR Rp5 juta, kamu pakai untuk apa?',
  'Pernah tergiur investasi "untung pasti"? Ceritakan.',
  'Kopi Rp25 ribu tiap hari: wajar atau boros?',
  'Kamu tim catat pengeluaran atau tim "yang penting cukup"?',
  'Lebih baik kredit motor atau nabung dulu baru beli tunai?',
  'Barang paling mahal yang menyesal kamu beli?',
  'Berapa persen gajimu yang ideal untuk ditabung?',
  'Paylater: membantu atau menjerumuskan?',
  'Mulai belajar investasi umur berapa menurutmu paling tepat?',
  'Kalau harga BBM naik, pengeluaran apa yang kamu kurangi duluan?',
  'Pilih rumah kecil dekat kantor atau rumah besar jauh dari kantor?',
  'Arisan masih relevan nggak buat nabung zaman sekarang?',
  'Satu kebiasaan keuangan yang mau kamu ubah tahun depan?',
  'Belanja bulanan di pasar atau di minimarket? Mana yang lebih hemat?',
  'Uang darurat idealnya berapa kali gaji menurutmu?',
  'Lebih takut kehilangan uang atau kehilangan kesempatan?',
  'Kamu pernah pinjamkan uang ke teman dan nggak kembali?'
];

const bodong = [
  { judul: '5 Tanda Investasi Bodong', poin: ['Menjanjikan untung pasti dan besar dalam waktu singkat', 'Ada bonus kalau berhasil mengajak orang lain', 'Mengaku "aman" tanpa bisa menunjukkan izin OJK', 'Mendesak: "kuota terbatas, transfer hari ini"', 'Uang ditransfer ke rekening pribadi, bukan rekening perusahaan'] },
  { judul: 'Cara Cek Legalitas Investasi & Pinjol', poin: ['Telepon Kontak OJK di 157', 'Kirim pesan WhatsApp ke Kontak OJK: 081-157-157-157', 'Cek daftar entitas berizin di situs resmi OJK', 'Cocokkan nama perusahaan persis seperti yang tertulis di izin', 'Ragu? Jangan transfer dulu'] },
  { judul: 'Ciri Pinjol Ilegal', poin: ['Minta akses semua kontak dan galeri di HP', 'Bunga dan denda tidak jelas di awal', 'Menawarkan pinjaman lewat SMS atau WhatsApp tanpa diminta', 'Tidak punya alamat kantor yang jelas', 'Menagih dengan ancaman atau menyebar data pribadi'] },
  { judul: 'Kalau Sudah Terlanjur Kena Penipuan', poin: ['Simpan semua bukti: chat, bukti transfer, nomor rekening', 'Segera hubungi bank untuk minta pemblokiran rekening tujuan', 'Laporkan ke Kontak OJK 157', 'Laporkan ke polisi dengan membawa bukti', 'Peringatkan keluarga dan teman supaya tidak ikut jadi korban'] },
  { judul: 'Modus Penipuan yang Sering Terjadi', poin: ['Undangan pernikahan atau "foto paket" berbentuk file aplikasi (APK)', 'Mengaku petugas bank dan meminta kode OTP', 'Tawaran kerja paruh waktu: like dan follow dibayar', 'Grup "mentor saham" yang menjanjikan pasti cuan', 'Hadiah undian yang minta biaya administrasi dulu'] },
  { judul: 'Kode OTP: Rahasia Paling Penting', poin: ['OTP hanya untuk kamu, bukan untuk petugas siapa pun', 'Bank resmi tidak pernah meminta OTP lewat telepon atau chat', 'Jangan klik tautan yang meminta data login', 'Aktifkan notifikasi transaksi di aplikasi bank', 'Ganti PIN secara berkala'] }
];

/* Kalkulator: angka dihitung oleh kode, bukan diketik. Asumsi selalu ditampilkan di gambar. */
const kalkulator = [
  { id: 'nabung20', judul: 'Nabung Rp20 Ribu Sehari', hitung: () => { const x = 20000 * 365; return { angka: x, kalimat: `Rp20.000 × 365 hari = Rp${x.toLocaleString('id-ID')} dalam setahun.`, asumsi: 'Disisihkan setiap hari tanpa bolos, belum termasuk bunga.' }; } },
  { id: 'kopi25', judul: 'Kopi Rp25 Ribu Tiap Hari Kerja', hitung: () => { const x = 25000 * 22 * 12; return { angka: x, kalimat: `Rp25.000 × 22 hari kerja × 12 bulan = Rp${x.toLocaleString('id-ID')} setahun.`, asumsi: '22 hari kerja per bulan.' }; } },
  { id: 'rokok', judul: 'Sebungkus Rokok Rp35 Ribu Sehari', hitung: () => { const x = 35000 * 365; return { angka: x, kalimat: `Rp35.000 × 365 hari = Rp${x.toLocaleString('id-ID')} setahun.`, asumsi: 'Satu bungkus per hari, harga tetap.' }; } },
  { id: 'inflasi', judul: 'Uang Rp1 Juta 10 Tahun Lagi', hitung: () => { const x = Math.round(1e6 / Math.pow(1.03, 10)); return { angka: x, kalimat: `Dengan inflasi 3% per tahun, daya beli Rp1.000.000 setelah 10 tahun setara sekitar Rp${x.toLocaleString('id-ID')} hari ini.`, asumsi: 'Inflasi rata-rata 3% per tahun (asumsi, bukan prediksi).' }; } },
  { id: 'aturan72', judul: 'Aturan 72: Kapan Uang Jadi 2 Kali Lipat?', hitung: () => { const x = Math.round(72 / 6 * 10) / 10; return { angka: x, kalimat: `72 ÷ 6% = sekitar ${String(x).replace('.', ',')} tahun. Dengan imbal hasil 6% per tahun, uang menjadi kira-kira dua kali lipat dalam ${String(x).replace('.', ',')} tahun.`, asumsi: 'Imbal hasil 6% per tahun diputar kembali (asumsi, bukan janji hasil).', satuan: 'tahun' }; } },
  { id: 'darurat', judul: 'Dana Darurat Ideal', hitung: () => { const x = 5000000 * 6; return { angka: x, kalimat: `Pengeluaran Rp5.000.000 per bulan × 6 bulan = Rp${x.toLocaleString('id-ID')} dana darurat.`, asumsi: 'Patokan umum 3–6 kali pengeluaran bulanan; contoh memakai 6 bulan.' }; } },
  { id: 'paylater', judul: 'Cicilan Kecil yang Menumpuk', hitung: () => { const x = (150000 + 200000 + 250000) * 12; return { angka: x, kalimat: `Tiga cicilan Rp150 ribu + Rp200 ribu + Rp250 ribu = Rp600.000 per bulan, atau Rp${x.toLocaleString('id-ID')} setahun.`, asumsi: 'Contoh tiga cicilan berjalan bersamaan selama 12 bulan.' }; } },
  { id: 'ojol', judul: 'Ongkos Ojek Pulang-Pergi', hitung: () => { const x = 2 * 18000 * 22 * 12; return { angka: x, kalimat: `2 × Rp18.000 × 22 hari kerja × 12 bulan = Rp${x.toLocaleString('id-ID')} setahun.`, asumsi: 'Tarif contoh Rp18.000 sekali jalan.' }; } }
];

/* Hari penting tanggal tetap. Hari raya yang tanggalnya berubah tiap tahun ditambahkan di sosial/hari-penting.json */
const hariTetap = {
  '01-01': { judul: 'Selamat Tahun Baru', teks: 'Lembaran baru, semangat baru. Semoga tahun ini lebih baik untuk kita semua.', halaman: ['monas', 'jelasberita'] },
  '04-21': { judul: 'Selamat Hari Kartini', teks: 'Terima kasih untuk setiap perempuan yang terus berani melangkah.', halaman: ['monas', 'jelasberita'] },
  '05-01': { judul: 'Selamat Hari Buruh', teks: 'Untuk semua pekerja yang menggerakkan negeri ini setiap hari.', halaman: ['monas', 'jelasberita'] },
  '05-02': { judul: 'Selamat Hari Pendidikan Nasional', teks: 'Belajar tidak berhenti di bangku sekolah.', halaman: ['monas'] },
  '06-01': { judul: 'Selamat Hari Lahir Pancasila', teks: 'Berbeda-beda tetap satu.', halaman: ['monas', 'jelasberita'] },
  '06-22': { judul: 'Selamat Ulang Tahun, Jakarta!', teks: 'Kota yang keras, hangat, dan tidak pernah berhenti bergerak. Terima kasih sudah jadi rumah bagi jutaan mimpi.', halaman: ['monas'] },
  '08-17': { judul: 'Dirgahayu Republik Indonesia', teks: 'Merdeka! Mari isi kemerdekaan dengan karya.', halaman: ['monas', 'jelasberita'] },
  '10-01': { judul: 'Hari Kesaktian Pancasila', teks: 'Menjaga persatuan adalah tugas kita bersama.', halaman: ['monas'] },
  '10-28': { judul: 'Selamat Hari Sumpah Pemuda', teks: 'Satu nusa, satu bangsa, satu bahasa.', halaman: ['monas', 'jelasberita'] },
  '11-10': { judul: 'Selamat Hari Pahlawan', teks: 'Pahlawan masa kini ada di sekitar kita: guru, tenaga kesehatan, petugas kebersihan.', halaman: ['monas', 'jelasberita'] },
  '12-22': { judul: 'Selamat Hari Ibu', teks: 'Untuk semua ibu yang tidak pernah libur.', halaman: ['monas', 'jelasberita'] },
  '12-25': { judul: 'Selamat Hari Natal', teks: 'Selamat merayakan Natal bagi yang merayakan. Damai untuk kita semua.', halaman: ['monas', 'jelasberita'] }
};

module.exports = { semangat, tanyaJakarta, faktaJakarta, kosakataBetawi, tempatAkhirPekan, tanyaUang, bodong, kalkulator, hariTetap };
