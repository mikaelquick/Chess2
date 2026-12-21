/* Chess2 — regelmotor + AI.
 * Bräde 10x10, index = rad*10 + kolumn, rad 0 = datorns baksida (svart), rad 9 = spelarens (vit).
 * Positiva tal = spelaren (vit), negativa = datorn (svart).
 *
 * Pjäser:
 *  1 Bonde   – som vanligt (1 steg, 2 från start, slår diagonalt). Befordras på sista raden.
 *  2 Springare – som vanligt.
 *  3 Löpare  – som vanligt.
 *  4 Torn    – som vanligt.
 *  5 Kråka   (NY) – hoppar exakt 2 eller 3 rutor i någon av 8 riktningar, över allt i vägen.
 *  6 Rostbomb (NY) – 1 steg åt alla håll eller glider 2 steg rakt. När den slår ELLER blir slagen
 *                    exploderar den: allt runtom (utom kungar) förstörs, och andra bomber kedjereagerar.
 *  7 Kung    – 1 steg åt alla håll. Immun mot explosioner. Den som tar kungen vinner.
 *  8 Spegel  (NY) – går/slår 1 steg åt alla håll, ELLER byter plats med valfri egen pjäs inom 3 rutor
 *                   (inte en annan spegel, och en bonde får inte hamna på första/sista raden).
 *  9 Fågelskrämma (NY) – går 1 steg rakt fram eller bak, kan inte slå. Fiendens pjäser får inte gå
 *                   till rutorna runt den (men får slå själva fågelskrämman). Explosioner bryr sig inte.
 *  Damen och springaren är borttagna från startuppställningen. Varannan bonde är en fågelskrämma.
 *
 * Filen är skriven som en fabrik så att den kan köras både i sidan och i en Web Worker.
 */
function EngineFactory() {
  const P = 1, N = 2, B = 3, R = 4, C = 5, X = 6, K = 7, M = 8, F = 9;
  const VAL = [0, 100, 310, 325, 500, 470, 340, 0, 300, 170];
  const ORDV = [0, 1, 3, 3.2, 5, 4.7, 3.4, 100, 3, 1.7];
  const MATE = 1000000, INF = 1e9;
  const PROMOS = [C, R, X, B, M];
  const BACK = [R, M, B, C, X, K, C, B, M, R];

  const KD = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const ND = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const CD = [];
  KD.forEach(([a, b]) => { CD.push([a * 2, b * 2]); CD.push([a * 3, b * 3]); });
  const OD = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const DD = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  function leapTable(D) {
    const t = [];
    for (let i = 0; i < 100; i++) {
      const r = (i / 10) | 0, c = i % 10, a = [];
      for (const [dr, dc] of D) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < 10 && cc >= 0 && cc < 10) a.push(rr * 10 + cc);
      }
      t.push(a);
    }
    return t;
  }
  function rayTable(D) {
    const t = [];
    for (let i = 0; i < 100; i++) {
      const r = (i / 10) | 0, c = i % 10, rays = [];
      for (const [dr, dc] of D) {
        const ray = [];
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < 10 && cc >= 0 && cc < 10) { ray.push(rr * 10 + cc); rr += dr; cc += dc; }
        rays.push(ray);
      }
      t.push(rays);
    }
    return t;
  }
  const KT = leapTable(KD), NT = leapTable(ND), CT = leapTable(CD);
  const ORAY = rayTable(OD), DRAY = rayTable(DD);
  const SD = [];
  for (let dr = -3; dr <= 3; dr++) for (let dc = -3; dc <= 3; dc++) if (dr || dc) SD.push([dr, dc]);
  const ST = leapTable(SD);
  const CENT = [];
  for (let i = 0; i < 100; i++) {
    const r = (i / 10) | 0, c = i % 10;
    CENT.push((4.5 - Math.abs(c - 4.5)) + (4.5 - Math.abs(r - 4.5)));
  }

  function initBoard() {
    const b = new Int8Array(100);
    for (let c = 0; c < 10; c++) {
      b[c] = -BACK[c];
      const front = c % 2 ? F : P; // varannan bonde är en fågelskrämma
      b[10 + c] = -front;
      b[80 + c] = front;
      b[90 + c] = BACK[c];
    }
    return b;
  }

  function addP(out, f, t, promo) {
    if (promo) for (const pr of PROMOS) out.push({ f, t, pr });
    else out.push({ f, t, pr: 0 });
  }

  // Rutor runt fiendens fågelskrämmor som 'side' inte får gå till (1 = skrämd ruta).
  function fearZone(b, side) {
    let z = null;
    const ef = -side * F;
    for (let i = 0; i < 100; i++) {
      if (b[i] !== ef) continue;
      if (!z) z = new Uint8Array(100);
      for (const n of KT[i]) z[n] = 1;
    }
    return z;
  }

  function genMoves(b, side, caps) {
    const out = genRaw(b, side, caps);
    const z = fearZone(b, side);
    if (!z) return out;
    const ef = -side * F;
    return out.filter((m) => {
      if (z[m.t] && b[m.t] !== ef) return false;
      if (b[m.t] * side > 0 && z[m.f]) return false; // spegelbyte: den andra pjäsen landar på m.f
      return true;
    });
  }

  function genRaw(b, side, caps) {
    const out = [];
    for (let i = 0; i < 100; i++) {
      const p = b[i];
      if (p === 0 || (p > 0) !== (side > 0)) continue;
      const t = p < 0 ? -p : p;
      switch (t) {
        case P: {
          const r = (i / 10) | 0, c = i % 10, dr = side > 0 ? -1 : 1, r1 = r + dr;
          if (r1 < 0 || r1 > 9) break;
          const last = r1 === (side > 0 ? 0 : 9);
          const one = r1 * 10 + c;
          if (!caps && b[one] === 0) {
            addP(out, i, one, last);
            if (r === (side > 0 ? 8 : 1)) {
              const two = (r + 2 * dr) * 10 + c;
              if (b[two] === 0) out.push({ f: i, t: two, pr: 0 });
            }
          }
          if (c > 0 && b[one - 1] * side < 0) addP(out, i, one - 1, last);
          if (c < 9 && b[one + 1] * side < 0) addP(out, i, one + 1, last);
          break;
        }
        case N: leap(b, side, caps, i, NT[i], out); break;
        case K: leap(b, side, caps, i, KT[i], out); break;
        case C: leap(b, side, caps, i, CT[i], out); break;
        case B: slide(b, side, caps, i, DRAY[i], out); break;
        case R: slide(b, side, caps, i, ORAY[i], out); break;
        case M: {
          leap(b, side, caps, i, KT[i], out);
          if (caps) break;
          const r = (i / 10) | 0, edge = r === 0 || r === 9;
          for (const t2 of ST[i]) {
            const q = b[t2];
            if (q * side <= 0 || q === M || q === -M) continue;
            if (edge && (q === P || q === -P)) continue;
            out.push({ f: i, t: t2, pr: 0 });
          }
          break;
        }
        case F: {
          if (caps) break;
          const r = (i / 10) | 0;
          if (r > 0 && b[i - 10] === 0) out.push({ f: i, t: i - 10, pr: 0 });
          if (r < 9 && b[i + 10] === 0) out.push({ f: i, t: i + 10, pr: 0 });
          break;
        }
        case X: {
          leap(b, side, caps, i, KT[i], out);
          for (const ray of ORAY[i]) {
            if (ray.length >= 2 && b[ray[0]] === 0) {
              const q = b[ray[1]];
              if (q === 0) { if (!caps) out.push({ f: i, t: ray[1], pr: 0 }); }
              else if (q * side < 0) out.push({ f: i, t: ray[1], pr: 0 });
            }
          }
          break;
        }
      }
    }
    return out;
  }
  function leap(b, side, caps, f, list, out) {
    for (const t of list) {
      const q = b[t];
      if (q === 0) { if (!caps) out.push({ f, t, pr: 0 }); }
      else if (q * side < 0) out.push({ f, t, pr: 0 });
    }
  }
  function slide(b, side, caps, f, rays, out) {
    for (const ray of rays) {
      for (const t of ray) {
        const q = b[t];
        if (q === 0) { if (!caps) out.push({ f, t, pr: 0 }); continue; }
        if (q * side < 0) out.push({ f, t, pr: 0 });
        break;
      }
    }
  }

  /* Utför ett drag. Med rec=true returneras även vad som hände (för animationer). */
  function applyMove(b, m, rec) {
    const nb = b.slice();
    const p = nb[m.f], tgt = nb[m.t];
    if (tgt * p > 0) { // spegelbyte
      nb[m.t] = p; nb[m.f] = tgt;
      return rec ? { b: nb, ev: { captured: 0, exps: [], swap: true } } : nb;
    }
    nb[m.f] = 0;
    nb[m.t] = m.pr ? (p > 0 ? m.pr : -m.pr) : p;
    const ev = rec ? { captured: tgt, exps: [] } : null;
    if (tgt !== 0 && (p === X || p === -X || tgt === X || tgt === -X)) explode(nb, m.t, ev);
    return rec ? { b: nb, ev } : nb;
  }
  function explode(nb, center, ev) {
    const done = new Uint8Array(100);
    const q = [center];
    done[center] = 1;
    while (q.length) {
      const c = q.shift();
      const removed = [];
      const pc = nb[c];
      if (pc !== 0 && pc !== K && pc !== -K) { removed.push([c, pc]); nb[c] = 0; }
      for (const n of KT[c]) {
        const v = nb[n];
        if (v === 0 || v === K || v === -K) continue;
        if (v === X || v === -X) {
          if (!done[n]) { done[n] = 1; q.push(n); }
          continue;
        }
        removed.push([n, v]);
        nb[n] = 0;
      }
      if (ev) ev.exps.push({ center: c, removed });
    }
  }

  function hasKing(b, side) { return b.indexOf(side * K) >= 0; }
  function kingAttacked(b, side) {
    const k = side * K;
    return genMoves(b, -side, true).some(m => b[m.t] === k);
  }
  function onlyKings(b) {
    for (let i = 0; i < 100; i++) if (b[i] !== 0 && b[i] !== K && b[i] !== -K) return false;
    return true;
  }

  function evaluate(b) {
    let s = 0;
    for (let i = 0; i < 100; i++) {
      const p = b[i];
      if (p === 0) continue;
      const t = p < 0 ? -p : p, r = (i / 10) | 0, c = i % 10;
      let v = VAL[t];
      if (t === P) {
        const adv = p > 0 ? 8 - r : r - 1;
        v += adv * adv * 3 + (c >= 3 && c <= 6 ? 6 : 0);
      } else if (t === F) {
        // en fågelskrämma skyddar mest framför de egna pjäserna
        const adv = p > 0 ? 8 - r : r - 1;
        v += (adv >= 0 && adv <= 2 ? 10 : 0) + CENT[i] * 2;
      } else if (t === K) {
        v += (p > 0 ? (r >= 8 ? 25 : 0) : (r <= 1 ? 25 : 0)) - CENT[i] * 3;
      } else {
        v += CENT[i] * (t === C ? 5 : 4);
      }
      s += p > 0 ? v : -v;
    }
    return s;
  }

  function order(moves, b) {
    for (const m of moves) {
      const cap = b[m.t], p = b[m.f];
      let s = 0;
      if (cap * p < 0) s = 10 * ORDV[cap < 0 ? -cap : cap] - ORDV[p < 0 ? -p : p] + 50;
      if (m.pr) s += 40 + ORDV[m.pr];
      m.s = s;
    }
    moves.sort((a, c) => c.s - a.s);
  }

  let nodes = 0, deadline = 0, aborted = false, canAbort = false;
  function tick() {
    if (((++nodes) & 1023) === 0 && canAbort && Date.now() > deadline) aborted = true;
  }

  function negamax(b, depth, alpha, beta, side, ply) {
    tick();
    if (aborted) return 0;
    if (depth <= 0) return qs(b, alpha, beta, side, 0, ply);
    const moves = genMoves(b, side, false);
    if (!moves.length) return -MATE + ply;
    const ek = -side * K;
    for (const m of moves) if (b[m.t] === ek) return MATE - ply;
    order(moves, b);
    let best = -INF;
    for (const m of moves) {
      const s = -negamax(applyMove(b, m, false), depth - 1, -beta, -alpha, -side, ply + 1);
      if (aborted) return 0;
      if (s > best) {
        best = s;
        if (s > alpha) { alpha = s; if (alpha >= beta) break; }
      }
    }
    return best;
  }

  function qs(b, alpha, beta, side, qd, ply) {
    tick();
    if (aborted) return 0;
    const moves = genMoves(b, side, true);
    const ek = -side * K;
    for (const m of moves) if (b[m.t] === ek) return MATE - ply;
    const stand = evaluate(b) * side;
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd >= 5) return stand;
    order(moves, b);
    let best = stand;
    for (const m of moves) {
      const s = -qs(applyMove(b, m, false), -beta, -alpha, -side, qd + 1, ply + 1);
      if (aborted) return 0;
      if (s > best) {
        best = s;
        if (s > alpha) { alpha = s; if (alpha >= beta) break; }
      }
    }
    return best;
  }

  const LEVELS = [
    null,
    { d: 1, noise: 160, t: 400 },
    { d: 2, noise: 30, t: 1200 },
    { d: 4, noise: 0, t: 1800 },
  ];

  /* Väljer datorns drag. recent = lista av nyliga positioner (strängar) för att undvika upprepning. */
  function chooseMove(b, side, level, recent) {
    const cfg = LEVELS[level] || LEVELS[2];
    let moves = genMoves(b, side, false);
    if (!moves.length) return null;
    const ek = -side * K;
    for (const m of moves) if (b[m.t] === ek) return m;
    for (let i = moves.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [moves[i], moves[j]] = [moves[j], moves[i]]; }
    order(moves, b);
    const rec = new Set(recent || []);
    nodes = 0; aborted = false; canAbort = false;
    deadline = Date.now() + cfg.t;
    let scored = null;
    for (let d = 1; d <= cfg.d; d++) {
      canAbort = d > 1;
      const res = [];
      let alpha = -INF;
      const fullWindow = cfg.noise > 20;
      for (const m of moves) {
        const nb = applyMove(b, m, false);
        let s = -negamax(nb, d - 1, -INF, fullWindow ? INF : -alpha, -side, 1);
        if (aborted) break;
        if (rec.has(nb.join(','))) s -= 40;
        res.push({ m, s });
        if (s > alpha) alpha = s;
      }
      if (aborted) break;
      res.sort((a, c) => c.s - a.s);
      scored = res;
      moves = res.map(x => x.m);
      if (res[0].s > MATE / 2) break;
    }
    let best = scored[0].m, bestV = -INF;
    // Med smalt fönster är bara bästa dragets poäng exakt – slumpa bara när alla poäng är exakta.
    if (cfg.noise > 20) for (const { m, s } of scored) {
      const v = s + Math.random() * cfg.noise;
      if (v > bestV) { bestV = v; best = m; }
    }
    return { f: best.f, t: best.t, pr: best.pr };
  }

  return {
    P, N, B, R, C, X, K, M, F, VAL, fearZone, initBoard, genMoves, applyMove, hasKing, kingAttacked,
    onlyKings, evaluate, chooseMove,
  };
}

var Engine = EngineFactory();
if (typeof module !== 'undefined') module.exports = { EngineFactory, Engine };
