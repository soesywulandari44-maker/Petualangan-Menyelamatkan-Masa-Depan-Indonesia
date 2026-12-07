export type MissionZoneId = 'sungai' | 'karang' | 'energi' | 'pangan';

export type NodeInteractionType = 'quiz' | 'calculation' | 'simulation' | 'sequence';

export interface QuizChallenge {
  type: 'quiz';
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  successExplanation: string;
}

export interface CalculationChallenge {
  type: 'calculation';
  question: string;
  formulaHint: string;
  unit: string;
  expectedValue: number;
  tolerance: number;
  hint: string;
  successExplanation: string;
}

export interface SimulationParameter {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  targetMin: number;
  targetMax: number;
}

export interface SimulationChallenge {
  type: 'simulation';
  simKind: 'water_safety' | 'greenhouse_jar' | 'biogas_reactor';
  question: string;
  parameters?: SimulationParameter[];
  choices?: { id: string; label: string; detail: string }[];
  correctChoiceId?: string;
  hint: string;
  successExplanation: string;
}

export interface SequenceChallenge {
  type: 'sequence';
  question: string;
  items: { id: string; label: string }[];
  correctOrder: string[];
  hint: string;
  successExplanation: string;
}

export type NodeChallenge =
  | QuizChallenge
  | CalculationChallenge
  | SimulationChallenge
  | SequenceChallenge;

export interface MissionNodeData {
  id: string;
  zoneId: MissionZoneId;
  title: string;
  shortLabel: string;
  landmarkType:
    | 'well'
    | 'textile_pipe'
    | 'plastic_buoy'
    | 'coral_station'
    | 'digital_tower'
    | 'seagrass_lab'
    | 'wind_solar'
    | 'biogas_reactor'
    | 'wte_plant'
    | 'hydroponic_b2sa'
    | 'composter_scale'
    | 'mangrove_nursery';
  position: [number, number, number]; // [x, yOffset, z] - y snapped to terrain/seabed in worldBuilder
  isUnderwater: boolean;
  briefMaterial: string[];
  factHighlight: string;
  points: number;
  challenge: NodeChallenge;
}

export interface MissionZoneInfo {
  id: MissionZoneId;
  number: number;
  title: string;
  subtitle: string;
  locationName: string;
  learningObjective: string;
  artifactName: string;
  artifactDescription: string;
  accentHex: string;
  spawnPoint: [number, number, number];
}

export const MISSION_ZONES: MissionZoneInfo[] = [
  {
    id: 'sungai',
    number: 1,
    title: 'Misi 1: Kesehatan Lingkungan & Air Bersih',
    subtitle: 'Subbab A · Sanitasi, Air Layak Minum, Plastik & Tekstil',
    locationName: 'Sungai Desa, Sumur Warga & Muara Pesisir',
    learningObjective:
      'Menganalisis syarat air minum layak (Permenkes No. 2/2023), dampak sampah plastik, serta jejak air industri fast fashion.',
    artifactName: 'Kristal Air Jernih Nusantara',
    artifactDescription: 'Simbol sungai bersih, sanitasi sehat, dan bebas mikroplastik.',
    accentHex: '#0ea5e9',
    spawnPoint: [-18, 1.5, -14],
  },
  {
    id: 'karang',
    number: 2,
    title: 'Misi 2: Mengatasi Perubahan Iklim & Jejak Karbon',
    subtitle: 'Subbab B · Efek Rumah Kaca & Jejak Karbon Digital',
    locationName: 'Terumbu Karang, Padang Lamun & Menara Data Iklim',
    learningObjective:
      'Membedakan efek rumah kaca alami dengan pemanasan global serta menghitung dan menekan jejak karbon digital.',
    artifactName: 'Kompas Iklim Lestari',
    artifactDescription: 'Penunjuk arah keseimbangan atmosfer dan ekosistem terumbu karang.',
    accentHex: '#14b8a6',
    spawnPoint: [4, -4.5, 22],
  },
  {
    id: 'energi',
    number: 3,
    title: 'Misi 3: Revolusi Energi Alternatif Nusantara',
    subtitle: 'Subbab C · Panel Surya, PLTB, Panas Bumi, Biogas & PLTSa',
    locationName: 'Pesisir PLTB Sidrap, Lereng Panas Bumi Bromo & Unit WtE',
    learningObjective:
      'Memahami penyebab krisis energi dan prinsip kerja energi terbarukan (surya, angin, panas bumi, biogas anaerob, dan PLTSa).',
    artifactName: 'Inti Energi Surya & Bayu',
    artifactDescription: 'Sumber energi bersih pengganti bahan bakar fosil di Indonesia.',
    accentHex: '#f59e0b',
    spawnPoint: [30, 2.5, -18],
  },
  {
    id: 'pangan',
    number: 4,
    title: 'Misi 4: Ketahanan Pangan & Nol Food Waste',
    subtitle: 'Subbab D · Produksi/Distribusi Pangan, Desa B2SA & Food Waste',
    locationName: 'Pulau Desa B2SA, Kebun Hidroponik & Hutan Mangrove',
    learningObjective:
      'Menganalisis ketahanan pangan (GHI, intensifikasi vs ekstensifikasi) dan menghitung dampak makanan sisa (food waste).',
    artifactName: 'Benih Emas Ketahanan Pangan',
    artifactDescription: 'Lambang kemandirian pangan lokal dan konsumsi tanpa sisa.',
    accentHex: '#10b981',
    spawnPoint: [-34, 2.2, 22],
  },
];

export const TREASURE_LOCATION = {
  id: 'treasure-chest',
  title: 'Gua Bawah Laut & Bangkai Kapal Nusantara',
  subtitle: 'Tantangan Akhir · Evaluasi Terpadu Bab 6',
  position: [0, -14.2, 62] as [number, number, number],
  spawnPoint: [0, -11.5, 50] as [number, number, number],
};

export const MISSION_NODES: MissionNodeData[] = [
  // ==================== MISI 1: SUNGAI & KESEHATAN LINGKUNGAN ====================
  {
    id: 'node-air-bersih',
    zoneId: 'sungai',
    title: 'Uji Kelayakan Air Sumur Warga',
    shortLabel: 'Sumur Air Bersih',
    landmarkType: 'well',
    position: [-22, 0, -18],
    isUnderwater: false,
    briefMaterial: [
      'Menurut Permenkes RI No. 2 Tahun 2023, air minum layak harus memenuhi syarat fisik (tidak berwarna/berbau/berasa, kekeruhan ≤ 5 NTU), kimia (pH 6,5–8,5, Pb ≤ 0,01 mg/L, Nitrat ≤ 50 mg/L), biologis (E. coli 0/100 mL), dan radioaktif.',
      'Suatu sumber air dikatakan layak jika berjarak minimal 10 meter dari tempat penampungan kotoran, sampah, atau limbah. Tahun 2023 akses air layak mencapai 82%, tetapi air aman bebas kontaminasi yang selalu tersedia baru 11%.',
    ],
    factHighlight: '40% sumber air tanah terkontaminasi E. coli atau limbah industri; diare menjadi 1 dari 5 penyebab utama kematian anak.',
    points: 100,
    challenge: {
      type: 'simulation',
      simKind: 'water_safety',
      question:
        'Atur kondisi sumur warga agar memenuhi standar air minum layak berdasarkan Permenkes No. 2 Tahun 2023!',
      parameters: [
        {
          id: 'jarak',
          label: 'Jarak Sumur dari Septic Tank / Limbah',
          unit: 'meter',
          min: 2,
          max: 20,
          step: 1,
          defaultValue: 5,
          targetMin: 10,
          targetMax: 20,
        },
        {
          id: 'ph',
          label: 'Tingkat Keasaman Air (pH)',
          unit: 'pH',
          min: 4.5,
          max: 10.0,
          step: 0.1,
          defaultValue: 5.5,
          targetMin: 6.5,
          targetMax: 8.5,
        },
        {
          id: 'kekeruhan',
          label: 'Kekeruhan Air (Turbidity)',
          unit: 'NTU',
          min: 0,
          max: 15,
          step: 0.5,
          defaultValue: 9.0,
          targetMin: 0,
          targetMax: 5.0,
        },
      ],
      hint: 'Ingat ketentuan buku: jarak sumur minimal 10 meter dari limbah, pH netral antara 6,5–8,5, dan kekeruhan maksimal 5 NTU.',
      successExplanation:
        'Tepat! Sumur berjarak ≥ 10 m dari limbah dengan pH 6,5–8,5 dan kekeruhan ≤ 5 NTU memenuhi syarat fisik, kimia, dan mencegah kontaminasi E. coli penyebab diare.',
    },
  },
  {
    id: 'node-tekstil-air',
    zoneId: 'sungai',
    title: 'Audit Limbah Tekstil & Fast Fashion',
    shortLabel: 'Limbah Fast Fashion',
    landmarkType: 'textile_pipe',
    position: [-14, 0, -4],
    isUnderwater: false,
    briefMaterial: [
      'Industri pakaian (fast fashion) memproduksi pakaian massal, cepat, dan murah. Menurut UNEP (2023), industri tekstil menyumbang sekitar 10% emisi karbon global, dan Indonesia menghasilkan sekitar 2,3 juta ton sampah tekstil setiap tahun (Waste4Change & RGE, 2022).',
      'Solusi konsumen meliputi slow fashion, sustainable fashion, upcycling (mengubah kain bekas jadi bernilai), dan decluttering. Satu lembar kaos membutuhkan 2.700 liter air untuk proses produksinya.',
    ],
    factHighlight: '1 kodi pakaian = 20 lembar pakaian. Limbah pewarna tekstil yang dibuang ke sungai mencemari air bersih.',
    points: 120,
    challenge: {
      type: 'calculation',
      question:
        'Satu lembar kaos membutuhkan 2.700 L air untuk proses produksi. Jika rata-rata remaja membeli 1 kodi (20 lembar) kaos dalam 1 tahun, hitunglah total kebutuhan air untuk 1 orang remaja tersebut dalam setahun!',
      formulaHint: 'Total air = Jumlah kaos (1 kodi = 20 lembar) × Kebutuhan air per kaos',
      unit: 'Liter',
      expectedValue: 54000,
      tolerance: 0,
      hint: 'Ingat: 1 kodi = 20 lembar kaos. Kalikan 20 dengan 2.700 liter air!',
      successExplanation:
        'Benar! 20 × 2.700 L = 54.000 L air per tahun hanya untuk kaos satu remaja. Membeli pakaian secara bijak (slow fashion) menghemat sumber daya air secara drastis.',
    },
  },
  {
    id: 'node-sedotan-plastik',
    zoneId: 'sungai',
    title: 'Pembersihan Muara Sedotan Plastik',
    shortLabel: 'Muara Sampah Plastik',
    landmarkType: 'plastic_buoy',
    position: [-8, -1.8, 6],
    isUnderwater: true,
    briefMaterial: [
      'Indonesia menggunakan 93,2 juta sedotan plastik setiap hari (panjang sepekan 117.449 km = 3× keliling Bumi) dan menghasilkan 1,29 juta ton sampah plastik per tahun. Sebanyak 4 sungai di Indonesia masuk 20 sungai paling tercemar plastik di dunia.',
      'Penelitian UC Davis dan Universitas Hasanuddin di Makassar menunjukkan 23 sampel ikan yang diambil memiliki kandungan plastik di perutnya. Pengolahan plastik yang tidak tepat menimbulkan senyawa toksik dan bersifat karsinogenik.',
    ],
    factHighlight: 'Surabaya meluncurkan Suroboyo Bus (tiket ditukar sampah plastik) dan Badung Bali mengolah plastik menjadi BBM.',
    points: 100,
    challenge: {
      type: 'quiz',
      question:
        'Berdasarkan infografik "Indonesia Darurat Sampah Plastik" (Gambar 6.5), mengapa sampah plastik yang terbuang ke perairan dan tidak dikelola dengan baik berbahaya bagi kesehatan manusia?',
      options: [
        'Karena sampah plastik langsung berubah menjadi pupuk kompos dalam 1 minggu',
        'Karena sifatnya sulit terurai, ditemukan di perut ikan konsumsi, dan proses pengolahan sembarangan bersifat toksik serta karsinogenik',
        'Karena plastik meningkatkan kadar oksigen terlarut di sungai sehingga ikan tumbuh terlalu cepat',
        'Karena plastik hanya mengganggu keindahan pantai tanpa masuk ke rantai makanan',
      ],
      correctIndex: 1,
      hint: 'Perhatikan temuan penelitian di Makassar tentang ikan dan sifat zat kimia dari pembakaran/pengolahan plastik yang tidak tepat.',
      successExplanation:
        'Tepat! Sampah plastik sulit terurai, termakan biota laut (ditemukan pada 23 sampel ikan di Makassar), dan proses pengolahannya yang salah memicu zat toksik dan karsinogenik (penyebab kanker).',
    },
  },

  // ==================== MISI 2: TERUMBU KARANG & PERUBAHAN IKLIM ====================
  {
    id: 'node-efek-rumah-kaca',
    zoneId: 'karang',
    title: 'Simulator Stoples Efek Rumah Kaca',
    shortLabel: 'Lab Efek Rumah Kaca',
    landmarkType: 'coral_station',
    position: [2, -5.8, 24],
    isUnderwater: true,
    briefMaterial: [
      'Efek rumah kaca sebenarnya adalah proses alami yang menjaga bumi tetap hangat; tanpa efek rumah kaca, suhu rata-rata bumi bisa turun hingga sekitar -18°C. Namun penguatan antropogenik sejak Revolusi Industri meningkatkan gas rumah kaca (CO₂, CH₄, NO₂) secara berlebihan.',
      'Pada Aktivitas 6.5, dua stoples kaca berisi termometer diletakkan di bawah sinar matahari: satu terbuka (kontrol) dan satu ditutup plastik transparan rapat (memodelkan selimut gas rumah kaca).',
    ],
    factHighlight: 'Suhu global rata-rata meningkat 1,2°C sejak 1880 dan mendekati ambang batas Perjanjian Paris 1,5°C.',
    points: 110,
    challenge: {
      type: 'simulation',
      simKind: 'greenhouse_jar',
      question:
        'Jalankan pemodelan Aktivitas 6.5 di panel simulasi! Manakah kesimpulan ilmiah yang paling tepat menjelaskan hasil percobaan stoples tertutup vs terbuka?',
      choices: [
        {
          id: 'a',
          label: 'Stoples terbuka bersuhu lebih tinggi karena angin membawa panas matahari langsung ke termometer.',
          detail: 'Variabel kontrol tanpa penutup plastik',
        },
        {
          id: 'b',
          label: 'Stoples tertutup plastik bersuhu lebih tinggi karena panas yang masuk terperangkap di dalam, memodelkan gas rumah kaca (CO₂, CH₄, NO₂) di atmosfer.',
          detail: 'Model penguatan efek rumah kaca',
        },
        {
          id: 'c',
          label: 'Kedua stoples bersuhu sama persis karena plastik transparan memantulkan seluruh cahaya matahari.',
          detail: 'Tidak ada perbedaan perlakuan',
        },
      ],
      correctChoiceId: 'b',
      hint: 'Bandingkan suhu akhir stoples A (terbuka) dan stoples B (tertutup) pada grafik percobaan setelah 10 menit di bawah matahari.',
      successExplanation:
        'Benar! Stoples tertutup memerangkap energi panas seperti selimut gas rumah kaca (CO₂, CH₄, NO₂) yang memantulkan kembali panas ke permukaan bumi hingga memicu pemanasan global.',
    },
  },
  {
    id: 'node-karbon-digital',
    zoneId: 'karang',
    title: 'Menara Audit Jejak Karbon Digital',
    shortLabel: 'Jejak Karbon Digital',
    landmarkType: 'digital_tower',
    position: [16, -4.5, 28],
    isUnderwater: true,
    briefMaterial: [
      'Aktivitas online (streaming video, online game, scrolling media sosial) memang tidak mengeluarkan asap di gawaimu, tetapi pusat data (server) dan jaringan internet mengonsumsi listrik besar yang sebagian besar masih berasal dari bahan bakar fosil.',
      'Sektor teknologi informasi menyumbang 3–4% emisi karbon digital (IEA). Remaja usia 13–18 tahun rata-rata menghabiskan 8–9 jam/hari di depan layar di luar keperluan sekolah (Common Sense Media, 2023).',
    ],
    factHighlight: 'Kampanye "Digital Detox for the Planet" mengajak mengurangi waktu online akhir pekan dan streaming resolusi tinggi bila tak perlu.',
    points: 130,
    challenge: {
      type: 'calculation',
      question:
        'Dari data Digital Footprint Tracker seorang siswa dalam 1 hari (Hal. 197): total waktu online adalah 520 menit. Aktivitas belajar meliputi mencari referensi (10 + 15 mnt), diskusi poster (45 mnt), les bahasa Inggris online (60 mnt), dan menyelesaikan tugas poster (30 mnt) = 160 menit. Berapa PERSEN (%) penggunaan internet untuk kebutuhan belajar? (Bulatkan 1 angka di belakang koma, misal: 30.8)',
      formulaHint: 'Persentase Belajar = (160 ÷ 520) × 100%',
      unit: '%',
      expectedValue: 30.8,
      tolerance: 0.3,
      hint: 'Hitung 160 dibagi 520, lalu kalikan 100. Hasilnya sekitar 30,77% atau 30,8%.',
      successExplanation:
        'Tepat sekali! (160 / 520) × 100% = 30,77% (≈ 30,8%), artinya hampir 70% waktu online masih dipakai untuk hiburan. Mengurangi 1 jam hiburan/hari menghemat 365 jam jejak karbon digital per tahun!',
    },
  },
  {
    id: 'node-aksi-iklim',
    zoneId: 'karang',
    title: 'Padang Lamun Penyerap Karbon',
    shortLabel: 'Padang Lamun & Iklim',
    landmarkType: 'seagrass_lab',
    position: [-8, -6.2, 34],
    isUnderwater: true,
    briefMaterial: [
      'Pemanasan global menyebabkan kenaikan air laut akibat mencairnya es kutub, cuaca ekstrem, kekeringan, banjir, dan migrasi hewan ke dataran/lintang lebih tinggi.',
      'Usaha nyata mencegah pemanasan global: mematikan listrik saat tak dipakai (rumah tangga menyumbang >20% listrik global), mengurangi daging sapi (peternakan sapi menyumbang 14,5% emisi GRK global, UNEP 2022), bersepeda untuk jarak pendek (menurunkan emisi personal hingga 67%, EEA 2022), dan menanam tanaman penyerap CO₂.',
    ],
    factHighlight: 'Reforestasi dan pelestarian vegetasi pesisir membantu menyerap CO₂ dari atmosfer melalui fotosintesis.',
    points: 100,
    challenge: {
      type: 'quiz',
      question:
        'Mengapa mengurangi konsumsi daging sapi dan beralih ke bersepeda untuk jarak pendek efektif menghambat laju pemanasan global?',
      options: [
        'Karena daging sapi mengandung gas nitrogen dioksida yang langsung merusak ozon',
        'Karena peternakan sapi menghasilkan emisi metana (14,5% GRK global) dan bersepeda menggantikan mobil dapat menurunkan emisi karbon personal hingga 67%',
        'Karena bersepeda menghasilkan gas metana yang mendinginkan lapisan stratosfer',
        'Karena tumbuhan tidak memerlukan karbon dioksida untuk proses fotosintesis',
      ],
      correctIndex: 1,
      hint: 'Ingat dua angka fakta sains pada subbab Usaha Mencegah Pemanasan Global (Hal. 196): emisi peternakan sapi dan studi European Environmental Agency tentang sepeda.',
      successExplanation:
        'Benar! Sektor peternakan sapi menyumbang 14,5% emisi gas rumah kaca (terutama metana CH₄), sedangkan penggunaan sepeda untuk perjalanan jarak pendek menurunkan emisi karbon personal hingga 67%.',
    },
  },

  // ==================== MISI 3: ENERGI ALTERNATIF ====================
  {
    id: 'node-panel-surya-pltb',
    zoneId: 'energi',
    title: 'Stasiun Panel Surya & PLTB Sidrap',
    shortLabel: 'Surya & PLTB Sidrap',
    landmarkType: 'wind_solar',
    position: [34, 0, -22],
    isUnderwater: false,
    briefMaterial: [
      'Sumber energi fosil (minyak bumi & batu bara) tidak dapat diperbarui. Sejak tahun 2004, Indonesia berstatus net importir minyak dunia. Salah satu solusinya adalah energi alternatif: matahari, angin, air, panas bumi, biogas, bioetanol, dan nuklir.',
      'PLTB Sidrap di Sulawesi Selatan berkapasitas 75 MW (30 turbin angin) dan memasok listrik >70.000 pelanggan daya 900 VA. Target RUPTL 2025–2034 menargetkan tambahan kapasitas energi angin 5 GW pada tahun 2030.',
    ],
    factHighlight: 'Kekurangan energi surya: hanya dapat dipanen saat siang hari dan cuaca cerah sehingga perlu baterai penyimpanan.',
    points: 120,
    challenge: {
      type: 'sequence',
      question:
        'Susun urutan alur kerja Panel Surya ke Listrik Rumah (Gambar 6.12) secara berurutan dari tahap pertama hingga akhir!',
      items: [
        { id: 'konversi', label: 'Konversi Energi (energi baterai diubah agar sesuai peralatan listrik)' },
        { id: 'simpan', label: 'Penyimpanan (energi listrik disimpan di dalam baterai)' },
        { id: 'guna', label: 'Penggunaan (listrik menyalakan kompor, kulkas, mesin cuci di rumah)' },
        { id: 'kumpul', label: 'Pengumpulan Energi (cahaya matahari → panel surya di atap)' },
      ],
      correctOrder: ['kumpul', 'simpan', 'konversi', 'guna'],
      hint: 'Mulai dari cahaya matahari yang ditangkap panel surya, disimpan dulu, lalu dikonversi sebelum digunakan di rumah.',
      successExplanation:
        'Urutan sempurna! Pengumpulan Energi (Matahari → Panel Surya) → Penyimpanan (Baterai) → Konversi Energi → Penggunaan pada peralatan rumah tangga.',
    },
  },
  {
    id: 'node-biogas-anaerob',
    zoneId: 'energi',
    title: 'Reaktor Biogas Methanobacterium',
    shortLabel: 'Reaktor Biogas',
    landmarkType: 'biogas_reactor',
    position: [42, 0, -6],
    isUnderwater: false,
    briefMaterial: [
      'Biogas dihasilkan dari fermentasi secara anaerob (tanpa oksigen) dari kotoran manusia/hewan ternak oleh bakteri Methanobacterium. Bakteri ini mengubah karbon dioksida menjadi gas metana (CH₄) sebagai bahan bakar pengganti fosil.',
      'Selain biogas, bioetanol dibuat dari fermentasi biomassa bergula/berpati (ubi kayu, jagung, nira tebu, molases) oleh ragi hingga menghasilkan kadar etanol FGE 99,5% dengan emisi karbon rendah.',
    ],
    factHighlight: 'Pada sistem biogas terdapat bak pengaduk, inlet, tangki digester penampungan gas, outlet, pipa, dan bak ampas.',
    points: 120,
    challenge: {
      type: 'simulation',
      simKind: 'biogas_reactor',
      question:
        'Kasus Uji Kompetensi: Seorang ilmuwan mengkultur bakteri Methanobacterium sp. di Tabung A (diberi aliran oksigen berkala) dan Tabung B (ditutup rapat tanpa oksigen), lalu memasukkannya ke dua reaktor biogas. Reaktor mana yang menghasilkan gas metana (CH₄) paling banyak?',
      choices: [
        {
          id: 'A',
          label: 'Reaktor A (starter dengan aliran oksigen berkala)',
          detail: 'Kondisi aerob (kaya O₂)',
        },
        {
          id: 'B',
          label: 'Reaktor B (starter ditutup rapat tanpa oksigen)',
          detail: 'Kondisi anaerob (kedap O₂)',
        },
      ],
      correctChoiceId: 'B',
      hint: 'Perhatikan sifat hidup bakteri Methanobacterium sp. di buku paket (Hal. 202): apakah bakteri ini hidup secara aerob atau anaerob?',
      successExplanation:
        'Tepat! Reaktor B menghasilkan gas metana paling banyak karena Methanobacterium sp. adalah bakteri anaerob yang hanya berkembang optimal dan menghasilkan CH₄ tanpa kehadiran oksigen.',
    },
  },
  {
    id: 'node-wte-pltsa',
    zoneId: 'energi',
    title: 'Unit Waste-to-Energy (PLTSa) & Panas Bumi',
    shortLabel: 'Unit PLTSa & Panas Bumi',
    landmarkType: 'wte_plant',
    position: [22, 0, -28],
    isUnderwater: false,
    briefMaterial: [
      'Sampah dapat diubah menjadi listrik/panas melalui konsep Waste-to-Energy (WtE) / PLTSa lewat 3 proses: (1) Pirolisis (membakar sampah pada suhu tinggi tanpa oksigen), (2) Insinerasi (pembakaran langsung menghasilkan panas untuk steam turbine), dan (3) Digestasi anaerob (penguraian limbah organik oleh bakteri).',
      'Jakarta menghasilkan 7.500 ton sampah/hari yang jika diolah dapat melistriki 40.000 rumah. Namun PLTSa butuh biaya investasi tinggi, penyaring polutan udara, dan pemilahan sampah rutin oleh masyarakat.',
    ],
    factHighlight: 'Di lereng pegunungan vulkanik seperti kawasan Bromo/Jawa-Sumatra, uap panas bumi juga dimanfaatkan sebagai PLTPB.',
    points: 100,
    challenge: {
      type: 'quiz',
      question:
        'Dalam teknologi Waste-to-Energy (PLTSa), apa perbedaan utama antara proses Pirolisis dan Insinerasi, serta apa syarat agar PLTSa bekerja optimal?',
      options: [
        'Pirolisis membakar sampah tanpa oksigen sedangkan insinerasi membakar langsung menghasilkan panas; syarat optimalnya masyarakat rutin memilah sampah',
        'Pirolisis memakai bakteri ragi sedangkan insinerasi memakai panel surya; syarat optimalnya sampah dicampur dengan limbah radioaktif',
        'Pirolisis dan insinerasi sama-sama membekukan sampah di laut dalam tanpa memerlukan penyaring udara',
        'Insinerasi tidak menghasilkan panas sedangkan pirolisis hanya mengolah air hujan',
      ],
      correctIndex: 0,
      hint: 'Cek definisi 3 proses WtE pada halaman 203 dan catatan penting fungsi optimal PLTSa pada halaman 204.',
      successExplanation:
        'Benar! Pirolisis membakar sampah pada suhu tinggi tanpa oksigen, insinerasi membakar langsung untuk panas pemutar turbin uap, dan PLTSa bekerja optimal bila masyarakat rutin memilah sampah serta dilengkapi pengendali polutan udara.',
    },
  },

  // ==================== MISI 4: KETAHANAN PANGAN & FOOD WASTE ====================
  {
    id: 'node-ketahanan-pangan',
    zoneId: 'pangan',
    title: 'Kebun Hidroponik & Lumbung Desa B2SA',
    shortLabel: 'Desa B2SA & Pangan',
    landmarkType: 'hydroponic_b2sa',
    position: [-36, 0, 20],
    isUnderwater: false,
    briefMaterial: [
      'Hasil Global Hunger Index (GHI) 2024 menempatkan Indonesia pada skor 16,9 (kategori sedang: 10,0–19,9). Ketahanan pangan ditentukan oleh produksi dan distribusi (contoh: Singapura memiliki ketahanan pangan tinggi karena sistem distribusi sangat baik).',
      'Robert Malthus menyatakan pertumbuhan penduduk seperti deret ukur, sedangkan pertambahan pangan seperti deret hitung. Solusi produksi: Intensifikasi (peningkatan kualitas: bibit unggul, pupuk tepat) dan Ekstensifikasi (perluasan lahan baru), serta program Desa B2SA (Beragam, Bergizi Seimbang, dan Aman) dan kebun hidroponik rumah.',
    ],
    factHighlight: '95% pangan ditumbuhkan di tanah; pemakaian pupuk kimia dan pestisida berlebih jangka panjang menurunkan kesuburan tanah.',
    points: 110,
    challenge: {
      type: 'quiz',
      question:
        'Apa perbedaan antara pendekatan Intensifikasi dan Ekstensifikasi pertanian dalam meningkatkan produksi pangan, dan berapa skor Global Hunger Index (GHI) Indonesia tahun 2024?',
      options: [
        'Intensifikasi memperluas lahan hutan baru, ekstensifikasi memakai bibit unggul; skor GHI Indonesia 45,0 (mengkhawatirkan)',
        'Intensifikasi meningkatkan kualitas tanam (bibit unggul, pupuk tepat, teknik tanam), ekstensifikasi memperluas area tanam baru; skor GHI Indonesia 16,9 (sedang)',
        'Intensifikasi menghentikan semua pertanian tanah, ekstensifikasi bergantung pada impor; skor GHI Indonesia 3,2 (sangat rendah)',
        'Keduanya berarti membuang makanan sisa ke sungai agar ikan tumbuh besar; skor GHI 16,9',
      ],
      correctIndex: 1,
      hint: 'Intensifikasi = fokus kualitas/teknik pada lahan yang ada; Ekstensifikasi = perluasan area. Skor GHI 2024 tertera di Gambar 6.19.',
      successExplanation:
        'Tepat! Intensifikasi meningkatkan kualitas bercocok tanam (bibit unggul, pupuk tepat) sedangkan ekstensifikasi memperluas area lahan baru. Skor GHI Indonesia 2024 adalah 16,9 (kategori sedang).',
    },
  },
  {
    id: 'node-food-waste',
    zoneId: 'pangan',
    title: 'Timbangan Audit Food Waste Kantin',
    shortLabel: 'Audit Food Waste',
    landmarkType: 'composter_scale',
    position: [-26, 0, 30],
    isUnderwater: false,
    briefMaterial: [
      'Food waste adalah makanan layak konsumsi yang dibuang atau tidak dimakan habis (termasuk tren "makan demi konten" dan sisa makan ramai-ramai). Menurut FAO, 1,3 miliar ton makanan terbuang tiap tahun di dunia.',
      'Di Indonesia (Bappenas & World Bank, 2021), sampah makanan mencapai 23–48 juta ton/tahun dengan kerugian ekonomi Rp 551 triliun/tahun. Makanan yang membusuk di TPA menghasilkan gas metana (CH₄), gas rumah kaca yang jauh lebih kuat daripada CO₂.',
    ],
    factHighlight: 'Mengambil makanan secukupnya, menghabiskannya, dan menyimpan sisa dengan benar adalah etika sekaligus aksi melawan krisis iklim.',
    points: 130,
    challenge: {
      type: 'calculation',
      question:
        'Data pengamatan menunjukkan aktivitas makan di sebuah kantin sekolah membuang rata-rata 3 kg makanan setiap hari (Ayo Uji Kemampuan No. 4, Hal. 211). Berapa kilogram total makanan yang terbuang dalam 1 bulan (30 hari) di sekolah tersebut?',
      formulaHint: 'Total food waste 1 bulan = Rata-rata harian (kg/hari) × 30 hari',
      unit: 'kg',
      expectedValue: 90,
      tolerance: 0,
      hint: 'Kalikan 3 kg/hari dengan 30 hari dalam sebulan!',
      successExplanation:
        'Benar! 3 kg × 30 hari = 90 kg makanan terbuang hanya dari satu kantin sekolah dalam sebulan, yang jika membusuk di TPA akan melepaskan gas metana (CH₄) pemicu perubahan iklim.',
    },
  },
  {
    id: 'node-aksi-b2sa',
    zoneId: 'pangan',
    title: 'Sabuk Hutan Mangrove & Diversifikasi Pangan',
    shortLabel: 'Mangrove & Pangan Lokal',
    landmarkType: 'mangrove_nursery',
    position: [-18, 0, 16],
    isUnderwater: false,
    briefMaterial: [
      'Untuk menjaga ketahanan pangan dan ekosistem pesisir, pemerintah mendorong diversifikasi pangan lokal agar masyarakat tidak bergantung pada beras semata, memperkuat cadangan pangan nasional, serta mengajak pelajar menanam tanaman rumah tangga (cabai rawit, sayur, rempah).',
      'Hutan mangrove di pesisir Nusantara melindungi pantai dari abrasi dan naiknya permukaan air laut akibat perubahan iklim, sekaligus menjadi habitat pemijahan ikan sumber protein masyarakat.',
    ],
    factHighlight: 'Langkah kecil dari dapur rumah dan kebun sekolah (Foodbank of Indonesia & Desa B2SA) saling melengkapi menjaga ketahanan pangan.',
    points: 100,
    challenge: {
      type: 'quiz',
      question:
        'Mengapa diversifikasi sumber pangan lokal dan budidaya pekarangan (seperti hidroponik kangkung, bayam, tomat, cabai) penting bagi ketahanan pangan Indonesia?',
      options: [
        'Agar masyarakat tidak bergantung pada beras semata, memenuhi gizi seimbang (B2SA), dan mandiri pangan mulai dari skala rumah tangga',
        'Agar harga bahan makanan pokok terus naik dan lahan pertanian dialihfungsikan menjadi mal',
        'Agar penggunaan pupuk kimia dan pestisida meningkat 10 kali lipat setiap musim tanam',
        'Agar semua sisa makanan dapat langsung dibuang ke TPA sebagai cadangan logistik',
      ],
      correctIndex: 0,
      hint: 'Ingat tujuan program Desa B2SA (Beragam, Bergizi Seimbang, dan Aman) dan manfaat kebun pekarangan pada halaman 208–209.',
      successExplanation:
        'Tepat! Diversifikasi pangan lokal mencegah ketergantungan pada satu komoditas (beras) sekaligus mendukung prinsip B2SA (Beragam, Bergizi Seimbang, dan Aman) dari rumah tangga hingga nasional.',
    },
  },
];

export interface FinalExamQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const FINAL_EXAM_QUESTIONS: FinalExamQuestion[] = [
  {
    id: 'final-1',
    question:
      'Penyakit berbasis lingkungan seperti diare dan ISPA sering masuk 10 besar penyakit di puskesmas. Manakah pasangan cara penularan dan pencegahannya yang tepat sesuai materi Bab 6?',
    options: [
      'Diare menular melalui air/makanan terkontaminasi; dicegah dengan sumur berjarak minimal 10 m dari limbah dan air bebas E. coli (0/100 mL)',
      'DBD menular melalui udara; dicegah dengan menutup jendela dan menggunakan pupuk kimia',
      'ISPA menular melalui gigitan nyamuk; dicegah dengan menanam hidroponik tanpa sinar matahari',
      'Diare menular melalui sinar radioaktif matahari; dicegah dengan memakai jaket hujan',
    ],
    correctIndex: 0,
    explanation:
      'Sesuai Gambar 6.3 dan Tabel 6.1 Permenkes 2/2023, diare menular lewat air/makanan terkontaminasi dan dicegah dengan sanitasi serta jarak sumur ≥ 10 m dari limbah (E. coli 0/100 mL).',
  },
  {
    id: 'final-2',
    question:
      'Mengapa penghijauan hutan yang rusak (reforestasi) menjadi salah satu cara efektif mengatasi pemanasan global?',
    options: [
      'Karena pohon menghasilkan gas metana (CH₄) yang mendinginkan kutub',
      'Karena tumbuhan hijau menyerap karbon dioksida (CO₂) untuk fotosintesis sehingga mengurangi konsentrasi gas rumah kaca di atmosfer',
      'Karena hutan mencegah seluruh cahaya matahari menyentuh permukaan bumi hingga suhu menjadi -18°C',
      'Karena daun kering di hutan langsung berubah menjadi minyak bumi dalam 1 tahun',
    ],
    correctIndex: 1,
    explanation:
      'Reforestasi memperbanyak tumbuhan yang menyerap gas rumah kaca utama CO₂ melalui fotosintesis, sekaligus memperbaiki kualitas udara.',
  },
  {
    id: 'final-3',
    question:
      'Berdasarkan grafik produksi jagung (1960–2010) pada Uji Kompetensi Bab 6 (Hal. 213), faktor iklim manakah yang menyebabkan penurunan produktivitas jagung paling tajam hingga -29%?',
    options: [
      'Musim semi basah (-16%)',
      'Serangan penyakit hawar (-18%)',
      'Kekeringan ekstrem (-29%)',
      'Penggunaan panel surya di lahan pertanian',
    ],
    correctIndex: 2,
    explanation:
      'Pada grafik Hal. 213, kekeringan tercatat menyebabkan penurunan produktivitas jagung sangat tajam (-17%, -26%, hingga -29%). Ini membuktikan perubahan iklim mengancam ketahanan pangan.',
  },
  {
    id: 'final-4',
    question:
      'Berdasarkan bacaan PLTB Sidrap dan RUPTL 2025–2034 (Hal. 214), manakah pernyataan yang benar mengenai energi terbarukan di Indonesia?',
    options: [
      'PLTB Sidrap berkapasitas 75 MW (30 turbin) yang mampu memasok >70.000 pelanggan 900 VA, dan Indonesia perlu menggabungkannya dengan energi alternatif lain sesuai potensi geografis menuju target 5 GW angin pada 2030',
      'PLTB Sidrap hanya menghasilkan 500 Watt listrik dan tidak menggunakan inverter AC',
      'Indonesia tidak memiliki potensi energi angin di pulau lain seperti Sukabumi, Garut, atau Lombok',
      'Indonesia sudah mengekspor minyak bumi secara berlimpah tanpa menjadi net importir sejak 2004',
    ],
    correctIndex: 0,
    explanation:
      'PLTB Sidrap (75 MW, 30 turbin) memasok >70.000 pelanggan daya 900 VA. Indonesia juga punya potensi di Jeneponto (72 MW), Sukabumi (170 MW), Garut (150 MW), dan Lombok (100 MW) selaras target RUPTL 5 GW pada 2030.',
  },
  {
    id: 'final-5',
    question:
      'Sebuah keluarga ingin mengurangi dampak sampah makanan (food waste) dan jejak karbon sekaligus. Manakah kombinasi aksi nyata yang paling tepat sesuai Bab 6?',
    options: [
      'Membeli makanan berlebih demi konten media sosial lalu membuangnya ke TPA, serta streaming video 4K semalaman',
      'Mengambil makanan secukupnya, menghabiskannya, menyimpan sisa dengan benar, serta melakukan Digital Detox dan bersepeda untuk jarak dekat',
      'Membakar pakaian bekas fast fashion di pekarangan agar cepat hilang tanpa daur ulang',
      'Membuang sisa pewarna tekstil ke selokan dan mengurangi jarak sumur menjadi 2 meter dari septic tank',
    ],
    correctIndex: 1,
    explanation:
      'Mengambil dan menghabiskan makanan secukupnya mencegah emisi metana dari food waste, sementara Digital Detox dan bersepeda menekan emisi karbon dari energi fosil.',
  },
];
