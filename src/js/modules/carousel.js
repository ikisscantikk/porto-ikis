// Tombol geser kiri/kanan untuk panel kartu yang sedang aktif.
export function initCarousel() {
  const carousel = document.getElementById("carousel");
  if (!carousel) return;

  carousel.querySelectorAll(".carousel-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = carousel.querySelector(".panel:not([hidden])");
      if (!panel) return;
      const step = Math.max(300, panel.clientWidth * 0.8);
      panel.scrollBy({ left: Number(btn.dataset.dir) * step, behavior: "smooth" });
    });
  });
}
