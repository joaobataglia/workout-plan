// Lógica da ficha: abas, séries do dia, carga por exercício, timer de descanso e tela ligada

const store = {
  get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

const today = () => new Date().toLocaleDateString("sv"); // YYYY-MM-DD no fuso local
const idOf = e => day + ":" + e.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Treino selecionado: mesmo dia mantém, dia novo (ao abrir o site) avança pro próximo, em loop
const ORDER = Object.keys(D);
const sel = store.get("sel", null);
let day = !sel || !D[sel.day] ? ORDER[0]
  : sel.date === today() ? sel.day
  : ORDER[(ORDER.indexOf(sel.day) + 1) % ORDER.length];
const saveDay = () => store.set("sel", { day, date: today() });
let week = store.get("week", "A") === "B" ? "B" : "A";
// Ao avançar automaticamente para um treino com semanas A/B, alterna a semana (o botão manual continua valendo)
if (sel && D[sel.day] && sel.date !== today() && D[day].weeks) {
  week = week === "A" ? "B" : "A";
  store.set("week", week);
}
saveDay();
let loads = store.get("loads", {});   // carga anotada por exercício (persistente)
let last = store.get("last", {});     // último dia em que cada treino teve algo marcado
let done = loadDone();                // séries feitas hoje por exercício, zera quando muda a data
const openHow = new Set();            // "Como fazer" abertos, preservados entre re-renders

function loadDone() {
  const d = store.get("done", null);
  return d && d.date === today() && d.sets ? d : { date: today(), sets: {} };
}

function ago(date) {
  const days = Math.round((new Date(today()) - new Date(date)) / 864e5);
  return days === 1 ? "ontem" : `há ${days} dias`;
}

// "2–3 × 8–12" → mínimo 2, máximo 3 séries; reps "8–12 reps"
function setRange(e) {
  const m = e.sets.match(/^(\d+)(?:–(\d+))?/);
  return { min: +m[1], max: +(m[2] || m[1]) };
}
const repsOf = e => e.sets.split("×")[1].trim().replace(/^([\d–]+)/, "$1 reps");
const got = id => done.sets[id] || 0;
const isDone = e => got(idOf(e)) >= setRange(e).max;

function visible() {
  const items = D[day].items.filter(e => !e.week || e.week === week);
  return { items, exs: items.filter(e => !e.sec) };
}

function card(e, num, current) {
  const id = idOf(e), { min, max } = setRange(e), n = got(id), fin = n >= max;
  const spine = !!e.tip && e.tip.includes("Coluna:");
  const rest = e.rest === "—" ? "direto pro próximo" : `descanso ${e.rest}`;
  let plates = "";
  for (let s = 1; s <= max; s++) {
    const opt = s > min;
    plates += `<button class="set${s <= n ? " on" : ""}${opt ? " opt" : ""}" data-id="${id}" data-s="${s}"
      aria-pressed="${s <= n}" aria-label="Série ${s}${opt ? " (opcional)" : ""}">${s}</button>`;
  }
  return `<article class="ex${fin ? " done" : ""}${current ? " current" : ""}" id="${id}">
    <span class="num">${num}</span>
    <div class="ex-head"><h3>${e.name}</h3><p class="muscle">${e.tag}</p></div>
    <label class="check"><input type="checkbox" data-id="${id}" ${fin ? "checked" : ""} aria-label="Feito: ${e.name}"></label>
    <div class="ex-body">
      <p class="meta"><span>${repsOf(e)}</span><span>${rest}</span><span class="int${e.int === "Falha" ? " fail" : ""}">${e.int}</span></p>
      ${spine ? `<p class="spine">${e.tip}</p>` : ""}
      <div class="sets-row">
        <div class="sets" role="group" aria-label="Séries">${plates}</div>
        <label class="load"><span>Carga</span><input inputmode="decimal" placeholder="—" data-id="${id}" value="${loads[id] || ""}"><span>kg</span></label>
      </div>
      <details class="how" data-id="${id}"${openHow.has(id) ? " open" : ""}><summary>Como fazer</summary>
        <p>${e.how}</p>${e.tip && !spine ? `<p class="tip">${e.tip}</p>` : ""}</details>
    </div></article>`;
}

function render() {
  const d = D[day], { items, exs } = visible();
  document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-selected", b.dataset.day === day));
  const count = exs.filter(isDone).length;
  const current = exs.find(e => !isDone(e));

  document.getElementById("progress").innerHTML =
    `<div class="segs" aria-hidden="true">${exs.map(e => `<i${isDone(e) ? ` class="on"` : ""}></i>`).join("")}</div>
     <span class="count">${count} de ${exs.length}</span>${count ? `<button id="reset" class="link">Zerar</button>` : ""}`;

  const prev = last[day] && last[day] !== today() ? `<span>Último: ${ago(last[day])}</span>` : "";
  let html = `<div class="day-head"><h2>${d.title}</h2><p class="day-meta"><span>${d.time}</span>${prev}</p></div>`;
  if (d.weeks) html += `<div class="seg" role="group" aria-label="Variação do leg press">
      <button aria-pressed="${week === "A"}" data-w="A"><b>Semana A</b><span>Leg press 45°</span></button>
      <button aria-pressed="${week === "B"}" data-w="B"><b>Semana B</b><span>Leg press unilateral</span></button></div>`;
  if (!current) {
    const next = D[ORDER[(ORDER.indexOf(day) + 1) % ORDER.length]].title;
    html += `<div class="all-done"><strong>Treino concluído</strong><span>Próximo: ${next.toLowerCase()}</span></div>`;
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

function save(id, n, max) {
  if (done.date !== today()) done = { date: today(), sets: {} };
  if (n > 0) done.sets[id] = Math.min(n, max); else delete done.sets[id];
  store.set("done", done);
}

// Depois de terminar um exercício, traz o próximo pra tela
function update(justFinished) {
  const current = render();
  if (justFinished && current) {
    const el = document.getElementById(idOf(current));
    const r = el.getBoundingClientRect();
    if (r.top < 140 || r.bottom > innerHeight - 120) el.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  }
}

// Delegação de eventos no container do treino (sobrevive aos re-renders)
const main = document.getElementById("day");
main.addEventListener("click", ev => {
  const t = ev.target.closest("button");
  if (!t) return;
  if (t.dataset.w) { week = t.dataset.w; store.set("week", week); render(); return; }
  if (!t.classList.contains("set")) return;
  const id = t.dataset.id, s = +t.dataset.s;
  const e = visible().exs.find(x => idOf(x) === id), { max } = setRange(e);
  const wasDone = isDone(e), adding = s > got(id);
  save(id, adding ? s : s - 1, max);
  if (adding) { last[day] = today(); store.set("last", last); }
  update(!wasDone && isDone(e));
  const allDone = visible().exs.every(isDone);
  if (adding && e.rest !== "—" && !allDone) startTimer(parseRest(e.rest), e.name);
  if (allDone) stopTimer();
});
main.addEventListener("change", ev => {
  const t = ev.target;
  if (t.type !== "checkbox") return;
  const e = visible().exs.find(x => idOf(x) === t.dataset.id);
  save(t.dataset.id, t.checked ? setRange(e).max : 0, setRange(e).max);
  if (t.checked) { last[day] = today(); store.set("last", last); }
  update(t.checked);
});
main.addEventListener("input", ev => {
  const t = ev.target;
  if (!t.matches(".load input")) return;
  const v = t.value.trim();
  if (v) loads[t.dataset.id] = v; else delete loads[t.dataset.id];
  store.set("loads", loads);
});
main.addEventListener("toggle", ev => {
  const t = ev.target;
  if (!t.matches(".how")) return;
  if (t.open) openHow.add(t.dataset.id); else openHow.delete(t.dataset.id);
}, true);

document.getElementById("progress").addEventListener("click", ev => {
  if (ev.target.id !== "reset" || !confirm("Desmarcar todas as séries de hoje neste treino?")) return;
  visible().exs.forEach(e => delete done.sets[idOf(e)]);
  store.set("done", done);
  render();
});

document.querySelectorAll("nav button").forEach(b => b.onclick = () => {
  day = b.dataset.day; saveDay(); render(); window.scrollTo({ top: 0 });
});

// Se o app ficou aberto de um dia pro outro, zera as séries ao voltar
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (done.date !== today()) { done = loadDone(); render(); }
  if (wakeOn) requestWake();
});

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

render();
