// Foto profil: lingkaran "senter" mengikuti kursor dan menampilkan foto kedua.
export function initHeroPhoto() {
  const photo = document.getElementById("hero-photo");
  if (!photo) return;

  const move = (clientX, clientY) => {
    const rect = photo.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    photo.style.setProperty("--mx", `${x.toFixed(2)}%`);
    photo.style.setProperty("--my", `${y.toFixed(2)}%`);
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
