// Tab kategori portofolio. Tab awal bisa dipilih lewat URL: portfolio.html?tab=pencapaian
export function initTabs() {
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
    // Panah kiri/kanan untuk berpindah tab dengan keyboard.
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      show(next.dataset.tab);
    });
  });

  const fromUrl = new URLSearchParams(window.location.search).get("tab");
  const initial = tabs.find((t) => t.dataset.tab === fromUrl) ?? tabs[0];
  show(initial.dataset.tab);
}
