/**
 * @file coursesData.ts
 * @description Static dataset repository and TypeScript domain schemas for HappyLearn.
 * Complies with specification requirement: static data isolated in a dedicated module.
 *
 * @author AI Assistant Collaboration
 */

export type TabRoute = 'home' | 'courses' | 'quiz' | 'profile';

export interface RpsMeeting {
  minggu: number;
  topik: string;
  capaian: string;
}

export interface CourseItem {
  id: string;
  code: string;
  kode: string;
  title: string;
  judul: string;
  subtitle: string;
  category: string;
  kategori: string;
  dosen: string;
  sks: number;
  totalModul: number;
  totalJam: string;
  ratingScore: number;
  progresPercent: number;
  statusEnrolled: boolean;
  tersimpan: boolean;
  description: string;
  deskripsi: string;
  rps: RpsMeeting[];
  silabusList: string[];
}

export interface QuizOption {
  key: string;
  text: string;
}

export interface QuizQuestion {
  id: number;
  lo: string;
  topicTag: string;
  question: string;
  questionText: string;
  options: QuizOption[];
  correctAnswerKey: string;
  correctIndex: number;
  explanation: string;
}

export interface StudentProfile {
  name: string;
  studentId: string;
  username: string;
  email: string;
  institution?: string;
  major?: string;
  classGroup?: string;
  semester?: number;
  gpa?: number;
  completedCredits?: number;
}

export const CATEGORIES_CATALOG: string[] = [
  'Semua',
  'Pemrograman',
  'Desain',
  'Basis Data',
  'Jaringan',
];

export const INITIAL_STUDENT_PROFILE: StudentProfile = {
  name: 'Djie, Fernando S.V.W',
  studentId: '2802458592',
  username: 'student',
  email: 'djie.wijaya@binus.ac.id',
  institution: 'BINUS University Semarang',
  major: 'Computer Science - Hybrid Application Development',
  classGroup: 'LA95',
  semester: 4,
  gpa: 3.85,
  completedCredits: 72,
};

export const COURSES_DATABASE: CourseItem[] = [
  {
    id: 'hybrid-apps-01',
    code: 'COMP6923051',
    kode: 'COMP6923051',
    title: 'Pemrograman Mobile & Hybrid',
    judul: 'Pemrograman Mobile & Hybrid',
    subtitle: 'Arsitektur React Native, TypeScript, Hooks, dan Navigasi Multi-Platform',
    category: 'Pemrograman',
    kategori: 'Pemrograman',
    dosen: 'Andi Pratama, M.Kom',
    sks: 3,
    totalModul: 12,
    totalJam: '18 jam',
    ratingScore: 4.9,
    progresPercent: 50,
    statusEnrolled: true,
    tersimpan: true,
    description:
      'Mata kuliah ini membahas perancangan aplikasi mobile lintas platform menggunakan React Native dan TypeScript (.tsx), Core Components, StyleSheet, pengelolaan state dengan Hooks, serta navigasi layar.',
    deskripsi:
      'Mata kuliah ini membahas perancangan aplikasi mobile lintas platform menggunakan React Native dan TypeScript (.tsx), Core Components, StyleSheet, pengelolaan state dengan Hooks, serta navigasi layar.',
    rps: [
      {
        minggu: 1,
        topik: 'Konsep Dasar Hybrid App & React Native Environment',
        capaian: 'Memahami arsitektur Native Bridge, JSI, dan perbandingan WebView vs Native.',
      },
      {
        minggu: 2,
        topik: 'TSX, Functional Component, dan Atomic StyleSheet',
        capaian: 'Mampu menyusun hierarki komponen fungsional TypeScript dengan StyleSheet.',
      },
      {
        minggu: 3,
        topik: 'Reusable Component & Pengelolaan Props Berbasis TypeScript',
        capaian: 'Membangun komponen InputField, CourseCard, dan ModalDialog modular.',
      },
      {
        minggu: 4,
        topik: 'State Management Menggunakan React Hooks (useState & useEffect)',
        capaian: 'Mengelola state form reaktif, countdown timer, dan modul data terpisah.',
      },
      {
        minggu: 5,
        topik: 'Navigasi Antar Layar & Dynamic Data Routing',
        capaian: 'Implementasi bottom tab bar dan seleksi item data dinamis.',
      },
      {
        minggu: 6,
        topik: 'Layouting Adaptif, Flexbox, dan SafeAreaView',
        capaian: 'Menyesuaikan tata letak perangkat Android dan iOS secara responsif.',
      },
      {
        minggu: 7,
        topik: 'Integrasi Modal Native, Checklist RPS, dan Evaluasi UTS',
        capaian: 'Pengujian komprehensif seluruh layar aplikasi dan kuis formatif.',
      },
    ],
    silabusList: [
      'Pertemuan 1 - Konsep Dasar Hybrid App & React Native Environment',
      'Pertemuan 2 - TSX, Functional Component, dan Atomic StyleSheet',
      'Pertemuan 3 - Reusable Component & Pengelolaan Props Berbasis TypeScript',
      'Pertemuan 4 - State Management Menggunakan React Hooks (useState & useEffect)',
      'Pertemuan 5 - Navigasi Antar Layar & Dynamic Data Routing',
      'Pertemuan 6 - Layouting Adaptif, Flexbox, dan SafeAreaView',
      'Pertemuan 7 - Integrasi Modal Native, Checklist RPS, dan Evaluasi UTS',
    ],
  },
  {
    id: 'mobile-ui-02',
    code: 'COMP6047001',
    kode: 'COMP6047001',
    title: 'Rekayasa Perangkat Lunak Mobile',
    judul: 'Rekayasa Perangkat Lunak Mobile',
    subtitle: 'Arsitektur Komponen TypeScript dan Pengelolaan State Lanjut',
    category: 'Pemrograman',
    kategori: 'Pemrograman',
    dosen: 'Siti Rahma, S.T.',
    sks: 3,
    totalModul: 14,
    totalJam: '16 jam',
    ratingScore: 4.8,
    progresPercent: 35,
    statusEnrolled: false,
    tersimpan: false,
    description:
      'Pembahasan mendalam seputar TypeScript strict typing, asynchronous programming, pemisahan modul statis, dan arsitektur aplikasi mobile skalabel.',
    deskripsi:
      'Pembahasan mendalam seputar TypeScript strict typing, asynchronous programming, pemisahan modul statis, dan arsitektur aplikasi mobile skalabel.',
    rps: [
      {
        minggu: 1,
        topik: 'TypeScript Strict Typing & Interface Design',
        capaian: 'Menguasai interface, type union, dan generic props pada React Native.',
      },
      {
        minggu: 2,
        topik: 'Modular Architecture & State Isolation',
        capaian: 'Menyusun arsitektur layar dan komponen reusable yang terpisah rapi.',
      },
      {
        minggu: 3,
        topik: 'Optimasi Rendering FlatList & Memoization',
        capaian: 'Memahami useMemo dan optimasi performa list pada perangkat mobile.',
      },
      {
        minggu: 4,
        topik: 'Packaging Expo Build & Pengujian Perangkat Nyata',
        capaian: 'Menyiapkan build APK Android dan IPA iOS melalui Expo EAS.',
      },
    ],
    silabusList: [
      'Pertemuan 1 - TypeScript Strict Typing & Interface Design',
      'Pertemuan 2 - Modular Architecture & State Isolation',
      'Pertemuan 3 - Optimasi Rendering FlatList & Memoization',
      'Pertemuan 4 - Packaging Expo Build & Pengujian Perangkat Nyata',
    ],
  },
  {
    id: 'uiux-design-03',
    code: 'DSGN6033002',
    kode: 'DSGN6033002',
    title: 'Desain Antarmuka Mobile UI/UX',
    judul: 'Desain Antarmuka Mobile UI/UX',
    subtitle: 'Design Thinking, Token Visual, dan Sistem Desain Mobile',
    category: 'Desain',
    kategori: 'Desain',
    dosen: 'Budi Santoso, M.Sn.',
    sks: 2,
    totalModul: 10,
    totalJam: '12 jam',
    ratingScore: 4.9,
    progresPercent: 15,
    statusEnrolled: false,
    tersimpan: false,
    description:
      'Prinsip hierarki visual antarmuka pengguna pada perangkat mobile layar sentuh, pedoman Human Interface Guidelines iOS, dan Material Design 3 Android.',
    deskripsi:
      'Prinsip hierarki visual antarmuka pengguna pada perangkat mobile layar sentuh, pedoman Human Interface Guidelines iOS, dan Material Design 3 Android.',
    rps: [
      {
        minggu: 1,
        topik: 'User Persona, Journey Mapping, dan Wireframing',
        capaian: 'Menemukan pain points pengguna dan mendesain alur layar mobile.',
      },
      {
        minggu: 2,
        topik: 'Atomic Design System dan Skala Tipografi Mobile',
        capaian: 'Menerapkan hierarki ukuran huruf dan token warna konsisten.',
      },
      {
        minggu: 3,
        topik: 'Layout Grid 8pt dan Accessible Color Palette',
        capaian: 'Memastikan standar kontras keterbacaan pada layar smartphone.',
      },
      {
        minggu: 4,
        topik: 'Usability Testing & Touch Target Optimization',
        capaian: 'Validasi kemudahan navigasi jempol dan umpan balik taktil.',
      },
    ],
    silabusList: [
      'Pertemuan 1 - User Persona, Journey Mapping, dan Wireframing',
      'Pertemuan 2 - Atomic Design System dan Skala Tipografi Mobile',
      'Pertemuan 3 - Layout Grid 8pt dan Accessible Color Palette',
      'Pertemuan 4 - Usability Testing & Touch Target Optimization',
    ],
  },
  {
    id: 'database-dist-04',
    code: 'ISYS6169003',
    kode: 'ISYS6169003',
    title: 'Basis Data & REST API Terdistribusi',
    judul: 'Basis Data & REST API Terdistribusi',
    subtitle: 'Struktur Query Terindeks dan Normalisasi Data Relasional',
    category: 'Basis Data',
    kategori: 'Basis Data',
    dosen: 'Dr. Rian Hidayat',
    sks: 3,
    totalModul: 12,
    totalJam: '20 jam',
    ratingScore: 4.7,
    progresPercent: 0,
    statusEnrolled: false,
    tersimpan: false,
    description:
      'Konsep pemisahan data statis dan dinamis, relasi tabel 1NF-3NF, transaksi ACID, serta integrasi data JSON terstruktur ke aplikasi mobile.',
    deskripsi:
      'Konsep pemisahan data statis dan dinamis, relasi tabel 1NF-3NF, transaksi ACID, serta integrasi data JSON terstruktur ke aplikasi mobile.',
    rps: [
      {
        minggu: 1,
        topik: 'Entity Relationship Diagram & Konsep Data Terpisah',
        capaian: 'Merancang skema relasi dan normalisasi entitas akademik.',
      },
      {
        minggu: 2,
        topik: 'Query Complex Subquery & Index Optimization',
        capaian: 'Menulis indeks efisien untuk pencarian cepat dataset perkuliahan.',
      },
      {
        minggu: 3,
        topik: 'Arsitektur RESTful JSON Endpoints',
        capaian: 'Menyusun skema data payload JSON yang terstandarisasi.',
      },
      {
        minggu: 4,
        topik: 'Offline Caching & AsyncStorage Mobile',
        capaian: 'Menjamin ketersediaan data secara konsisten pada perangkat mobile.',
      },
    ],
    silabusList: [
      'Pertemuan 1 - Entity Relationship Diagram & Konsep Data Terpisah',
      'Pertemuan 2 - Query Complex Subquery & Index Optimization',
      'Pertemuan 3 - Arsitektur RESTful JSON Endpoints',
      'Pertemuan 4 - Offline Caching & AsyncStorage Mobile',
    ],
  },
];

export const QUIZ_QUESTION_BANK: QuizQuestion[] = [
  {
    id: 101,
    lo: 'LO 1 - Fundamental React Native',
    topicTag: 'Modul 1 - Fundamental React Native',
    question:
      'Manakah konsep inti yang membedakan React Native dengan framework web view tradisional dalam pembuatan aplikasi mobile hybrid?',
    questionText:
      'Manakah konsep inti yang membedakan React Native dengan framework web view tradisional dalam pembuatan aplikasi mobile hybrid?',
    options: [
      {
        key: 'A',
        text: 'React Native merender antarmuka menggunakan komponen native sistem operasi (bukan sekadar HTML iframe/webview).',
      },
      {
        key: 'B',
        text: 'React Native mengharuskan pengembang menulis seluruh kode aplikasi dalam bahasa assembly tingkat rendah.',
      },
      {
        key: 'C',
        text: 'React Native tidak mengizinkan penggunaan TypeScript maupun TSX sama sekali.',
      },
      {
        key: 'D',
        text: 'React Native hanya dapat dikompilasi pada sistem operasi server Linux tanpa GUI.',
      },
    ],
    correctAnswerKey: 'A',
    correctIndex: 0,
    explanation:
      'React Native menerjemahkan komponen TSX seperti View dan Text ke representasi UI native platform (UIView di iOS dan ViewGroup di Android) lewat Native Bridge / JSI.',
  },
  {
    id: 102,
    lo: 'LO 2 - State & React Hooks',
    topicTag: 'Modul 2 - State & React Hooks',
    question:
      'Hook fungsional manakah yang paling ideal digunakan untuk mengelola data TextInput yang nilainya berubah secara reaktif saat diketik oleh pengguna?',
    questionText:
      'Hook fungsional manakah yang paling ideal digunakan untuk mengelola data TextInput yang nilainya berubah secara reaktif saat diketik oleh pengguna?',
    options: [
      { key: 'A', text: 'useContext' },
      { key: 'B', text: 'useState' },
      { key: 'C', text: 'useReducer' },
      { key: 'D', text: 'useImperativeHandle' },
    ],
    correctAnswerKey: 'B',
    correctIndex: 1,
    explanation:
      'useState mengembalikan nilai state saat ini beserta fungsi updater yang memicu re-render UI saat onChangeText dipanggil pada TextInput.',
  },
  {
    id: 103,
    lo: 'LO 2 - Reusable Components & Props',
    topicTag: 'Modul 3 - Reusable Components & Props',
    question:
      'Bagaimana cara terbaik meneruskan data dan callback onPress dari parent screen ke child component di React Native TypeScript?',
    questionText:
      'Bagaimana cara terbaik meneruskan data dan callback onPress dari parent screen ke child component di React Native TypeScript?',
    options: [
      { key: 'A', text: 'Melalui interface props bertipe kuat (strongly-typed props) pada pemanggilan child component.' },
      { key: 'B', text: 'Mengubah variabel global di luar pohon komponen React.' },
      { key: 'C', text: 'Menulis data sementara ke berkas teks lokal secara sinkron.' },
      { key: 'D', text: 'Mengakses DOM document.getElementById seperti halaman web HTML.' },
    ],
    correctAnswerKey: 'A',
    correctIndex: 0,
    explanation:
      'Aliran data React Native bersifat searah dari parent ke child menggunakan props bertipe TypeScript sehingga mudah diprediksi dan bebas galat tipe data.',
  },
  {
    id: 104,
    lo: 'LO 3 - Arsitektur Data Terpisah',
    topicTag: 'Modul 4 - Arsitektur Data Terpisah',
    question:
      'Mengapa spesifikasi teknis aplikasi hybrid menganjurkan pemisahan data statis ke dalam berkas terpisah (seperti src/data/coursesData.ts)?',
    questionText:
      'Mengapa spesifikasi teknis aplikasi hybrid menganjurkan pemisahan data statis ke dalam berkas terpisah (seperti src/data/coursesData.ts)?',
    options: [
      {
        key: 'A',
        text: 'Meningkatkan modularitas kode, memudahkan perawatan, dan mencegah duplikasi data statis di dalam komponen layar.',
      },
      { key: 'B', text: 'Memperbesar ukuran berkas agar aplikasi terlihat kompleks saat diperiksa.' },
      { key: 'C', text: 'Karena React Native melarang string teks ditulis di komponen TSX.' },
      { key: 'D', text: 'Untuk menghapus kebutuhan package manager npm.' },
    ],
    correctAnswerKey: 'A',
    correctIndex: 0,
    explanation:
      'Separation of concerns memisahkan data statis beserta interface TypeScript dari komponen presentasi sehingga kode lebih rapi, modular, dan mudah diuji.',
  },
  {
    id: 105,
    lo: 'LO 3 - Version Control Git',
    topicTag: 'Modul 5 - Version Control Git',
    question:
      'Perintah Git yang digunakan untuk mempublikasikan commit dari cabang lokal menuju repositori remote di GitHub adalah?',
    questionText:
      'Perintah Git yang digunakan untuk mempublikasikan commit dari cabang lokal menuju repositori remote di GitHub adalah?',
    options: [
      { key: 'A', text: 'git checkout --track' },
      { key: 'B', text: 'git push origin main' },
      { key: 'C', text: 'git rebase --abort' },
      { key: 'D', text: 'git reset --hard HEAD' },
    ],
    correctAnswerKey: 'B',
    correctIndex: 1,
    explanation:
      'Perintah git push origin main mengirim seluruh commit baru di cabang main lokal ke repositori remote origin di GitHub.',
  },
];
