// Semua interaksi halaman portofolio.
// Setiap fitur hanya berjalan jika elemennya ada di halaman.

const EMAIL = "balqis.salimah.humairoh-2024@vokasi.unair.ac.id";

/* ---------- Hero: isi dinding gambar bergulir ----------
   Animasi menggeser kolom tepat satu set lalu mengulang, jadi putarannya tidak terputus. */
function initHeroWalls() {
  // Dinding disembunyikan di layar kecil: jangan unduh gambarnya sampai layar cukup lebar.
  const wide = window.matchMedia("(min-width: 768px)");
  if (!wide.matches) {
    wide.addEventListener("change", initHeroWalls, { once: true });
    return;
  }
  document.querySelectorAll(".hero-col[data-images]:empty").forEach((col) => {
    let set = col.dataset.images.split(",").map((f) => f.trim());
    // Satu set harus lebih tinggi dari layar agar tidak ada celah kosong saat berputar.
    while (set.length < 10) set = [...set, ...set];
    // Set ditulis dua kali: saat set pertama habis tergulir, set kedua tepat di posisi awal.
    [...set, ...set].forEach((file) => {
      const img = document.createElement("img");
      img.src = `assets/sertifikat/${file}`;
      img.alt = "";
      img.decoding = "async";
      col.appendChild(img);
    });
  });
}

/* ---------- Foto profil: "senter" mengikuti kursor ---------- */
function initHeroPhoto() {
  const photo = document.getElementById("hero-photo");
  if (!photo) return;

  const move = (clientX, clientY) => {
    const rect = photo.getBoundingClientRect();
    photo.style.setProperty("--mx", `${(((clientX - rect.left) / rect.width) * 100).toFixed(2)}%`);
    photo.style.setProperty("--my", `${(((clientY - rect.top) / rect.height) * 100).toFixed(2)}%`);
  };

  photo.addEventListener("mousemove", (e) => move(e.clientX, e.clientY));
  photo.addEventListener(
    "touchmove",
    (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      photo.classList.add("is-hover");
      move(touch.clientX, touch.clientY);
    },
    { passive: true },
  );
  photo.addEventListener("touchend", () => photo.classList.remove("is-hover"));
}

/* ---------- Navbar: tandai seksi yang sedang terlihat ---------- */
function initNavSpy() {
  const links = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          if (a.getAttribute("href") === `#${entry.target.id}`) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  sections.forEach((s) => observer.observe(s));
}

/* ---------- Zoom "PORTFOLIO" mengikuti scroll ----------
   Teks membesar sesuai posisi scroll di dalam #zoom-stage sampai menutupi layar,
   lalu bagian daftar portofolio di bawahnya muncul. Scroll ke atas membalik zoom. */
function initPortfolioZoom() {
  const stage = document.getElementById("zoom-stage");
  const word = document.getElementById("zoom-word");
  if (!stage || !word) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX_SCALE = 60;

  const update = () => {
    const distance = stage.offsetHeight - window.innerHeight;
    // p = 0 saat stage baru menempel di atas layar, 1 saat sampai ujung stage.
    const p = Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / distance));
    // Pelan di awal, makin cepat di akhir (kurva kubik).
    const scale = reduceMotion ? 1 : 1 + Math.pow(p, 3) * MAX_SCALE;
    stage.style.setProperty("--p", p.toFixed(4));
    word.style.setProperty("--scale", scale.toFixed(3));
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

/* ---------- Form kontak: buka aplikasi email dengan pesan terisi ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const note = document.getElementById("form-note");
  if (!form || !note) return;

  const show = (text, ok = false) => {
    note.textContent = text;
    note.toggleAttribute("data-ok", ok);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = form.nama.value.trim();
    const email = form.email.value.trim();
    const pesan = form.pesan.value.trim();

    if (!nama || !email || !pesan) return show("Isi nama, email, dan pesan terlebih dahulu.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return show("Format email belum benar. Contoh: nama@email.com");

    const subject = encodeURIComponent(`Pesan dari portofolio: ${nama}`);
    const body = encodeURIComponent(`${pesan}\n\nDari: ${nama} (${email})`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;

    show("Aplikasi email dibuka. Tekan kirim di sana untuk menyelesaikan.", true);
    form.reset();
  });
}

/* ---------- Folder = tab kategori portofolio ---------- */
function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return;

  const show = (name) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.tab === name;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !on;
    });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab.dataset.tab));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      show(next.dataset.tab);
    });
  });

  // Angka di folder dihitung otomatis dari jumlah kartu di panelnya.
  document.querySelectorAll("[data-count]").forEach((el) => {
    const panel = document.getElementById(`panel-${el.dataset.count}`);
    if (panel) el.textContent = panel.querySelectorAll(".card").length;
  });

  show(tabs[0].dataset.tab);
}

/* ---------- Modal detail ---------- */
function initModals() {
  let lastTrigger = null;

  const close = (modal) => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
  };

  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById(btn.dataset.modal);
      if (!modal) return;
      lastTrigger = btn;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      const closeBtn = modal.querySelector("[data-modal-close]");
      if (closeBtn) closeBtn.focus();
    });
  });

  document.querySelectorAll("[data-modal-backdrop]").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-modal-close]")) close(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = document.querySelector("[data-modal-backdrop]:not([hidden])");
    if (open) close(open);
  });
}

/* ---------- Thumbnail sertifikat PDF (halaman pertama) ---------- */
function renderPdfThumbnails() {
  const canvases = document.querySelectorAll("canvas[data-pdf]");
  if (!canvases.length || !window.pdfjsLib) return;

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

  canvases.forEach(async (canvas) => {
    try {
      const pdf = await pdfjsLib.getDocument(canvas.dataset.pdf).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1.5 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    } catch (err) {
      console.error(`Gagal memuat ${canvas.dataset.pdf}`, err);
    }
  });
}

initHeroWalls();
initHeroPhoto();
initNavSpy();
initPortfolioZoom();
initContactForm();
initTabs();
initModals();
renderPdfThumbnails();
