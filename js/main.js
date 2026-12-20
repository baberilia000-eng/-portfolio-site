const SVG_NS = "http:" + "/" + "/" + "www" + "." + "w3" + "." + "org" + "/2000/svg";

const makeCover = (label) => "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="' + SVG_NS + '" width="600" height="400">' +
  '<rect width="100%" height="100%" fill="#1f1911"/>' +
  '<rect x="16" y="16" width="568" height="368" rx="12" fill="none" stroke="#d4af37" stroke-opacity="0.35"/>' +
  '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f3d98b" font-family="Georgia,serif" font-size="24">' + label + '</text>' +
  '</svg>'
);

// Заполняем заглушки для 3 постеров сразу при загрузке
["ИИ-Видео", "ИИ-Музыка", "ИИ-Фото"].forEach((label, i) => {
  const img = document.getElementById("poster-img-" + i);
  if (img && !img.src) img.src = makeCover(label);
});

let services = [];
const grid = document.getElementById("portfolio-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("modal");

// Открытие и закрытие сайдбара
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("sidebar-overlay");
const burgerBtn = document.getElementById("burger-btn");
const closeSideBtn = document.getElementById("close-side-btn");

function setSidebar(open) {
  if (!sidebar || !overlay) return;
  sidebar.classList.toggle("open", open);
  overlay.classList.toggle("open", open);
}

burgerBtn?.addEventListener("click", () => setSidebar(true));
closeSideBtn?.addEventListener("click", () => setSidebar(false));
overlay?.addEventListener("click", () => setSidebar(false));

function applyFilter(filterName) {
  filterBtns.forEach(b => {
    b.classList.toggle("active", b.dataset.filter === filterName);
  });
  renderServices(filterName);
}

// Переключение разделов
function openTab(tabName, filterName = null) {
  document.querySelectorAll(".tab-section").forEach(sec => sec.classList.remove("active"));
  const target = document.getElementById("sec-" + tabName);
  if (target) target.classList.add("active");

  document.querySelectorAll(".side-link").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  if (tabName === "services") {
    applyFilter(filterName || "all");
  }

  setSidebar(false);
  window.scrollTo({ top: 0 });
}

document.querySelectorAll("[data-tab]").forEach(el => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    const filterName = el.dataset.openFilter || null;
    openTab(el.dataset.tab, filterName);
  });
});

// Скрытый вход в админку по 5 быстрым кликам по логотипу
let logoClicks = 0;
let logoTimer = null;

document.querySelectorAll(".logo").forEach(logoEl => {
  logoEl.addEventListener("click", (e) => {
    e.preventDefault();
    logoClicks++;
    clearTimeout(logoTimer);

    if (logoClicks >= 5) {
      logoClicks = 0;
      const base = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, "/");
      window.location.href = base + "admin.html";
      return;
    }

    logoTimer = setTimeout(() => {
      if (logoClicks === 1) {
        openTab("hero");
      }
      logoClicks = 0;
    }, 2000);
  });
});

function renderServices(filter = "all") {
  if (!grid) return;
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
    const dataUrl = "./data/site.json" + "?t=" + Date.now();
    const res = await fetch(dataUrl);
    if (!res.ok) return;
    const data = await res.json();

    document.title = data.brand + data.brandAccent + " — ИИ-видео, музыка и фото на заказ";
    document.querySelectorAll(".logo").forEach(el => {
      el.innerHTML = data.brand + "<span>" + data.brandAccent + "</span>";
    });

    const badge = document.querySelector(".badge");
    if (badge) badge.textContent = data.badge;

    const h1 = document.querySelector(".hero h1");
    if (h1) h1.textContent = data.heroTitle;

    const heroP = document.querySelector(".hero p");
    if (heroP) heroP.textContent = data.heroSubtitle;

    if (data.avatar) {
      const avatarBox = document.querySelector(".avatar-box");
      if (avatarBox) {
        avatarBox.innerHTML = '<img src="' + data.avatar + '" alt="Аватар" style="width:100%;height:100%;object-fit:cover;border-radius:15px;">';
      }
    }

    // Постеры на главном экране из админки
    if (data.posters && data.posters.length) {
      data.posters.forEach((p, i) => {
        const img = document.getElementById("poster-img-" + i);
        const title = document.getElementById("poster-title-" + i);
        if (title && p.title) title.textContent = p.title;
        if (img) img.src = p.image || makeCover(p.title || "Категория");
      });
    }

    const aboutP = document.querySelector(".about p");
    if (aboutP) aboutP.textContent = data.aboutText;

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

    const sideTg = document.getElementById("side-tg");
    const sideVk = document.getElementById("side-vk");
    if (sideTg && data.telegram) sideTg.href = data.telegram;
    if (sideVk && data.vk) sideVk.href = data.vk;

    if (data.steps && data.steps.length) {
      const stepCards = document.querySelectorAll("#sec-steps .card");
      data.steps.forEach((st, i) => {
        if (!stepCards[i]) return;
        stepCards[i].querySelector(".card__cat").textContent = st.num;
        stepCards[i].querySelector(".card__title").textContent = st.title;
        stepCards[i].querySelector(".card__text").textContent = st.text;
      });
    }

    services = data.services || [];
    renderServices();
  } catch (e) {
    console.error("Ошибка загрузки данных:", e);
  }
}

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
});

if (grid) {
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
}

document.getElementById("modal-close")?.addEventListener("click", () => modal.classList.remove("open"));
document.getElementById("modal-order")?.addEventListener("click", () => {
  modal.classList.remove("open");
  openTab("contacts");
});
modal?.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });

loadSiteData();
