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
