// Saat panggung "PORTFOLIO" penuh di layar: zoom ke huruf R, latar memutih,
// lalu pindah ke halaman portfolio.html.
export function initPortfolioZoom() {
  const stage = document.getElementById("zoom-stage");
  const word = document.getElementById("zoom-word");
  if (!stage || !word) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timers = [];
  let triggered = false;

  const reset = () => {
    timers.forEach(clearTimeout);
    timers = [];
    triggered = false;
    word.classList.remove("is-zoomed");
    stage.removeAttribute("data-white");
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !triggered) {
        triggered = true;
        if (reduceMotion) {
          window.location.href = "portfolio.html";
          return;
        }
        timers = [
          setTimeout(() => word.classList.add("is-zoomed"), 450),
          setTimeout(() => stage.setAttribute("data-white", ""), 1000),
          setTimeout(() => (window.location.href = "portfolio.html"), 1650),
        ];
      } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
        // Pengguna menggulir kembali ke atas sebelum pindah halaman.
        reset();
      }
    },
    { threshold: 0.85 },
  );
  observer.observe(stage);

  // Saat kembali lewat tombol Back, halaman dipulihkan dari cache: reset animasi.
  window.addEventListener("pageshow", (e) => e.persisted && reset());
}
