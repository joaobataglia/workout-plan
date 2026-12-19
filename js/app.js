// Lógica da ficha: abas, séries do dia, carga e histórico por exercício, timer de descanso e tela ligada

const store = {
  get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

const today = () => new Date().toLocaleDateString("sv"); // YYYY-MM-DD no fuso local
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Item do treino: ex é um ID ou uma lista de variações. A variação escolhida fica salva por treino/posição.
let pick = store.get("pick", {});
for (const [k, d] of Object.entries(D)) d.items = d.items.filter(it => {
  if (it.sec) return true;
  const ids = [].concat(it.ex), bad = ids.filter(id => !EX[id]);
  if (bad.length) console.error(`Treino ${k}: ${bad.join(", ")} não existe em exercises.js`);
  it.options = ids.filter(id => EX[id]);
  it.slot = k + ":" + it.options[0];
  return it.options.length > 0;
});
// Item + exercício do catálogo = o que a tela usa (id = ID do catálogo da variação atual)
function resolve(it) {
  if (it.sec) return it;
  const id = it.options.includes(pick[it.slot]) ? pick[it.slot] : it.options[0];
  return { ...EX[id], ...it, id };
}

// IDs que viraram outro ID: carga e histórico salvos (e backups importados) passam para o novo
const RENAMED = { "supino-reto": "supino-reto-maquina", "crucifixo-peito": "crucifixo-peck-deck" };
// Junta dois históricos de um exercício; no mesmo dia vale o de b
function mergeHist(a = [], b = []) {
  const byDate = new Map(a.map(h => [h.date, h]));
  for (const h of b) if (h && h.date) byDate.set(h.date, h);
  return [...byDate.values()].sort((x, y) => x.date.localeCompare(y.date));
}
function renameIds(kg, hist) {
  for (const [from, to] of Object.entries(RENAMED)) {
    if (kg[from] !== undefined) { if (!kg[to]) kg[to] = kg[from]; delete kg[from]; }
    if (hist[from]) { hist[to] = mergeHist(hist[from], hist[to]); delete hist[from]; }
  }
}

// ---- Migração única: carga antiga era salva por "treino:nome-do-exercicio" ----
const OLD_IDS = {
  "panturrilha-no-leg-press": "panturrilha-leg-press", "roda-abdominal-ab-wheel": "roda-abdominal",
  "lenhador-na-polia": "lenhador-polia", "supino-inclinado-com-halteres": "supino-inclinado-halteres",
  "supino-reto-maquina-ou-barra": "supino-reto", "remada-apoiada-no-peito": "remada-apoiada",
  "crucifixo-na-polia-ou-peck-deck": "crucifixo-peito", "pullover-na-polia": "pullover-polia",
  "abdominal-na-polia": "abdominal-polia", "desenvolvimento-com-halteres-sentado": "desenvolvimento-halteres",
  "elevacao-lateral-na-polia": "elevacao-lateral-polia", "rosca-inclinada-com-halteres": "rosca-inclinada",
  "triceps-frances-na-polia": "triceps-frances-polia", "crucifixo-invertido-peck-deck": "crucifixo-invertido",
  "elevacao-de-pernas-pendurado": "elevacao-pernas-pendurado"
};
if (store.get("v", 1) < 2) {
  const old = store.get("loads", {}), kg = store.get("kg", {});
  for (const [key, v] of Object.entries(old)) {
    const slug = key.split(":").pop(), id = RENAMED[OLD_IDS[slug] || slug] || OLD_IDS[slug] || slug;
    if (EX[id] && !kg[id]) kg[id] = v;
    else if (!EX[id]) console.warn("Carga antiga sem exercício correspondente:", key, v);
  }
  store.set("kg", kg);
  store.set("v", 2); // "loads" fica guardado como backup
}
if (store.get("v", 1) < 3) {
  const kg = store.get("kg", {}), hist = store.get("hist", {});
  renameIds(kg, hist);
  store.set("kg", kg); store.set("hist", hist); store.set("v", 3);
}

// Pede ao navegador para não apagar os dados sozinho (Safari apaga sites parados há ~7 dias)
navigator.storage?.persist?.().catch(() => {});

// Treino selecionado: mesmo dia mantém, dia novo (ao abrir o site) avança pro próximo, em loop
const ORDER = Object.keys(D);
const sel = store.get("sel", null);
let day = !sel || !D[sel.day] ? ORDER[0]
  : sel.date === today() ? sel.day
  : ORDER[(ORDER.indexOf(sel.day) + 1) % ORDER.length];
const saveDay = () => store.set("sel", { day, date: today() });
saveDay();

let kg = store.get("kg", {});         // carga atual por exercício (ID do catálogo)
let hist = store.get("hist", {});     // histórico por exercício: [{ date, day, kg, sets, rx }]
let last = store.get("last", {});     // último dia em que cada treino teve algo marcado
let done = loadDone();                // séries feitas hoje, chave "treino:exercício"; zera quando muda a data
const openDet = new Set();            // "Como fazer"/"Histórico" abertos, preservados entre re-renders

function loadDone() {
  const d = store.get("done", null);
  return d && d.date === today() && d.sets ? d : { date: today(), sets: {} };
}

function ago(date) {
  const days = Math.round((new Date(today()) - new Date(date)) / 864e5);
  return days === 0 ? "hoje" : days === 1 ? "ontem" : `há ${days} dias`;
}
function shortDate(date) {
  const [y, m, d] = date.split("-");
  return y === today().slice(0, 4) ? `${d}/${m}` : `${d}/${m}/${y.slice(2)}`;
}
const fmtKg = v => v ? `${v} kg` : "sem carga";
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

// ---- Histórico: uma entrada por exercício por dia ----
const entries = id => hist[id] || [];
const todayEntry = id => entries(id).find(h => h.date === today());
const prevEntry = id => entries(id).filter(h => h.date < today()).at(-1);

function logSets(e, n) {
  const list = entries(e.id).filter(h => h.date !== today());
  if (n > 0) list.push({ date: today(), day, kg: kg[e.id] || null, sets: n, rx: e.sets });
  if (list.length) hist[e.id] = list; else delete hist[e.id];
  store.set("hist", hist);
}

// "2–3 × 8–12" → mínimo 2, máximo 3 séries; reps "8–12 reps"
function setRange(e) {
  const m = e.sets.match(/^(\d+)(?:–(\d+))?/);
  return { min: +m[1], max: +(m[2] || m[1]) };
}
const repsOf = e => e.sets.split("×")[1].trim().replace(/^([\d–]+)/, "$1 reps");
const key = e => day + ":" + e.id;
const got = e => done.sets[key(e)] || 0;
const isDone = e => got(e) >= setRange(e).max;

function visible() {
  const items = D[day].items.map(resolve);
  return { items, exs: items.filter(e => !e.sec) };
}

function historyList(id) {
  const list = entries(id).slice().reverse();
  return `<ol class="hist-list">${list.slice(0, 12).map(h =>
    `<li><span>${shortDate(h.date)}</span><b>${esc(fmtKg(h.kg))}</b><span>${plural(h.sets, "série")}</span></li>`).join("")}</ol>
    ${list.length > 12 ? `<p class="hist-more">+${list.length - 12} mais antigos (no arquivo exportado)</p>` : ""}`;
}

function card(e, num, current) {
  const id = e.id, { min, max } = setRange(e), n = got(e), fin = n >= max;
  const rest = e.rest === "—" ? "direto pro próximo" : `descanso ${e.rest}`;
  const prev = prevEntry(id), nHist = entries(id).length;
  let plates = "";
  for (let s = 1; s <= max; s++) {
    const opt = s > min;
    plates += `<button class="set${s <= n ? " on" : ""}${opt ? " opt" : ""}" data-id="${id}" data-s="${s}"
      aria-pressed="${s <= n}" aria-label="Série ${s}${opt ? " (opcional)" : ""}">${s}</button>`;
  }
  return `<article class="ex${fin ? " done" : ""}${current ? " current" : ""}" id="ex-${id}">
    <span class="num">${num}</span>
    <div class="ex-head"><h3>${e.name}</h3><p class="muscle">${e.tag}</p></div>
    <label class="check"><input type="checkbox" data-id="${id}" ${fin ? "checked" : ""} aria-label="Feito: ${e.name}"></label>
    <div class="ex-body">
      ${e.options.length > 1 ? `<div class="variants" role="group" aria-label="Variação">${e.options.map(o =>
        `<button data-slot="${e.slot}" data-pick="${o}" aria-pressed="${o === e.id}">${EX[o].variant || EX[o].name}</button>`).join("")}</div>` : ""}
      <p class="meta"><span>${repsOf(e)}</span><span>${rest}</span><span class="int${e.int === "Falha" ? " fail" : ""}">${e.int}</span></p>
      ${e.spine && e.tip ? `<p class="spine"><strong>Coluna:</strong> ${e.tip}</p>` : ""}
      <div class="sets-row">
        <div class="sets" role="group" aria-label="Séries">${plates}</div>
        <label class="load"><span>Carga</span><input inputmode="decimal" placeholder="—" data-id="${id}" value="${esc(kg[id] || "")}"><span>kg</span></label>
      </div>
      ${prev ? `<p class="prev">Última vez: <b>${esc(fmtKg(prev.kg))}</b> · ${plural(prev.sets, "série")} · ${ago(prev.date)}</p>` : ""}
      <details class="how" data-key="how:${id}"${openDet.has("how:" + id) ? " open" : ""}><summary>Como fazer</summary>
        <p>${e.how}</p>${e.tip && !e.spine ? `<p class="tip">${e.tip}</p>` : ""}</details>
      ${nHist ? `<details class="how hist" data-key="hist:${id}"${openDet.has("hist:" + id) ? " open" : ""}>
        <summary>Histórico (${nHist})</summary>${historyList(id)}</details>` : ""}
    </div></article>`;
}

function renderNav() {
  const nav = document.getElementById("tabs");
  nav.style.gridTemplateColumns = `repeat(${ORDER.length}, 1fr)`;
  nav.innerHTML = ORDER.map(k => `<button role="tab" data-day="${k}">${D[k].tab}</button>`).join("");
  nav.querySelectorAll("button").forEach(b => b.onclick = () => {
    day = b.dataset.day; saveDay(); render(); window.scrollTo({ top: 0 });
  });
}

function render() {
  const d = D[day], { items, exs } = visible();
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.day === day));
  const count = exs.filter(isDone).length;
  const current = exs.find(e => !isDone(e));

  document.getElementById("progress").innerHTML =
    `<div class="segs" aria-hidden="true">${exs.map(e => `<i${isDone(e) ? ` class="on"` : ""}></i>`).join("")}</div>
     <span class="count">${count} de ${exs.length}</span>${count ? `<button id="reset" class="link">Zerar</button>` : ""}`;

  const prev = last[day] && last[day] !== today() ? `<span>Último: ${ago(last[day])}</span>` : "";
  let html = `<div class="day-head"><h2>${d.title}</h2><p class="day-meta"><span>${d.tab}</span><span>${d.time}</span>${prev}</p></div>`;
  if (!current) {
    const next = D[ORDER[(ORDER.indexOf(day) + 1) % ORDER.length]];
    html += `<div class="all-done"><strong>Treino concluído</strong><span>Próximo: ${next.tab.toLowerCase()} (${next.title.toLowerCase()})</span></div>`;
  }

  let n = 0;
  items.forEach((e, k) => {
    if (e.sec) { html += `<h3 class="sec">${e.sec}</h3>`; return; }
    if (e.pair && items[k - 1]?.pair !== e.pair)
      html += `<div class="biset"><p class="biset-head"><b>Bi-set</b>um seguido do outro, descanse depois do par</p>`;
    html += card(e, ++n, e === current);
    if (e.pair && items[k + 1]?.pair !== e.pair) html += `</div>`;
  });
  document.getElementById("day").innerHTML = html;
  return current;
}

function save(e, n) {
  if (done.date !== today()) done = { date: today(), sets: {} };
  n = Math.min(n, setRange(e).max);
  if (n > 0) done.sets[key(e)] = n; else delete done.sets[key(e)];
  store.set("done", done);
  logSets(e, n);
  if (n > 0) { last[day] = today(); store.set("last", last); }
}

// Depois de terminar um exercício, traz o próximo pra tela
function update(justFinished) {
  const current = render();
  if (justFinished && current) {
    const el = document.getElementById("ex-" + current.id);
    const r = el.getBoundingClientRect();
    if (r.top < 140 || r.bottom > innerHeight - 120) el.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  }
}

// Delegação de eventos no container do treino (sobrevive aos re-renders)
const main = document.getElementById("day");
const exById = id => visible().exs.find(x => x.id === id);
main.addEventListener("click", ev => {
  const v = ev.target.closest("button[data-pick]");
  if (v) { pick[v.dataset.slot] = v.dataset.pick; store.set("pick", pick); render(); return; }
  const t = ev.target.closest("button.set");
  if (!t) return;
  const e = exById(t.dataset.id), s = +t.dataset.s;
  const wasDone = isDone(e), adding = s > got(e);
  save(e, adding ? s : s - 1);
  update(!wasDone && isDone(e));
  const allDone = visible().exs.every(isDone);
  if (adding && e.rest !== "—" && !allDone) startTimer(parseRest(e.rest), e.name);
  if (allDone) stopTimer();
});
main.addEventListener("change", ev => {
  const t = ev.target;
  if (t.type === "checkbox") {
    const e = exById(t.dataset.id);
    save(e, t.checked ? setRange(e).max : 0);
    update(t.checked);
  }
});
main.addEventListener("input", ev => {
  const t = ev.target;
  if (!t.matches(".load input")) return;
  const id = t.dataset.id, v = t.value.trim();
  if (v) kg[id] = v; else delete kg[id];
  store.set("kg", kg);
  const h = todayEntry(id);
  if (h) { h.kg = v || null; store.set("hist", hist); }
});
main.addEventListener("toggle", ev => {
  const t = ev.target;
  if (!t.matches("details[data-key]")) return;
  if (t.open) openDet.add(t.dataset.key); else openDet.delete(t.dataset.key);
}, true);

document.getElementById("progress").addEventListener("click", ev => {
  if (ev.target.id !== "reset" || !confirm("Desmarcar todas as séries de hoje neste treino?")) return;
  visible().exs.forEach(e => { delete done.sets[key(e)]; logSets(e, 0); });
  store.set("done", done);
  render();
});

// Se o app ficou aberto de um dia pro outro, zera as séries ao voltar
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (done.date !== today()) { done = loadDone(); render(); }
  if (wakeOn) requestWake();
});

// ---- Exportar / importar histórico (os dados ficam só neste aparelho) ----
document.getElementById("export").onclick = () => {
  const data = { app: "ficha-treino", version: 2, exported: new Date().toISOString(), kg, hist, last };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }));
  a.download = `ficha-treino-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
const fileIn = document.getElementById("import-file");
document.getElementById("import").onclick = () => fileIn.click();
fileIn.onchange = async () => {
  const f = fileIn.files[0];
  fileIn.value = "";
  if (!f) return;
  let data;
  try { data = JSON.parse(await f.text()); } catch (e) { data = null; }
  if (!data || data.app !== "ficha-treino" || typeof data.hist !== "object") { alert("Esse arquivo não é um backup da ficha."); return; }
  data.kg ||= {};
  renameIds(data.kg, data.hist); // backups antigos usam IDs que mudaram
  const ids = Object.keys(data.hist);
  if (!confirm(`Juntar o backup de ${data.exported?.slice(0, 10) || "?"} (${ids.length} exercícios) com o histórico deste aparelho? No mesmo dia, vale o do arquivo.`)) return;
  // Carga atual: fica a do lado com o registro mais recente
  for (const [id, v] of Object.entries(data.kg)) {
    const mine = entries(id).at(-1)?.date || "", theirs = (data.hist[id] || []).at(-1)?.date || "";
    if (!kg[id] || theirs > mine) kg[id] = v;
  }
  for (const id of Object.keys(data.hist)) hist[id] = mergeHist(entries(id), data.hist[id]);
  for (const [d, date] of Object.entries(data.last || {})) if (!last[d] || date > last[d]) last[d] = date;
  store.set("hist", hist); store.set("kg", kg); store.set("last", last);
  render();
  alert("Histórico importado.");
};

// ---- Timer de descanso ----
const timerEl = document.getElementById("timer");
const tEl = timerEl.querySelector(".t"), lblEl = timerEl.querySelector(".lbl"), barEl = timerEl.querySelector(".tbar i");
let timer = null, audio = null, hideTo = null;

function parseRest(s) {
  const m = s.match(/(\d+(?:,\d+)?)/); // usa o limite inferior da faixa
  return m ? Math.round(parseFloat(m[1].replace(",", ".")) * 60) : 90;
}

function startTimer(sec, name) {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
  if (timer) clearInterval(timer.iv);
  clearTimeout(hideTo);
  timer = { end: Date.now() + sec * 1000, total: sec, name, iv: setInterval(tick, 250) };
  timerEl.hidden = false;
  timerEl.classList.remove("over");
  document.body.classList.add("timing");
  tick();
}

function tick() {
  const ms = timer.end - Date.now(), left = Math.ceil(ms / 1000);
  if (left <= 0) {
    clearInterval(timer.iv);
    timerEl.classList.add("over");
    tEl.textContent = "0:00";
    lblEl.textContent = "Bora, próxima série";
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]);
    beep();
    hideTo = setTimeout(stopTimer, 20000);
    return;
  }
  tEl.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  lblEl.textContent = `Descanso: ${timer.name}`;
  barEl.style.width = `${Math.max(0, ms / (timer.total * 10))}%`;
}

function beep() {
  if (!audio) return;
  [0, .35, .7].forEach(t => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 880; g.gain.value = .2;
    o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .2);
  });
}

function stopTimer() {
  if (timer) clearInterval(timer.iv);
  clearTimeout(hideTo);
  timer = null;
  timerEl.hidden = true;
  document.body.classList.remove("timing");
}

document.getElementById("t-add").onclick = () => {
  if (!timer) return;
  if (timerEl.classList.contains("over")) startTimer(30, timer.name);
  else { timer.end += 30000; timer.total += 30; tick(); }
};
document.getElementById("t-stop").onclick = stopTimer;

// ---- Manter tela ligada ----
const wakeBtn = document.getElementById("wake");
let wakeOn = false, wakeLock = null;

async function requestWake() {
  try { wakeLock = await navigator.wakeLock.request("screen"); } catch (e) { wakeLock = null; }
}

if ("wakeLock" in navigator) {
  wakeBtn.hidden = false;
  wakeBtn.onclick = async () => {
    wakeOn = !wakeOn;
    wakeBtn.setAttribute("aria-checked", wakeOn);
    if (wakeOn) await requestWake();
    else if (wakeLock) { wakeLock.release(); wakeLock = null; }
  };
}

renderNav();
render();
