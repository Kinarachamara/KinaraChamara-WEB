const STORAGE_KEY = "al2027_progress";
const THEME_KEY = "al2027_theme";
let currentSubjectId = null;

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}
function saveProgress(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function resourceClass(type) {
  if (type === "video") return "video";
  if (type === "pdf") return "pdf";
  if (type === "drive") return "drive";
  if (type === "pending") return "pending";
  return "other";
}
function resourceIcon(type) {
  if (type === "video") return "▶";
  if (type === "pdf") return "📄";
  if (type === "drive") return "📁";
  if (type === "pending") return "⏳";
  return "🔗";
}
function resourceSubText(type) {
  if (type === "video") return "Watch recording";
  if (type === "pdf") return "Open PDF / notes";
  if (type === "drive") return "Open Drive folder";
  if (type === "pending") return "Coming soon";
  return "Open link";
}
function getSubjectProgress(subject) {
  let total = 0, done = 0;
  const progress = loadProgress();
  (subject.cards || []).forEach(card => {
    (card.items || []).forEach(item => {
      total++;
      if (progress[item.id]) done++;
    });
  });
  return { total, done };
}
function hideAllPages() {
  ["homePage", "subjectPage", "itemPage"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("active");
  });
}
function renderHome() {
  const grid = document.getElementById("subjectGrid");
  if (!grid) return;
  if (typeof classData === "undefined" || !classData?.length) {
    grid.innerHTML = `<div class="empty">No classes available. Make sure <code>data.js</code> is loaded.</div>`;
    return;
  }
  grid.innerHTML = classData.map((subject, index) => {
    const { total, done } = getSubjectProgress(subject);
    const pillClass = total > 0 && done === total ? "done" : "";
    const pillText = total === 0 ? "No items" : `${done}/${total} done`;
    const color = subject.color || "#6366f1";
    const icon = subject.icon || "📚";
    return `
      <div class="subject-card" onclick="openSubject(${index})" style="--card-accent:${color}">
        <div class="subject-icon" style="background:${color}22;color:${color}">${icon}</div>
        <h2>${subject.title}</h2>
        <p>${subject.badge || "2027 A/L"}</p>
        <div class="subject-meta">
          <span class="progress-pill ${pillClass}">${pillText}</span>
          <span class="subject-arrow">→</span>
        </div>
      </div>`;
  }).join("");
}
function openSubject(index, fromHash = false) {
  if (typeof classData === "undefined") return;
  const subject = classData[index];
  if (!subject) return;
  currentSubjectId = subject.id;
  hideAllPages();
  const page = document.getElementById("subjectPage");
  if (page) page.classList.add("active");
  const title = document.getElementById("subjectTitle");
  const desc = document.getElementById("subjectDescription");
  if (title) title.innerHTML = `${subject.icon || "📚"} ${subject.title}`;
  if (desc) desc.textContent = `${subject.badge || "2027 A/L"} • Recordings & Resources`;
  renderRecordings(subject);
  if (!fromHash) history.replaceState(null, "", `#${subject.id}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function openSingleItem(subjectId, itemId, fromHash = false) {
  if (typeof classData === "undefined") return;
  const subject = classData.find(s => s.id === subjectId);
  if (!subject) return;
  let item = null;
  (subject.cards || []).forEach(card => {
    (card.items || []).forEach(i => { if (i.id === itemId) item = i; });
  });
  if (!item) return;
  currentSubjectId = subjectId;
  hideAllPages();
  const page = document.getElementById("itemPage");
  if (page) page.classList.add("active");
  const titleEl = document.getElementById("itemPageTitle");
  const descEl = document.getElementById("itemPageDesc");
  if (titleEl) titleEl.textContent = item.title;
  if (descEl) descEl.textContent = `${subject.icon || ""} ${subject.title}`;
  const progress = loadProgress();
  const isDone = !!progress[item.id];
  const accent = subject.color || "#6366f1";
  const resourcesHtml = (item.links || []).map(link => {
    const cls = resourceClass(link.type);
    const icon = resourceIcon(link.type);
    const sub = resourceSubText(link.type);
    if (link.type === "pending") {
      return `<div class="resource ${cls}"><div class="resource-icon">${icon}</div><div class="resource-text"><strong>${link.label}</strong><span>${sub}</span></div></div>`;
    }
    return `<a class="resource ${cls}" href="${link.url}" target="_blank" rel="noopener noreferrer"><div class="resource-icon">${icon}</div><div class="resource-text"><strong>${link.label}</strong><span>${sub}</span></div></a>`;
  }).join("");
  const content = document.getElementById("singleItemContent");
  if (content) {
    content.innerHTML = `
    <div class="single-wrap">
      <div class="single-top ${isDone ? "completed" : ""}" style="--accent-color:${accent}">
        <div class="single-top-inner">
          <div class="single-num">${item.num || "•"}</div>
          <div class="single-meta"><h3>${item.title}</h3><p>${subject.badge || "2027 A/L"}</p></div>
        </div>
      </div>
      <div class="single-resources">${resourcesHtml || `<div class="empty">No resources available.</div>`}</div>
    </div>
    <div class="single-check-row">
      <input type="checkbox" id="singleCheck" ${isDone ? "checked" : ""} onchange="toggleProgress('${item.id}', this)">
      <label for="singleCheck">Mark as completed</label>
    </div>`;
  }
  if (!fromHash) history.replaceState(null, "", `#${subjectId}/${itemId}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function goHome() {
  hideAllPages();
  const home = document.getElementById("homePage");
  if (home) home.classList.add("active");
  currentSubjectId = null;
  history.replaceState(null, "", window.location.pathname + window.location.search);
  renderHome();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function renderRecordings(subject) {
  const container = document.getElementById("recordingList");
  if (!container) return;
  if (subject.id === "FREE-CLASSES") {
    let items = [];
    (subject.cards || []).forEach(card => { if (card.items?.length) items = items.concat(card.items); });
    const icons = ["📘", "🩺", "🛠️", "🎨", "💧", "🚗", "⚡", "💻", "💼", "🔌", "⚛"];
    let cardsHtml = items.map((item, index) => {
      const link = (item.links || []).find(l => l.type !== "pending" && l.url) || (item.links || [])[0];
      const url = link?.url || "#";
      const icon = icons[index % icons.length];
      return `<a class="free-card" href="${url}" target="_blank" rel="noopener noreferrer">
        <span class="free-card-num">${item.num || String(index + 1).padStart(2, "0")}</span>
        <div class="free-card-icon">${icon}</div>
        <h3>${item.title}</h3>
        <div class="free-card-meta"><span class="play">▶</span><span>Free Class</span></div>
      </a>`;
    }).join("");
    container.innerHTML = `
      <div class="free-header-banner">
        <div class="banner-icon">🆓</div>
        <div><h3>Free Classes for all A/L tech subjects</h3><p>Click any card to open the free playlist / recording</p></div>
      </div>
      <div class="free-dashboard">${cardsHtml || `<div class="empty">No free classes available.</div>`}</div>`;
    return;
  }
  const progress = loadProgress();
  let html = "";
  (subject.cards || []).forEach(card => {
    if (!card.items?.length) return;
    card.items.forEach((item, index) => {
      const done = progress[item.id] ? "completed" : "";
      const resources = (item.links || []).map(link => {
        const cls = resourceClass(link.type);
        const icon = resourceIcon(link.type);
        const sub = resourceSubText(link.type);
        if (link.type === "pending") {
          return `<div class="resource ${cls}"><div class="resource-icon">${icon}</div><div class="resource-text"><strong>${link.label}</strong><span>${sub}</span></div></div>`;
        }
        return `<a class="resource ${cls}" href="${link.url}" target="_blank" rel="noopener noreferrer"><div class="resource-icon">${icon}</div><div class="resource-text"><strong>${link.label}</strong><span>${sub}</span></div></a>`;
      }).join("");
      html += `
        <div class="recording ${done}" data-id="${item.id}">
          <div class="recording-main" onclick="toggleRecording(this)">
            <div class="recording-number">${item.num || String(index + 1).padStart(2, "0")}</div>
            <div class="recording-info">
              <h3>${item.title}</h3>
              <p>${(item.links?.length) ? "Tap to view resources" : "No resources yet"}</p>
            </div>
            <div class="progress-row">
              <input type="checkbox" class="progress-check" ${done ? "checked" : ""} onclick="event.stopPropagation()" onchange="toggleProgress('${item.id}', this)">
              <span class="chevron">›</span>
            </div>
          </div>
          <div class="resources">${resources || `<div class="empty">No resources available.</div>`}</div>
        </div>`;
    });
  });
  container.innerHTML = html || `<div class="empty">No recordings available.</div>`;
}
function toggleRecording(el) {
  el.closest(".recording").classList.toggle("open");
}
function toggleProgress(id, checkbox) {
  const progress = loadProgress();
  if (checkbox.checked) progress[id] = true;
  else delete progress[id];
  saveProgress(progress);
  const rec = document.querySelector(`.recording[data-id="${id}"]`);
  if (rec) rec.classList.toggle("completed", checkbox.checked);
  const singleTop = document.querySelector(".single-top");
  if (singleTop) singleTop.classList.toggle("completed", checkbox.checked);
}
function handleHash() {
  const hash = window.location.hash.slice(1);
  if (!hash || typeof classData === "undefined") { goHome(); return; }
  const [subjectId, itemId] = hash.split("/");
  const index = classData.findIndex(s => s.id === subjectId);
  if (index === -1) { goHome(); return; }
  if (itemId) openSingleItem(subjectId, itemId, true);
  else openSubject(index, true);
}

/* Theme is handled by js/theme.js (shared with portfolio).
   Keep these only as fallback if theme.js is missing. */
function toggleTheme() {
  if (typeof window.toggleTheme === "function" && window.toggleTheme !== toggleTheme) {
    return window.toggleTheme();
  }
  const html = document.documentElement;
  const current = html.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", next === "dark" ? "dark" : "");
  localStorage.setItem(THEME_KEY, next);
  document.querySelectorAll(".theme-btn, .theme-toggle").forEach((btn) => {
    btn.textContent = next === "dark" ? "☀️" : "🌙";
  });
}
function initThemeFallback() {
  if (document.documentElement.hasAttribute("data-theme") || localStorage.getItem(THEME_KEY)) return;
  const saved = localStorage.getItem(THEME_KEY) || "dark";
  document.documentElement.setAttribute("data-theme", saved === "dark" ? "dark" : "");
  document.querySelectorAll(".theme-btn, .theme-toggle").forEach((btn) => {
    btn.textContent = saved === "dark" ? "☀️" : "🌙";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initThemeFallback();
  if (typeof classData === "undefined") {
    const grid = document.getElementById("subjectGrid");
    if (grid) grid.innerHTML = `<div class="empty">data.js not loaded. Please add your data.js file next to free-class.html.</div>`;
    return;
  }
  renderHome();
  handleHash();
});
window.addEventListener("hashchange", handleHash);
