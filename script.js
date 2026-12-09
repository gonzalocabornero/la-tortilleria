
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

const defaultData = {
  gonzalo: [],
  david: []
};

let data;

try {
  data = JSON.parse(localStorage.getItem("tortilleriaData")) || defaultData;
} catch {
  data = defaultData;
}

function saveData() {
  localStorage.setItem("tortilleriaData", JSON.stringify(data));
}

function eggs(profile) {
  return data[profile].length * 2;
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

function getNextAchievement(profile) {
  const total = eggs(profile);
  return achievements.find(a => a.eggs > total);
}

function updateHome() {
  ["gonzalo", "david"].forEach(profile => {
    const total = eggs(profile);
    const next = getNextAchievement(profile);

    document.getElementById(`eggs-${profile}`).textContent = total;

    const nextText = next ? `${next.eggs} huevos` : "¡Todos conseguidos!";
    document.getElementById(`next-${profile}`).textContent = nextText;

    const previous = [...achievements]
      .reverse()
      .find(a => a.eggs <= total);

    const previousEggs = previous ? previous.eggs : 0;
    const target = next ? next.eggs : 500;

    const progress = next
      ? ((total - previousEggs) / (target - previousEggs)) * 100
      : 100;

    document.getElementById(`bar-${profile}`).style.width =
      `${Math.min(100, Math.max(0, progress))}%`;
  });
}

function registerBreakfast(profile) {
  const today = new Date().toLocaleDateString("en-CA");

  if (data[profile].includes(today)) {
    showToast("¡Ya has registrado el desayuno de hoy! 🥚");
    return;
  }

  const oldEggs = eggs(profile);

  data[profile].push(today);
  data[profile].sort();

  saveData();
  updateHome();

  const newEggs = eggs(profile);

  const unlocked = achievements.filter(a =>
    a.eggs > oldEggs && a.eggs <= newEggs
  );

  if (unlocked.length > 0) {
    unlocked.forEach(a => {
      showToast(`🏆 ¡Logro desbloqueado: ${a.name}!`);
    });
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

function showAchievements(profile) {
  const list = document.getElementById("achievement-list");
  const total = eggs(profile);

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

function showCalendar(profile) {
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

    const completed = data[profile].includes(date);

    html += `
      <div class="calendar-day ${completed ? "completed" : ""}">
        ${day}${completed ? " 🥚" : ""}
      </div>
    `;
  }

  html += "</div></div>";

  content.innerHTML = html;
}

function showStatistics(profile) {
  const content = document.getElementById("statistics-content");
  const total = eggs(profile);
  const days = data[profile].length;

  content.innerHTML = `
    <div class="statistics-box">
      <h3>📊 Tus estadísticas</h3>

      <p class="stat-description">Huevos registrados</p>
      <div class="stat-number">${total} 🥚</div>

      <p class="stat-description">Desayunos registrados</p>
      <div class="stat-number">${days} 🍳</div>

      <p class="stat-description">Logros conseguidos</p>
      <div class="stat-number">
        ${achievements.filter(a => total >= a.eggs).length}/15 🏆
      </div>

      <p class="stat-description">Porcentaje de colección completada</p>
      <div class="progress-bar">
        <div style="width:${
          achievements.filter(a => total >= a.eggs).length / 15 * 100
        }%"></div>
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
  if (!confirm("¿Seguro que quieres borrar TODOS los datos?")) {
    return;
  }

  data = {
    gonzalo: [],
    david: []
  };

  saveData();
  updateHome();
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
showAchievements("gonzalo");
showCalendar("gonzalo");
showStatistics("gonzalo");

