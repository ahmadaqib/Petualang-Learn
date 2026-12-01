import type { Txt } from './schema';

/**
 * The thin story frame (Narratologist review, 2026-12): one question opens in A1 and closes in B10, "Bisakah Toko
 * Rani buka?". Each world adds one piece of the shop. Lessons are untouched, so a skipped or replayed world never
 * leaves a hole in the story: every line stands on its own.
 */
export const TOKO_RANI_QUEST: Record<string, Txt> = {
  a01: {
    junior: 'Rani ingin membuka toko di internet. Bisakah Toko Rani buka? Ayo bantu dari sini.',
    pro: 'Rani ingin membuka Toko Rani di web. Mulai dari peta: bagaimana halaman sampai ke pembeli.',
  },
  a02: {
    junior: 'Rani butuh kerangka halaman toko. Kamu menyusun label-labelnya.',
    pro: 'Toko Rani butuh kerangka halaman yang rapi dan bermakna. Kamu menyusunnya dengan HTML.',
  },
  a03: {
    junior: 'Halaman Rani masih polos. Kamu memberi warna dan tata letak.',
    pro: 'Halaman Toko Rani masih polos. Kamu menata jarak, warna, dan tata letaknya.',
  },
  a04: {
    junior: 'Tombol di toko Rani belum bisa diketuk. Kamu membuatnya bergerak.',
    pro: 'Tombol Toko Rani belum bereaksi. Kamu menghidupkannya dengan JavaScript.',
  },
  a05: {
    junior: 'Pembeli membuka toko Rani di HP. Kamu membuatnya pas di layar kecil.',
    pro: 'Banyak pembeli membuka Toko Rani di HP. Kamu membuat tampilannya pas di semua layar.',
  },
  a06: {
    junior: 'Ada pembeli yang bingung. Kamu membuat toko Rani mudah dipakai.',
    pro: 'Pembeli tersesat di Toko Rani. Kamu merancang alur yang mudah dipahami.',
  },
  a07: {
    junior: 'Rani ingin tokonya terlihat rapi. Kamu belajar aturan menata layar.',
    pro: 'Toko Rani perlu tampilan yang tertata. Kamu memakai prinsip desain untuk menyusunnya.',
  },
  a08: {
    junior: 'Kamu memilih warna dan huruf untuk toko Rani.',
    pro: 'Kamu memilih warna dan huruf yang membuat Toko Rani mudah dibaca dan dikenali.',
  },
  a09: {
    junior: 'Toko Rani punya banyak kartu barang. Kamu membuat satu, lalu memakainya berulang.',
    pro: 'Toko Rani punya banyak bagian yang berulang. Kamu menyusunnya sebagai komponen.',
  },
  a10: {
    junior: 'Semua orang harus bisa belanja di toko Rani. Kamu membuatnya ramah.',
    pro: 'Toko Rani harus bisa dipakai semua orang. Kamu memastikan aksesibilitasnya.',
  },
  a11: {
    junior: 'Toko Rani hampir siap dipasang. Kamu mengenal alat para pembuat web.',
    pro: 'Toko Rani siap dirilis. Kamu memakai alat kerja seperti DevTools, Git, dan deploy.',
  },
  a12: {
    junior: 'Toko Rani harus aman dari orang iseng. Kamu memasang penjaganya.',
    pro: 'Toko Rani harus aman. Kamu menutup celah keamanan di sisi tampilan.',
  },
  b01: {
    junior: 'Toko Rani perlu bicara dengan aplikasi lain. Kamu belajar caranya, seperti memesan di restoran.',
    pro: 'Toko Rani perlu bertukar data dengan layanan lain. Kamu mengenal API.',
  },
  b02: {
    junior: 'Pesanan toko Rani dikirim lewat surat internet. Kamu membaca suratnya.',
    pro: 'Setiap pesanan Toko Rani berjalan lewat HTTP. Kamu membaca request dan response-nya.',
  },
  b03: {
    junior: 'Data barang Rani harus dikemas rapi. Kamu mengemasnya.',
    pro: 'Data barang Toko Rani dikirim sebagai JSON. Kamu mengemas dan memeriksanya.',
  },
  b04: {
    junior: 'Ada banyak cara meminta data. Kamu memilih yang cocok untuk toko Rani.',
    pro: 'Toko Rani bisa memakai REST, GraphQL, atau gRPC. Kamu memilih yang cocok.',
  },
  b05: {
    junior: 'Pembeli ingin kabar pesanan saat itu juga. Kamu membuat kabarnya cepat sampai.',
    pro: 'Pembeli ingin status pesanan secara langsung. Kamu memilih cara realtime yang tepat.',
  },
  b06: {
    junior: 'Saat pembayaran masuk, toko Rani perlu diberi tahu. Kamu memasang loncengnya.',
    pro: 'Saat pembayaran berhasil, Toko Rani harus diberi tahu. Kamu memakai webhook dan antrean.',
  },
  b07: {
    junior: 'Hanya orang yang berhak boleh masuk ke ruang toko. Kamu memasang gerbangnya.',
    pro: 'Hanya orang yang berhak boleh masuk ke Toko Rani. Kamu membangun login dan token.',
  },
  b08: {
    junior: 'Pintu data toko Rani perlu satpam. Kamu mengatur siapa yang boleh lewat.',
    pro: 'API Toko Rani perlu dijaga. Kamu mengatur CORS, batas request, dan celah umum.',
  },
  b09: {
    junior: 'Tampilan toko Rani perlu mengambil data. Kamu menyambungkan keduanya.',
    pro: 'Tampilan Toko Rani kini memanggil API sungguhan. Kamu menyambungkannya dengan aman.',
  },
  b10: {
    junior: 'Ini langkah terakhir. Setelah ini, Toko Rani siap buka!',
    pro: 'Langkah terakhir: kamu memilih rancangan API, lalu Toko Rani siap buka.',
  },
};
