# syaif. — Syaifuddin Sholeh Ts

Website personal branding untuk **Syaifuddin Sholeh Ts** (`syaif.`),
dibangun mengikuti *Brand Identity & Guidelines Edisi 01/2026*
("The Thoughtful Connector") dengan materi dari Daftar Riwayat Hidup pemilik.

> *Berpikir jernih. Bergerak berarti. Memahami lebih dalam. Berdampak lebih luas.*

## Konsep: Interactive Stage & Control Deck

Sisi *speaker/public servant* tampil berwibawa namun hangat; sisi
*designer/developer* ditunjukkan lewat interaksi mikro yang cerdas.

- **Floating Magnetic Dock** (bawah layar) — ikon *Stage, Impact, Studio,
  Connect* membesar mengikuti kursor (efek macOS, *spring physics*) dan
  menampilkan label; titik aktif menandai bagian yang sedang dibaca.
- **Interactive Persona Pill + Control Deck** di hero — kalimat
  *"Halo, saya Syaif. Seorang [pendengar & teman diskusi / pembicara &
  pendebat / pelayan publik / perancang visual & web]"* dapat diklik
  atau memakai tombol panah, dan dipilih dari panel *Control Deck*
  (radiogroup dengan navigasi panah). Tiap peran mengubah
  warna aksen halaman — **tetap di dalam palet brand** (Lime untuk Stage,
  Lilac untuk Impact, Paper/Studio terang untuk Studio), bukan warna di
  luar guideline.
- **Stage — Kinetic Typography** — kutipan ikonik bergerak terus-menerus
  dan kecepatannya mengikuti kecepatan *scroll* pengguna (loop animasi
  dengan penguat velocity).
- **Impact — Sticky Scrollytelling** — panel tahun/visual tetap di satu
  sisi sementara cerita pengabdian publik bergulir di sisi lain.
- **Studio — Bento Grid** — kartu portofolio asimetris dengan animasi
  masuk *staggered spring* dan efek *3D tilt* mengikuti kursor; pratinjau
  adalah ilustrasi antarmuka CSS (bukan tangkapan layar).

## Brand yang diterapkan

| Elemen | Penerapan |
|---|---|
| Warna | Forest `#203C35` · Paper `#F4F3ED` · Lime `#D6EB78` · Lilac `#E3DDEF` · Ink `#1C2924` (proporsi ±40:40:15:5) |
| Tipografi | Manrope (judul, isi, navigasi) + Instrument Serif italic (maks. satu aksen per judul) |
| Voice | Reflektif, terbuka, jernih, membumi — *Konteks → perspektif → alasan → ajakan* |
| Logo | Simbol "ruang temu" (huruf S dari dua bentuk dialog) + wordmark `syaif.` |

### Batas yang dijaga (sesuai guideline)

- **Tanpa data pribadi**: nomor telepon, surel, dan data lahir dari CV
  **tidak** dipublikasikan. Kontak hanya lewat Instagram
  `@syaifuddinsholehts`.
- **Tanpa klaim institusi**: situs personal, bukan situs resmi lembaga;
  riwayat di Pengadilan Agama Amuntai ditulis sebagai pengalaman pribadi.
- **Jujur soal status**: Ioforia, Ioforia Books, dan Market Desain
  ditulis sebagai *arsip/sudah tutup* sesuai CV; Sosiolog Amatir
  *rebranding*; Sosiografis disebut sebagai inisiatif media edukasi
  menurut CV.
- **Tanpa foto fiktif**: tidak ada potret orang lain yang menyamar;
  visual proyek adalah ilustrasi CSS yang diberi label.

## Teknologi

Situs statis murni (`index.html` + `styles.css` + `script.js`) — tanpa
build step, langsung terbit di GitHub Pages dari root repo. Animasi
*scroll*, *magnetic dock*, dan *tilt* ditulis dengan vanilla JS +
`IntersectionObserver` agar ringan dan andal; font Manrope & Instrument
Serif dimuat dari Google Fonts (lisensi OFL) dengan fallback sistem.
Mendukung `prefers-reduced-motion` dan navigasi keyboard.

## Lapisan interaksi v2

Semua ditulis dalam `script.js` (satu IIFE, tanpa dependensi) dan `styles.css`
(blok "LAPISAN INTERAKSI v2"). Tanpa JS, halaman tetap terbaca penuh: strip
angka menjadi geser native, daftar misi tampil sebagai daftar biasa, mini-game
menampilkan catatan bahwa ia memerlukan JavaScript.

| Fitur | Perilaku | Batas |
| --- | --- | --- |
| **Kursor mata** (`.cursor-eyes`) | Sepasang mata mengikuti pointer dengan lag pegas; pupil melihat ke arah kursor, berkedip saat klik, membesar di elemen interaktif, berkeliaran saat pointer diam >3 detik. | Hanya `(hover: hover) and (pointer: fine)`; kursor asli **tetap** ditampilkan; nonaktif pada reduced-motion. |
| **Ripple & konfeti** (`#fxLayer`) | Lingkaran brand pada setiap klik/ketuk (Forest di latar terang, Lime di latar gelap); konfeti saat misi selesai/easter egg. | `pointer-events: none`; nonaktif pada reduced-motion. |
| **Strip horizontal** (`#angka`) | Desktop ≥1024px: section menjadi setinggi `travel + 100vh`, panel bergerak horizontal mengikuti gulir vertikal (JS menghitung `--hs-h`). Mobile/tanpa JS/reduced-motion: geser native dengan scroll-snap. | Indikator `01/05` + bar progres; misi "strip" selesai di ≥98%. |
| **Parallax** (`[data-parallax="speed"]`) | Dekorasi section (` .deco`) dan halo hero bergeser halus mengikuti posisi viewport melalui `--py` (transform saja). | Desktop, bukan reduced-motion; dekorasi disembunyikan di mobile. |
| **Fade-in varian** (`data-fx="blur|left|zoom"`) | Varian `.reveal` yang sudah ada. | Mengikuti aturan `.js .reveal` yang sama (terlihat tanpa JS). |
| **Misi jelajah** (`#quest`) | 6 misi: semua bab dikunjungi, keempat peran dicoba, "Lihat semua" dibuka, strip selesai, skor 8+ di game, mode rahasia. Progres disimpan di `localStorage` kunci `syaif.quest.v1`; toast `role="status"` saat misi selesai; lencana "Kolektor" saat 6/6. | Chip progres di kiri bawah hanya di desktop. Hapus kunci `syaif.quest.v1` untuk mengulang. |
| **Mini-game "Tangkap Sudut Pandang"** (`#main`) | 20 detik, lingkaran muncul & menghilang, skor + rekor (`syaif.game.best.v1`). Orb adalah `<button>` sehingga bisa dimainkan dengan Tab + Enter. | Pada reduced-motion orb tidak melayang dan tidak menghilang (mode statis). |
| **Easter egg** | Klik logo/wordmark 5× dalam 4 detik, atau kode Konami (↑↑↓↓←→←→ B A) → misi "mode rahasia" + konfeti + mata berputar. | — |
| **Hover thumbnail** (Studio) | Pratinjau CSS bergerak: miring & membesar, lampu bar berkedip, chip melompat, garis art tumbuh, kilau lime menyapu; item daftar publikasi/arsip bergeser dengan penanda lime. | Semua animasi dimatikan pada reduced-motion. |

## Menjalankan lokal

```bash
# cukup server statis apa pun, contoh:
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Catatan pemeliharaan

- **Slot potret** ada di section Tentang (`.photo-slot`) — ganti isinya
  dengan `<img src="..." alt="Potret Syaifuddin Sholeh Ts">` bila foto asli siap.
- **Profil satu halaman** ada di `profil.html` (tautan "Unduh profil satu
  halaman" di section Connect; tombol cetak menyimpan sebagai PDF).
- Ganti simbol logo SVG dengan **berkas master** dari kit brand bila
  tersedia (guideline melarang mengetik ulang wordmark secara manual).
- Verifikasi bahwa akun `@syaifuddinsholehts` masih aktif sebelum
  membagikan tautan secara luas (statusnya belum terverifikasi di CV).
- Tinjau fakta riwayat setiap enam bulan atau saat status berubah.
- Syaifuddin Sholeh Ts · Perspektif sosial · Komunikasi · Kreativitas digital
