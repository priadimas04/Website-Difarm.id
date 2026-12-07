const menu = document.getElementById("menu");
const menuBtn = document.getElementById("menuBtn");
const links = menu.querySelectorAll("a");

/* ===== Menu mobile ===== */
function setMenu(buka) {
  menu.classList.toggle("open", buka);
  menuBtn.setAttribute("aria-expanded", String(buka));
  menuBtn.setAttribute("aria-label", buka ? "Tutup menu" : "Buka menu");
  menuBtn.textContent = buka ? "✕" : "☰";
}

menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));

// Tutup dengan tombol Esc
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuBtn.focus();
  }
});

// Tutup saat klik di luar menu
document.addEventListener("click", (e) => {
  if (menu.classList.contains("open") && !menu.contains(e.target) && !menuBtn.contains(e.target)) {
    setMenu(false);
  }
});

// Reset saat layar dilebarkan ke tampilan desktop (harus sama dengan batas di CSS: 960px)
window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

/* ===== Menu aktif ===== */
function setActive(hash) {
  links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === hash));
}

links.forEach((a) =>
  a.addEventListener("click", () => {
    // Pindahkan garis aktif hanya jika bagian tujuannya sudah ada
    if (document.querySelector(a.getAttribute("href"))) setActive(a.getAttribute("href"));
    setMenu(false);
  })
);

// Ikuti bagian yang sedang tampil saat halaman digulir
const sections = [...links]
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive("#" + entry.target.id);
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => observer.observe(s));
}