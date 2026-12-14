// Script untuk index.html dan portfolio.html.
// Setiap fitur hanya berjalan jika elemennya ada di halaman.

const EMAIL = "balqis.salimah.humairoh-2024@vokasi.unair.ac.id";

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

/* ---------- Zoom "PORTFOLIO" mengikuti scroll, lalu pindah ke portfolio.html ---------- */
function initPortfolioZoom() {
  const stage = document.getElementById("zoom-stage");
  const word = document.getElementById("zoom-word");
  if (!stage || !word) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX_SCALE = 60;
  let lastY = window.scrollY;
  let suppressed = false;
  let done = false;

  // Scroll otomatis karena klik link menu (#about, #contact, ...) tidak boleh memicu pindah halaman.
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", () => {
      suppressed = true;
      setTimeout(() => {
        suppressed = false;
        lastY = window.scrollY;
      }, 1200);
    }),
  );

  const update = () => {
    const rect = stage.getBoundingClientRect();
    const distance = stage.offsetHeight - window.innerHeight;
    // p = 0 saat stage baru menempel di atas layar, 1 saat sampai ujung stage.
    const p = Math.min(1, Math.max(0, -rect.top / distance));

    // Pelan di awal, makin cepat di akhir (kurva kubik).
    const scale = reduceMotion ? 1 : 1 + Math.pow(p, 3) * MAX_SCALE;
    stage.style.setProperty("--p", p.toFixed(4));
    word.style.setProperty("--scale", scale.toFixed(3));

    const y = window.scrollY;
    const scrollingDown = y > lastY;
    lastY = y;

    if (p >= 0.98 && scrollingDown && !suppressed && !done) {
      done = true;
      window.location.href = stage.dataset.href;
    }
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

  // Mundurkan sedikit dari ujung zoom agar layar tidak tertutup putih
  // (mis. setelah kembali dengan tombol Back) dan zoom bisa diulang.
  const rewind = () => {
    done = false;
    const stageTop = stage.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: stageTop - window.innerHeight * 0.5, behavior: "instant" });
    lastY = window.scrollY;
    update();
  };
  const isNearEnd = () => {
    const rect = stage.getBoundingClientRect();
    // Masih di dalam stage (bukan sudah lewat ke Contact) dan zoom sudah lebih dari separuh.
    return rect.bottom > window.innerHeight * 0.5 && -rect.top / (stage.offsetHeight - window.innerHeight) > 0.5;
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("pageshow", () => {
    if (isNearEnd()) rewind();
    else update();
  });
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

/* ---------- Tab kategori (bisa dipilih lewat ?tab=nama) ---------- */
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

  const fromUrl = new URLSearchParams(window.location.search).get("tab");
  show((tabs.find((t) => t.dataset.tab === fromUrl) || tabs[0]).dataset.tab);
}

/* ---------- Tombol geser carousel ---------- */
function initCarousel() {
  const carousel = document.getElementById("carousel");
  if (!carousel) return;

  carousel.querySelectorAll(".carousel-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = carousel.querySelector(".panel:not([hidden])");
      if (!panel) return;
      panel.scrollBy({ left: Number(btn.dataset.dir) * Math.max(300, panel.clientWidth * 0.8), behavior: "smooth" });
    });
  });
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

initHeroPhoto();
initNavSpy();
initPortfolioZoom();
initContactForm();
initTabs();
initCarousel();
initModals();
renderPdfThumbnails();
