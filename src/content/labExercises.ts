/**
 * Bengkel Kode: small hands-on tasks for Pro, typed into a real editor and checked in a sandboxed preview.
 * Kept outside the lessons on purpose: lessons, their step order and their saved progress stay untouched.
 * HTML and CSS only. Scripts never run in the preview (see engine/labCheck.ts).
 */

export type LabCheck =
  | { kind: 'exists'; selector: string; min?: number; message: string }
  | { kind: 'text'; selector: string; includes: string; message: string }
  | { kind: 'style'; selector: string; prop: string; test: 'not-default' | 'min-px' | 'equals'; value?: string | number; message: string };

export interface LabExercise {
  id: string;
  worldId: 'a02' | 'a03';
  title: string;
  task: string;
  starterHtml: string;
  /** Present when the task is about CSS: the CSS box is shown. */
  starterCss?: string;
  checks: LabCheck[];
  hint: string;
}

export const LAB_EXERCISES: LabExercise[] = [
  {
    id: 'lab-a02-1',
    worldId: 'a02',
    title: 'Judul toko',
    task: 'Tambahkan judul utama halaman berisi teks "Toko Rani".',
    starterHtml: '<p>Selamat datang di toko kami.</p>\n',
    checks: [
      { kind: 'exists', selector: 'h1', message: 'Halaman punya satu judul utama <h1>.' },
      { kind: 'text', selector: 'h1', includes: 'Toko Rani', message: 'Judul utama berisi "Toko Rani".' },
    ],
    hint: 'Judul utama memakai tag h1: <h1>…</h1>.',
  },
  {
    id: 'lab-a02-2',
    worldId: 'a02',
    title: 'Daftar barang',
    task: 'Buat daftar tanpa nomor berisi minimal tiga barang.',
    starterHtml: '<h1>Toko Rani</h1>\n<h2>Barang hari ini</h2>\n',
    checks: [
      { kind: 'exists', selector: 'ul', message: 'Ada daftar tanpa nomor <ul>.' },
      { kind: 'exists', selector: 'ul > li', min: 3, message: 'Daftar berisi minimal tiga <li>.' },
    ],
    hint: 'Bungkus setiap barang dengan <li>, lalu bungkus semuanya dengan <ul>.',
  },
  {
    id: 'lab-a02-3',
    worldId: 'a02',
    title: 'Gambar yang bisa dibaca semua orang',
    task: 'Tambahkan gambar logo.png dengan teks alternatif yang menjelaskan isinya.',
    starterHtml: '<h1>Toko Rani</h1>\n',
    checks: [
      { kind: 'exists', selector: 'img', message: 'Ada gambar <img>.' },
      { kind: 'exists', selector: 'img[alt]:not([alt=""])', message: 'Gambar punya alt yang tidak kosong.' },
    ],
    hint: 'Atribut alt dibacakan pembaca layar saat gambar tidak terlihat: <img src="logo.png" alt="…">.',
  },
  {
    id: 'lab-a02-4',
    worldId: 'a02',
    title: 'Kerangka semantik',
    task: 'Susun halaman dengan bagian kepala, isi utama, dan kaki halaman yang bermakna.',
    starterHtml: '<div>Toko Rani</div>\n<div>Daftar barang</div>\n<div>Hubungi kami</div>\n',
    checks: [
      { kind: 'exists', selector: 'header', message: 'Ada <header>.' },
      { kind: 'exists', selector: 'main', message: 'Ada <main>.' },
      { kind: 'exists', selector: 'footer', message: 'Ada <footer>.' },
    ],
    hint: 'Ganti div yang tepat dengan header, main, dan footer.',
  },
  {
    id: 'lab-a03-1',
    worldId: 'a03',
    title: 'Warna judul',
    task: 'Beri judul utama warna selain hitam.',
    starterHtml: '<h1>Toko Rani</h1>\n<p>Kue dan roti segar.</p>\n',
    starterCss: 'h1 {\n  \n}\n',
    checks: [
      { kind: 'style', selector: 'h1', prop: 'color', test: 'not-default', value: 'rgb(0, 0, 0)', message: 'Warna h1 bukan hitam bawaan.' },
    ],
    hint: 'Isi aturan h1 dengan properti color, misalnya color: #1f6feb;.',
  },
  {
    id: 'lab-a03-2',
    worldId: 'a03',
    title: 'Ruang di dalam kartu',
    task: 'Beri kartu barang ruang dalam (padding) minimal 16px.',
    starterHtml: '<div class="kartu">\n  <h2>Roti Cokelat</h2>\n  <p>Rp12.000</p>\n</div>\n',
    starterCss: '.kartu {\n  border: 2px solid #1f2340;\n}\n',
    checks: [
      { kind: 'style', selector: '.kartu', prop: 'padding-top', test: 'min-px', value: 16, message: 'Padding atas kartu minimal 16px.' },
      { kind: 'style', selector: '.kartu', prop: 'padding-left', test: 'min-px', value: 16, message: 'Padding kiri kartu minimal 16px.' },
    ],
    hint: 'Padding adalah ruang antara isi dan garis tepi: padding: 16px;.',
  },
  {
    id: 'lab-a03-3',
    worldId: 'a03',
    title: 'Kartu berjajar',
    task: 'Buat tiga kartu tampil berjajar ke samping dengan flexbox.',
    starterHtml: '<div class="daftar">\n  <div class="kartu">Roti</div>\n  <div class="kartu">Kue</div>\n  <div class="kartu">Donat</div>\n</div>\n',
    starterCss: '.kartu {\n  padding: 16px;\n  border: 2px solid #1f2340;\n}\n',
    checks: [
      { kind: 'style', selector: '.daftar', prop: 'display', test: 'equals', value: 'flex', message: 'Wadah .daftar memakai display: flex.' },
    ],
    hint: 'Flexbox diatur di wadahnya, bukan di kartunya: .daftar { display: flex; }.',
  },
  {
    id: 'lab-a03-4',
    worldId: 'a03',
    title: 'Tombol membulat',
    task: 'Buat sudut tombol "Beli" membulat.',
    starterHtml: '<button class="tombol">Beli</button>\n',
    starterCss: '.tombol {\n  padding: 12px 20px;\n}\n',
    checks: [
      { kind: 'style', selector: '.tombol', prop: 'border-top-left-radius', test: 'min-px', value: 1, message: 'Sudut tombol membulat (border-radius lebih dari 0).' },
    ],
    hint: 'Sudut membulat memakai border-radius, misalnya border-radius: 12px;.',
  },
];
