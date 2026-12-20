const DEFAULT_STEPS = [
  { num: "Шаг 01", title: "Идея и референсы", text: "Вы описываете задачу своими словами или кидаете примеры — я помогаю собрать точное ТЗ." },
  { num: "Шаг 02", title: "Генерация и монтаж", text: "Подбираю нейросети, делаю несколько вариантов кадров, звука или сцен и собираю в единый результат." },
  { num: "Шаг 03", title: "Правки и готовый файл", text: "Докручиваю детали по вашим комментариям и отдаю материалы в высоком качестве." }
];

const DEFAULT_POSTERS = [
  { title: "ИИ-Видео и клипы", image: "" },
  { title: "ИИ-Музыка и песни", image: "" },
  { title: "Нейрофото и арты", image: "" }
];

function esc(str) {
  return (str || "").replace(/"/g, "&quot;");
}

function renderPostersEditor() {
  const box = document.getElementById("postersEditor");
  box.innerHTML = siteData.posters.map((p, i) => `
    <div class="srv-item">
      <span class="srv-num">Постер #${i + 1}</span>
      <label>Подпись снизу</label>
      <input type="text" value="${esc(p.title)}" onchange="siteData.posters[${i}].title = this.value">
      <label>Картинка постера</label>
      <div class="avatar-row">
        ${p.image ? `<img src="${p.image}" class="preview-img">` : ""}
        <input type="file" accept="image/*" onchange="uploadPosterImg(this, ${i})">
      </div>
    </div>
  `).join("");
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
          <input type="text" value="${esc(s.title)}" onchange="siteData.services[${i}].title = this.value">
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
      <input type="text" value="${esc(s.categoryLabel)}" onchange="siteData.services[${i}].categoryLabel = this.value">
      <label>Описание услуги</label>
      <textarea onchange="siteData.services[${i}].description = this.value">${s.description || ""}</textarea>

      <label>1. Обложка / Пример фото</label>
      <div class="avatar-row">
        ${s.image ? `<img src="${s.image}" class="preview-img">` : ""}
        <input type="file" accept="image/*" onchange="uploadServiceImg(this, ${i})">
      </div>

      <div class="row-2" style="margin-top:8px;">
        <div>
          <label>2. Пример видео (.mp4, до 20 МБ)</label>
          <input type="file" accept="video/mp4,video/webm" onchange="uploadServiceMedia(this, ${i}, 'video')">
          ${s.video ? `<div class="media-badge">🎬 Видео прикреплено <button type="button" style="background:none;border:none;color:#fca5a5;cursor:pointer;margin-left:6px;" onclick="siteData.services[${i}].video='';renderServicesEditor()">✕</button></div>` : ""}
        </div>
        <div>
          <label>3. Пример трека (.mp3 / .wav)</label>
          <input type="file" accept="audio/*" onchange="uploadServiceMedia(this, ${i}, 'audio')">
          ${s.audio ? `<div class="media-badge">🎵 Аудио прикреплено <button type="button" style="background:none;border:none;color:#fca5a5;cursor:pointer;margin-left:6px;" onclick="siteData.services[${i}].audio='';renderServicesEditor()">✕</button></div>` : ""}
        </div>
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
          <input type="text" value="${esc(st.num)}" onchange="siteData.steps[${i}].num = this.value">
        </div>
        <div>
          <label>Заголовок шага</label>
          <input type="text" value="${esc(st.title)}" onchange="siteData.steps[${i}].title = this.value">
        </div>
      </div>
      <label>Описание шага</label>
      <textarea onchange="siteData.steps[${i}].text = this.value">${st.text || ""}</textarea>
    </div>
  `).join("");
}
