const REPO = "baberilia000-eng" + "/" + "-portfolio-site";
const FILE_PATH = "data/site.json";
const TOKEN_KEY = "gh_admin_token";
const API_BASE = "https:" + "/" + "/" + "api" + "." + "github" + "." + "com" + "/repos/" + REPO + "/contents/" + FILE_PATH;

let siteData = null;
let fileSha = null;

const DEFAULT_STEPS = [
  { num: "Шаг 01", title: "Идея и референсы", text: "Вы описываете задачу своими словами или кидаете примеры — я помогаю собрать точное ТЗ." },
  { num: "Шаг 02", title: "Генерация и монтаж", text: "Подбираю нейросети, делаю несколько вариантов кадров, звука или сцен и собираю в единый результат." },
  { num: "Шаг 03", title: "Правки и готовый файл", text: "Докручиваю детали по вашим комментариям и отдаю материалы в высоком качестве." }
];

function switchTab(name, btn) {
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.add("hidden"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("tab-" + name).classList.remove("hidden");
  btn.classList.add("active");
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

async function saveToken() {
  const val = document.getElementById("tokenInput").value.trim();
  if (!val) return;
  localStorage.setItem(TOKEN_KEY, val);
  await initAdmin();
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  location.reload();
}

function b64EncodeUnicode(str) {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode("0x" + p1)));
}

function b64DecodeUnicode(str) {
  return decodeURIComponent(atob(str).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
}

async function initAdmin() {
  const token = getToken();
  if (!token) return;

  const status = document.getElementById("authStatus");
  status.textContent = "Проверка токена и загрузка данных...";

  try {
    const res = await fetch(API_BASE + "?t=" + Date.now(), {
      headers: { Authorization: "token " + token, Accept: "application/vnd.github.v3+json" }
    });
    if (!res.ok) throw new Error("Неверный токен или не найден файл data/site.json");

    const json = await res.json();
    fileSha = json.sha;
    siteData = JSON.parse(b64DecodeUnicode(json.content.replace(/\n/g, "")));
    if (!siteData.steps || !siteData.steps.length) {
      siteData.steps = JSON.parse(JSON.stringify(DEFAULT_STEPS));
    }

    document.getElementById("authBox").classList.add("hidden");
    document.getElementById("adminBox").classList.remove("hidden");
    document.getElementById("saveBar").classList.remove("hidden");
    document.getElementById("logoutBtn").classList.remove("hidden");
    fillForm();
  } catch (err) {
    status.textContent = "Ошибка: " + err.message;
    localStorage.removeItem(TOKEN_KEY);
  }
}

function fillForm() {
  document.getElementById("fBrand").value = siteData.brand || "";
  document.getElementById("fBrandAccent").value = siteData.brandAccent || "";
  document.getElementById("fBadge").value = siteData.badge || "";
  document.getElementById("fHeroTitle").value = siteData.heroTitle || "";
  document.getElementById("fHeroSubtitle").value = siteData.heroSubtitle || "";
  document.getElementById("fAboutText").value = siteData.aboutText || "";
  document.getElementById("fStat1Val").value = siteData.stat1Value || "";
  document.getElementById("fStat1Lab").value = siteData.stat1Label || "";
  document.getElementById("fStat2Val").value = siteData.stat2Value || "";
  document.getElementById("fStat2Lab").value = siteData.stat2Label || "";
  document.getElementById("fTelegram").value = siteData.telegram || "";
  document.getElementById("fVk").value = siteData.vk || "";

  if (siteData.avatar) {
    const img = document.getElementById("avatarPreview");
    img.src = siteData.avatar;
    img.classList.remove("hidden");
  }
  renderServicesEditor();
  renderStepsEditor();
}

function compressImage(file, maxWidth = 600, quality = 0.78) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadAvatar(input) {
  if (!input.files[0]) return;
  siteData.avatar = await compressImage(input.files[0], 450, 0.8);
  const img = document.getElementById("avatarPreview");
  img.src = siteData.avatar;
  img.classList.remove("hidden");
}

async function uploadServiceImg(input, idx) {
  if (!input.files[0]) return;
  siteData.services[idx].image = await compressImage(input.files[0], 650, 0.78);
  renderServicesEditor();
}

function renderServicesEditor() {
  const box = document.getElementById("servicesEditor");
  box.innerHTML = siteData.services.map((s, i) => `
    <div class="srv-item">
      <div class="srv-head">
        <span class="srv-num">Услуга #${i + 1}</span>
        <button type="button" class="btn btn--danger" onclick="removeService(${i})">Удалить</button>
      </div>
      <div class="row-2">
        <div>
          <label>Название услуги</label>
          <input type="text" value="${s.title.replace(/"/g, "&quot;")}" onchange="siteData.services[${i}].title = this.value">
        </div>
        <div>
          <label>Раздел фильтра</label>
          <select onchange="siteData.services[${i}].category = this.value">
            <option value="video" ${s.category === "video" ? "selected" : ""}>ИИ-Видео</option>
            <option value="music" ${s.category === "music" ? "selected" : ""}>ИИ-Музыка</option>
            <option value="photo" ${s.category === "photo" ? "selected" : ""}>ИИ-Фото</option>
          </select>
        </div>
      </div>
      <label>Метка (срок / цена, например: ИИ-Видео • от 1500 ₽)</label>
      <input type="text" value="${s.categoryLabel.replace(/"/g, "&quot;")}" onchange="siteData.services[${i}].categoryLabel = this.value">
      <label>Описание услуги</label>
      <textarea onchange="siteData.services[${i}].description = this.value">${s.description}</textarea>
      <label>Обложка / Пример работы</label>
      <div class="avatar-row">
        ${s.image ? `<img src="${s.image}" class="preview-img">` : ""}
        <input type="file" accept="image/*" onchange="uploadServiceImg(this, ${i})">
      </div>
    </div>
  `).join("");
}

function renderStepsEditor() {
  const box = document.getElementById("stepsEditor");
  box.innerHTML = siteData.steps.map((st, i) => `
    <div class="srv-item">
      <div class="row-2">
        <div>
          <label>Метка шага</label>
          <input type="text" value="${st.num.replace(/"/g, "&quot;")}" onchange="siteData.steps[${i}].num = this.value">
        </div>
        <div>
          <label>Заголовок шага</label>
          <input type="text" value="${st.title.replace(/"/g, "&quot;")}" onchange="siteData.steps[${i}].title = this.value">
        </div>
      </div>
      <label>Описание шага</label>
      <textarea onchange="siteData.steps[${i}].text = this.value">${st.text}</textarea>
    </div>
  `).join("");
}

function addService() {
  siteData.services.push({
    title: "Новая услуга",
    category: "video",
    categoryLabel: "ИИ-Видео • от 1 дня",
    image: "",
    description: "Описание услуги и что входит в результат."
  });
  renderServicesEditor();
}

function removeService(idx) {
  siteData.services.splice(idx, 1);
  renderServicesEditor();
}

async function saveSiteData() {
  const btn = document.getElementById("saveBtn");
  const status = document.getElementById("statusMsg");
  btn.disabled = true;
  status.textContent = "Сохранение на GitHub...";

  siteData.brand = document.getElementById("fBrand").value.trim();
  siteData.brandAccent = document.getElementById("fBrandAccent").value.trim();
  siteData.badge = document.getElementById("fBadge").value.trim();
  siteData.heroTitle = document.getElementById("fHeroTitle").value.trim();
  siteData.heroSubtitle = document.getElementById("fHeroSubtitle").value.trim();
  siteData.aboutText = document.getElementById("fAboutText").value.trim();
  siteData.stat1Value = document.getElementById("fStat1Val").value.trim();
  siteData.stat1Label = document.getElementById("fStat1Lab").value.trim();
  siteData.stat2Value = document.getElementById("fStat2Val").value.trim();
  siteData.stat2Label = document.getElementById("fStat2Lab").value.trim();
  siteData.telegram = document.getElementById("fTelegram").value.trim();
  siteData.vk = document.getElementById("fVk").value.trim();

  try {
    const content = b64EncodeUnicode(JSON.stringify(siteData, null, 2));
    const res = await fetch(API_BASE, {
      method: "PUT",
      headers: {
        Authorization: "token " + getToken(),
        Accept: "application/vnd.github.v3+json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: "Обновление контента через админку",
        content,
        sha: fileSha
      })
    });
    if (!res.ok) throw new Error("Не удалось сохранить изменения");
    const updated = await res.json();
    fileSha = updated.content.sha;
    status.textContent = "Готово! Обновится на сайте через 1 минуту.";
  } catch (err) {
    status.textContent = "Ошибка: " + err.message;
  } finally {
    btn.disabled = false;
  }
}

initAdmin();
