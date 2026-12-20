function switchTab(name, btn) {
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.add("hidden"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("tab-" + name).classList.remove("hidden");
  btn.classList.add("active");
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
    if (!siteData.posters || siteData.posters.length < 3) {
      siteData.posters = JSON.parse(JSON.stringify(DEFAULT_POSTERS));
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
  renderPostersEditor();
  renderServicesEditor();
  renderStepsEditor();
}

async function uploadAvatar(input) {
  if (!input.files[0]) return;
  siteData.avatar = await compressImage(input.files[0], 450, 0.82);
  const img = document.getElementById("avatarPreview");
  img.src = siteData.avatar;
  img.classList.remove("hidden");
}

async function uploadPosterImg(input, idx) {
  if (!input.files[0]) return;
  siteData.posters[idx].image = await compressImage(input.files[0], 700, 0.8);
  renderPostersEditor();
}

async function uploadServiceImg(input, idx) {
  if (!input.files[0]) return;
  siteData.services[idx].image = await compressImage(input.files[0], 700, 0.8);
  renderServicesEditor();
}

async function uploadServiceMedia(input, idx, type) {
  const file = input.files[0];
  if (!file) return;
  const status = document.getElementById("statusMsg");
  status.textContent = "Загрузка файла " + file.name + " в репозиторий...";
  try {
    const url = await uploadMediaToRepo(file);
    if (type === "video") siteData.services[idx].video = url;
    if (type === "audio") siteData.services[idx].audio = url;
    renderServicesEditor();
    status.textContent = "Файл загружен! Нажми «Сохранить изменения на сайт».";
  } catch (err) {
    status.textContent = "Ошибка загрузки: " + err.message;
  }
}

function addService() {
  siteData.services.push({
    title: "Новая услуга",
    category: "video",
    categoryLabel: "ИИ-Видео • от 1 дня",
    image: "",
    video: "",
    audio: "",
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
