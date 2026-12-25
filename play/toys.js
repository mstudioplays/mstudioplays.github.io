{
const box = document.querySelector('.toy'), game = document.body.className.split(' ')[0];
const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; p?.append(e); return e; };
const stage = el('div', '', box), bar = el('div', 'say', box), say = el('span', '', bar), help = el('button', '', bar);
say.setAttribute('role', 'status'); help.type = 'button'; help.textContent = 'Show me';
const COL = ['#ff8a2b', '#22b8e6', '#8f55f0', '#34b65a', '#ff5fa2'];
const won = () => { say.textContent = box.dataset.won; help.textContent = 'Again'; };
const cellAt = (g, n, m, e, pad = 0) => { const r = g.getBoundingClientRect(), x = e.clientX - r.left - g.clientLeft - pad, y = e.clientY - r.top - g.clientTop - pad, c = Math.floor(x / ((g.clientWidth - 2 * pad) / n)), q = Math.floor(y / ((g.clientHeight - 2 * pad) / m)); return c < 0 || q < 0 || c >= n || q >= m ? null : [q, c]; };
const drag = (g, down, move, up) => { let on = false; g.addEventListener('pointerdown', e => { on = true; g.setPointerCapture?.(e.pointerId); down(e); e.preventDefault(); }); g.addEventListener('pointermove', e => on && move(e)); for (const k of ['pointerup', 'pointercancel']) g.addEventListener(k, e => { if (on) { on = false; up(e); } }); };

const T = {
  boxytoys() {
    const N = 4, clue = { '0,1': 6, '2,2': 2, '2,3': 3, '3,0': 2, '3,1': 3 }, ans = [[0, 0, 2, 3], [0, 3, 3, 1], [2, 0, 2, 1], [2, 1, 1, 2], [3, 1, 1, 3]];
    const g = el('div', 'g', stage); g.style.setProperty('--n', N); for (let i = 0; i < 16; i++) el('div', 'sq', g);
    const pos = (e, r, c, h, w) => { const u = v => `calc(10px + (100% - 20px) * ${v / N})`; e.style.left = u(c); e.style.top = u(r); e.style.width = `calc((100% - 20px) * ${w / N})`; e.style.height = `calc((100% - 20px) * ${h / N})`; };
    let set = [], a = null, ghost = null;
    const nums = Object.entries(clue).map(([k, v]) => { const [r, c] = k.split(',').map(Number), n = el('div', 'num', g); n.textContent = v; n.style.left = `calc(10px + (100% - 20px) * ${(c + .5) / N})`; n.style.top = `calc(10px + (100% - 20px) * ${(r + .5) / N})`; return n; });
    const hit = (p, q) => p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3];
    const add = q => { const b = el('div', 'bx'); g.insertBefore(b, nums[0]); b.style.background = COL[ans.findIndex(x => x + '' === q + '') + 0] || COL[set.length % 5]; pos(b, ...q); set.push({ q, b }); if (set.reduce((s, x) => s + x.q[2] * x.q[3], 0) === 16) won(); else say.textContent = 'Nice box!'; };
    const rect = e => { const p = cellAt(g, N, N, e, 10) || a.last; a.last = p; return [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.abs(a[0] - p[0]) + 1, Math.abs(a[1] - p[1]) + 1]; };
    drag(g, e => { a = cellAt(g, N, N, e, 10); if (!a) return; a.last = a; const o = set.find(s => hit(s.q, [a[0], a[1], 1, 1])); if (o) { o.b.remove(); set = set.filter(s => s !== o); } ghost = el('div', 'bx'); g.insertBefore(ghost, nums[0]); ghost.style.background = '#ffd23f99'; pos(ghost, a[0], a[1], 1, 1); }, e => a && pos(ghost, ...rect(e)), e => {
      if (!a) return; const q = rect(e), k = Object.entries(clue).filter(([p]) => { const [r, c] = p.split(',').map(Number); return hit(q, [r, c, 1, 1]); }), size = q[2] * q[3], gh = ghost; a = null;
      if (size > 1 && k.length === 1 && k[0][1] === size && !set.some(s => hit(s.q, q))) { gh.remove(); add(q); }
      else { if (size > 1) say.textContent = k.length !== 1 ? 'One number in each box.' : k[0][1] !== size ? `The ${k[0][1]} needs ${k[0][1]} squares.` : 'Boxes can’t overlap.'; gh.classList.add('no'); setTimeout(() => gh.remove(), 350); } });
    help.onclick = () => { if (help.textContent === 'Again') { set.forEach(s => s.b.remove()); set = []; help.textContent = 'Show me'; say.textContent = ''; return; } const q = ans.find(x => !set.some(s => s.q + '' === x + '')); set = set.filter(s => hit(s.q, q) ? (s.b.remove(), false) : true); add(q); };
  },
  wordtoys() {
    const L = 'STARMOONEYES', W = ['STAR', 'MOON', 'EYES'], w = el('div', 'words', stage), g = el('div', 'g', stage); g.style.setProperty('--n', 4);
    let got = new Set(), path = []; const t = [...L].map(c => { const e = el('div', 'lt', g); e.textContent = c; return e; }), tags = W.map(() => el('b', '', w));
    const show = () => W.forEach((x, i) => { tags[i].textContent = got.has(x) ? x : x[0] + '•••'; tags[i].classList.toggle('ok', got.has(x)); });
    const take = (x, p) => { got.add(x); p.forEach(i => { t[i].classList.add('ok'); t[i].style.setProperty('--c', COL[(W.indexOf(x) + 5) % 5]); }); show(); if (W.every(y => got.has(y))) won(); else say.textContent = x + '!'; };
    const step = e => { const c = cellAt(g, 4, 3, e); if (!c) return; const i = c[0] * 4 + c[1], l = path.at(-1); if (path.length > 1 && i === path.at(-2)) t[path.pop()].classList.remove('on'); else if (!path.includes(i) && (l == null || Math.max(Math.abs((l >> 2) - c[0]), Math.abs(l % 4 - c[1])) === 1)) { path.push(i); t[i].classList.add('on'); } say.textContent = path.map(i => L[i]).join(''); };
    drag(g, e => { path = []; step(e); }, step, () => { const x = path.map(i => L[i]).join(''); t.forEach(e => e.classList.remove('on')); if (W.includes(x) && !got.has(x)) take(x, path); else if (x === 'TOY') say.textContent = 'TOY! You found the secret word.'; else say.textContent = got.has(x) ? 'You have that one.' : ''; });
    help.onclick = () => { if (help.textContent === 'Again') { got = new Set(); t.forEach(e => e.classList.remove('ok')); help.textContent = 'Show me'; say.textContent = ''; return show(); } const x = W.find(y => !got.has(y)), r = W.indexOf(x); take(x, [0, 1, 2, 3].map(i => r * 4 + i)); }; show();
  },
  fanfill() {
    const M = ['bbbbbbbbb', 'bbrrbrrbb', 'brpprpprb', 'brpppppRb', 'bbrpppRbb', 'bbbrpRbbb', 'bbbbRbbbb'].map(s => s.toLowerCase()), C = { r: '#ff4759', p: '#ff8ec4', b: '#36b4ff' }, st = el('div', 'stand', stage), seats = [...M.join('')].map(k => { const e = el('div', 'seat', st); e.style.setProperty('--c', C[k]); e.k = k; return e; });
    const lot = el('div', 'lot', stage), cars = [['r', 'red', 'Red car', '52%', 14], ['p', 'pink', 'Pink car', '12%', 14], ['b', 'blue', 'Blue car', '34%', 92]].map(([k, f, n, x, y]) => { const b = el('button', '', lot), i = el('img', '', b); i.src = `car-${f}.webp`; i.alt = n; b.type = 'button'; b.k = k; b.x = x; b.style.top = y + 'px'; b.style.left = x; b.onclick = () => go(b); return b; });
    let out = 0; const go = b => { if (b.gone) return; if (b.k === 'p' && !cars[0].gone) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 300); say.textContent = 'Bump! The red car is in the way.'; return; } b.gone = true; b.style.left = '115%'; out++; const s = seats.filter(e => e.k === b.k); s.forEach((e, i) => setTimeout(() => b.gone && e.classList.add('f'), 500 + i * 45)); say.textContent = 'Here come the fans!'; if (out === 3) setTimeout(won, 700 + s.length * 45); };
    help.onclick = () => { if (help.textContent === 'Again') { out = 0; cars.forEach(b => { b.gone = false; b.style.left = b.x; }); seats.forEach(e => e.classList.remove('f')); help.textContent = 'Show me'; say.textContent = ''; } else { const b = cars.find(b => !b.gone); if (b) go(b); } };
  },
  seekbloom() {
    const F = [['Teddy', 55.6, 53.9], ['Trophy', 39.8, 73.2], ['Guitar', 23.4, 61.6], ['Yellow duck', 47, 94.5]], w = el('div', 'words', stage), tags = F.map(f => { const b = el('b', '', w); b.textContent = f[0]; return b; }), d = el('div', 'fade', stage), im = el('img', '', d), cv = el('canvas', '', d), x = cv.getContext('2d'); let got = new Set(), old;
    im.alt = 'A cluttered children’s bedroom'; im.width = 760; im.height = 1005; cv.width = 760; cv.height = 1005;
    const paint = () => { got = new Set(); tags.forEach(t => t.classList.remove('ok')); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(old, 0, 0); };
    const start = () => { old = el('canvas'); old.width = 760; old.height = 1005; const o = old.getContext('2d'); o.drawImage(im, 0, 0, 760, 1005); const p = o.getImageData(0, 0, 760, 1005), a = p.data; for (let i = 0; i < a.length; i += 4) { const l = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11, k = .14; a[i] = (l * (1 - k) + a[i] * k) * .8 + 50; a[i + 1] = (l * (1 - k) + a[i + 1] * k) * .78 + 45; a[i + 2] = (l * (1 - k) + a[i + 2] * k) * .74 + 38; } o.putImageData(p, 0, 0); paint(); };
    im.src = 'room.webp'; im.decode().then(start).catch(() => cv.remove());
    const splash = (px, py, big) => { x.globalCompositeOperation = 'destination-out'; const t0 = performance.now(), to = big ? 1500 : 190; const f = () => { const r = Math.min(to, 10 + (performance.now() - t0) * (big ? 1.7 : .55)); const g = x.createRadialGradient(px, py, r * .7, px, py, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); if (r < to) requestAnimationFrame(f); }; f(); };
    const find = i => { const f = F[i]; if (got.has(i)) return; got.add(i); tags[i].classList.add('ok'); const all = got.size === F.length; splash(f[1] * 7.6, f[2] * 10.05, all); if (all) won(); else say.textContent = `${f[0]}! ${F.length - got.size} to go.`; };
    d.onclick = e => { const r = d.getBoundingClientRect(), X = (e.clientX - r.left) / r.width * 100, Y = (e.clientY - r.top) / r.height * 100, i = F.findIndex(f => Math.hypot(f[1] - X, (f[2] - Y) * 1.32) < 8); if (i >= 0) find(i); else if (got.size < F.length) say.textContent = 'Not that one. Look closely!'; };
    help.onclick = () => { if (help.textContent === 'Again') { paint(); help.textContent = 'Show me'; say.textContent = ''; } else find(F.findIndex((f, i) => !got.has(i))); };
  },
  roombloom() {
    const d = el('div', 'ba', stage); for (const [s, a] of [['after', 'The room in full color'], ['before', 'The same room as a pale sketch']]) { const i = el('img', '', d); i.src = s + '.webp'; i.alt = a; } el('i', '', d); const r = el('input', '', d); r.type = 'range'; r.value = 45; r.setAttribute('aria-label', 'Slide between before and after');
    const f = () => { d.style.setProperty('--x', r.value + '%'); say.textContent = r.value > 96 ? 'Home sweet home!' : r.value < 5 ? 'So pale. Slide to the right!' : ''; }; r.oninput = f; f(); help.textContent = 'Bloom!'; help.onclick = () => { let v = 0; const t = setInterval(() => { r.value = v += 2; f(); if (v >= 100) clearInterval(t); }, 16); };
  },
  canvastrail() {
    const N = 4, P = { 8: 1, 10: 2, 1: 3, 4: 4, 6: 5 }, A = [8, 12, 13, 9, 10, 14, 15, 11, 7, 3, 2, 1, 0, 4, 5, 6], g = el('div', 'g', stage); g.style.setProperty('--n', N);
    const c = [...Array(16).keys()].map(i => { const e = el('div', 'pc', g); e.style.backgroundImage = 'url(fox.webp)'; e.style.backgroundPosition = `${i % N / 3 * 100}% ${(i >> 2) / 3 * 100}%`; return e; });
    g.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 4 4"><polyline fill="none" stroke="#4b27b0" stroke-width=".46" stroke-linecap="round" stroke-linejoin="round"/><polyline fill="none" stroke="#8f62ff" stroke-width=".34" stroke-linecap="round" stroke-linejoin="round"/></svg>'); const li = g.querySelectorAll('polyline');
    for (const [i, v] of Object.entries(P)) { const n = el('div', 'num', g); n.textContent = v; n.style.left = (i % N + .5) * 25 + '%'; n.style.top = ((i >> 2) + .5) * 25 + '%'; }
    let p = [], end = false; const draw = () => { li.forEach(l => l.setAttribute('points', (p.length === 1 ? [p[0], p[0]] : p).map(i => `${i % N + .5},${(i >> 2) + .5}`).join(' '))); c.forEach((e, i) => e.classList.toggle('on', p.includes(i))); };
    const nextNum = () => p.filter(i => P[i]).length + 1;
    const step = i => { if (end) return; const k = p.indexOf(i); if (k >= 0) { p.length = k + 1; return draw(); } const l = p.at(-1); if (l == null ? i !== 8 : Math.abs((l >> 2) - (i >> 2)) + Math.abs(l % N - i % N) !== 1) return; if (P[i] && P[i] !== nextNum()) { say.textContent = `Number ${nextNum()} comes first.`; return; } p.push(i); say.textContent = ''; draw(); if (p.length === 16) { end = true; g.classList.add('done'); won(); } else if (P[i] === 5) say.textContent = 'Some squares are still empty.'; };
    const mv = e => { const q = cellAt(g, N, N, e); if (q) step(q[0] * N + q[1]); };
    drag(g, e => { if (!p.length) { const q = cellAt(g, N, N, e); if (q && q[0] * N + q[1] !== 8) say.textContent = 'Start on number 1.'; } mv(e); }, mv, () => {});
    help.onclick = () => { if (help.textContent === 'Again') { p = []; end = false; g.classList.remove('done'); help.textContent = 'Show me'; say.textContent = ''; return draw(); } let k = 0; while (k < p.length && p[k] === A[k]) k++; p.length = k; draw(); for (let j = 0; j < 3 && !end; j++) step(A[k + j]); };
  },
  dollhousetidy() {
    const I = [['book', 'Book', 21, 112, 44, 15, 372, 70], ['plant', 'Plant', 42, 112, 48, 84, 352, -14], ['rocket', 'Rocket', 62, 112, 46, 42, 366, 34], ['mug', 'Mug', 80, 112, 52, 64, 378, -22], ['car', 'Toy car', 33, 211, 92, 82, 296, 12], ['duck', 'Duck', 67, 211, 74, 24, 292, -10]], d = el('div', 'shelf rm', stage); let left = 6;
    const its = I.map(([f, n, x, y, w, X, Y, r]) => { const s = el('img', 'slot', d); s.src = `i-${f}.webp`; s.alt = ''; Object.assign(s.style, { left: x + '%', top: y + 'px', width: w + 'px' }); return { f, n, x, y, w, X, Y, r }; });
    const put = (o, e) => { e.classList.toggle('home', false); Object.assign(e.style, { left: o.X + '%', top: o.Y + 'px', width: o.w + 'px', rotate: o.r + 'deg' }); o.ok = false; };
    const home = o => { if (o.ok) return; o.ok = true; o.e.classList.add('home'); Object.assign(o.e.style, { left: o.x + '%', top: o.y + 'px', rotate: '0deg' }); if (--left) say.textContent = `${o.n} is home.`; else won(); };
    its.forEach(o => { const e = o.e = el('img', 'it', d); e.src = `i-${o.f}.webp`; e.alt = o.n; e.draggable = false; put(o, e); let m = 0, sx, sy; drag(e, v => { m = 0; sx = v.clientX; sy = v.clientY; }, v => { if (o.ok) return; const r = d.getBoundingClientRect(); m = Math.max(m, Math.hypot(v.clientX - sx, v.clientY - sy)); if (m > 6) { e.style.left = (v.clientX - r.left) / r.width * 100 + '%'; e.style.top = v.clientY - r.top + e.height / 2 + 'px'; } }, v => { if (o.ok) return; const r = d.getBoundingClientRect(), dx = v.clientX - r.left - o.x / 100 * r.width, dy = v.clientY - r.top + e.height / 2 - o.y; if (m < 7 || Math.hypot(dx, dy) < 56) home(o); else { put(o, e); e.classList.add('home'); setTimeout(() => o.ok || e.classList.remove('home'), 300); say.textContent = 'It lives somewhere else.'; } }); });
    help.onclick = () => { if (help.textContent === 'Again') { left = 6; its.forEach(o => put(o, o.e)); help.textContent = 'Show me'; say.textContent = ''; } else home(its.find(o => !o.ok)); };
  }
};
T[game]();
}
{ const v = document.querySelector('.phone video'), b = document.querySelector('.ctl .go'), n = document.querySelector('.ctl .snd');
if (v) { let stop = matchMedia('(prefers-reduced-motion:reduce)').matches; const go = () => v.play().catch(() => {}); v.muted = true;
v.onplay = v.onpause = () => { b.textContent = v.paused ? 'Play' : 'Pause'; b.classList.toggle('on', !v.paused); }; b.onclick = () => { stop = !v.paused; stop ? v.pause() : go(); };
if (n) n.onclick = () => { v.muted = !v.muted; n.textContent = v.muted ? 'Sound on' : 'Sound off'; n.classList.toggle('on', !v.muted); if (!v.muted) { stop = false; v.currentTime = 0; go(); } };
new IntersectionObserver(e => e.at(-1).isIntersecting ? stop || go() : v.pause(), { threshold: .3 }).observe(v); }
document.querySelector('.try')?.addEventListener('click', e => { e.preventDefault(); document.querySelector('#try').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
const st = [...document.querySelectorAll('.stick')], he = document.querySelector('.hero'); if (st.length) { const o = new IntersectionObserver(e => st.forEach(s => s.classList.toggle('in-view', !e[0].isIntersecting))); o.observe(he); } }
