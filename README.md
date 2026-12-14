# Portofolio Balqis Salimah Humairoh

Situs portofolio statis satu halaman dengan **Tailwind CSS v4 lewat CDN**.
Tidak perlu npm, build, atau instalasi apa pun.

## Menjalankan

Buka `index.html` langsung di browser, atau pakai ekstensi **Live Server** di VS Code.
Untuk online, upload seluruh folder apa adanya (GitHub Pages, Netlify, dll.).

## Struktur

```
index.html        Home → About → Portfolio (folder + kartu) → Contact
css/style.css     Warna, class yang dipakai berulang (card, btn, ...) & efek khusus
js/main.js        Semua interaksi (hero bergulir, pita skill, folder/tab, modal, form)
assets/
  images/         Foto profil (WebP)
  thumbs/         Gambar sertifikat & kegiatan (WebP, lebar 640px)
  files/          CV (PDF)
```

Styling utama ditulis sebagai utility class Tailwind langsung di HTML.
Warna cukup diubah di bagian `:root` pada `css/style.css`.

## Menambah item portofolio

1. Simpan gambarnya di `assets/thumbs/nama.webp` (lebar 640px). Untuk sertifikat PDF,
   cukup screenshot halaman pertamanya. Konversi ke WebP bisa pakai [squoosh.app](https://squoosh.app).
2. Salin satu `<article class="card">` di bagian `#portfolio` pada `index.html` ke panel
   yang sesuai (`card award` untuk pencapaian), lalu ganti `src`, `width`, dan `height`
   gambarnya.

Angka pada folder dihitung otomatis dari jumlah kartu.
