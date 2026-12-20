const REPO = "baberilia000-eng" + "/" + "-portfolio-site";
const FILE_PATH = "data/site.json";
const TOKEN_KEY = "gh_admin_token";
const API_ROOT = "https:" + "/" + "/" + "api" + "." + "github" + "." + "com" + "/repos/" + REPO + "/contents/";
const API_BASE = API_ROOT + FILE_PATH;

let siteData = null;
let fileSha = null;

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

function b64EncodeUnicode(str) {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode("0x" + p1)));
}

function b64DecodeUnicode(str) {
  return decodeURIComponent(atob(str).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
}

function compressImage(file, maxWidth = 650, quality = 0.8) {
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

function uploadMediaToRepo(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 20 * 1024 * 1024) {
      reject(new Error("Файл больше 20 МБ — сожми видео перед загрузкой"));
      return;
    }
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const base64 = e.target.result.split(",")[1];
        const ext = (file.name.split(".").pop() || "bin").toLowerCase();
        const path = "media/" + Date.now() + "." + ext;
        const res = await fetch(API_ROOT + path, {
          method: "PUT",
          headers: {
            Authorization: "token " + getToken(),
            Accept: "application/vnd.github.v3+json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: "Загрузка медиафайла через админку",
            content: base64
          })
        });
        if (!res.ok) throw new Error("Не удалось загрузить файл в репозиторий");
        resolve("./" + path);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsDataURL(file);
  });
}
