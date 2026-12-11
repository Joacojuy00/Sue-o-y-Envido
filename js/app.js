(() => {
  'use strict';

  const VERSION = '1.5.0';
  const STORE_KEY = 'sye-state-v1';
  const ROUND_GAP = 60000;

  const defaults = () => ({
    names: ['Nosotros', 'Ellos'],
    target: 30,
    score: [0, 0],
    history: [],
    startedAt: Date.now(),
    wins: [0, 0],
    finished: null,
    settings: { vibrate: true, sound: false, awake: true, tapBoard: true },
    seenVersion: null,
  });

  let state = load();
  let lastPulse = null;

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY));
      if (raw) return Object.assign(defaults(), raw, { settings: Object.assign(defaults().settings, raw.settings) });
    } catch (_) {}
    return defaults();
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {} }

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const half = () => state.target / 2;

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 1800);
  }

  function buzz(ms = 15) { if (state.settings.vibrate && navigator.vibrate) navigator.vibrate(ms); }

  let audioCtx;
  function click(up = true) {
    if (!state.settings.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.value = up ? 660 : 330;
      g.gain.setValueAtTime(0.12, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      o.connect(g).connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.13);
    } catch (_) {}
  }

  const STICKS = [
    [20, 12, 80, 12],
    [88, 20, 88, 80],
    [80, 88, 20, 88],
    [12, 80, 12, 20],
    [26, 74, 74, 26],
  ];

  function stickSVG([x1, y1, x2, y2], isNew) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const bx = x2 - ux * 4, by = y2 - uy * 4;
    return `<g class="stick${isNew ? ' new' : ''}">
      <line class="stick-edge" x1="${x1 + 0.8}" y1="${y1 + 0.8}" x2="${bx + 0.8}" y2="${by + 0.8}"/>
      <line class="stick-body" x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}"/>
      <ellipse class="stick-head" cx="${x2}" cy="${y2}" rx="6" ry="5.2"
        transform="rotate(${Math.atan2(uy, ux) * 180 / Math.PI} ${x2} ${y2})"/>
    </g>`;
  }

  function groupSVG(n, newIdx) {
    let out = '<svg class="grp" viewBox="0 0 100 100" aria-hidden="true">';
    STICKS.forEach(([x1, y1, x2, y2]) => { out += `<line class="slot" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; });
    for (let i = 0; i < n; i++) out += stickSVG(STICKS[i], i === newIdx);
    return out + '</svg>';
  }

  function renderBoard(team) {
    const board = $(`[data-board="${team}"]`);
    const s = state.score[team];
    const pulse = lastPulse && lastPulse.team === team ? lastPulse.index : -1;
    const sections = state.target === 30 ? [['malas', 0], ['buenas', 15]] : [[null, 0]];
    let html = '';
    for (const [label, base] of sections) {
      html += '<div class="zone">';
      if (label) {
        const on = label === 'malas' ? s <= 15 : s > 15;
        html += `<div class="zone-label ${label}${on ? ' on' : ''}">${label === 'malas' ? 'Malas' : 'Buenas'}</div>`;
      }
      for (let g = 0; g < 3; g++) {
        const start = base + g * 5;
        const n = Math.max(0, Math.min(5, s - start));
        const newIdx = pulse >= start && pulse < start + 5 ? pulse - start : -1;
        html += groupSVG(n, newIdx);
      }
      html += '</div>';
    }
    if (s === 0 && state.settings.tapBoard) html += '<div class="hint">Tocá acá para sumar</div>';
    board.innerHTML = html;
  }

  function sizeBoards() {
    const boards = $$('.board');
    if (!boards.length) return;
    const H = boards[0].clientHeight - 16, W = boards[0].clientWidth - 8;
    const is30 = state.target === 30;
    const gap = Math.max(4, Math.min(12, H / 55));
    const labelH = 24;
    const hint = state.score.some((x) => x === 0) && state.settings.tapBoard ? 20 : 0;
    const MAX = 150;
    let sqStack, sqWide;
    if (is30) {
      sqStack = Math.min((H - hint - 2 * labelH - 8 * gap) / 6, W * 0.6, MAX);
      sqWide = Math.min((H - hint - labelH - 4 * gap) / 3, (W - 3 * gap) / 3.4, MAX);
    } else {
      sqStack = Math.min((H - hint - 3 * gap) / 3, W * 0.6, MAX);
      sqWide = Math.min(H - hint - 2 * gap, (W - 4 * gap) / 3.2, MAX);
    }
    const wide = sqWide > sqStack * 1.15;
    boards.forEach((el) => { el.classList.toggle('wide', wide); el.classList.toggle('single', !is30); });
    const sq = Math.max(28, wide ? sqWide : sqStack);
    document.documentElement.style.setProperty('--sq', `${Math.floor(sq)}px`);
    document.documentElement.style.setProperty('--gap', `${gap}px`);
  }

  function scoreSub(s) {
    if (state.target !== 30) return `de ${state.target}`;
    if (s < 15) return `${s} ${s === 1 ? 'mala' : 'malas'}`;
    if (s === 15) return '15 malas: una más y entra';
    const b = s - 15;
    return `${b} ${b === 1 ? 'buena' : 'buenas'}`;
  }

  function render() {
    [0, 1].forEach((t) => {
      const sec = $(`.team[data-team="${t}"]`);
      $('.team-name', sec).textContent = state.names[t];
      $('.score-num', sec).textContent = state.score[t];
      $('.score-sub', sec).textContent = scoreSub(state.score[t]);
      sec.classList.toggle('leading', state.score[t] > state.score[1 - t]);
      renderBoard(t);
    });
    $('#modePill').textContent = `a ${state.target}`;
    $('#modeMenuLabel').textContent = state.target === 30 ? 'Jugar a 15' : 'Jugar a 30';
    $('#undoBtn').disabled = state.history.length === 0;
    $('#winsLabel').textContent = `Partidas ${state.wins[0]} – ${state.wins[1]}`;
    renderRound();
    $('#versionLabel').textContent = `v${VERSION}`;
    sizeBoards();
  }

  function change(team, delta) {
    const before = state.score[team];
    const after = Math.max(0, Math.min(state.target, before + delta));
    if (after === before) {
      if (delta > 0 && state.finished !== null) openWinner();
      return;
    }
    state.score[team] = after;
    state.history.push({ t: team, d: after - before, at: Date.now(), s: [...state.score] });
    lastPulse = delta > 0 ? { team, index: after - 1 } : null;
    buzz(delta > 0 ? 15 : [10, 40, 10]);
    click(delta > 0);
    bumpScore(team);
    if (state.target === 30 && before < 16 && after >= 16) toast(`¡${state.names[team]} entró a las buenas!`);
    checkWinner();
    save();
    render();
    lastPulse = null;
  }

  function bumpScore(team) {
    const el = $(`.team[data-team="${team}"] .score-num`);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  function checkWinner() {
    const w = state.score.findIndex((s) => s >= state.target);
    if (w !== -1 && state.finished === null) {
      state.finished = w;
      state.wins[w]++;
      buzz([30, 60, 30, 60, 80]);
      setTimeout(openWinner, 350);
    } else if (w === -1 && state.finished !== null) {
      state.wins[state.finished] = Math.max(0, state.wins[state.finished] - 1);
      state.finished = null;
    }
  }

  function setScoreFromHistory() {
    const last = state.history[state.history.length - 1];
    state.score = last ? [...last.s] : [0, 0];
    checkWinner();
  }

  function undo() {
    if (!state.history.length) return;
    const e = state.history.pop();
    setScoreFromHistory();
    buzz([10, 40, 10]);
    toast(`Deshecho: ${e.d > 0 ? '+' : ''}${e.d} a ${state.names[e.t]}`);
    save(); render();
  }

  function goTo(index) {
    state.history = state.history.slice(0, index + 1);
    setScoreFromHistory();
    save(); render();
  }

  function newGame(skipConfirm) {
    if (!skipConfirm && state.finished === null && state.history.length && !confirmSheet()) return;
    state.score = [0, 0];
    state.history = [];
    state.startedAt = Date.now();
    state.finished = null;
    save(); render(); closeSheet();
    toast('Nueva partida. ¡Suerte!');
  }

  function confirmSheet() {
    openSheet('¿Empezar otra partida?', `
      <p>La partida actual va ${state.score[0]} a ${state.score[1]} y se va a perder.</p>
      <div class="btn-row">
        <button class="btn" data-close="sheet">Seguir jugando</button>
        <button class="btn danger" id="confirmNew">Empezar de cero</button>
      </div>`);
    $('#confirmNew').onclick = () => newGame(true);
    return false;
  }

  function setTarget(t) {
    if (t === state.target) return;
    const go = () => {
      state.target = t;
      state.score = state.score.map((s) => Math.min(s, t));
      state.history = [];
      state.startedAt = Date.now();
      state.finished = null;
      save(); render(); closeSheet(); closeDrawer();
      toast(`Ahora se juega a ${t}`);
    };
    if (state.history.length) {
      openSheet(`¿Jugar a ${t}?`, `
        <p>Cambiar de modo reinicia la partida en curso (${state.score[0]} a ${state.score[1]}).</p>
        <div class="btn-row">
          <button class="btn" data-close="sheet">Cancelar</button>
          <button class="btn primary" id="confirmMode">Jugar a ${t}</button>
        </div>`);
      $('#confirmMode').onclick = go;
    } else go();
  }

  function openDrawer() { $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#menuScrim').hidden = false; }
  function closeDrawer() { $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#menuScrim').hidden = true; }

  function openSheet(title, html) {
    $('#sheetTitle').textContent = title;
    $('#sheetBody').innerHTML = html;
    $('#sheetScrim').hidden = false;
  }
  function closeSheet() { $('#sheetScrim').hidden = true; $('#sheetBody').innerHTML = ''; }

  function fmtTime(ms) { return new Date(ms).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false }); }

  function openHistory() {
    const h = state.history;
    let html = '';
    if (!h.length) {
      html = '<p class="hist-empty">Todavía no hay jugadas en esta partida.</p>';
    } else {
      html += '<p>Tocá <b>Volver acá</b> para dejar el tanteador como estaba en esa jugada.</p><ul class="hist">';
      for (let i = h.length - 1; i >= 0; i--) {
        const e = h[i];
        html += `<li class="${i === h.length - 1 ? 'now' : ''}">
          <span class="delta ${e.d > 0 ? 'pos' : 'neg'}">${e.d > 0 ? '+' : ''}${e.d}</span>
          <span><span class="who">${esc(state.names[e.t])}</span><br>
            <span class="meta">#${i + 1} · ${fmtTime(e.at)} · quedó ${e.s[0]} a ${e.s[1]}</span></span>
          <button class="goto" data-goto="${i}" ${i === h.length - 1 ? 'disabled' : ''}>Volver acá</button>
        </li>`;
      }
      html += `<li><span class="delta">·</span><span><span class="who">Inicio</span><br><span class="meta">0 a 0</span></span>
        <button class="goto" data-goto="-1">Volver acá</button></li></ul>
        <div class="btn-row"><button class="btn primary" id="histUndo">Deshacer la última</button></div>`;
    }
    openSheet('Repasar jugadas', html);
    $$('[data-goto]').forEach((b) => b.onclick = () => { goTo(+b.dataset.goto); openHistory(); toast('Tanteador corregido'); });
    const u = $('#histUndo'); if (u) u.onclick = () => { undo(); openHistory(); };
  }

  function fmtClock(ms) { return new Date(ms).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); }

  function fmtDur(ms) {
    const t = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = String(t % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  }

  function rounds() {
    const h = state.history, out = [];
    let start = state.startedAt || (h[0] ? h[0].at : Date.now());
    let cur = null;
    h.forEach((e, i) => {
      if (cur && e.at - cur.end > ROUND_GAP) { out.push(cur); start = cur.end + ROUND_GAP; cur = null; }
      if (!cur) cur = { start: Math.min(start, e.at), end: e.at, from: i, to: i, pts: [0, 0], s: e.s };
      cur.end = e.at; cur.to = i; cur.pts[e.t] += e.d; cur.s = e.s;
    });
    if (cur) out.push(cur);
    return out;
  }

  function roundStatus() {
    const r = rounds(), last = r[r.length - 1], now = Date.now();
    if (state.finished !== null) return { kind: 'done', n: r.length, r };
    if (last && now - last.end <= ROUND_GAP) return { kind: 'closing', n: r.length, left: ROUND_GAP - (now - last.end), r };
    const since = last ? last.end + ROUND_GAP : (state.startedAt || now);
    return { kind: 'live', n: r.length + 1, elapsed: now - since, r };
  }

  const secs = (ms) => `0:${String(Math.ceil(ms / 1000)).padStart(2, '0')}`;

  let lastRoundCount = null;
  function renderRound() {
    const st = roundStatus();
    const el = $('#roundLabel');
    el.classList.toggle('closing', st.kind === 'closing');
    el.textContent = st.kind === 'done' ? `${st.n} ${st.n === 1 ? 'ronda' : 'rondas'}`
      : st.kind === 'closing' ? `Ronda ${st.n} · cierra ${secs(st.left)}`
      : `Ronda ${st.n} · ${fmtDur(st.elapsed)}`;
    const closed = st.kind === 'closing' ? st.n - 1 : st.r.length;
    if (lastRoundCount !== null && closed > lastRoundCount && st.kind === 'live' && $('#start').hidden) toast(`Ronda ${closed} cerrada`);
    lastRoundCount = closed;
    const live = $('#varLive');
    if (live) {
      if (+live.dataset.n !== st.n || live.dataset.kind !== st.kind) openVar();
      else if (st.kind !== 'done') $('.var-clock', live).textContent = st.kind === 'closing' ? secs(st.left) : fmtDur(st.elapsed);
    }
  }

  function ptsChip(t, d) {
    const cls = d < 0 ? 'neg' : d === 0 ? 'zero' : '';
    return `<span class="${cls}">${esc(state.names[t])} ${d > 0 ? '+' : ''}${d}</span>`;
  }

  function openVar() {
    const st = roundStatus(), list = st.r, h = state.history;
    const live = (cls, title, sub, clock) => `<div class="var-live${cls}" id="varLive" data-n="${st.n}" data-kind="${st.kind}"><span><b>${title}</b><small>${sub}</small></span><span class="var-clock">${clock}</span></div>`;
    let html;
    if (st.kind === 'done') html = live('', 'Partida terminada', `${st.n} ${st.n === 1 ? 'ronda' : 'rondas'} en total`, list.length ? fmtDur(list[list.length - 1].end - list[0].start) : '0:00');
    else if (st.kind === 'closing') html = live(' closing', `Cerrando la ronda ${st.n}`, 'Si no anotan nada más, se cierra sola.', secs(st.left));
    else html = live('', `Ronda ${st.n} en juego`, 'Se cierra 1 minuto después de anotar los puntos.', fmtDur(st.elapsed));
    if (!list.length) {
      html += '<p class="hist-empty">Todavía no hay rondas. Cuando anoten los primeros puntos, la ronda aparece acá.</p>';
    } else {
      const done = st.kind === 'closing' ? list.slice(0, -1) : list;
      if (done.length) {
        const avg = done.reduce((a, r) => a + (r.end - r.start), 0) / done.length;
        html += `<p class="var-sum">${done.length} ${done.length === 1 ? 'ronda cerrada' : 'rondas cerradas'} · promedio ${fmtDur(avg)} por ronda</p>`;
      }
      html += '<ul class="var-list">';
      for (let i = list.length - 1; i >= 0; i--) {
        const r = list[i], isLast = i === list.length - 1;
        let plays = '';
        for (let j = r.from; j <= r.to; j++) plays += `<li>${h[j].d > 0 ? '+' : ''}${h[j].d} ${esc(state.names[h[j].t])} · ${fmtClock(h[j].at)}</li>`;
        const n = r.to - r.from + 1;
        html += `<li class="${isLast && st.kind === 'closing' ? 'now' : ''}">
          <div class="var-head"><b>Ronda ${i + 1}</b><span class="var-time">${fmtTime(r.start)} a ${fmtTime(r.end)} · ${fmtDur(r.end - r.start)}</span></div>
          <div class="var-pts">${ptsChip(0, r.pts[0])}${ptsChip(1, r.pts[1])}</div>
          <div class="var-foot"><span>Quedó ${r.s[0]} a ${r.s[1]}</span>${isLast ? '' : `<button class="goto" data-var-goto="${r.to}">Volver acá</button>`}</div>
          <details data-round="${i}"><summary>${n} ${n === 1 ? 'anotación' : 'anotaciones'}</summary><ol>${plays}</ol></details>
        </li>`;
      }
      html += '</ul>';
    }
    const body = $('#sheetBody');
    const wasOpen = $('#varLive') ? $$('details[open]', body).map((d) => d.dataset.round) : [];
    const scroll = $('#varLive') ? body.scrollTop : 0;
    openSheet('VAR · rondas', html);
    wasOpen.forEach((k) => { const d = $(`details[data-round="${k}"]`, body); if (d) d.open = true; });
    body.scrollTop = scroll;
    $$('[data-var-goto]', body).forEach((b) => b.onclick = () => { goTo(+b.dataset.varGoto); openVar(); toast('Tanteador corregido'); });
  }

  function openNames() {
    openSheet('Editar nombres', `
      <form id="namesForm">
        <div class="field"><label for="n0">Equipo de la izquierda</label><input id="n0" maxlength="18" value="${esc(state.names[0])}" autocomplete="off"></div>
        <div class="field"><label for="n1">Equipo de la derecha</label><input id="n1" maxlength="18" value="${esc(state.names[1])}" autocomplete="off"></div>
        <div class="btn-row">
          <button type="button" class="btn" id="namesReset">Nosotros / Ellos</button>
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`);
    $('#namesReset').onclick = () => { $('#n0').value = 'Nosotros'; $('#n1').value = 'Ellos'; };
    $('#namesForm').onsubmit = (ev) => {
      ev.preventDefault();
      state.names = [$('#n0').value.trim() || 'Nosotros', $('#n1').value.trim() || 'Ellos'];
      save(); render(); closeSheet();
    };
    setTimeout(() => $('#n0').select(), 50);
  }

  function openSettings() {
    const row = (key, title, sub) => `
      <div class="toggle-row"><span>${title}<small>${sub}</small></span>
        <label class="switch"><input type="checkbox" data-set="${key}" ${state.settings[key] ? 'checked' : ''}><span></span></label></div>`;
    openSheet('Ajustes', `
      ${row('tapBoard', 'Tocar los fósforos suma', 'Tocá cualquier parte del tablero para sumar un punto.')}
      ${row('vibrate', 'Vibrar', 'Una vibración corta en cada punto (si el celular lo permite).')}
      ${row('sound', 'Sonido', 'Un clic suave al sumar o restar.')}
      ${row('awake', 'Pantalla siempre encendida', 'Evita que se apague mientras juegan.')}
      <div class="btn-row"><button class="btn danger" id="resetWins">Reiniciar contador de partidas</button></div>`);
    $$('[data-set]').forEach((i) => i.onchange = () => {
      state.settings[i.dataset.set] = i.checked; save(); render(); applyWakeLock();
    });
    $('#resetWins').onclick = () => { state.wins = [0, 0]; save(); render(); toast('Contador de partidas en cero'); };
  }

  function openWinner() {
    const w = state.finished;
    if (w === null) return;
    openSheet('¡Partida terminada!', `
      <div class="winner">
        <img src="icons/logo.png" alt="">
        <div class="big">Ganó ${esc(state.names[w])}</div>
        <div class="final">${esc(state.names[0])} ${state.score[0]} – ${state.score[1]} ${esc(state.names[1])}</div>
        <p>Serie: ${state.wins[0]} a ${state.wins[1]}</p>
      </div>
      <div class="btn-row">
        <button class="btn" id="winUndo">Deshacer último punto</button>
        <button class="btn primary" id="winNew">Revancha</button>
      </div>`);
    $('#winUndo').onclick = () => { undo(); closeSheet(); };
    $('#winNew').onclick = () => newGame(true);
  }

  const GUIDE = `
    <p>Resumen para tener a mano en la mesa. Cada grupo puede tener sus reglas de la casa: pónganse de acuerdo antes de arrancar.</p>
    <h3>Cómo se anota</h3>
    <ul>
      <li>Se juega a <b>30</b> (15 malas y 15 buenas) o a <b>15</b>.</li>
      <li>Los puntos se marcan con fósforos: cada cuadrado con su diagonal son 5.</li>
      <li>Gana el primero que llega al total.</li>
    </ul>
    <h3>Jerarquía de cartas (de mayor a menor)</h3>
    <table>
      <tr><td>1 de espada (ancho de espada)</td><td>1º</td></tr>
      <tr><td>1 de basto (ancho de basto)</td><td>2º</td></tr>
      <tr><td>7 de espada</td><td>3º</td></tr>
      <tr><td>7 de oro</td><td>4º</td></tr>
      <tr><td>Los 3</td><td>5º</td></tr>
      <tr><td>Los 2</td><td>6º</td></tr>
      <tr><td>1 de copa y 1 de oro (anchos falsos)</td><td>7º</td></tr>
      <tr><td>Los 12</td><td>8º</td></tr>
      <tr><td>Los 11</td><td>9º</td></tr>
      <tr><td>Los 10</td><td>10º</td></tr>
      <tr><td>7 de copa y 7 de basto (sietes falsos)</td><td>11º</td></tr>
      <tr><td>Los 6</td><td>12º</td></tr>
      <tr><td>Los 5</td><td>13º</td></tr>
      <tr><td>Los 4</td><td>14º</td></tr>
    </table>
    <h3>Envido</h3>
    <ul>
      <li>Dos cartas del mismo palo: 20 + la suma de las dos. Las figuras (10, 11, 12) valen 0.</li>
      <li>Sin dos del mismo palo: vale la carta más alta (las figuras valen 0).</li>
      <li>Se canta en la primera mano, antes de jugar la carta.</li>
    </ul>
    <table>
      <tr><td>Envido</td><td>2</td></tr>
      <tr><td>Real envido</td><td>3</td></tr>
      <tr><td>Envido + envido</td><td>4</td></tr>
      <tr><td>Envido + real envido</td><td>5</td></tr>
      <tr><td>Envido + envido + real envido</td><td>7</td></tr>
      <tr><td>Falta envido</td><td>ver abajo*</td></tr>
      <tr><td>No quiero</td><td>1 o lo último que se quiso</td></tr>
    </table>
    <p>* Si los dos están en malas, la falta envido gana el chico. Si alguno está en buenas, vale lo que le falta al que va ganando para llegar a 30.</p>
    <p>El detalle completo está en <b>Reglamento</b>, en el menú.</p>
    <h3>Truco</h3>
    <table>
      <tr><td>Truco</td><td>2</td></tr>
      <tr><td>Retruco</td><td>3</td></tr>
      <tr><td>Vale cuatro</td><td>4</td></tr>
      <tr><td>Truco no querido</td><td>1</td></tr>
      <tr><td>Retruco no querido</td><td>2</td></tr>
      <tr><td>Vale cuatro no querido</td><td>3</td></tr>
      <tr><td>Mano sin cantos</td><td>1</td></tr>
    </table>
    <h3>Irse al mazo</h3>
    <ul><li>Si todavía se podía cantar envido, el rival suma 2. Si no, suma 1.</li></ul>
    <h3>Flor (si se juega con flor)</h3>
    <ul>
      <li>Tres cartas del mismo palo: <b>3 puntos</b>.</li>
      <li>Contraflor y contraflor al resto: según lo que se arregle en la mesa.</li>
    </ul>
    <h3>Quién gana la mano</h3>
    <ul>
      <li>Se juegan hasta tres vueltas; gana quien gana dos.</li>
      <li>Si se empata (parda) una vuelta, gana quien ganó la otra; si se empata la primera, define la segunda.</li>
      <li>Si todo queda parejo, gana el que es mano.</li>
    </ul>`;

  const NEWS = `
    <h3>v1.5.0 · REAL</h3>
    <ul>
      <li>Conocé a <b>REAL</b>, el asistente con inteligencia artificial que responde tus dudas del truco según el reglamento de la app. Está en el menú y en la pantalla de inicio.</li>
      <li>Necesita internet; el anotador sigue funcionando sin conexión.</li>
    </ul>
    <h3>v1.4.0 · VAR</h3>
    <ul>
      <li>La partida se separa sola en rondas: una ronda se cierra 1 minuto después de la última anotación.</li>
      <li>Abajo, en el centro, ves la ronda en juego y cuánto lleva. Tocalo para abrir el <b>VAR</b>.</li>
      <li>El VAR muestra cada ronda con su horario, cuánto duró, los puntos de cada equipo y cada anotación. También podés dejar el tanteador como estaba al final de una ronda.</li>
    </ul>
    <h3>v1.3.0 · más prolija</h3>
    <ul>
      <li>Cada equipo en su tarjeta, con el puntaje entre los botones − y +.</li>
      <li>Fósforos más grandes y mejor acomodados en celular (parado o acostado) y en compu.</li>
    </ul>
    <h3>v1.2.0 · nueva cara</h3>
    <ul>
      <li>Logo propio y colores celeste, blanco y oro.</li>
      <li>Pantalla de inicio: elegís si se juega a 30 o a 15, seguís la partida que quedó o abrís las reglas.</li>
      <li>El botón <b>Nueva</b> vuelve a la pantalla de inicio.</li>
    </ul>
    <h3>v1.1.0 · reglamento</h3>
    <ul>
      <li>Nueva sección <b>Reglamento</b> en el menú, con las reglas de competencia contadas en criollo.</li>
      <li>Calculadora de envido: elegís tus tres cartas y te dice cuánto tenés.</li>
      <li>Ahora se entra en buenas con el punto 16, como marca el reglamento.</li>
    </ul>
    <h3>v1.0.0 · primera versión</h3>
    <ul>
      <li>Tanteador para dos equipos con fósforos que se dibujan al tocar.</li>
      <li>Malas y buenas jugando a 30, o partida corta a 15.</li>
      <li>Repasar jugadas: historial completo, deshacer y volver a cualquier momento.</li>
      <li>Nombres editables y contador de partidas ganadas.</li>
      <li>Guía rápida del truco.</li>
      <li>Vibración, sonido opcional y pantalla siempre encendida.</li>
      <li>Se instala como app y funciona sin internet.</li>
    </ul>
    <p>Hecho con cariño y de código abierto (licencia MIT).</p>`;

  function showStart() {
    const r = $('#startResume');
    const inGame = state.history.length > 0 && state.finished === null;
    r.hidden = !inGame;
    if (inGame) r.textContent = `Seguir la partida: ${state.names[0]} ${state.score[0]} – ${state.score[1]} ${state.names[1]} (a ${state.target})`;
    closeDrawer(); closeSheet();
    $('#start').hidden = false;
  }
  function hideStart() { $('#start').hidden = true; }
  function startGame(t) {
    state.target = t;
    state.score = [0, 0];
    state.history = [];
    state.startedAt = Date.now();
    state.finished = null;
    save(); hideStart(); render();
    toast(t === 30 ? 'A 30: malas y buenas. ¡Suerte!' : 'A 15. ¡Suerte!');
  }

  function openBook() {
    const body = $('#bookScroll');
    if (!body.dataset.ready && window.SYE_REGLAMENTO) {
      body.innerHTML = window.SYE_REGLAMENTO.html;
      window.SYE_REGLAMENTO.mount(body);
      body.dataset.ready = '1';
      $$('[data-jump]', body).forEach((a) => a.addEventListener('click', (e) => {
        e.preventDefault();
        const t = $('#rg-' + a.dataset.jump, body);
        if (t) body.scrollTo({ top: t.offsetTop - 8, behavior: 'smooth' });
      }));
    }
    $('#book').hidden = false;
  }
  function closeBook() { $('#book').hidden = true; }

  const REAL_TIPS = [
    '¿Cuándo se puede cantar envido?',
    'Si quiero el truco, ¿puedo cantar envido igual?',
    '¿Cuánto vale la falta envido?',
    'Tengo 7 y 5 de copa y un 1 de oro, ¿cuánto tengo?',
  ];
  let realChat = [];
  let realBusy = false;

  function realFormat(text) {
    const lines = esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n');
    let html = '', list = false;
    for (const raw of lines) {
      const l = raw.trim();
      const item = /^[-•*]\s+/.test(l);
      if (item && !list) { html += '<ul>'; list = true; }
      if (!item && list) { html += '</ul>'; list = false; }
      if (item) html += `<li>${l.replace(/^[-•*]\s+/, '')}</li>`;
      else if (l) html += `<p>${l}</p>`;
    }
    return list ? html + '</ul>' : html;
  }

  function realBubble(cls, html) {
    const d = document.createElement('div');
    d.className = 'real-msg ' + cls;
    d.innerHTML = html;
    $('#realLog').appendChild(d);
    const sc = $('#realScroll');
    sc.scrollTop = sc.scrollHeight;
    return d;
  }

  function realReset() {
    realChat = [];
    $('#realLog').innerHTML = '';
    const hello = realBubble('bot', `<div class="real-hello"><span class="real-ico">R</span><p>¡Buenas! Soy <b>REAL</b>. Preguntame cualquier duda del truco y te contesto según el reglamento de la app.</p></div>`);
    const tips = document.createElement('div');
    tips.className = 'real-tips';
    REAL_TIPS.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'real-tip';
      b.textContent = t;
      b.onclick = () => realAsk(t);
      tips.appendChild(b);
    });
    hello.appendChild(tips);
  }

  async function realAsk(q) {
    q = q.trim();
    if (!q || realBusy) return;
    $$('.real-tips').forEach((t) => t.remove());
    realBubble('me', esc(q));
    $('#realInput').value = '';
    if (!navigator.onLine) { realBubble('err', 'REAL necesita internet. El anotador sigue andando sin conexión.'); return; }
    realChat.push({ role: 'user', content: q });
    realBusy = true;
    $('.real-send').disabled = true;
    const wait = realBubble('bot wait', 'REAL está pensando <span>.</span><span>.</span><span>.</span>');
    let msg = null, err = null;
    try {
      const r = await fetch('api/real', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: realChat }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.answer) msg = data.answer;
      else if (r.status === 404 || r.status === 405 || r.status === 501) err = 'REAL funciona cuando la app está publicada en Vercel.';
      else err = data.error || 'REAL no pudo responder. Probá de nuevo.';
    } catch (_) {
      err = 'No me pude conectar con REAL. Revisá la conexión y probá de nuevo.';
    }
    wait.remove();
    if (msg) { realChat.push({ role: 'assistant', content: msg }); realBubble('bot', realFormat(msg)); }
    else { realChat.pop(); realBubble('err', esc(err)); }
    realBusy = false;
    $('.real-send').disabled = false;
  }

  function openReal() {
    closeDrawer(); closeSheet();
    if (!$('#realLog').childElementCount) realReset();
    $('#real').hidden = false;
    if (window.matchMedia('(pointer: fine)').matches) $('#realInput').focus();
  }
  function closeReal() { $('#real').hidden = true; }

  let wakeLock = null;
  async function applyWakeLock() {
    try {
      if (state.settings.awake && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        if (!wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.onrelease = () => { wakeLock = null; }; }
      } else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (_) { wakeLock = null; }
  }

  function bind() {
    $$('.team').forEach((sec) => {
      const t = +sec.dataset.team;
      $$('[data-delta]', sec).forEach((b) => b.addEventListener('click', () => change(t, +b.dataset.delta)));
      $('.board', sec).addEventListener('click', () => { if (state.settings.tapBoard) change(t, 1); });
      $('.team-name', sec).addEventListener('click', openNames);
    });
    $('#undoBtn').onclick = undo;
    $('#varBtn').onclick = openVar;
    $('#newGameBtn').onclick = showStart;
    $$('[data-start]').forEach((b) => b.onclick = () => startGame(+b.dataset.start));
    $('#startResume').onclick = hideStart;
    $('#startRules').onclick = openBook;
    $('#startReal').onclick = openReal;
    $('#realForm').onsubmit = (e) => { e.preventDefault(); realAsk($('#realInput').value); };
    $('#realClear').onclick = () => { if (!realBusy) realReset(); };
    $('#menuBtn').onclick = openDrawer;
    $('#menuScrim').onclick = closeDrawer;
    $('#bookTop').onclick = () => { const b = $('#bookScroll'), i = $('.book-index', b); b.scrollTo({ top: i ? i.offsetTop - 8 : 0, behavior: 'smooth' }); };
    $('#sheetScrim').addEventListener('click', (e) => { if (e.target.id === 'sheetScrim') closeSheet(); });
    document.addEventListener('click', (e) => {
      const c = e.target.closest('[data-close]');
      if (!c) return;
      if (c.dataset.close === 'drawer') closeDrawer(); else if (c.dataset.close === 'book') closeBook(); else if (c.dataset.close === 'real') closeReal(); else closeSheet();
    });
    $$('[data-action]').forEach((b) => b.onclick = () => {
      const a = b.dataset.action;
      if (a === 'mode') return setTarget(state.target === 30 ? 15 : 30);
      closeDrawer();
      ({
        history: openHistory,
        var: openVar,
        names: openNames,
        settings: openSettings,
        rules: openBook,
        real: openReal,
        guide: () => openSheet('Guía rápida', GUIDE),
        news: () => { openSheet('Novedades', NEWS); state.seenVersion = VERSION; save(); },
      })[a]();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { if (!$('#real').hidden) return closeReal(); closeSheet(); closeDrawer(); closeBook(); }
      if (!$('#start').hidden || !$('#book').hidden || !$('#real').hidden) return;
      if (e.target.tagName === 'INPUT') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if (e.key === 'a' || e.key === 'ArrowLeft') change(0, 1);
      if (e.key === 'l' || e.key === 'ArrowRight') change(1, 1);
    });
    window.addEventListener('resize', sizeBoards);
    if ('ResizeObserver' in window) { const boardObserver = new ResizeObserver(() => sizeBoards()); boardObserver.observe($('#table')); }
    document.addEventListener('visibilitychange', applyWakeLock);
    setInterval(renderRound, 1000);
    document.addEventListener('pointerdown', applyWakeLock, { once: true });
  }

  bind();
  render();
  showStart();
  if (state.seenVersion && state.seenVersion !== VERSION) toast(`Hay novedades en la v${VERSION}`);
  if (!state.seenVersion) { state.seenVersion = VERSION; save(); }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
