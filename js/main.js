const projects = [
  {
    title: "Фирменный стиль кофейни",
    category: "branding",
    categoryLabel: "Брендинг",
    image: "https://placehold.co",
    description: "Разработка логотипа, упаковки стаканчиков и носителей фирменного стиля."
  },
  {
    title: "Серия книжных иллюстраций",
    category: "illustration",
    categoryLabel: "Иллюстрации",
    image: "https://placehold.co",
    description: "Атмосферные иллюстрации для обложки и внутренних разворотов издания."
  },
  {
    title: "Лендинг для студии интерьера",
    category: "web",
    categoryLabel: "Веб-дизайн",
    image: "https://placehold.co",
    description: "Минималистичный дизайн сайта с акцентом на фотографии готовых объектов."
  }
];

const grid = document.getElementById("portfolio-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("modal");

function renderProjects(filter = "all") {
  const filtered = filter === "all"
    ? projects
    : projects.filter(item => item.category === filter);

  grid.innerHTML = filtered.map((item, idx) => `
    <article class="card" data-index="${projects.indexOf(item)}">
      <img class="card__img" src="${item.image}" alt="${item.title}" loading="lazy">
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
    renderProjects(btn.dataset.filter);
  });
});

grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const project = projects[card.dataset.index];
  document.getElementById("modal-img").src = project.image;
  document.getElementById("modal-cat").textContent = project.categoryLabel;
  document.getElementById("modal-title").textContent = project.title;
  document.getElementById("modal-desc").textContent = project.description;
  modal.classList.add("open");
});

document.getElementById("modal-close").addEventListener("click", () => {
  modal.classList.remove("open");
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("open");
});

renderProjects();
