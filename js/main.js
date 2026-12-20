const makeCover = (label) => "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://w3.org" width="600" height="400"><rect width="100%" height="100%" fill="#1f1911"/><rect x="16" y="16" width="568" height="368" rx="12" fill="none" stroke="#d4af37" stroke-opacity="0.35"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f3d98b" font-family="Georgia,serif" font-size="24">${label}</text></svg>`
);

let services = [];
const grid = document.getElementById("portfolio-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("modal");

function renderServices(filter = "all") {
  const filtered = filter === "all" ? services : services.filter(item => item.category === filter);
  grid.innerHTML = filtered.map(item => `
    <article class="card" data-index="${services.indexOf(item)}">
      <img class="card__img" src="${item.image || makeCover(item.title)}" alt="${item.title}">
      <div class="card__body">
        <span class="card__cat">${item.categoryLabel}</span>
        <h3 class="card__title">${item.title}</h3>
      </div>
    </article>
  `).join("");
}

async function loadSiteData() {
  try {
    const res = await fetch(`data/site.json?t=${Date.now()}`);
    if (!res.ok) return;
    const data = await res.json();

    document.title = `${data.brand}${data.brandAccent} — ИИ-видео, музыка и фото на заказ`;
    document.querySelector(".logo").innerHTML = `${data.brand}<span>${data.brandAccent}</span>`;
    document.querySelector(".badge").textContent = data.badge;
    document.querySelector(".hero h1").textContent = data.heroTitle;
    document.querySelector(".hero p").textContent = data.heroSubtitle;

    if (data.avatar) {
      document.querySelector(".avatar-box").innerHTML = `<img src="${data.avatar}" alt="Аватар" style="width:100%;height:100%;object-fit:cover;border-radius:15px;">`;
    }

    document.querySelector(".about p").textContent = data.aboutText;
    const stats = document.querySelectorAll(".stat");
    if (stats[0]) {
      stats[0].querySelector("strong").textContent = data.stat1Value;
      stats[0].querySelector("span").textContent = data.stat1Label;
    }
    if (stats[1]) {
      stats[1].querySelector("strong").textContent = data.stat2Value;
      stats[1].querySelector("span").textContent = data.stat2Label;
    }

    const links = document.querySelectorAll(".contacts__links a");
    if (links[0] && data.telegram) links[0].href = data.telegram;
    if (links[1] && data.vk) links[1].href = data.vk;

    services = data.services || [];
    renderServices();
  } catch (e) {
    console.error("Ошибка загрузки данных:", e);
  }
}

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderServices(btn.dataset.filter);
  });
});

grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card || card.classList.contains("card--static")) return;
  const service = services[card.dataset.index];
  document.getElementById("modal-img").src = service.image || makeCover(service.title);
  document.getElementById("modal-cat").textContent = service.categoryLabel;
  document.getElementById("modal-title").textContent = service.title;
  document.getElementById("modal-desc").textContent = service.description;
  modal.classList.add("open");
});

document.getElementById("modal-close").addEventListener("click", () => modal.classList.remove("open"));
document.getElementById("modal-order").addEventListener("click", () => modal.classList.remove("open"));
modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });

loadSiteData();
// Скрытый вход в админку по 5 быстрым кликам по логотипу
let logoClicks = 0;
let logoTimer = null;

document.querySelector(".logo").addEventListener("click", (e) => {
  e.preventDefault();
  logoClicks++;
  clearTimeout(logoTimer);

  if (logoClicks >= 5) {
    logoClicks = 0;
    window.location.href = "admin.html";
    return;
  }

  // Если не успели нажать 5 раз за 2 секунды — счетчик сбрасывается
  logoTimer = setTimeout(() => {
    if (logoClicks === 1) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    logoClicks = 0;
  }, 2000);
});
