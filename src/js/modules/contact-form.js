// Form kontak: membuka aplikasi email dengan pesan yang sudah terisi.
const EMAIL = "balqis.salimah.humairoh-2024@vokasi.unair.ac.id";

export function initContactForm() {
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
