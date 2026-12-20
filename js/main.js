const makeCover = (label) => "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://w3.org" width="600" height="400"><rect width="100%" height="100%" fill="#1f1911"/><rect x="16" y="16" width="568" height="368" rx="12" fill="none" stroke="#d4af37" stroke-opacity="0.35"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f3d98b" font-family="Georgia,serif" font-size="24">${label}</text></svg>`
);

const services = [
  {
    title: "Рекламные и имиджевые ИИ-видео",
    category: "video",
    categoryLabel: "ИИ-Видео • от 1 дня",
    image: makeCover("ИИ-Видео / Reels"),
    description: "Динамичные ролики для Reels, Shorts, рекламы и соцсетей. Сюжет, генерация сцен, анимация, монтаж и саунд-дизайн под ключ."
  },
  {
    title: "Треки и песни с ИИ-вокалом",
    category: "music",
    categoryLabel: "ИИ-Музыка • от 1 дня",
    image: makeCover("ИИ-Музыка и Вокал"),
    description: "Создание оригинальных песен, джинглов, фоновой музыки для видео или поздравительных треков по вашему тексту и в нужном жанре."
  },
  {
    title: "Нейрофотосессия и арты",
    category: "photo",
    categoryLabel: "ИИ-Фото • от 1 дня",
    image: makeCover("Нейрофотосессия"),
    description: "Студийные портреты по вашим фото, образы для брендов, обложки для треков и карточек товаров в высоком разрешении."
  },
  {
    title: "Музыкальные клипы под трек",
    category: "video",
    categoryLabel: "ИИ-Видео • от 2 дней",
    image: makeCover("ИИ-Клип"),
    description: "Визуализация вашей песни: атмосфера, липсинк (попадание в губы), смена локаций и единый визуальный стиль."
  },
  {
    title: "Озвучка и аудиоролики",
    category: "music",
    categoryLabel: "ИИ-Музыка • от 1 дня",
    image: makeCover("Озвучка и Звук"),
    description: "Дикторская озвучка для рекламы и видео, подбор атмосферных эффектов и сведение голоса с фоновой музыкой."
  },
  {
    title: "Визуал и обложки для соцсетей",
    category: "photo",
    categoryLabel: "ИИ-Фото • от 1 дня",
    image: makeCover("Обложки и Визуал"),
    description: "Уникальные иллюстрации, баннеры, аватары и оформление постов без использования банальных стоковых картинок."
  }
];

const grid = document.getElementById("portfolio-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("modal");

function renderServices(filter = "all") {
  const filtered = filter === "all"
    ? services
    : services.filter(item => item.category === filter);

  grid.innerHTML = filtered.map(item => `
    <article class="card" data-index="${services.indexOf(item)}">
      <img class="card__img" src="${item.image}" alt="${item.title}">
      <div class="card__body">
        <span class="card__cat">${item.categoryLabel}</span>
        <h3 class="card__title">${item.title}</h3>
      </div>
    </article>
  `).join("");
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
  document.getElementById("modal-img").src = service.image;
  document.getElementById("modal-cat").textContent = service.categoryLabel;
  document.getElementById("modal-title").textContent = service.title;
  document.getElementById("modal-desc").textContent = service.description;
  modal.classList.add("open");
});

document.getElementById("modal-close").addEventListener("click", () => {
  modal.classList.remove("open");
});

document.getElementById("modal-order").addEventListener("click", () => {
  modal.classList.remove("open");
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("open");
});

renderServices();
