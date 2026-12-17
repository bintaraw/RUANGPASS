/* =====================================================================
   RUANGPAS - Konfigurasi & Basis Pengetahuan Chat AI
   Folder khusus: chat-ai/chat-ai-data.js
   Silakan ubah, tambah, atau olah data layanan dan tanya-jawab di file ini.
   ===================================================================== */

const RUANGPAS_AI_CONFIG = {
  botName: 'Asisten RuangPas AI',
  botSubtitle: 'Konsultan Perizinan & KKPR',
  mascotAvatar: 'img/maskot%20ruangpas.jpeg',
  whatsappNumber: '6282136798036',

  // Opsional: isi URL endpoint backend / LLM proxy Anda jika ingin terhubung ke API eksternal.
  // Biarkan kosong ('') untuk menggunakan mesin pengetahuan lokal RuangPas secara langsung.
  apiEndpoint: '',

  welcomeMessage:
    'Halo! Saya Asisten RuangPas AI. Ada yang bisa saya bantu seputar cek lokasi lahan, layanan KKPR, estimasi biaya, atau persyaratan berkas?',

  quickPrompts: [
    'Berapa biaya layanan?',
    'Bedanya Konfirmasi & Persetujuan KKPR?',
    'Syarat berkas KKPR',
    'Wilayah DIY yang dilayani',
    'Cara cek lokasi lahan'
  ]
};

/**
 * Basis Pengetahuan Layanan RuangPas
 * - keywords: kata kunci utama untuk mencocokkan pertanyaan pengguna
 * - answer: teks jawaban (mendukung format **tebal** dan baris baru \n)
 * - actions: tombol tautan cepat di bawah jawaban (opsional)
 */
const RUANGPAS_AI_KNOWLEDGE = [
  {
    id: 'harga-layanan',
    keywords: [
      'harga', 'biaya', 'tarif', 'paket', 'layanan', 'berapa', 'bayar', 'mahal', 'murah', 'daftar layanan'
    ],
    answer:
      'Berikut daftar paket layanan RuangPas dengan harga transparan sejak awal:\n' +
      '• **Cek Kesesuaian Cepat**: mulai **Rp350.000** (analisis awal RTRW/RDTR)\n' +
      '• **Pendampingan Konfirmasi KKPR**: mulai **Rp750.000** (berkas & pengajuan OSS RBA)\n' +
      '• **Analisis Potensi & Rekomendasi Lokasi**: mulai **Rp1.500.000** (demografi, kompetisi, & zonasi)\n' +
      '• **Pendampingan Persetujuan KKPR**: mulai **Rp3.500.000** (pendampingan penuh + Pertek pertanahan)\n\n' +
      'Anda bisa langsung memesan paket yang sesuai di halaman Layanan.',
    actions: [
      { label: 'Lihat Semua Layanan', href: 'layanan.html' },
      { label: 'Tanya via WhatsApp', href: 'https://wa.me/6282136798036?text=Halo%20RuangPas%2C%20saya%20ingin%20tanya%20paket%20layanan.', external: true }
    ]
  },
  {
    id: 'konfirmasi-vs-persetujuan',
    keywords: [
      'beda', 'perbedaan', 'konfirmasi', 'persetujuan', 'kkpr', 'pkkpr', 'rdtr', 'rtrw', 'oss'
    ],
    answer:
      'Perbedaan **Konfirmasi KKPR** dan **Persetujuan KKPR** terletak pada ketersediaan RDTR di lokasi usaha Anda:\n' +
      '• **Konfirmasi KKPR**: Berlaku jika wilayah sudah memiliki **RDTR terintegrasi OSS**. Proses lebih cepat karena sistem memverifikasi otomatis kesesuaian zonasi (estimasi mulai Rp750.000).\n' +
      '• **Persetujuan KKPR**: Berlaku jika wilayah **belum memiliki RDTR** atau memerlukan kajian khusus/Pertimbangan Teknis Pertanahan (Pertek) dari BPN/Dinas Tata Ruang.',
    actions: [
      { label: 'Cek Status Wilayah Anda', href: 'cek-lokasi.html' }
    ]
  },
  {
    id: 'syarat-berkas',
    keywords: [
      'syarat', 'berkas', 'dokumen', 'persyaratan', 'butuh apa', 'siapkan', 'shp', 'polygon', 'nib', 'kbli'
    ],
    answer:
      'Berkas utama yang umumnya perlu disiapkan untuk pengurusan KKPR di OSS RBA:\n' +
      '1. **NIB (Nomor Induk Berusaha)** & kode **KBLI** rencana usaha.\n' +
      '2. **Koordinat lokasi** atau file **Polygon SHP** bidang tanah (tim kami bisa membantu membuatkan).\n' +
      '3. **Luas lahan** & bukti penguasaan/kepemilikan (SHM/SHGB/perjanjian sewa).\n' +
      '4. **Rencana teknis bangunan** (luas lantai, jumlah lantai, KDB/KLB bila diperlukan).',
    actions: [
      { label: 'Konsultasi Berkas via WA', href: 'https://wa.me/6282136798036?text=Halo%20RuangPas%2C%20saya%20ingin%20konsultasi%20syarat%20berkas%20KKPR.', external: true }
    ]
  },
  {
    id: 'wilayah-diy',
    keywords: [
      'wilayah', 'daerah', 'diy', 'jogja', 'yogyakarta', 'sleman', 'bantul', 'kulon progo', 'gunungkidul', 'cakupan', 'area', 'zona', 'lp2b', 'karst'
    ],
    answer:
      'RuangPas melayani **5 Kabupaten/Kota di D.I. Yogyakarta**:\n' +
      '• **Kota Yogyakarta** (Zona campuran & jasa komersial)\n' +
      '• **Sleman** (Perdagangan/jasa, koridor wisata, & cagar budaya)\n' +
      '• **Bantul** (Permukiman, logistik, serta pengecekan ketat zona **LP2B**/sawah lestari)\n' +
      '• **Kulon Progo** (Koridor industri Sentolo-Wates & area sekitar **YIA**)\n' +
      '• **Gunungkidul** (Pesisir selatan & kawasan lindung **Karst**)',
    actions: [
      { label: 'Buka Peta Cek Lokasi', href: 'cek-lokasi.html' }
    ]
  },
  {
    id: 'cek-lokasi',
    keywords: [
      'cek lokasi', 'peta', 'satelit', 'koordinat', 'titik', 'caranya', 'cara cek', 'lahan', 'tanah', 'beli', 'sewa'
    ],
    answer:
      'Anda bisa mengecek kesesuaian awal lokasi secara online 24/7:\n' +
      '1. Buka halaman **Cek Lokasi**.\n' +
      '2. Klik langsung titik lahan di **peta citra satelit** atau ketik koordinat/alamat.\n' +
      '3. Pilih jenis usaha (**KBLI**), lalu lihat status kesesuaian zonasi (Sesuai, Bersyarat, atau Tidak Sesuai) beserta rekomendasi layanannya.',
    actions: [
      { label: 'Cek Lokasi Sekarang', href: 'cek-lokasi.html' }
    ]
  },
  {
    id: 'estimasi-waktu',
    keywords: [
      'lama', 'waktu', 'berapa hari', 'proses', 'cepat', 'selesai', 'durasi', 'terbit'
    ],
    answer:
      'Estimasi waktu pengerjaan bergantung pada jenis layanan:\n' +
      '• **Cek Kesesuaian Cepat**: 1–2 hari kerja.\n' +
      '• **Pendampingan Konfirmasi KKPR**: rata-rata **2–3 hari kerja** setelah berkas lengkap.\n' +
      '• **Persetujuan KKPR**: mengikuti jadwal verifikasi & Pertimbangan Teknis Pertanahan (Pertek) di instansi terkait.\n\n' +
      'Progres berkas dapat dipantau langsung melalui **Dasbor Klien**.',
    actions: [
      { label: 'Buka Dasbor Klien', href: 'dasbor.html' }
    ]
  },
  {
    id: 'dasbor-tracking',
    keywords: [
      'dasbor', 'dashboard', 'pantau', 'progres', 'tracking', 'status berkas', 'login', 'masuk', 'akun'
    ],
    answer:
      'Anda dapat memantau progres pengurusan berkas secara transparan di halaman **Dasbor** (4 tahap: Berkas Masuk, Cek Polygon SHP, Verifikasi OSS, hingga Terbit PKKPR). Silakan masuk menggunakan akun klien atau akun demo dari tombol **Masuk** di kanan atas.',
    actions: [
      { label: 'Buka Halaman Dasbor', href: 'dasbor.html' }
    ]
  },
  {
    id: 'kontak-konsultasi',
    keywords: [
      'kontak', 'hubungi', 'wa', 'whatsapp', 'telepon', 'kantor', 'alamat', 'konsultasi', 'janji', 'meeting', 'zoom', 'survei'
    ],
    answer:
      'Tim konsultan ahli planologi RuangPas siap membantu Anda melalui:\n' +
      '• **WhatsApp**: 0821-3679-8036 (konsultasi awal gratis)\n' +
      '• **Pertemuan**: Online (Zoom/Google Meet), tatap muka di kantor Yogyakarta, atau survei lapangan bersama.',
    actions: [
      { label: 'Halaman Kontak', href: 'kontak.html' },
      { label: 'Chat WhatsApp', href: 'https://wa.me/6282136798036?text=Halo%20RuangPas%2C%20saya%20ingin%20konsultasi%20KKPR.', external: true }
    ]
  },
  {
    id: 'sapaan',
    keywords: [
      'halo', 'hai', 'hi', 'selamat pagi', 'selamat siang', 'selamat sore', 'selamat malam', 'permisi', 'assalamualaikum', 'terima kasih', 'makasih'
    ],
    answer:
      'Halo! Senang bisa membantu Anda di **RuangPas**. Silakan tanyakan apa saja mengenai cek kesesuaian lahan, pengurusan KKPR/PKKPR, estimasi biaya, atau syarat dokumen.',
    actions: []
  }
];
