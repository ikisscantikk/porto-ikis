const heroPhoto = document.getElementById("hero-photo");
if (heroPhoto) {
  const updateRevealPos = (clientX, clientY) => {
    const rect = heroPhoto.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    heroPhoto.style.setProperty("--mx", `${x.toFixed(2)}%`);
    heroPhoto.style.setProperty("--my", `${y.toFixed(2)}%`);
  };

  heroPhoto.addEventListener("mousemove", (e) => updateRevealPos(e.clientX, e.clientY));
  heroPhoto.addEventListener("touchmove", (e) => {
    if (e.touches[0]) {
      heroPhoto.classList.add("is-hover");
      updateRevealPos(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
  heroPhoto.addEventListener("touchend", () => heroPhoto.classList.remove("is-hover"));
}

// ===== Zoom-in PORTFOLIO pada huruf R saat scroll (otomatis & mulus) =====
const zoomStage = document.getElementById("portfolio-zoom-stage");
const zoomWord = document.getElementById("portfolio-zoom-word");
const tabsEl = document.querySelector(".tabs");
let zoomTriggered = false;

if (zoomStage && zoomWord) {
  const zoomObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !zoomTriggered) {
          zoomTriggered = true;
          setTimeout(() => {
            zoomWord.classList.add("is-zoomed");
          }, 450);
          setTimeout(() => zoomStage.classList.add("is-white"), 1000);
          setTimeout(() => {
            window.location.href = "portfolio.html";
          }, 1650);
        } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
          zoomTriggered = false;
          zoomWord.classList.remove("is-zoomed");
          zoomStage.classList.remove("is-white");
        }
      });
    },
    { threshold: 0.85 }
  );
  zoomObserver.observe(zoomStage);
}

// ===== Carousel geser samping untuk kartu Portofolio =====
const firstPanel = document.getElementById("panel-organisasi");
if (firstPanel && firstPanel.parentElement) {
  const wrap = document.createElement("div");
  wrap.className = "carousel-wrap";
  firstPanel.parentElement.insertBefore(wrap, firstPanel);
  document.querySelectorAll(".panel").forEach((p) => wrap.appendChild(p));

  const prevBtn = document.createElement("button");
  prevBtn.className = "carousel-btn prev";
  prevBtn.type = "button";
  prevBtn.setAttribute("aria-label", "Geser ke kiri");
  prevBtn.innerHTML = "&#8249;";

  const nextBtn = document.createElement("button");
  nextBtn.className = "carousel-btn next";
  nextBtn.type = "button";
  nextBtn.setAttribute("aria-label", "Geser ke kanan");
  nextBtn.innerHTML = "&#8250;";

  wrap.appendChild(prevBtn);
  wrap.appendChild(nextBtn);

  const slideBy = (dir) => {
    const activePanel = wrap.querySelector(".panel.active");
    if (!activePanel) return;
    const step = Math.max(300, activePanel.clientWidth * 0.8);
    activePanel.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  prevBtn.addEventListener("click", () => slideBy(-1));
  nextBtn.addEventListener("click", () => slideBy(1));
}

// ===== Modal Detail Pencapaian =====
document.querySelectorAll("[data-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const modal = document.getElementById(btn.dataset.modal);
    if (modal) modal.hidden = false;
  });
});

document.querySelectorAll(".modal-backdrop").forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".modal-close")) {
      modal.hidden = true;
    }
  });
});

// ===== Navbar: tandai menu sesuai seksi yang sedang dilihat =====
const links = document.querySelectorAll(".nav-link");
const sections = [...links].map((a) => document.querySelector(a.getAttribute("href")));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((a) =>
          a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
        );
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => s && observer.observe(s));

// ===== Tab portofolio =====
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function showTab(name) {
  tabs.forEach((t) => {
    const on = t.dataset.tab === name;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", on);
  });
  panels.forEach((p) => {
    const on = p.id === "panel-" + name;
    p.classList.toggle("active", on);
    p.hidden = !on;
  });
}

tabs.forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));

// Klik folder = buka halaman portfolio.html dengan tab yang sesuai
document.querySelectorAll(".folder").forEach((f) =>
  f.addEventListener("click", () => {
    window.location.href = "portfolio.html?tab=" + encodeURIComponent(f.dataset.tab);
  })
);

// Baca parameter ?tab= saat membuka portfolio.html
const urlTab = new URLSearchParams(window.location.search).get("tab");
if (urlTab && document.getElementById("panel-" + urlTab)) {
  showTab(urlTab);
}

// ===== Form kontak: membuka aplikasi email dengan pesan yang sudah terisi =====
const form = document.getElementById("contact-form");
const note = document.getElementById("form-note");
const EMAIL = "balqis.salimah.humairoh-2024@vokasi.unair.ac.id";

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = form.nama.value.trim();
  const email = form.email.value.trim();
  const pesan = form.pesan.value.trim();

  note.classList.remove("ok");

  if (!nama || !email || !pesan) {
    note.textContent = "Isi nama, email, dan pesan terlebih dahulu.";
    return;
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    note.textContent = "Format email belum benar. Contoh: nama@email.com";
    return;
  }

  const subject = encodeURIComponent("Pesan dari portofolio: " + nama);
  const body = encodeURIComponent(pesan + "\n\nDari: " + nama + " (" + email + ")");
  window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;

  note.classList.add("ok");
  note.textContent = "Aplikasi email dibuka. Tekan kirim di sana untuk menyelesaikan.";
  form.reset();
});
