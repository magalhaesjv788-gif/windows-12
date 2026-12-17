const apps = [
  { id: "explorer", name: "Explorador", icon: "📁", title: "Explorador de arquivos" },
  { id: "browser", name: "Navegador", icon: "🌐", title: "Navegador" },
  { id: "notes", name: "Bloco de notas", icon: "📝", title: "Bloco de notas" },
  { id: "calculator", name: "Calculadora", icon: "🧮", title: "Calculadora" },
  { id: "settings", name: "Configurações", icon: "⚙️", title: "Configurações" },
];

const layer = document.querySelector("#windows-layer");
const startMenu = document.querySelector("#start-menu");
const quickPanel = document.querySelector("#quick-panel");
const toast = document.querySelector("#toast");
let zIndex = 2;
let toastTimer;

const appContent = {
  explorer: `<div class="explorer-toolbar"><span class="crumbs">⌂ &nbsp; Este computador &nbsp;›&nbsp; Início</span></div><div class="explorer-body"><aside class="explorer-sidebar"><button class="selected" data-folder="Início">⌂ &nbsp; Início</button><button data-folder="Imagens">🖼 &nbsp; Imagens</button><button data-folder="Música">🎵 &nbsp; Música</button><button data-folder="Downloads">⬇ &nbsp; Downloads</button><button data-folder="Documentos">📄 &nbsp; Documentos</button></aside><div class="file-grid"></div></div>`,
  browser: `<div class="browser-content"><form class="browser-bar" id="browser-form"><input id="browser-address" type="text" placeholder="Pesquise na web ou digite um endereço" aria-label="Endereço ou pesquisa" /><button type="submit">Ir</button></form><div class="browser-home"><span class="browser-logo">🌐</span><h2>O que vamos descobrir?</h2><p>Pesquise na web ou abra um dos seus sites favoritos em uma nova aba.</p><div class="web-links"><button data-url="https://www.wikipedia.org">Wikipedia</button><button data-url="https://www.youtube.com">YouTube</button><button data-url="https://github.com">GitHub</button></div></div></div>`,
  notes: `<textarea class="notes-area" id="notes-area" placeholder="Comece a escrever... Suas anotações ficam salvas neste navegador."></textarea>`,
  calculator: `<div class="calc"><input class="calc-display" id="calc-display" value="0" readonly aria-label="Visor da calculadora" /><div class="calc-grid">${["C","⌫","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","±","0",".","="].map((key) => `<button class="${["÷","×","−","+","="].includes(key) ? "operator " : ""}${key === "=" ? "equals" : ""}" data-calc="${key}">${key}</button>`).join("")}</div></div>`,
  settings: `<div class="settings-content"><h2>Personalização</h2><p>Ajuste a experiência deste desktop.</p><label class="setting-row">Modo escuro <input type="checkbox" id="dark-setting" checked /></label><label class="setting-row">Reduzir animações <input type="checkbox" id="motion-setting" /></label><div class="setting-row"><span>Sobre este projeto</span><span>Desktop Web 1.0</span></div></div>`,
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function focusWindow(win) {
  document.querySelectorAll(".window").forEach((item) => item.classList.remove("active"));
  win.classList.add("active");
  win.style.zIndex = String(++zIndex);
}

function openApp(id) {
  startMenu.hidden = true;
  quickPanel.hidden = true;
  let win = document.querySelector(`.window[data-app="${id}"]`);
  if (win) {
    win.hidden = false;
    focusWindow(win);
    return;
  }
  const app = apps.find((item) => item.id === id);
  if (!app) return;
  win = document.createElement("section");
  win.className = "window active";
  win.dataset.app = id;
  win.setAttribute("role", "dialog");
  win.setAttribute("aria-label", app.title);
  win.style.zIndex = String(++zIndex);
  win.innerHTML = `<header class="window-titlebar"><div class="window-title"><span>${app.icon}</span>${app.title}</div><div class="window-controls"><button data-window-action="minimize" aria-label="Minimizar">—</button><button data-window-action="maximize" aria-label="Maximizar">□</button><button class="close-window" data-window-action="close" aria-label="Fechar">×</button></div></header><div class="window-content">${appContent[id]}</div>`;
  layer.append(win);
  setupWindow(win);
  if (id === "explorer") setupExplorer(win);
  if (id === "notes") {
    const notes = win.querySelector("#notes-area");
    notes.value = localStorage.getItem("windows12-notes") || "";
    notes.addEventListener("input", () => localStorage.setItem("windows12-notes", notes.value));
  }
  if (id === "browser") setupBrowser(win);
  if (id === "calculator") setupCalculator(win);
  if (id === "settings") setupSettings(win);
}

function setupExplorer(win) {
  const folders = {
    "Início": [["📁", "Documentos"], ["🖼️", "Imagens"], ["🎵", "Música"], ["⬇️", "Downloads"], ["🎬", "Vídeos"]],
    "Documentos": [["📝", "Notas.txt"], ["📁", "Projetos"], ["📄", "Leitura.pdf"]],
    "Imagens": [["🌄", "Paisagem.png"], ["📷", "Férias"], ["🎨", "Arte.png"]],
    "Música": [["🎧", "Favoritas"], ["🎵", "Playlist.m3u"]],
    "Downloads": [["📦", "Pacote.zip"], ["📄", "Manual.pdf"]],
    "Vídeos": [["🎞️", "Apresentação.mp4"], ["🎬", "Clipes"]],
  };
  const grid = win.querySelector(".file-grid");
  const crumbs = win.querySelector(".crumbs");
  const showFolder = (name) => {
    const entries = folders[name] || [];
    crumbs.textContent = `⌂  Este computador  ›  ${name}`;
    grid.innerHTML = entries.map(([icon, label]) => `<button class="file-card" data-folder="${label}"><span>${icon}</span><small>${label}</small></button>`).join("");
    win.querySelectorAll(".explorer-sidebar button").forEach((button) => button.classList.toggle("selected", button.dataset.folder === name));
  };
  win.querySelector(".explorer-sidebar").addEventListener("click", (event) => {
    const button = event.target.closest("[data-folder]");
    if (button) showFolder(button.dataset.folder);
  });
  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".file-card");
    if (!button) return;
    const name = button.dataset.folder;
    if (folders[name]) showFolder(name);
    else showToast(`Arquivo de demonstração: ${name}`);
  });
  showFolder("Início");
}

function setupWindow(win) {
  const bar = win.querySelector(".window-titlebar");
  bar.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".window-controls")) return;
    focusWindow(win);
    if (win.dataset.maximized === "true") return;
    const rect = win.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    bar.setPointerCapture(event.pointerId);
    const move = (moveEvent) => {
      const x = Math.max(0, Math.min(window.innerWidth - 80, moveEvent.clientX - offsetX));
      const y = Math.max(0, Math.min(window.innerHeight - 80, moveEvent.clientY - offsetY));
      win.style.left = `${x}px`;
      win.style.top = `${y}px`;
      win.style.transform = "none";
    };
    const end = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", end);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", end, { once: true });
  });
  win.addEventListener("pointerdown", () => focusWindow(win));
  win.querySelectorAll("[data-window-action]").forEach((button) => button.addEventListener("click", () => {
    const action = button.dataset.windowAction;
    if (action === "close") win.remove();
    if (action === "minimize") win.hidden = true;
    if (action === "maximize") {
      const maximized = win.dataset.maximized === "true";
      win.dataset.maximized = String(!maximized);
      win.classList.toggle("maximized", !maximized);
      Object.assign(win.style, !maximized
        ? { inset: "8px", width: "auto", height: "auto", left: "8px", top: "8px", transform: "none" }
        : { inset: "auto", width: "", height: "", left: "50%", top: "50%", transform: "translate(-50%,-50%)" });
    }
  }));
}

function setupBrowser(win) {
  const form = win.querySelector("#browser-form");
  const address = win.querySelector("#browser-address");
  const navigate = (raw) => {
    const input = raw.trim();
    if (!input) return;
    const url = /^https?:\/\//i.test(input)
      ? input
      : input.includes(".") && !input.includes(" ")
        ? `https://${input}`
        : `https://www.google.com/search?q=${encodeURIComponent(input)}`;
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Endereço inválido");
      window.open(parsed.href, "_blank", "noopener,noreferrer");
    } catch {
      showToast("Não foi possível abrir esse endereço.");
    }
  };
  form.addEventListener("submit", (event) => { event.preventDefault(); navigate(address.value); });
  win.querySelectorAll("[data-url]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.url)));
}

function setupCalculator(win) {
  const display = win.querySelector("#calc-display");
  let current = "0";
  let stored = null;
  let operation = null;
  let replace = false;
  const render = () => { display.value = current; };
  const calculate = () => {
    if (stored === null || !operation) return;
    const a = Number(stored);
    const b = Number(current);
    const result = { "+": a + b, "−": a - b, "×": a * b, "÷": b === 0 ? NaN : a / b }[operation];
    current = Number.isFinite(result) ? String(Number(result.toPrecision(10))) : "Erro";
    stored = null;
    operation = null;
    replace = true;
  };
  win.querySelector(".calc-grid").addEventListener("click", (event) => {
    const key = event.target.closest("[data-calc]")?.dataset.calc;
    if (!key) return;
    if (key === "C") { current = "0"; stored = null; operation = null; }
    else if (key === "⌫") current = current.length > 1 ? current.slice(0, -1) : "0";
    else if (key === "±") current = String(Number(current) * -1);
    else if (key === "%") current = String(Number(current) / 100);
    else if (["+", "−", "×", "÷"].includes(key)) {
      if (operation && !replace) calculate();
      stored = current;
      operation = key;
      replace = true;
    } else if (key === "=") calculate();
    else if (key === ".") {
      if (replace) current = "0";
      if (!current.includes(".")) current += ".";
      replace = false;
    } else {
      if (replace || current === "0" || current === "Erro") current = key;
      else if (current.length < 14) current += key;
      replace = false;
    }
    render();
  });
}

function setupSettings(win) {
  win.querySelector("#dark-setting").addEventListener("change", (event) => {
    document.querySelector(".desktop").classList.toggle("light-mode", !event.target.checked);
  });
  win.querySelector("#motion-setting").addEventListener("change", (event) => {
    document.documentElement.classList.toggle("reduce-motion", event.target.checked);
    showToast(event.target.checked ? "Animações reduzidas." : "Animações ativadas.");
  });
}

document.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-open]");
  if (opener) openApp(opener.dataset.open);
});

document.querySelector("#start-button").addEventListener("click", () => {
  startMenu.hidden = !startMenu.hidden;
  quickPanel.hidden = true;
  if (!startMenu.hidden) document.querySelector("#app-search").focus();
});
document.querySelector("#quick-button").addEventListener("click", () => {
  quickPanel.hidden = !quickPanel.hidden;
  startMenu.hidden = true;
  document.querySelector("#quick-date").textContent = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(new Date());
});
document.querySelectorAll("[data-close-panel]").forEach((button) => button.addEventListener("click", () => { quickPanel.hidden = true; }));
document.querySelector("#app-search").addEventListener("input", (event) => renderPinned(event.target.value));
document.querySelector("#power-button").addEventListener("click", () => showToast("Este desktop web continua aberto no navegador."));
document.querySelector("#weather-button").addEventListener("click", () => showToast("Clima de demonstração: 24°, ensolarado."));
document.querySelector("#clock-button").addEventListener("click", () => { quickPanel.hidden = false; startMenu.hidden = true; });
document.querySelectorAll(".quick-toggle").forEach((button) => button.addEventListener("click", () => button.classList.toggle("active")));
document.querySelector("#theme-toggle").addEventListener("click", () => document.querySelector(".desktop").classList.toggle("light-mode"));
document.querySelector("#brightness-slider").addEventListener("input", (event) => {
  document.querySelector(".desktop").style.filter = `brightness(${event.target.value / 100})`;
});
document.querySelector("#focus-toggle").addEventListener("click", () => document.querySelector(".desktop").classList.toggle("focus-mode"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { startMenu.hidden = true; quickPanel.hidden = true; }
  if (event.key === "Meta" || (event.ctrlKey && event.key === "Escape")) {
    startMenu.hidden = !startMenu.hidden;
    quickPanel.hidden = true;
  }
});

function renderPinned(query = "") {
  const items = apps.filter((app) => app.name.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR")));
  document.querySelector("#pinned-apps").innerHTML = items.map((app) => `<button class="pinned-app" data-open="${app.id}"><span>${app.icon}</span><small>${app.name}</small></button>`).join("");
}
renderPinned();

function updateClock() {
  const now = new Date();
  document.querySelector("#clock-time").textContent = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(now);
  document.querySelector("#clock-date").textContent = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(now);
}
updateClock();
setInterval(updateClock, 15000);
