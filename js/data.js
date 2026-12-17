// 1. Data Pin Interaktif Peta Citra Satelit D.I. Yogyakarta (Koordinat Bumi Nyata)
const mapPinsData = [
  {
    id: 1,
    region: 'kulonprogo',
    lat: -7.8585,
    lng: 110.1585,
    status: 'Sesuai',
    color: '#1DB954',
    title: 'Koridor Sentolo - Wates',
    zone: 'Zona Industri & Perdagangan (KPI)',
  },
  {
    id: 2,
    region: 'sleman',
    lat: -7.7325,
    lng: 110.3742,
    status: 'Sesuai',
    color: '#1DB954',
    title: 'Kawasan Mlati - Sleman',
    zone: 'Zona Perdagangan & Jasa (K-1)',
  },
  {
    id: 3,
    region: 'kota',
    lat: -7.7829,
    lng: 110.3670,
    status: 'Sesuai',
    color: '#1DB954',
    title: 'Pusat Kota Yogyakarta',
    zone: 'Zona Campuran & Jasa Komersial',
  },
  {
    id: 4,
    region: 'sleman',
    lat: -7.7520,
    lng: 110.4914,
    status: 'Bersyarat',
    color: '#F59E0B',
    title: 'Kalasan - Prambanan',
    zone: 'Zona Kawasan Cagar Budaya (Bersyarat KDB)',
  },
  {
    id: 5,
    region: 'bantul',
    lat: -7.8255,
    lng: 110.3320,
    status: 'Bersyarat',
    color: '#F59E0B',
    title: 'Kasihan - Ringroad Selatan',
    zone: 'Zona Permukiman Kepadatan Sedang (R-2)',
  },
  {
    id: 6,
    region: 'bantul',
    lat: -7.8880,
    lng: 110.3350,
    status: 'Tidak Sesuai',
    color: '#EF4444',
    title: 'Area Lahan Pertanian Pangan (LP2B)',
    zone: 'Zona Lahan Pertanian Berkelanjutan (P-1)',
  },
  {
    id: 7,
    region: 'gunungkidul',
    lat: -7.9650,
    lng: 110.6020,
    status: 'Tidak Sesuai',
    color: '#EF4444',
    title: 'Kawasan Bentang Alam Karst',
    zone: 'Zona Lindung Geologi (L-2)',
  },
];

// 2. Data Testimoni Pelanggan
const testimonialsData = [
  {
    name: 'Hendra Wijaya',
    role: 'Pemilik Kopi Tepi Sawah, Sleman',
    initials: 'HW',
    bg: 'bg-[#2E3A55]',
    quote: 'Sebelum tanda tangan sewa lahan 10 tahun, saya cek dulu di RuangPas. Ternyata sebagian lahan masuk zona LP2B dan dibantu dicarikan titik yang aman. PKKPR terbit dalam 3 hari!',
    service: 'Cek Kesesuaian Cepat & Konfirmasi KKPR'
  },
  {
    name: 'dr. Ratna Kusumawardhani',
    role: 'Direktur Klinik Pratama Sehat, Kota Yogyakarta',
    initials: 'RK',
    bg: 'bg-[#1DB954]',
    quote: 'Pengurusan izin klinik butuh kesesuaian RDTR yang ketat. Tim RuangPas menyiapkan polygon SHP dan mendampingi pengajuan OSS RBA sampai selesai tanpa bolak-balik revisi.',
    service: 'Pendampingan Persetujuan KKPR'
  },
  {
    name: 'Ir. Bambang Sutrisno',
    role: 'Pengembang Perumahan Griya Asri, Bantul',
    initials: 'BS',
    bg: 'bg-[#2E3A55]',
    quote: 'Sangat terbantu dengan fitur pemantauan berkas digitalnya. Kami bisa memantau progres pertimbangan teknis pertanahan kapan saja secara transparan.',
    service: 'Paket Komplit Perizinan'
  },
  {
    name: 'Siti Aminah, S.E.',
    role: 'Owner Pusat Oleh-Oleh & Resto, Kulon Progo',
    initials: 'SA',
    bg: 'bg-amber-600',
    quote: 'Dekat jalur YIA banyak aturan kawasan keselamatan operasi penerbangan. Konsultan RuangPas menjelaskan detail KDB dan ketinggian bangunan dengan bahasa yang mudah dipahami.',
    service: 'Konsultasi Pakar & Rekomendasi Lokasi'
  },
  {
    name: 'Agung Prasetyo',
    role: 'Pengelola Resort & Homestay, Gunungkidul',
    initials: 'AP',
    bg: 'bg-[#2E3A55]',
    quote: 'Investasi di kawasan pesisir selatan butuh kepastian zonasi karst. Berkat analisis spasial RuangPas, lokasi homestay kami 100% sesuai tata ruang dan aman untuk ekspansi.',
    service: 'Analisis Potensi Wilayah & KKPR'
  },
  {
    name: 'Nadia Larasati',
    role: 'Manajer Operasional Gudang Logistik, Kasihan',
    initials: 'NL',
    bg: 'bg-[#1DB954]',
    quote: 'Biaya jelas di awal tanpa biaya tersembunyi. Dari pengecekan KBLI pergudangan hingga PKKPR terbit di OSS semuanya beres tepat waktu.',
    service: 'Pendampingan Konfirmasi KKPR'
  }
];