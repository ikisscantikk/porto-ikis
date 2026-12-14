# Portofolio Balqis Salimah Humairoh

Situs portofolio statis (2 halaman) yang dibangun dengan **Vite** dan **Tailwind CSS v4**.

## Menjalankan

```bash
npm install
npm run dev      # server pengembangan, http://localhost:5173
npm run build    # hasil siap upload ada di folder dist/
npm run preview  # coba hasil build secara lokal
```

## Struktur

```
index.html            Halaman utama: Home, About, Portfolio (folder), Contact
portfolio.html        Daftar organisasi, kepanitiaan, pencapaian (tab + carousel)
src/
  main.css            Tailwind + token warna (@theme) + komponen & efek khusus
  js/home.js          Entry script index.html
  js/portfolio.js     Entry script portfolio.html
  js/modules/         Satu file per fitur (navbar, form kontak, tab, modal, dll.)
public/               Disalin apa adanya ke dist/
  images/             Foto profil
  files/              CV (PDF)
  sertifikat/         Sertifikat (JPG/PDF) dan foto kegiatan
```

## Menambah item portofolio

Salin satu `<article class="card">` di `portfolio.html` ke panel yang sesuai
(`card award` untuk pencapaian). Thumbnail bisa berupa `<img class="card-img">`
atau sertifikat PDF lewat `<canvas class="card-img" data-pdf="sertifikat/nama.pdf">`.
Jangan lupa memperbarui angka pada folder di `index.html`.
