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

/* ========================================
   BAGIAN KONTAK: STATUS BUKA / TUTUP
   Jam layanan dihitung dengan waktu WIB,
   sehingga hasilnya sama untuk pengunjung di zona waktu mana pun.
======================================== */

/* Pengaturan jam layanan (berlaku setiap hari). Ubah angka di sini jika jam berubah. */
const JAM_BUKA = 8;
const JAM_TUTUP = 17;
const ZONA_WAKTU = "Asia/Jakarta";

const statusBuka = document.getElementById("statusBuka");

/* Ambil hari dan waktu saat ini menurut WIB */
function bacaWaktuWib() {
    const bagian = new Intl.DateTimeFormat("en-US", {
        timeZone: ZONA_WAKTU,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }).formatToParts(new Date());

    const ambil = (jenis) => bagian.find((b) => b.type === jenis).value;

    const urutanHari = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

    return {
        hari: urutanHari[ambil("weekday")],
        menit: parseInt(ambil("hour"), 10) * 60 + parseInt(ambil("minute"), 10)
    };
}

/* Tulis jam bulat menjadi teks, misalnya 8 menjadi "08.00" */
function formatJam(jam) {
    return String(jam).padStart(2, "0") + ".00";
}

/* Perbarui label Buka/Tutup dan sorot baris hari ini */
function perbaruiStatusBuka() {
    if (!statusBuka) {
        return;
    }

    const { hari, menit } = bacaWaktuWib();
    const sedangBuka = menit >= JAM_BUKA * 60 && menit < JAM_TUTUP * 60;

    statusBuka.hidden = false;
    statusBuka.classList.toggle("is-open", sedangBuka);
    statusBuka.classList.toggle("is-closed", !sedangBuka);

    if (sedangBuka) {
        statusBuka.textContent = "Buka sekarang · tutup " + formatJam(JAM_TUTUP);
    } else if (menit < JAM_BUKA * 60) {
        statusBuka.textContent = "Tutup · buka hari ini " + formatJam(JAM_BUKA);
    } else {
        statusBuka.textContent = "Tutup · buka besok " + formatJam(JAM_BUKA);
    }

    document.querySelectorAll(".hours-list li").forEach((baris) => {
        baris.classList.toggle("today", Number(baris.dataset.hari) === hari);
    });
}

perbaruiStatusBuka();

/* Periksa ulang setiap menit agar label tetap akurat */
setInterval(perbaruiStatusBuka, 60000);
