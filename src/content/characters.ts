/**
 * Fictional characters of PRD §11.6. The two analogy characters anchor one metaphor each, so they only appear
 * where that metaphor lives. Anyone else in an example (a user, a learner, a designer) is a neutral character.
 */
export const ANALOGY_CHARACTERS = {
  'Pak Udin': {
    role: 'Pemilik restoran dalam analogi (pelayan, dapur, pesanan, buku tamu)',
    worlds: ['a01', 'a05', 'b01', 'b02'],
  },
  'Bu Laras': {
    role: 'Penjaga perpustakaan (analogi REST: rak, katalog, alamat buku)',
    worlds: ['b04', 'b05'],
  },
} as const;

/** Names to use when an example needs a person without an analogy role. */
export const NEUTRAL_CHARACTERS = {
  Rani: 'Pemilik Toko Rani',
  Dimas: 'Pembeli, pengguna aplikasi',
  Sari: 'Teman chat',
  Nadia: 'Tokoh netral (pembuat, desainer, pelajar)',
  Raka: 'Tokoh netral (pembuat, desainer, pelajar)',
} as const;
