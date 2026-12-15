// Semua interaksi halaman portofolio.
// Setiap fitur hanya berjalan jika elemennya ada di halaman.

const EMAIL = "balqis.salimah.humairoh-2024@vokasi.unair.ac.id";

/* ---------- Hero: dinding gambar bergulir tanpa henti ----------
   Satu set gambar ditulis dua kali dan animasi menggeser kolom tepat satu set,
   jadi akhir putaran sama persis dengan awalnya (infinite loop tanpa loncatan).
   Ukuran tiap gambar sudah diketahui (width/height), sehingga tinggi kolom
   sudah benar sejak awal walau gambar belum selesai diunduh. */
const HERO_IMAGES = {
  "anri-sikn": [640, 452],
  "aye-1": [414, 552],
  "aye-2": [576, 1024],
  "aye-3": [640, 853],
  "aye-4": [576, 1024],
  "bank-jatim-syariah": [640, 461],
  "ojk-finalis": [640, 360],
  "ojk-semifinalis": [640, 360],
  "sambang-desa": [640, 452],
  "skora-sekolah-rakyat": [640, 452],
  "vokspreneur": [640, 452],
};

function initHeroWalls() {
  // Dinding disembunyikan di layar kecil: jangan unduh gambarnya sampai layar cukup lebar.
  const wide = window.matchMedia("(min-width: 768px)");
  if (!wide.matches) {
    wide.addEventListener("change", initHeroWalls, { once: true });
    return;
  }

  document.querySelectorAll(".hero-col[data-images]:empty").forEach((col) => {
    let set = col.dataset.images.split(",").map((f) => f.trim()).filter((f) => HERO_IMAGES[f]);
    // Satu set harus lebih tinggi dari layar agar tidak ada celah kosong saat berputar.
    while (set.length < 10) set = [...set, ...set];

    const fragment = document.createDocumentFragment();
    [...set, ...set].forEach((name) => {
      const [w, h] = HERO_IMAGES[name];
      const img = new Image(w, h);
      img.src = `assets/thumbs/${name}.webp`;
      img.alt = "";
      img.decoding = "async";
      fragment.appendChild(img);
    });
    col.appendChild(fragment);
  });

  // Hentikan animasi saat hero tidak terlihat supaya tidak membebani CPU/GPU.
  const hero = document.getElementById("home");
  if (hero) {
    new IntersectionObserver(([entry]) => hero.classList.toggle("is-paused", !entry.isIntersecting)).observe(hero);
  }
}

/* ---------- Pita skill bergulir ----------
   Daftar diduplikasi sekali; animasi menggeser -50% (tepat satu daftar),
   jadi putarannya menyambung tanpa putus. */
function initMarquee() {
  document.querySelectorAll(".marquee-track").forEach((track) => {
    const list = track.querySelector(".marquee-list");
    if (!list || track.children.length > 1) return;
    const copy = list.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);
  });
}

/* ---------- Foto About: kartu miring 3D mengikuti kursor ----------
   Hanya untuk mouse; di layar sentuh dan "kurangi animasi" foto tetap diam. */
function initHeroPhoto() {
  const stage = document.getElementById("photo-stage");
  if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const MAX_TILT = 12; // derajat
  let frame = 0;

  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width; // 0..1
      const y = (e.clientY - rect.top) / rect.height;
      stage.classList.add("is-active");
      stage.style.setProperty("--ry", `${((x - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
      stage.style.setProperty("--rx", `${((0.5 - y) * 2 * MAX_TILT).toFixed(2)}deg`);
      stage.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      stage.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      stage.style.setProperty("--px", `${((0.5 - x) * 16).toFixed(1)}px`);
      stage.style.setProperty("--py", `${((0.5 - y) * 16).toFixed(1)}px`);
    });
  });

  stage.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    stage.classList.remove("is-active");
    stage.style.setProperty("--rx", "0deg");
    stage.style.setProperty("--ry", "0deg");
  });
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

/* ---------- Kategori portofolio: pil tab + tumpukan folder ----------
   Pil (role="tab") adalah kontrol utama. Folder berwarna ikut berubah dan
   juga bisa diklik dengan mouse sebagai jalan pintas. */
function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return;
  const folders = [...document.querySelectorAll(".pf-folder[data-tab]")];
  const activeCount = document.querySelector("[data-active-count]");
  const countOf = (name) => document.querySelectorAll(`#panel-${name} .card`).length;

  const show = (name) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.tab === name;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !on;
    });
    folders.forEach((f) => f.toggleAttribute("data-active", f.dataset.tab === name));
    if (activeCount) activeCount.textContent = `${String(countOf(name)).padStart(2, "0")} item`;
    // Ganti kategori = kembali ke tampilan ringkas.
    document.querySelectorAll(".panel.is-expanded").forEach((p) => p.classList.remove("is-expanded"));
    updateShowAll();
  };

  // ----- Tombol "Lihat semua" -----
  // Batas kartu harus sama dengan aturan nth-child di css/style.css.
  const showAll = document.getElementById("show-all");
  const wide = window.matchMedia("(min-width: 640px)");
  const activePanel = () => document.querySelector('.panel[role="tabpanel"]:not([hidden])');

  function updateShowAll() {
    const panel = activePanel();
    if (!showAll || !panel) return;
    const total = panel.querySelectorAll(".card").length;
    const limit = wide.matches ? 6 : 3;
    const expanded = panel.classList.contains("is-expanded");
    showAll.hidden = total <= limit;
    showAll.setAttribute("aria-controls", panel.id);
    showAll.setAttribute("aria-expanded", String(expanded));
    showAll.textContent = expanded ? "Tampilkan lebih sedikit" : `Lihat semua (${total})`;
  }

  if (showAll) {
    showAll.addEventListener("click", () => {
      const panel = activePanel();
      if (!panel) return;
      const expanded = panel.classList.toggle("is-expanded");
      updateShowAll();
      // Saat diringkas, kembali ke atas daftar supaya posisi baca tidak hilang.
      if (!expanded) document.getElementById("pf-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    wide.addEventListener("change", updateShowAll);
  }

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
  folders.forEach((f) => f.addEventListener("click", () => show(f.dataset.tab)));

  // Angka dihitung otomatis dari jumlah kartu di panelnya.
  document.querySelectorAll("[data-count]").forEach((el) => {
    el.textContent = countOf(el.dataset.count);
  });

  // Kertas di tiap folder berisi 3 judul pertama kategorinya.
  folders.forEach((f) => {
    const list = f.querySelector(".pf-list");
    if (!list) return;
    [...document.querySelectorAll(`#panel-${f.dataset.tab} .card h4`)].slice(0, 3).forEach((h) => {
      const line = document.createElement("span");
      line.className = "pf-line";
      line.textContent = h.textContent;
      list.appendChild(line);
    });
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

initHeroWalls();
initMarquee();
initHeroPhoto();
initNavSpy();
initContactForm();
initTabs();
initModals();
initReveal();

/* ---------- Muncul saat di-scroll ----------
   Elemen dipilih lewat selektor di bawah (tidak perlu menandai HTML satu per satu).
   Elemen bersaudara dalam satu kelompok muncul berurutan dengan jeda kecil. */
function initReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

  const SELECTORS = [
    ".section > .sec-bar",
    ".sec-head",
    "#photo-stage",
    "#photo-stage + div",
    "#about .wrap.mt-20 > div",
    ".marquee",
    ".pf-stage",
    ".pf-tabs",
    ".panel > .card",
    ".contact-panel",
    ".site-footer .wrap > *",
    ".site-footer > .sec-bar",
    // .footer-word sengaja tidak ikut: di HP tingginya kecil dan terpotong tepi footer,
    // sehingga tidak pernah dianggap "terlihat" dan tetap transparan.
  ];
  const STEP = 0.09; // detik jeda antar elemen bersaudara
  const MAX_STEPS = 5;

  const items = document.querySelectorAll(SELECTORS.join(","));
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-revealed");
        observer.unobserve(el);
        // Setelah animasi selesai, lepas penanda agar transisi/hover asli elemen berlaku lagi.
        const done = (e) => {
          if (e.target !== el || e.propertyName !== "transform") return;
          el.removeEventListener("transitionend", done);
          el.removeAttribute("data-reveal");
          el.classList.remove("is-revealed");
          el.style.removeProperty("--reveal-delay");
        };
        el.addEventListener("transitionend", done);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );

  items.forEach((el) => {
    // Urutan di antara saudara yang juga ikut animasi -> jeda bertahap.
    let index = 0;
    for (let sib = el.previousElementSibling; sib; sib = sib.previousElementSibling) {
      if (sib.hasAttribute("data-reveal")) index++;
    }
    el.setAttribute("data-reveal", "");
    if (index) el.style.setProperty("--reveal-delay", `${(Math.min(index, MAX_STEPS) * STEP).toFixed(2)}s`);
    observer.observe(el);
  });

  document.documentElement.classList.add("reveal-ready");
}

// ===== Tombol Lihat Sertif & Detail pada setiap kartu sertifikat =====
(() => {
  const certModal = document.getElementById("modal-cert");
  const certTitle = document.getElementById("modal-cert-title");
  const certBody = document.getElementById("modal-cert-body");
  const detailModal = document.getElementById("modal-detail");
  const detailTag = document.getElementById("modal-detail-tag");
  const detailTitle = document.getElementById("modal-detail-title");
  const detailCaption = document.getElementById("modal-detail-caption");

  document.querySelectorAll(".card").forEach((card) => {
    const media = card.querySelector("img, canvas");
    if (!media) return;

    const title = card.querySelector("h4, h3")?.textContent || "Sertifikat";
    const tag = card.querySelector(".badge, .card-tag, span")?.textContent || "";
    const desc = card.querySelector("p")?.textContent || "";

    const actions = document.createElement("div");
    actions.className = "mt-4 flex flex-wrap gap-2";

    const certBtn = document.createElement("button");
    certBtn.type = "button";
    certBtn.className = "btn btn-ghost btn-sm";
    certBtn.textContent = "Lihat Sertif";
    certBtn.addEventListener("click", async () => {
      if (!certModal || !certTitle || !certBody) return;
      certTitle.textContent = title;
      certBody.innerHTML = "";
      if (media.tagName === "IMG") {
        const img = document.createElement("img");
        img.src = media.getAttribute("src");
        img.alt = title;
        img.className = "w-full rounded-xl border border-slate-200";
        certBody.appendChild(img);
      } else if (media.dataset.pdf && window.pdfjsLib) {
        const canvas = document.createElement("canvas");
        canvas.className = "w-full rounded-xl border border-slate-200";
        certBody.appendChild(canvas);
        const pdf = await pdfjsLib.getDocument(media.dataset.pdf).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1.8 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      }
      certModal.hidden = false;
    });
    actions.appendChild(certBtn);

    const existingDetail = card.querySelector("[data-modal]");
    if (existingDetail) {
      existingDetail.classList.remove("mt-4");
      actions.appendChild(existingDetail);
    } else {
      const detailBtn = document.createElement("button");
      detailBtn.type = "button";
      detailBtn.className = "btn btn-ghost btn-sm";
      detailBtn.innerHTML = "Detail &rarr;";
      detailBtn.addEventListener("click", () => {
        if (!detailModal) return;
        detailTag.textContent = tag;
        detailTitle.textContent = title;
        detailCaption.textContent = desc;
        detailModal.hidden = false;
      });
      actions.appendChild(detailBtn);
    }

    card.appendChild(actions);
  });

  document.querySelectorAll("[data-modal-backdrop]").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-modal-close]")) {
        modal.hidden = true;
      }
    });
  });
})();

// ===== Alihkan tombol Detail ke halaman detail.html =====
document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-modal]");
  if (!trigger) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const id = trigger.dataset.modal.replace(/^modal-/, "");
  window.location.href = "detail.html?id=" + encodeURIComponent(id);
}, true);
