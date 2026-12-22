(() => {
  const E = Engine;
  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const BOMB = 6, KING = 7, MIRROR = 8, SCARE = 9;
  const SZ = E.SZ, NSQ = E.NSQ, LAST = SZ - 1;
  document.documentElement.style.setProperty('--n', SZ);

  const S = {
    b: null, turn: 1, sel: -1, moves: [], last: null, over: false, quiet: 0,
    hist: [], lostW: [], lostB: [], scorch: [], diff: 2, gameId: 0,
    animating: false, thinking: false,
  };
  try { S.diff = +localStorage.getItem('s2diff') || 2; } catch (e) {}

  const boardEl = $('#board'), squaresEl = $('#squares'), piecesEl = $('#pieces'),
    marksEl = $('#marks'), scorchEl = $('#scorch'), frameEl = $('#frame'), faceEl = $('#face');
  const els = new Array(NSQ).fill(null);
  const sqEls = [];

  /* ---------------- Partikeleffekter (canvas) ---------------- */
  const Fx = (() => {
    const cv = $('#fx'), cx = cv.getContext('2d');
    let W = 0, H = 0, running = false, lastT = 0;
    const parts = [];
    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    addEventListener('resize', resize); resize();
    const rnd = (a, b) => a + Math.random() * (b - a);
    function add(p) {
      p.max = p.life;
      parts.push(p);
      if (!running) { running = true; lastT = 0; requestAnimationFrame(loop); }
    }
    function loop(t) {
      const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
      lastT = t;
      cx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.delay > 0) { p.delay -= dt; continue; }
        p.life -= dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        const k = p.life / p.max;
        cx.globalAlpha = 1;
        switch (p.k) {
          case 'flake':
            p.vy += p.g * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
            cx.save(); cx.globalAlpha = Math.min(1, k * 2.5); cx.translate(p.x, p.y); cx.rotate(p.rot);
            cx.scale(1, Math.cos(p.rot * 1.7)); cx.fillStyle = p.c;
            cx.beginPath(); cx.moveTo(-p.s / 2, 0); cx.quadraticCurveTo(0, -p.s / 2, p.s / 2, 0); cx.quadraticCurveTo(0, p.s / 3, -p.s / 2, 0); cx.fill();
            cx.restore(); break;
          case 'smoke':
            p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.gr * dt;
            cx.globalAlpha = Math.min(1, (1 - k) * 6) * k * p.a; cx.fillStyle = p.c;
            cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); break;
          case 'flash': {
            const r = p.r * (1.3 - k * 0.7);
            const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
            g.addColorStop(0, `rgba(255,250,220,${k})`); g.addColorStop(0.35, `rgba(255,200,90,${k * 0.9})`);
            g.addColorStop(0.7, `rgba(220,80,20,${k * 0.5})`); g.addColorStop(1, 'rgba(120,30,0,0)');
            cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, r, 0, 7); cx.fill(); break;
          }
          case 'ring':
            cx.globalAlpha = k; cx.strokeStyle = p.c; cx.lineWidth = p.w * k + 0.5;
            cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - k * k) + 2, 0, 7); cx.stroke(); break;
          case 'spark':
            p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
            cx.globalAlpha = k; cx.strokeStyle = p.c; cx.lineWidth = p.w; cx.lineCap = 'round';
            cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); cx.stroke(); break;
        }
      }
      cx.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(loop);
      else { running = false; cx.clearRect(0, 0, W, H); }
    }
    function debris(x, y, s, colors, n, up = 1) {
      for (let i = 0; i < n; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(0.6, 1.6) * s * 3.2;
        add({ k: 'flake', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - s * 3 * up, g: s * 12, rot: rnd(0, 6), vr: rnd(-14, 14),
          s: s * rnd(0.1, 0.24), c: colors[(Math.random() * colors.length) | 0], life: rnd(0.6, 1.2) });
      }
    }
    function puff(x, y, s, n, colors, a = 0.5) {
      for (let i = 0; i < n; i++) {
        add({ k: 'smoke', x: x + rnd(-s, s) * 0.4, y: y + rnd(-s, s) * 0.3, vx: rnd(-s, s) * 0.5, vy: rnd(-s * 1.2, -s * 0.2),
          r: s * rnd(0.15, 0.35), gr: s * rnd(0.4, 0.9), a, c: colors[(Math.random() * colors.length) | 0], life: rnd(0.8, 1.6), delay: rnd(0, 0.15) });
      }
    }
    function explosion(x, y, s) {
      add({ k: 'flash', x, y, r: s * 2.4, life: 0.4 });
      add({ k: 'ring', x, y, r: s * 2.6, w: s * 0.35, c: '#fff2c0', life: 0.45 });
      add({ k: 'ring', x, y, r: s * 1.9, w: s * 0.2, c: '#c0441a', life: 0.6, delay: 0.06 });
      for (let i = 0; i < 46; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(3, 9) * s;
        add({ k: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: s * 6, w: rnd(1.5, 3.5),
          c: ['#fff3b0', '#f7c948', '#f08a24', '#d9481c'][i % 4], life: rnd(0.25, 0.6) });
      }
      debris(x, y, s, ['#2a2116', '#4e230e', '#7d4023', '#3a2a18'], 30, 1.4);
      puff(x, y, s * 1.6, 16, ['#4a4030', '#5b5240', '#2f281c', '#6b5a3e'], 0.55);
    }
    function confetti(n = 120) {
      for (let i = 0; i < n; i++) {
        add({ k: 'flake', x: rnd(0, W), y: rnd(-H * 0.3, -10), vx: rnd(-40, 40), vy: rnd(40, 140), g: 30, rot: rnd(0, 6), vr: rnd(-6, 6),
          s: rnd(10, 22), c: ['#9fb38a', '#d9b94a', '#c0662e', '#ece4c6', '#6d7a43'][i % 5], life: rnd(3, 5.5), delay: rnd(0, 1.5) });
      }
    }
    function sparkle(x, y, s) {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2, sp = rnd(1.5, 3.5) * s;
        add({ k: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0, w: 2.5, c: i % 2 ? '#fff3b0' : '#d9b94a', life: rnd(0.4, 0.8) });
      }
    }
    return { debris, explosion, puff, confetti, sparkle };
  })();

  /* ---------------- Datorns hjärna (Web Worker med reserv) ---------------- */
  let worker = null, reqId = 0;
  const pending = new Map();
  try {
    const src = EngineFactory.toString() +
      ';const E=EngineFactory();onmessage=e=>{const d=e.data;postMessage({id:d.id,m:E.chooseMove(new Int8Array(d.b),d.side,d.level,d.recent)});};';
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = (e) => {
      const p = pending.get(e.data.id);
      if (p) { pending.delete(e.data.id); p.res(e.data.m); }
    };
    worker.onerror = () => {
      worker = null;
      pending.forEach((p, id) => { pending.delete(id); p.res(E.chooseMove(...p.args)); });
    };
  } catch (e) { worker = null; }

  function think(b, side, level, recent) {
    const args = [b, side, level, recent];
    return new Promise((res) => {
      if (!worker) { setTimeout(() => res(E.chooseMove(...args)), 40); return; }
      const id = ++reqId;
      pending.set(id, { res, args });
      worker.postMessage({ id, b: Array.from(b), side, level, recent });
      setTimeout(() => { if (pending.has(id)) { pending.delete(id); res(E.chooseMove(...args)); } }, 9000);
    });
  }

  /* ---------------- Hjälpare ---------------- */
  function setPos(el, i) { el.style.setProperty('--x', i % SZ); el.style.setProperty('--y', (i / SZ) | 0); }
  function center(i) {
    const r = boardEl.getBoundingClientRect(), s = r.width / SZ;
    return [r.left + ((i % SZ) + 0.5) * s, r.top + (((i / SZ) | 0) + 0.5) * s, s];
  }
  function shake(cls) {
    frameEl.classList.remove('shake', 'bigshake');
    void frameEl.offsetWidth;
    frameEl.classList.add(cls);
    setTimeout(() => frameEl.classList.remove(cls), 650);
  }
  let faceTimer = null;
  function setFace(state, ms) {
    clearTimeout(faceTimer);
    faceEl.setAttribute('class', state);
    if (ms) faceTimer = setTimeout(() => { if (!S.over) faceEl.setAttribute('class', S.thinking ? 'think' : 'idle'); }, ms);
  }
  const bombInvolved = (b, m) => b[m.t] * b[m.f] < 0 && (Math.abs(b[m.f]) === BOMB || Math.abs(b[m.t]) === BOMB);
  const canPlay = () => !S.animating && !S.thinking && !S.over && S.turn === 1;

  /* ---------------- Rendering ---------------- */
  function buildSquares() {
    for (let i = 0; i < NSQ; i++) {
      const d = document.createElement('div');
      d.className = 'sq' + ((((i / SZ) | 0) + (i % SZ)) % 2 ? ' d' : '');
      d.style.setProperty('--sx', (Math.random() * 100) + '%');
      d.style.setProperty('--sy', (Math.random() * 100) + '%');
      d.style.setProperty('--so', (0.08 + Math.random() * 0.35).toFixed(2));
      squaresEl.appendChild(d);
      sqEls.push(d);
    }
  }
  function makePiece(i, p) {
    const el = document.createElement('div');
    el.className = 'piece';
    el.dataset.p = p;
    el.innerHTML = `<div class="in">${Pieces.svg(Math.abs(p), p > 0)}</div>`;
    el.style.setProperty('--bd', (-Math.random() * 2.6).toFixed(2) + 's');
    setPos(el, i);
    piecesEl.appendChild(el);
    els[i] = el;
    return el;
  }
  function renderAll(spawn) {
    piecesEl.innerHTML = '';
    els.fill(null);
    for (let i = 0; i < NSQ; i++) {
      if (!S.b[i]) continue;
      const el = makePiece(i, S.b[i]);
      if (spawn) {
        const r = (i / SZ) | 0, dist = r < SZ / 2 ? r : LAST - r;
        el.style.setProperty('--sd', (dist * 0.12 + (i % SZ) * 0.03).toFixed(2) + 's');
        el.classList.add('spawn');
        setTimeout(() => el.classList.remove('spawn'), 1200);
      }
    }
    scorchEl.innerHTML = '';
    S.scorch.forEach(addScorchEl);
    renderTrays();
    updateLast();
    updateDanger(false);
  }
  /* Säkerhetsnät: se till att DOM matchar brädet efter animationer. */
  function reconcile() {
    for (let i = 0; i < NSQ; i++) {
      const p = S.b[i], el = els[i];
      if (!p) { if (el) { el.remove(); els[i] = null; } continue; }
      if (!el || +el.dataset.p !== p) { if (el) el.remove(); makePiece(i, p); }
    }
  }
  function addScorchEl(i) {
    const d = document.createElement('div');
    d.className = 'scorch';
    setPos(d, i);
    d.style.setProperty('--r', (Math.random() * 360 | 0) + 'deg');
    scorchEl.appendChild(d);
  }
  function renderTrays() {
    const fill = (el, list, white) => {
      el.innerHTML = '';
      [...list].sort((a, b) => b - a).forEach((t) => {
        const d = document.createElement('div');
        d.className = 'tp';
        d.innerHTML = Pieces.svg(t, white);
        el.appendChild(d);
      });
    };
    fill($('#trayTop'), S.lostW, true);
    fill($('#trayBottom'), S.lostB, false);
  }
  function updateLast() {
    sqEls.forEach((s) => s.classList.remove('last'));
    if (S.last) { sqEls[S.last.f].classList.add('last'); sqEls[S.last.t].classList.add('last'); }
  }
  function updateDanger(withSound) {
    els.forEach((e) => e && e.classList.remove('danger'));
    if (S.over) return;
    for (const side of [1, -1]) {
      if (E.hasKing(S.b, side) && E.kingAttacked(S.b, side)) {
        const k = S.b.indexOf(side * KING);
        if (els[k]) els[k].classList.add('danger');
        if (side === 1 && withSound) Snd.danger();
      }
    }
  }

  /* ---------------- Val & förhandsvisning ---------------- */
  function select(i) {
    deselect();
    S.sel = i;
    S.moves = E.genMoves(S.b, 1, false).filter((m) => m.f === i);
    sqEls[i].classList.add('sel');
    els[i] && els[i].classList.add('lifted');
    Snd.select();
    const z = E.fearZone(S.b, 1);
    if (z) z.forEach((v, idx) => {
      if (!v || S.b[idx] === -SCARE) return;
      const d = document.createElement('div');
      d.className = 'mk fear';
      setPos(d, idx);
      marksEl.appendChild(d);
    });
    const seen = new Set();
    let k = 0;
    for (const m of S.moves) {
      if (seen.has(m.t)) continue;
      seen.add(m.t);
      const d = document.createElement('div');
      d.className = 'mk' + (S.b[m.t] > 0 ? ' swap' : S.b[m.t] ? (bombInvolved(S.b, m) ? ' boom' : ' cap') : '');
      setPos(d, m.t);
      d.style.setProperty('--dl', (k++ * 0.015).toFixed(3) + 's');
      marksEl.appendChild(d);
    }
  }
  function deselect() {
    if (S.sel >= 0) {
      sqEls[S.sel].classList.remove('sel');
      els[S.sel] && els[S.sel].classList.remove('lifted');
    }
    S.sel = -1; S.moves = []; armed = -1;
    marksEl.innerHTML = '';
    preview(-1);
  }
  let previewAt = -2;
  function preview(i) {
    if (i === previewAt) return;
    previewAt = i;
    sqEls.forEach((s) => s.classList.remove('blast'));
    if (S.sel < 0 || i < 0) return;
    const m = S.moves.find((x) => x.t === i);
    if (!m || !bombInvolved(S.b, m)) return;
    const res = E.applyMove(S.b, m, true);
    for (const ex of res.ev.exps) {
      sqEls[ex.center].classList.add('blast');
      for (const [idx] of ex.removed) sqEls[idx].classList.add('blast');
    }
  }

  function idxFromEvent(e) {
    const r = boardEl.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return -1;
    return ((y * SZ) | 0) * SZ + ((x * SZ) | 0);
  }

  let armed = -1;
  function onSquare(i, touch) {
    if (!canPlay()) return;
    if (S.sel >= 0) {
      const ms = S.moves.filter((m) => m.t === i);
      // På touch finns ingen hover: första trycket på ett bombdrag visar sprängområdet, andra utför draget.
      if (ms.length && touch && bombInvolved(S.b, ms[0]) && armed !== i) {
        armed = i;
        previewAt = -2;
        preview(i);
        return;
      }
      armed = -1;
      if (ms.length) {
        deselect();
        if (ms.length > 1) choosePromo(ms); else playerMove(ms[0]);
        return;
      }
      if (i === S.sel) { deselect(); return; }
    }
    if (S.b[i] > 0) select(i); else deselect();
  }

  function choosePromo(ms) {
    const box = $('#promo');
    box.innerHTML = '';
    for (const m of ms) {
      const bt = document.createElement('button');
      bt.className = 'btn';
      bt.innerHTML = Pieces.svg(m.pr, true);
      bt.onclick = (e) => { e.stopPropagation(); box.classList.add('hidden'); playerMove(m); };
      box.appendChild(bt);
    }
    box.onclick = () => box.classList.add('hidden');
    box.classList.remove('hidden');
  }

  /* ---------------- Drag & animationer ---------------- */
  function snapshot(side) {
    return { b: S.b, last: S.last, quiet: S.quiet, lostW: [...S.lostW], lostB: [...S.lostB], scorch: [...S.scorch], turn: side };
  }

  async function playerMove(m) {
    await doMove(m, 1);
    if (!S.over) aiTurn();
  }

  async function doMove(m, side) {
    const gid = S.gameId;
    S.animating = true;
    document.body.classList.remove('myturn');
    S.hist.push(snapshot(side));
    const before = S.b;
    const res = E.applyMove(before, m, true);
    S.b = res.b;
    await animate(m, res, before, side);
    if (gid !== S.gameId) return;

    S.last = m;
    S.quiet = res.ev.captured ? 0 : S.quiet + 1;
    let lw = 0, lb = 0;
    const lose = (pc) => {
      if (pc > 0) { S.lostW.push(pc); lw += E.VAL[pc]; } else { S.lostB.push(-pc); lb += E.VAL[-pc]; }
    };
    if (res.ev.captured && Math.abs(res.ev.captured) !== KING) lose(res.ev.captured);
    for (const ex of res.ev.exps) for (const [, pc] of ex.removed) lose(pc);
    renderTrays();
    reconcile();
    updateLast();
    S.animating = false;

    if (lb > lw) setFace('hurt', 1400);
    else if (lw > lb) setFace('glee', 1400);

    if (!E.hasKing(S.b, -side)) return endGame(side);
    if (S.quiet >= 120 || E.onlyKings(S.b)) return endGame(0);
    S.turn = -side;
    if (!E.genMoves(S.b, S.turn, false).length) return endGame(side);
    updateDanger(side === -1);
    if (S.turn === 1) document.body.classList.add('myturn');
  }

  async function animateSwap(m) {
    const a = els[m.f], b = els[m.t];
    [a, b].forEach((e) => { if (e) { e.classList.remove('lifted', 'danger'); e.classList.add('blink'); } });
    Snd.mirror();
    const [x1, y1, s] = center(m.f), [x2, y2] = center(m.t);
    Fx.sparkle(x1, y1, s * 0.7);
    await sleep(280);
    [[a, m.t], [b, m.f]].forEach(([e, i]) => {
      if (!e) return;
      e.classList.add('notrans');
      setPos(e, i);
      void e.offsetWidth;
      e.classList.remove('notrans', 'blink');
      e.classList.add('unblink');
    });
    els[m.t] = a; els[m.f] = b;
    Fx.sparkle(x2, y2, s * 0.7);
    Fx.sparkle(x1, y1, s * 0.5);
    await sleep(420);
    [a, b].forEach((e) => e && e.classList.remove('unblink'));
  }

  async function animate(m, res, before, side) {
    if (res.ev.swap) return animateSwap(m);
    const el = els[m.f], victim = els[m.t];
    const t = Math.abs(before[m.f]);
    els[m.f] = null;
    const leap = t === 2 || t === 5;
    if (el) {
      el.classList.remove('lifted', 'danger');
      el.classList.add('moving', leap ? 'leap' : 'hop');
      if (leap) el.classList.add('slow');
      setPos(el, m.t);
    }
    leap ? Snd.leap() : Snd.move();
    await sleep(leap ? 500 : 340);
    if (el) el.classList.remove('moving', 'leap', 'hop', 'slow');
    els[m.t] = el;

    if (victim) {
      if (el) { el.classList.add('bite'); setTimeout(() => el.classList.remove('bite'), 400); }
      killVictim(victim, m.t, before[m.t]);
      Snd.capture();
      shake('shake');
      await sleep(res.ev.exps.length ? 220 : 480);
    }
    if (m.pr && el) {
      el.dataset.p = side * m.pr;
      el.querySelector('.in').innerHTML = Pieces.svg(m.pr, side > 0);
      el.classList.add('promo');
      const [x, y, s] = center(m.t);
      Fx.sparkle(x, y, s);
      Snd.promote();
      await sleep(700);
      el.classList.remove('promo');
    }
    for (const ex of res.ev.exps) {
      const [x, y, s] = center(ex.center);
      Fx.explosion(x, y, s);
      Snd.boom();
      shake('bigshake');
      for (const [idx] of ex.removed) {
        const e2 = els[idx];
        els[idx] = null;
        if (e2) burnPiece(e2, idx, ex.center);
      }
      S.scorch.push(ex.center);
      addScorchEl(ex.center);
      await sleep(340);
    }
    if (res.ev.exps.length) await sleep(450);
  }

  function killVictim(vel, i, pc) {
    vel.classList.remove('danger', 'lifted');
    vel.classList.add('die');
    const [x, y, s] = center(i);
    setTimeout(() => {
      Fx.debris(x, y, s, [Pieces.color(Math.abs(pc), pc > 0), '#5a2c17', '#2a2116', '#9b3b16'], 28);
      Fx.puff(x, y, s, 6, ['#d8d0b0', '#a89a78'], 0.35);
    }, 280);
    const g = document.createElement('div');
    g.className = 'ghost';
    g.innerHTML = Pieces.GHOST;
    setPos(g, i);
    setTimeout(() => { piecesEl.appendChild(g); Snd.ghost(); }, 350);
    setTimeout(() => g.remove(), 2100);
    setTimeout(() => vel.remove(), 760);
  }

  function burnPiece(el, idx, c0) {
    const dx = (idx % SZ) - (c0 % SZ), dy = ((idx / SZ) | 0) - ((c0 / SZ) | 0);
    el.style.setProperty('--dx', (dx * 120 + (Math.random() - 0.5) * 60) + '%');
    el.style.setProperty('--dy', (dy * 120 - 80 - Math.random() * 60) + '%');
    el.style.setProperty('--rot', ((Math.random() - 0.5) * 900 | 0) + 'deg');
    el.classList.remove('danger', 'lifted');
    el.classList.add('burn');
    const [x, y, s] = center(idx);
    Fx.debris(x, y, s, ['#2a2116', '#4e230e', '#f08a24'], 10);
    setTimeout(() => el.remove(), 800);
  }

  /* ---------------- Datorns tur ---------------- */
  async function aiTurn() {
    const gid = S.gameId;
    S.thinking = true;
    setFace('think');
    const t0 = Date.now();
    const recent = S.hist.slice(-10).map((h) => h.b.join(','));
    const m = await think(S.b, -1, S.diff, recent);
    await sleep(Math.max(0, 600 - (Date.now() - t0)));
    if (gid !== S.gameId) return;
    S.thinking = false;
    setFace('idle');
    if (!m) return endGame(1);
    await doMove(m, -1);
  }

  /* ---------------- Slut, nytt spel, ångra ---------------- */
  async function endGame(winner) {
    S.over = true;
    S.animating = false;
    S.thinking = false;
    document.body.classList.remove('myturn');
    updateDanger(false);
    const gid = S.gameId;
    await sleep(800);
    if (gid !== S.gameId) return;
    const art = $('#endArt');
    const big = (t, w) => `<div class="big">${Pieces.svg(t, w)}</div>`;
    const small = (t, w) => `<div class="small">${Pieces.svg(t, w)}</div>`;
    if (winner === 1) {
      art.className = 'win';
      art.innerHTML = small(KING, false) + big(KING, true);
      setFace('dead');
      Snd.win();
      Fx.confetti(140);
    } else if (winner === -1) {
      art.className = 'lose';
      art.innerHTML = big(KING, false) + small(KING, true);
      setFace('laugh');
      Snd.lose();
      setTimeout(() => Snd.laugh(), 1700);
    } else {
      art.className = 'draw';
      art.innerHTML = small(KING, true) + small(KING, false);
      setFace('idle');
    }
    $('#end').classList.remove('hidden');
  }

  function newGame() {
    if (S.animating) return;
    S.gameId++;
    Object.assign(S, {
      b: E.initBoard(), turn: 1, sel: -1, moves: [], last: null, over: false, quiet: 0,
      hist: [], lostW: [], lostB: [], scorch: [], thinking: false, animating: false,
    });
    $('#end').classList.add('hidden');
    $('#promo').classList.add('hidden');
    marksEl.innerHTML = '';
    sqEls.forEach((s) => s.classList.remove('sel', 'blast'));
    setFace('idle');
    renderAll(true);
    document.body.classList.add('myturn');
  }

  function undo() {
    if (S.animating || !S.hist.length) return;
    let h;
    do { h = S.hist.pop(); } while (h.turn !== 1 && S.hist.length);
    if (h.turn !== 1) return;
    S.gameId++;
    Object.assign(S, {
      b: h.b, last: h.last, quiet: h.quiet, lostW: h.lostW, lostB: h.lostB, scorch: h.scorch,
      turn: 1, over: false, thinking: false, animating: false,
    });
    deselect();
    $('#end').classList.add('hidden');
    $('#promo').classList.add('hidden');
    setFace('idle');
    renderAll(false);
    document.body.classList.add('myturn');
    Snd.leap();
  }

  /* ---------------- Pjäsbok (regler utan text) ---------------- */
  function miniGrid(cells, size, extra = {}) {
    let h = `<div class="mini${size === 3 ? ' s3' : ''}">`;
    cells.forEach((c, k) => {
      const r = (k / size) | 0, cc = k % size;
      h += `<i class="${(r + cc) % 2 ? 'd ' : ''}${c}">${extra[k] || ''}</i>`;
    });
    return h + '</div>';
  }
  function pattern(t) {
    const cells = Array(49).fill('');
    if (t === MIRROR) {
      for (let k = 0; k < 49; k++) {
        const dr = Math.abs(((k / 7) | 0) - 3), dc = Math.abs((k % 7) - 3);
        cells[k] = Math.max(dr, dc) === 1 ? 'mv sw' : 'sw';
      }
      cells[24] = 'me';
      return cells;
    }
    cells[24] = 'me';
    if (t === 1) {
      cells[17] = 'mv'; cells[10] = 'ft'; cells[16] = 'cp'; cells[18] = 'cp';
      return cells;
    }
    // pjäsen står på (3,3); minibrädet visar rad/kolumn 0–6
    const b = new Int8Array(NSQ);
    b[3 * SZ + 3] = t;
    for (const m of E.genMoves(b, 1, false)) {
      const r = (m.t / SZ) | 0, c = m.t % SZ;
      if (r >= 0 && r < 7 && c >= 0 && c < 7) cells[r * 7 + c] = 'mv';
    }
    return cells;
  }
  function buildBook() {
    const box = $('#bookCards');
    box.innerHTML = '';
    for (const t of [5, 6, MIRROR, SCARE, 1, 3, 4, 7]) {
      const card = document.createElement('div');
      card.className = 'card' + (t === 5 || t === 6 || t === MIRROR || t === SCARE ? ' new' : '');
      let h = `<div class="ic">${Pieces.svg(t, true)}</div>`;
      const g = miniGrid(pattern(t), 7, { 24: Pieces.svg(t, true) });
      if (t === BOMB) {
        const blast = Array(9).fill('bl');
        blast[0] = 'kg';
        const ex = miniGrid(blast, 3, { 4: Pieces.svg(BOMB, false), 0: Pieces.svg(KING, false), 8: Pieces.svg(4, true), 2: Pieces.svg(1, false) });
        h += `<div class="col">${g}${ex}</div>`;
      } else if (t === SCARE) {
        // fiender får inte gå till rutorna runt fågelskrämman
        const zone = miniGrid(['fz no', 'fz', 'fz', 'fz', 'me', 'fz', 'fz', 'fz', 'fz no'], 3, { 4: Pieces.svg(SCARE, true), 0: Pieces.svg(5, false), 8: Pieces.svg(4, false) });
        h += `<div class="col">${g}${zone.replace('mini s3', 'mini s3 zone')}</div>`;
      } else if (t === MIRROR) {
        const sw = ['', '', '', '', 'me', '', '', '', ''];
        const before = miniGrid(sw, 3, { 4: Pieces.svg(MIRROR, true), 2: Pieces.svg(4, true) });
        const after = miniGrid(sw, 3, { 4: Pieces.svg(4, true), 2: Pieces.svg(MIRROR, true) });
        h += `<div class="col">${g}<div style="display:flex;gap:4px;align-items:center">${before}<svg class="arrow" viewBox="0 0 40 30" style="width:26px"><path d="M4 10 H32 M24 3 L34 10 M36 20 H8 M16 27 L6 20" stroke="#2a2116" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>${after}</div></div>`;
      } else h += g;
      card.innerHTML = h;
      box.appendChild(card);
    }
    const rule = document.createElement('div');
    rule.className = 'card rule';
    const arrow = '<svg class="arrow" viewBox="0 0 40 30"><path d="M4 15 H32 M24 6 L34 15 L24 24" stroke="#2a2116" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const deadFace = faceEl.outerHTML.replace('id="face"', '').replace(/class="[^"]*"/, 'class="dead"');
    rule.innerHTML = `<div class="ic">${Pieces.svg(5, true)}</div>${arrow}<div class="ic">${Pieces.svg(KING, false)}</div>${arrow}<div class="ic face-mini">${deadFace}</div>`;
    box.appendChild(rule);
  }

  /* ---------------- Kontroller ---------------- */
  function renderFace(swap) {
    faceEl.innerHTML = Faces.svg(S.diff);
    if (swap) {
      faceEl.parentElement.classList.remove('morph');
      void faceEl.parentElement.offsetWidth;
      faceEl.parentElement.classList.add('morph');
      const r = faceEl.getBoundingClientRect();
      Fx.puff(r.left + r.width / 2, r.top + r.height / 2, r.width * 0.6, 14, ['#d8d0b0', '#a89a78', '#6b5a3e'], 0.6);
    }
  }
  // Startskärm: välj motståndare
  const startEl = $('#start');
  function showStart() {
    if (S.animating) return;
    newGame(); // pjäserna ställs upp bakom startskärmen
    startEl.querySelectorAll('.lvl').forEach((b) => b.classList.toggle('on', +b.dataset.d === S.diff));
    startEl.classList.remove('hidden', 'leave');
    document.body.classList.add('choosing');
  }
  startEl.querySelectorAll('.lvl').forEach((b) => {
    const d = +b.dataset.d;
    b.querySelector('.pf').innerHTML = Faces.svg(d);
    b.querySelector('.pips').innerHTML = '<i></i>'.repeat(d);
    b.onclick = () => {
      if (startEl.classList.contains('leave')) return;
      Snd.init(); Snd.select();
      S.diff = d;
      try { localStorage.setItem('s2diff', d); } catch (e) {}
      startEl.classList.add('leave');
      setTimeout(() => {
        startEl.classList.add('hidden');
        document.body.classList.remove('choosing');
        renderFace(true);
      }, 350);
    };
  });
  $('#btnNew').onclick = showStart;
  $('#again').onclick = showStart;
  $('#btnUndo').onclick = undo;
  $('#btnSound').onclick = () => { Snd.init(); document.body.classList.toggle('mute', !Snd.toggle()); };
  $('#btnBook').onclick = () => { buildBook(); $('#book').classList.remove('hidden'); };
  $('#bookClose').onclick = () => $('#book').classList.add('hidden');
  $('#book').onclick = (e) => { if (e.target.id === 'book') $('#book').classList.add('hidden'); };
  document.body.classList.toggle('mute', !Snd.on);

  boardEl.addEventListener('pointerdown', (e) => { const i = idxFromEvent(e); if (i >= 0) onSquare(i, e.pointerType !== 'mouse'); });
  boardEl.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') preview(idxFromEvent(e)); });
  boardEl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') preview(-1); });
  document.addEventListener('pointerdown', () => Snd.init());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { deselect(); $('#book').classList.add('hidden'); }
    if ((e.key === 'z' || e.key === 'Z') && (e.metaKey || e.ctrlKey)) undo();
  });

  // Fågelskrämmans pupiller följer muspekaren
  document.addEventListener('pointermove', (e) => {
    const r = faceEl.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(3.5, d / 40);
    faceEl.querySelectorAll('.pupil').forEach((p) => { p.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`; });
  });

  // Handritad "line boil": byt brusfilter några gånger per sekund
  let boil = 0;
  setInterval(() => {
    document.body.classList.remove('b' + boil);
    boil = (boil + 1) % 3;
    document.body.classList.add('b' + boil);
  }, 190);


  // Kråkan på elledningen: gör något litet då och då (inte för ofta)
  (() => {
    const g = document.getElementById('wirecrow');
    if (!g) return;
    // Ledningen: kvadratisk kurva från stolpen (1385,368) via (1200,460) till (980,380)
    const at = (t) => {
      const u = 1 - t;
      return [u * u * 1385 + 2 * t * u * 1200 + t * t * 980, u * u * 368 + 2 * t * u * 460 + t * t * 380];
    };
    const T0 = 0.06, T1 = 0.3; // håll kråkan nära stolpen, en bit från brädet
    let t = 0.14;
    const place = () => { const [x, y] = at(t); g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + 1).toFixed(1)})`); };
    place();
    const play = (cls, ms) => { g.classList.add(cls); setTimeout(() => g.classList.remove(cls), ms); };
    function walk() {
      let to = T0 + Math.random() * (T1 - T0);
      if (Math.abs(to - t) < 0.05) to = t < (T0 + T1) / 2 ? T1 : T0;
      g.classList.toggle('flip', to < t); // huvudet pekar åt vänster; vänd när den går mot stolpen
      g.classList.add('walk');
      const from = t, dur = Math.abs(to - from) * 9000, start = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - start) / dur);
        t = from + (to - from) * k;
        place();
        if (k < 1) requestAnimationFrame(step);
        else g.classList.remove('walk');
      };
      requestAnimationFrame(step);
    }
    const acts = [
      walk, walk,
      () => play('peck', 1000),
      () => play('look', 1600),
      () => play('hop', 550),
      () => g.classList.toggle('flip'),
    ];
    (function next() {
      setTimeout(() => {
        if (!document.hidden) acts[(Math.random() * acts.length) | 0]();
        next();
      }, 9000 + Math.random() * 14000);
    })();
  })();

  buildSquares();
  renderFace(false);
  showStart();
})();
