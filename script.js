
const achievements = [
  { eggs: 1, name: "Primer desayuno", icon: "🐣" },
  { eggs: 5, name: "Pequeño comienzo", icon: "🥚" },
  { eggs: 10, name: "Diez huevos", icon: "🍳" },
  { eggs: 20, name: "Constancia", icon: "⭐" },
  { eggs: 30, name: "Un mes de huevos", icon: "🌞" },
  { eggs: 50, name: "Medio centenar", icon: "🏅" },
  { eggs: 75, name: "Buen ritmo", icon: "🔥" },
  { eggs: 100, name: "Centenario", icon: "💯" },
  { eggs: 150, name: "Experto en tortillas", icon: "👨‍🍳" },
  { eggs: 200, name: "Doscientos", icon: "🏆" },
  { eggs: 250, name: "Cuarto de millar", icon: "🥇" },
  { eggs: 300, name: "Maestro huevero", icon: "👑" },
  { eggs: 350, name: "Imparable", icon: "🚀" },
  { eggs: 400, name: "Leyenda de la tortilla", icon: "🏆" },
  { eggs: 500, name: "LEYENDA ABSOLUTA", icon: "💎" }
];

const STORAGE_KEY = "tortilleriaPersonalData";

let data;

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  data = Array.isArray(saved) ? saved : [];
} catch {
  data = [];
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function eggs() {
  return data.length * 2;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function getNextAchievement() {
  return achievements.find(a => a.eggs > eggs());
}

function updateHome() {
  const total = eggs();
  const next = getNextAchievement();

  document.getElementById("eggs").textContent = total;
  document.getElementById("next").textContent =
    next ? `${next.eggs} huevos` : "¡Todos conseguidos!";

  const previous = [...achievements]
    .reverse()
    .find(a => a.eggs <= total);

  const previousEggs = previous ? previous.eggs : 0;
  const target = next ? next.eggs : 500;

  const progress = next
    ? ((total - previousEggs) / (target - previousEggs)) * 100
    : 100;

  document.getElementById("bar").style.width =
    `${Math.min(100, Math.max(0, progress))}%`;
}

function registerBreakfast() {
  const today = new Date().toLocaleDateString("en-CA");
  
  if (data.includes(today)) {
    showToast("¡Ya has registrado el desayuno de hoy! 🥚");
    return;
  }

  const oldEggs = eggs();

  data.push(today);
  data.sort();

  saveData();
  updateHome();

  const newEggs = eggs();

  const unlocked = achievements.filter(a =>
    a.eggs > oldEggs && a.eggs <= newEggs
  );

  if (unlocked.length > 0) {
    showToast(`🏆 ¡Logro desbloqueado: ${unlocked.map(a => a.name).join(", ")}!`);
  } else {
    showToast("🍳 ¡Desayuno registrado! +2 huevos");
  }
}

function navigate(page, button) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.remove("active");
  });

  document.getElementById(page).classList.add("active");

  document.querySelectorAll(".nav-button").forEach(b => {
    b.classList.remove("active");
  });

  button.classList.add("active");
}

function showAchievements() {
  const list = document.getElementById("achievement-list");
  const total = eggs();

  list.innerHTML = achievements.map(a => {
    const unlocked = total >= a.eggs;

    return `
      <div class="achievement-card ${unlocked ? "unlocked" : "locked"}">
        <div class="medal">${unlocked ? a.icon : "🔒"}</div>
        <h3>${a.name}</h3>
        <p>${a.eggs} huevos</p>
        <p>${unlocked ? "¡CONSEGUIDO!" : "Bloqueado"}</p>
      </div>
    `;
  }).join("");
}

function showCalendar() {
  const content = document.getElementById("calendar-content");

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay + 6) % 7;

  let html = `
    <div class="calendar-box">
      <h3>${now.toLocaleDateString("es-ES", {
        month: "long",
        year: "numeric"
      })}</h3>
      <div class="calendar-month">
  `;

  ["L", "M", "X", "J", "V", "S", "D"].forEach(day => {
    html += `<div class="calendar-day">${day}</div>`;
  });

  for (let i = 0; i < offset; i++) {
    html += `<div></div>`;
  }

  for (let day = 1; day <= days; day++) {
    const date = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0")
    ].join("-");

    const completed = data.includes(date);

    html += `
      <div class="calendar-day ${completed ? "completed" : ""}">
        ${day}${completed ? " 🥚" : ""}
      </div>
    `;
  }

  html += "</div></div>";
  content.innerHTML = html;
}

function showStatistics() {
  const content = document.getElementById("statistics-content");
  const total = eggs();
  const days = data.length;
  const unlocked = achievements.filter(a => total >= a.eggs).length;

  content.innerHTML = `
    <div class="statistics-box">
      <h3>📊 Tus estadísticas</h3>

      <p class="stat-description">Huevos registrados</p>
      <div class="stat-number">${total} 🥚</div>

      <p class="stat-description">Desayunos registrados</p>
      <div class="stat-number">${days} 🍳</div>

      <p class="stat-description">Logros conseguidos</p>
      <div class="stat-number">${unlocked}/15 🏆</div>

      <p class="stat-description">Porcentaje de colección completada</p>
      <div class="progress-bar">
        <div style="width:${unlocked / 15 * 100}%"></div>
      </div>
    </div>
  `;
}

function exportData() {
  const file = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "mis-datos-tortilleria.json";
  link.click();

  URL.revokeObjectURL(url);
  showToast("📥 Datos exportados");
}

function resetData() {
  if (!confirm("¿Seguro que quieres borrar todos tus datos?")) {
    return;
  }

  data = [];

  saveData();
  updateHome();
  showAchievements();
  showCalendar();
  showStatistics();

  showToast("Datos reiniciados");
  navigate("home", document.querySelector(".nav-button"));
}

function updateDate() {
  document.getElementById("today").textContent =
    new Date().toLocaleDateString("es-ES", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
}

// INICIO

updateDate();
updateHome();
showAchievements();
showCalendar();
showStatistics();
