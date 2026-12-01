import {
  conceptStep,
  limitStep,
  makeLesson,
  makeMcq,
  makeTf,
  qStep,
  rText,
  simStep,
  storyStep,
  t,
} from '@/content/lessonHelpers';

/**
 * Capstone: the question opened in A1 ("Bisakah Toko Rani buka?") is answered here. One order travels through
 * every piece the learner built: the page, the API, login, the server checks, and the bank's webhook.
 */
export const tokoRaniOpens = makeLesson({
  id: 'b10-sq3',
  worldId: 'b10',
  title: 'Toko Rani siap buka',
  modes: ['junior', 'pro'],
  // A bonus finale, not a main lesson: the B10 keeper stays open for learners who already finished B10 L1.
  isSideQuest: true,
  objective: t(
    'Aku bisa menelusuri satu pesanan dari tombol Beli sampai kabar lunas.',
    'Kamu bisa menelusuri satu pesanan melewati tampilan, API, login, dan webhook, lalu menunjuk tempat tiap pemeriksaan.',
  ),
  estMinutes: 7,
  introducesTerms: [],
  usesTerms: ['frontend', 'backend', 'api', 'request', 'response', 'autentikasi', 'webhook', 'status-code'],
  warmupFrom: 'b10-l01',
  atWork:
    'Kamu akan memakai urutan ini saat menelusuri laporan "pesanan saya hilang": cek tampilan, request, server, lalu kabar dari bank.',
  steps: [
    storyStep('b10/puncak-api.svg', [
      rText(
        'Besok Toko Rani buka! Rani memintamu memeriksa satu pesanan dari awal sampai akhir.',
        'Toko Rani buka besok. Sebelum rilis, kamu menelusuri satu pesanan dari tombol Beli sampai kabar lunas dari bank.',
      ),
    ]),
    conceptStep({
      title: t('Satu pesanan, banyak bagian', 'Satu pesanan melewati semua bagian'),
      visualName: 'DiagramConcept',
      visualProps: { worldId: 'b10', topic: 'rest-graphql-grpc' },
      alt: t(
        'Pesanan berjalan dari layar pembeli ke server, lalu bank mengabari server.',
        'Alur pesanan dari tampilan ke server toko. Setelah pembayaran, bank mengabari server.',
      ),
      body: [
        rText(
          'Pembeli mengetuk Beli di layar. Layar mengirim pesanan ke server. Server memeriksa, lalu menyimpan. Saat uang masuk, bank mengabari server.',
          'Tampilan mengirim request ke API. Server memeriksa login dan isi pesanan, lalu menyimpannya. Saat pembayaran masuk, bank mengirim webhook ke server, dan tampilan menampilkan status baru.',
        ),
      ],
    }),
    qStep({
      id: 'b10-sq3-q1',
      type: 'order',
      prompt: t('Urutkan perjalanan satu pesanan di Toko Rani.', 'Urutkan perjalanan satu pesanan dari tombol Beli sampai status lunas.'),
      difficulty: 2,
      items: [
        { id: 'tap', label: t('Pembeli mengetuk Beli', 'Pembeli mengetuk Beli di tampilan') },
        { id: 'send', label: t('Layar mengirim pesanan ke server', 'Tampilan mengirim request ke API') },
        { id: 'check', label: t('Server memeriksa dan menyimpan', 'Server memeriksa login dan stok, lalu menyimpan') },
        { id: 'bank', label: t('Bank mengabari server', 'Bank mengirim webhook pembayaran lunas') },
        { id: 'show', label: t('Layar menampilkan "Lunas"', 'Tampilan menampilkan status lunas') },
      ],
      answer: ['tap', 'send', 'check', 'bank', 'show'],
      explainCorrect: t(
        'Pesanan berangkat dari layar, diperiksa server, lalu kabar bayar datang dari bank.',
        'Pesanan berangkat dari tampilan dan diputuskan di server. Lalu kabar dari bank mengubah status yang tampil.',
      ),
      hints: [t('Mulai dari jari pembeli, akhiri di layar.', 'Siapa yang tahu uang sudah masuk lebih dulu: tampilan atau bank?'), undefined],
      tags: ['api', 'webhook'],
    }),
    conceptStep({
      title: t('Pemeriksaan ada di server', 'Setiap pemeriksaan penting ada di server'),
      visualName: 'DiagramConcept',
      visualProps: { worldId: 'b10', topic: 'aturan-emas-keamanan' },
      alt: t(
        'Layar membantu mengisi, server memutuskan.',
        'Tampilan memeriksa agar nyaman diisi. Server memeriksa ulang karena request bisa dikirim tanpa tampilan.',
      ),
      body: [
        rText(
          'Layar boleh membantu, misalnya menandai kolom kosong. Tetapi yang memutuskan tetap server, karena pesanan bisa dikirim tanpa lewat layar.',
          'Pemeriksaan di tampilan hanya untuk kenyamanan. Harga, stok, login, dan izin diperiksa ulang di server, karena siapa saja bisa memanggil API langsung.',
        ),
      ],
    }),
    simStep(
      'puncak-api',
      t(
        'Ketuk kebutuhan toko, lalu lihat cara mengirim kabar yang cocok.',
        'Cocokkan kebutuhan Toko Rani dengan jenis komunikasi yang direkomendasikan simulator.',
      ),
    ),
    qStep({
      id: 'b10-sq3-q2',
      type: 'sort',
      prompt: t('Tugas ini milik layar atau milik server?', 'Kelompokkan tugas ini: tampilan atau server.'),
      difficulty: 2,
      items: [
        { id: 'i1', label: t('Menampilkan tombol Beli', 'Menampilkan tombol Beli dan keranjang') },
        { id: 'i2', label: t('Memeriksa harga yang benar', 'Memeriksa harga dan stok sebelum menyimpan') },
        { id: 'i3', label: t('Memberi pesan "Coba lagi" saat gagal', 'Menampilkan pesan "Coba lagi" saat request gagal') },
        { id: 'i4', label: t('Memeriksa siapa yang sedang masuk', 'Memeriksa token login setiap request') },
      ],
      bins: [
        { id: 'fe', label: t('Layar', 'Tampilan (frontend)'), icon: 'monitor' },
        { id: 'be', label: t('Server', 'Server (backend)'), icon: 'server' },
      ],
      answer: { i1: 'fe', i2: 'be', i3: 'fe', i4: 'be' },
      explainCorrect: t(
        'Layar menampilkan dan membantu. Server memeriksa harga dan siapa yang masuk.',
        'Tampilan mengurus apa yang dilihat pembeli. Keputusan tentang harga, stok, dan login ada di server.',
      ),
      hints: [t('Tanya: bagian mana yang bisa diubah orang iseng?'), undefined],
      tags: ['frontend', 'backend'],
    }),
    qStep(
      makeMcq({
        id: 'b10-sq3-q3',
        type: 'scenario',
        story: t(
          'Pembeli sudah membayar lewat bank. Toko Rani harus tahu tanpa bertanya terus.',
          'Pembeli membayar lewat bank. Server Toko Rani harus tahu saat itu juga, tanpa menanyai bank setiap detik.',
        ),
        prompt: t('Cara apa yang cocok?', 'Cara apa yang paling cocok?'),
        choices: [
          { id: 'hook', label: t('Bank memencet bel saat uang masuk', 'Webhook dari bank ke server toko') },
          {
            id: 'poll',
            label: t('Toko menelepon bank setiap detik sekali', 'Polling ke bank setiap detik'),
            explainWrong: t(
              'Menelepon terus membuat bank dan toko sibuk. Lebih mudah bila bank yang mengabari.',
              'Polling setiap detik membebani kedua server. Bank sudah bisa mengabari lewat webhook.',
            ),
          },
          {
            id: 'wait',
            label: t('Pembeli sendiri memberi tahu Rani lewat chat', 'Tampilan pembeli mengirim status lunas ke server'),
            explainWrong: t(
              'Pembeli bisa salah atau iseng. Kabar uang harus datang dari bank.',
              'Status dari tampilan bisa dipalsukan. Kabar lunas harus datang dari bank dan diperiksa tanda tangannya.',
            ),
          },
        ],
        answer: 'hook',
        explainCorrect: t(
          'Bank memencet bel saat uang masuk. Toko tidak perlu bertanya terus.',
          'Webhook dikirim bank saat kejadian terjadi. Server tinggal memeriksa tanda tangannya.',
        ),
        hints: [t('Ingat bel pintu di Lonceng Kejadian.')],
        tags: ['webhook'],
        difficulty: 2,
      }),
    ),
    qStep(
      makeTf({
        id: 'b10-sq3-q4',
        prompt: t(
          'Kunci rahasia bank boleh ditaruh di kode layar toko.',
          'Kunci API bank boleh ditaruh di kode tampilan asal namanya disamarkan.',
        ),
        answer: false,
        explainCorrect: t(
          'Kode layar bisa dilihat siapa saja. Kunci rahasia disimpan di server.',
          'Kode tampilan terbuka di DevTools, apa pun nama variabelnya. Kunci rahasia tinggal di server.',
        ),
        explainWrong: t(
          'Siapa saja bisa mengintip kode layar. Rahasia harus tinggal di server.',
          'Menyamarkan nama tidak menyembunyikan nilai. DevTools tetap menampilkannya.',
        ),
        hints: [t('Siapa saja yang bisa membuka kode di browser?')],
        tags: ['api', 'backend'],
      }),
    ),
    limitStep({
      analogy: t('Toko Rani sebagai satu cerita', 'Toko Rani sebagai satu cerita dari A1 sampai B10'),
      same: [
        t(
          'Tiap bagian toko punya tugas sendiri, seperti di web sungguhan.',
          'Aplikasi sungguhan juga punya tampilan, API, login, dan kabar kejadian.',
        ),
      ],
      different: [
        t(
          'Toko sungguhan terus dirawat setelah buka.',
          'Aplikasi sungguhan tidak pernah selesai: setelah rilis, tim terus memantau dan memperbaikinya.',
        ),
      ],
      riskyAnalogy: true,
    }),
    qStep(
      makeMcq({
        id: 'b10-sq3-q5',
        type: 'limit',
        analogy: t('Toko Rani sebagai satu cerita'),
        prompt: t('Toko Rani sudah buka. Apa bedanya dengan toko sungguhan di web?', 'Toko Rani sudah rilis. Di mana cerita ini berhenti berlaku?'),
        choices: [
          { id: 'never', label: t('Toko sungguhan terus dirawat setelah buka', 'Aplikasi sungguhan terus diperbaiki setelah rilis') },
          {
            id: 'done',
            label: t('Setelah buka, toko tidak perlu diubah lagi', 'Setelah rilis, kode tidak perlu disentuh lagi'),
            explainWrong: t(
              'Toko sungguhan selalu berubah: ada barang baru dan perbaikan.',
              'Setelah rilis justru muncul laporan bug, fitur baru, dan pembaruan keamanan.',
            ),
          },
          {
            id: 'one',
            label: t('Toko sungguhan hanya punya satu bagian', 'Aplikasi sungguhan cukup memakai satu jenis API'),
            explainWrong: t(
              'Toko sungguhan juga punya layar, server, dan kabar dari bank.',
              'Aplikasi sungguhan memadukan beberapa jenis komunikasi, sama seperti Toko Rani.',
            ),
          },
        ],
        answer: 'never',
        explainCorrect: t(
          'Buka toko bukan akhir. Toko sungguhan terus dirawat.',
          'Rilis bukan garis akhir. Tim terus memantau, memperbaiki, dan menambah fitur.',
        ),
        hints: [t('Apakah toko sungguhan berhenti berubah setelah buka?', 'Apa yang terjadi pada aplikasi sehari setelah rilis?')],
        tags: ['api'],
        difficulty: 2,
      }),
    ),
    qStep(
      makeMcq({
        id: 'b10-sq3-q6',
        type: 'scenario',
        modes: ['pro'],
        story: t('Pembeli mengetuk Bayar, tetapi token loginnya sudah kedaluwarsa. Server membalas 401.'),
        prompt: t('Apa yang sebaiknya dilakukan tampilan?'),
        choices: [
          { id: 'relogin', label: t('Minta masuk lagi, lalu lanjutkan pesanan') },
          {
            id: 'retry',
            label: t('Kirim ulang request yang sama terus'),
            explainWrong: t('Token yang sama tetap ditolak. Pembeli perlu masuk lagi agar mendapat token baru.'),
          },
          {
            id: 'hide',
            label: t('Tampilkan pesan berhasil agar pembeli tenang'),
            explainWrong: t('Itu sukses palsu: pesanan belum tersimpan. Pembeli bisa kehilangan pesanannya.'),
          },
        ],
        answer: 'relogin',
        explainCorrect: t('401 berarti login perlu diperbarui. Simpan keranjang, minta masuk lagi, lalu kirim ulang pesanannya.'),
        hints: [t('Ingat arti 401 dari Gerbang Login.')],
        tags: ['autentikasi', 'status-code'],
        difficulty: 3,
      }),
    ),
    qStep(
      makeMcq({
        id: 'b10-sq3-q7',
        type: 'scenario',
        modes: ['pro'],
        story: t('Seorang pembeli melapor: "Saya sudah bayar, tetapi status masih Belum Lunas."'),
        prompt: t('Bagian mana yang paling dulu kamu periksa?'),
        choices: [
          { id: 'hook', label: t('Log webhook bank di server') },
          {
            id: 'css',
            label: t('Warna label status di tampilan'),
            explainWrong: t('Warna tidak mengubah status. Status berasal dari data di server.'),
          },
          {
            id: 'dns',
            label: t('Pengaturan DNS domain toko'),
            explainWrong: t('Pembeli bisa membuka toko, jadi DNS bekerja. Masalahnya ada pada kabar pembayaran.'),
          },
        ],
        answer: 'hook',
        explainCorrect: t('Status lunas berubah saat webhook bank diterima. Jadi periksa dulu apakah webhook itu sampai dan diproses.'),
        hints: [t('Siapa yang mengubah status menjadi lunas?')],
        tags: ['webhook'],
        difficulty: 3,
      }),
    ),
  ],
  reviewCards: [
    makeMcq({
      id: 'b10-sq3-r1',
      prompt: t('Siapa yang memutuskan harga pesanan sudah benar?', 'Di mana harga dan stok pesanan harus diperiksa?'),
      choices: [
        { id: 'server', label: t('Server', 'Di server') },
        {
          id: 'screen',
          label: t('Layar pembeli', 'Di tampilan pembeli saja'),
          explainWrong: t('Layar bisa diubah orang iseng. Server yang memutuskan.', 'Tampilan bisa dilewati dengan memanggil API langsung.'),
        },
        {
          id: 'bank',
          label: t('Bank', 'Di aplikasi bank'),
          explainWrong: t('Bank hanya mengurus uang. Harga barang diperiksa server toko.', 'Bank mengurus pembayaran, bukan harga dan stok barang toko.'),
        },
      ],
      answer: 'server',
      explainCorrect: t('Server memeriksa ulang harga, karena layar bisa diubah.', 'Server memeriksa ulang harga dan stok karena request bisa dikirim tanpa tampilan.'),
      hints: [t('Bagian mana yang tidak bisa diubah pembeli?')],
      tags: ['backend'],
    }),
    makeTf({
      id: 'b10-sq3-r2',
      prompt: t('Kabar lunas sebaiknya datang dari bank, bukan dari layar pembeli.', 'Status lunas sebaiknya diubah oleh webhook bank, bukan oleh tampilan pembeli.'),
      answer: true,
      explainCorrect: t('Bank tahu uang sudah masuk. Layar pembeli bisa dipalsukan.', 'Webhook bank adalah sumber yang bisa diperiksa. Status dari tampilan bisa dipalsukan.'),
      explainWrong: t('Layar pembeli bisa dipalsukan. Bank yang tahu uang sudah masuk.', 'Tampilan bisa mengirim status palsu. Hanya bank yang tahu pembayaran berhasil.'),
      hints: [t('Siapa yang benar-benar menerima uang?')],
      tags: ['webhook'],
    }),
  ],
  recap: t(
    'Satu pesanan melewati layar, server, dan bank. Server yang memutuskan.',
    'Satu pesanan melewati tampilan, API, login, dan webhook. Semua keputusan penting ada di server.',
  ),
  companion: {
    talkPrompts: [
      'Kalau kamu punya toko di internet, barang apa yang ingin kamu jual?',
      'Bagian mana dari Toko Rani yang paling seru kamu bangun?',
    ],
    offlineActivity:
      'Gambar perjalanan satu pesanan di kertas: dari jari pembeli, ke server, ke bank, lalu kembali ke layar dengan tulisan Lunas.',
  },
});
