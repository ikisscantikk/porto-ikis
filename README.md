# Portofolio Balqis Salimah Humairoh

Situs portofolio statis satu halaman dengan **Tailwind CSS v4 lewat CDN**.
Tidak perlu npm, build, atau instalasi apa pun.

## Menjalankan

Buka `index.html` langsung di browser, atau pakai ekstensi **Live Server** di VS Code.
Untuk online, upload seluruh folder apa adanya (GitHub Pages, Netlify, dll.).

> Thumbnail sertifikat PDF hanya muncul jika dibuka lewat server (Live Server / hosting),
> karena browser memblokir pembacaan file PDF dari `file://`.

## Struktur

```
index.html        Home, About, Portfolio (folder + zoom), daftar portofolio (tab + carousel), Contact
css/style.css     Warna, class yang dipakai berulang (card, btn, tab, ...) & efek khusus
js/main.js        Semua interaksi (zoom saat scroll, tab, carousel, modal, form)
assets/
  images/         Foto profil
  files/          CV (PDF)
  sertifikat/     Sertifikat (JPG/PDF) dan foto kegiatan
```

Styling utama ditulis sebagai utility class Tailwind langsung di HTML.
Warna cukup diubah di bagian `:root` pada `css/style.css`.

## Menambah item portofolio

Salin satu `<article class="card">` di bagian `#karya` pada `index.html` ke panel yang sesuai
(`card award` untuk pencapaian). Thumbnail bisa berupa `<img class="card-img">`
atau sertifikat PDF lewat `<canvas class="card-img" data-pdf="assets/sertifikat/nama.pdf">`.
Jangan lupa memperbarui angka pada folder di bagian Portfolio.
