/* =========================================================
   CR7 · Sitio interactivo  ·  js/main.js
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* Suma de dígitos paso a paso hasta 1 cifra (raíz digital) */
  function reducir(n) {
    const pasos = [];
    let s = String(n).replace(/\D/g, '');
    if (!s) return pasos;
    while (true) {
      const digs = s.split('').map(Number);
      const total = digs.reduce((a, b) => a + b, 0);
      pasos.push({ digs, total });
      if (total < 10) break;
      s = String(total);
    }
    return pasos;
  }
  const textoPasos = p => p.map(x => `${x.digs.join(' + ')} = <b>${x.total}</b>`).join('  →  ');

  /* ---------- Navegación, progreso y aparición ---------- */
  const nav = $('#nav'), barra = $('#progreso');
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    barra.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    nav.classList.toggle('solida', h.scrollTop > 60);
    let actual = '';
    $$('section, header').forEach(s => { if (s.getBoundingClientRect().top < 120) actual = s.id; });
    $$('#menu a').forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#' + actual));
  }, { passive: true });
  $('#menu-btn').addEventListener('click', () => $('#menu').classList.toggle('abierto'));
  $$('#menu a').forEach(a => a.addEventListener('click', () => $('#menu').classList.remove('abierto')));

  const obs = new IntersectionObserver(ents => ents.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      $$('.contador', e.target).forEach(animarContador);
      obs.unobserve(e.target);
    }
  }), { threshold: 0.15 });
  $$('.revelar').forEach(el => obs.observe(el));

  function animarContador(el) {
    if (el.dataset.hecho) return; el.dataset.hecho = 1;
    const fin = parseFloat(el.dataset.fin), dec = +el.dataset.dec || 0, t0 = performance.now(), dur = 1600;
    (function paso(t) {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (fin * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(paso);
    })(t0);
  }

  /* ---------- Confeti ---------- */
  function confeti(n = 60) {
    const cols = ['#c8102e', '#1e8a4c', '#e2b93b', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'confeti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cols[i % cols.length];
      c.style.animationDuration = 1.8 + Math.random() * 2 + 's';
      c.style.animationDelay = Math.random() * .4 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4500);
    }
  }

  /* ---------- Hero: partículas ---------- */
  const cv = $('#particulas'), ctx = cv.getContext('2d');
  let W, H, parts = [], raton = { x: -999, y: -999 };
  function tam() { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; }
  tam(); window.addEventListener('resize', tam);
  for (let i = 0; i < 90; i++) parts.push({
    x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6,
    r: Math.random() * 2 + 1, c: ['#c8102e', '#1e8a4c', '#e2b93b'][i % 3], t: i % 7 === 0 ? '7' : null
  });
  cv.parentElement.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); raton = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  cv.parentElement.addEventListener('mouseleave', () => raton = { x: -999, y: -999 });
  (function anim() {
    ctx.clearRect(0, 0, W, H);
    parts.forEach((p, i) => {
      const dx = p.x - raton.x, dy = p.y - raton.y, d = Math.hypot(dx, dy);
      if (d < 120) { p.vx += dx / d * .3; p.vy += dy / d * .3; }
      p.vx *= .98; p.vy *= .98;
      p.vx += (Math.random() - .5) * .05; p.vy += (Math.random() - .5) * .05;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = p.c;
      if (p.t) { ctx.font = 'bold 18px sans-serif'; ctx.fillText('7', p.x, p.y); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      for (let j = i + 1; j < parts.length; j++) {
        const q = parts[j], dd = Math.hypot(p.x - q.x, p.y - q.y);
        if (dd < 110) { ctx.strokeStyle = `rgba(226,185,59,${(1 - dd / 110) * .25})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
    });
    requestAnimationFrame(anim);
  })();

  /* ---------- Hero: máquina de escribir ---------- */
  const frases = ['El número 7 es leyenda.', '7 y 3 → 73 → 7 + 3 = 10.', '2008 → 2 + 0 + 0 + 8 = 10 → 1.', '42 → 4 + 2 = 6: el hexágono.', '3 · 6 · 9: la triada.', '777: el número mágico.'];
  let fi = 0, ci = 0, borrando = false;
  (function escribir() {
    const f = frases[fi], el = $('#maquina');
    el.textContent = f.slice(0, ci);
    if (!borrando && ci < f.length) ci++;
    else if (!borrando) { borrando = true; return setTimeout(escribir, 1600); }
    else if (ci > 0) ci--;
    else { borrando = false; fi = (fi + 1) % frases.length; }
    setTimeout(escribir, borrando ? 30 : 70);
  })();
  $('#dorsal').addEventListener('click', e => {
    const d = e.currentTarget; d.classList.remove('salto'); void d.offsetWidth; d.classList.add('salto'); confeti(40);
  });

  /* ---------- Clubes (toque en móvil) ---------- */
  $$('.club').forEach(c => c.addEventListener('click', () => c.classList.toggle('girada')));

  /* ---------- Balones de Oro ---------- */
  const balones = {
    2008: ['Con Sir Alex Ferguson, Cristiano se hizo estrella en Manchester, adonde llegó con 18 años en 2003 tras un partido entre el United y el Sporting.', '2008 fue su mejor año en Inglaterra: ganó la Premier, la Champions y el Mundial de Clubes, además del Balón de Oro, el FIFA World Player y la Bota de Oro.'],
    2013: ['Superó en la votación a Leo Messi y a Franck Ribéry con el 27,99 % de los votos (Messi 24,72 %, Ribéry 23,36 %).', 'Su hat‑trick ante Suecia en la repesca mundialista fue su mejor argumento.'],
    2014: ['Ganó con el Real Madrid la Champions (la Décima), el Mundial de Clubes, la Supercopa de Europa y la Copa del Rey.', 'Marcó 61 goles en 60 partidos, 17 de ellos en la Champions, un récord en esa competición. Fue pichichi con 31 goles.'],
    2016: ['Su tercera Champions (final de Milán ante el Atlético, ganada en penaltis) y su primera Eurocopa con Portugal, 1‑0 a Francia en la prórroga.', 'En la final de la Euro se lesionó en el minuto 25 y salió llorando, pero levantó el trofeo como capitán.'],
    2017: ['Decisivo en el doblete Liga y Champions del Real Madrid, algo que no se veía desde 1957/58.', 'Ese año también ganó su segundo premio The Best de la FIFA.']
  };
  function mostrarBalon(a) {
    $('#anio-grande').textContent = a;
    $('#suma-anio').innerHTML = textoPasos(reducir(a));
    $('#texto-balon').innerHTML = balones[a].map((t, i) => `<p style="animation-delay:${i * .15}s">${t}</p>`).join('');
    const b = $('#balon'); b.classList.remove('girando'); void b.getBBox(); b.classList.add('girando');
  }
  $$('#selector-anios button').forEach(btn => btn.addEventListener('click', () => {
    $$('#selector-anios button').forEach(x => x.classList.remove('activo'));
    btn.classList.add('activo'); mostrarBalon(btn.dataset.anio);
  }));
  mostrarBalon('2008');

  /* ---------- Manuscrito: lupa y giro ---------- */
  const man = $('#manuscrito-img'), img = $('img', man), lupa = $('#lupa');
  let lupaOn = true, giro = 0;
  lupa.style.backgroundImage = `url(${img.src})`;
  man.addEventListener('mousemove', e => {
    if (!lupaOn || e.target.classList.contains('punto')) { lupa.style.display = 'none'; return; }
    const r = img.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, z = 2.5;
    lupa.style.display = 'block';
    lupa.style.left = x - 85 + 'px'; lupa.style.top = y - 85 + 'px';
    lupa.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
    lupa.style.backgroundPosition = `${-x * z + 85}px ${-y * z + 85}px`;
  });
  man.addEventListener('mouseleave', () => lupa.style.display = 'none');
  $('#btn-zoom').addEventListener('click', e => { lupaOn = !lupaOn; e.target.textContent = '🔍 Lupa: ' + (lupaOn ? 'sí' : 'no'); });
  $('#btn-rotar').addEventListener('click', () => { giro += 90; man.style.transform = `rotate(${giro}deg)`; lupaOn = giro % 360 === 0; $('#btn-zoom').textContent = '🔍 Lupa: ' + (lupaOn ? 'sí' : 'no'); });

  /* ---------- 1. 73 → 10 ---------- */
  $('#btn-73').addEventListener('click', () => {
    const f7 = $('#f7'), f3 = $('#f3'), f10 = $('#f10'), op = $('#op73');
    f10.textContent = '?'; op.textContent = '=';
    f7.style.transform = 'translateX(55px)'; f3.style.transform = 'translateX(-55px)';
    setTimeout(() => { f7.textContent = '73'; f7.style.width = '130px'; f3.style.opacity = 0; }, 700);
    setTimeout(() => { f7.style.transform = ''; f7.textContent = '7+3'; }, 1500);
    setTimeout(() => { f10.textContent = '10'; f10.classList.add('pop'); op.textContent = '→'; confeti(30); }, 2200);
    setTimeout(() => { f7.textContent = '7'; f7.style.width = ''; f3.style.opacity = 1; f3.style.transform = ''; f10.classList.remove('pop'); }, 4200);
  });

  /* ---------- 2. Años 2007–2013 ---------- */
  const valoresIni = [10, 9, 9, 6, 8];
  const cajaE = $('#entradas-anios'), cajaB = $('#barras');
  valoresIni.forEach((v, i) => {
    cajaE.insertAdjacentHTML('beforeend', `<label>Valor ${i + 1}<input type="number" min="0" max="99" value="${v}"></label>`);
    cajaB.insertAdjacentHTML('beforeend', `<div class="barra" style="height:0"><span>${v}</span></div>`);
  });
  function actualizarAnios() {
    const vals = $$('input', cajaE).map(i => Math.max(0, +i.value || 0));
    const max = Math.max(...vals, 1);
    $$('.barra', cajaB).forEach((b, i) => { b.style.height = (vals[i] / max) * 85 + '%'; b.firstChild.textContent = vals[i]; });
    const total = vals.reduce((a, b) => a + b, 0), p = reducir(total);
    $('#res-anios').innerHTML = vals.map((v, i) => `<span class="paso-suma" style="animation-delay:${i * .08}s">${v}</span>`).join(' + ') +
      ` = <b>${total}</b>` + (p.length ? '  →  ' + textoPasos(p) : '') + (p.length && p[p.length - 1].total === 6 ? '  ⬡ ¡hexágono!' : '');
    if (p.length) { const n = p[p.length - 1].total; $('#lados').value = Math.min(12, Math.max(3, n)); dibujarPoligono(); }
  }
  cajaE.addEventListener('input', actualizarAnios);
  $$('.barra', cajaB).forEach((b, i) => b.addEventListener('click', () => { const inp = $$('input', cajaE)[i]; inp.value = +inp.value + 1; actualizarAnios(); }));

  /* ---------- 3. Polígono + panal ---------- */
  function dibujarPoligono() {
    const n = +$('#lados').value, R = 95, pts = [];
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push([R * Math.cos(a), R * Math.sin(a)]); }
    $('#poly').setAttribute('points', pts.map(p => p.join(',')).join(' '));
    const g = $('#poly-diag'); g.innerHTML = '';
    pts.forEach(p => g.appendChild(svgEl('line', { x1: 0, y1: 0, x2: p[0], y2: p[1], stroke: '#e2b93b55', 'stroke-dasharray': '4 4' })));
    $('#lados-val').textContent = n;
    const interior = (n - 2) * 180 / n, tesela = 360 % interior === 0;
    $('#datos-poli').innerHTML = `
      <li>Ángulo interior: <b>${+interior.toFixed(2)}°</b></li>
      <li>Suma de ángulos: <b>${(n - 2) * 180}°</b></li>
      <li>Diagonales: <b>${n * (n - 3) / 2}</b></li>
      <li>¿Llena el plano solo? <b>${tesela ? 'Sí ✔' : 'No ✘'}</b></li>
      ${n === 6 ? '<li>⬡ 6 triángulos equiláteros forman el hexágono.</li>' : ''}`;
  }
  $('#lados').addEventListener('input', dibujarPoligono);

  const pc = $('#panal'), px = pc.getContext('2d');
  let rp = { x: -999, y: -999 }, tPanal = 0;
  pc.addEventListener('mousemove', e => { const r = pc.getBoundingClientRect(); rp = { x: (e.clientX - r.left) * pc.width / r.width, y: (e.clientY - r.top) * pc.height / r.height }; });
  pc.addEventListener('mouseleave', () => rp = { x: -999, y: -999 });
  pc.addEventListener('click', () => confeti(20));
  (function panal() {
    tPanal += .02;
    const s = 26, w = Math.sqrt(3) * s;
    px.clearRect(0, 0, pc.width, pc.height);
    for (let row = -1; row < pc.height / (s * 1.5) + 1; row++) {
      for (let col = -1; col < pc.width / w + 1; col++) {
        const cx = col * w + (row % 2 ? w / 2 : 0), cy = row * s * 1.5;
        const d = Math.hypot(cx - rp.x, cy - rp.y);
        const k = Math.max(0, 1 - d / 140), onda = (Math.sin(tPanal + (cx + cy) / 80) + 1) / 2;
        px.beginPath();
        for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, r = s * (.92 + k * .08); px.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
        px.closePath();
        px.fillStyle = `rgba(226,185,59,${.05 + onda * .08 + k * .6})`;
        px.strokeStyle = '#e2b93b66'; px.fill(); px.stroke();
        if (k > .7) { px.fillStyle = '#000'; px.font = 'bold 16px sans-serif'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.fillText('6', cx, cy); }
      }
    }
    requestAnimationFrame(panal);
  })();

  /* ---------- 4. Triada 3·6·9 ---------- */
  const grupos = [
    ['Padre', 'Hijo', 'Espíritu Santo'],
    ['Sólido', 'Líquido', 'Gaseoso'],
    ['3', '6', '9']
  ];
  const tsvg = $('#triada');
  function dibujarTriada(gi) {
    tsvg.innerHTML = '';
    const R = 95;
    // círculo con 1..9
    tsvg.appendChild(svgEl('circle', { r: R, fill: 'none', stroke: '#333b4d', 'stroke-width': 2 }));
    const pos = n => { const a = -Math.PI / 2 + (n % 9) * 2 * Math.PI / 9; return [R * Math.cos(a), R * Math.sin(a)]; };
    const capaCiclo = svgEl('g', { id: 'ciclo' }); tsvg.appendChild(capaCiclo);
    const gira = svgEl('g', { class: 'gira' }); tsvg.appendChild(gira);
    const tri = [3, 6, 9].map(pos);
    gira.appendChild(svgEl('polygon', { points: tri.map(p => p.join(',')).join(' '), fill: 'rgba(200,16,46,.25)', stroke: '#c8102e', 'stroke-width': 3 }));
    grupos[gi].forEach((t, i) => {
      const [x, y] = tri[i];
      const tx = svgEl('text', { x: x * .45, y: y * .45 + 4, 'text-anchor': 'middle', fill: '#fff1b8', 'font-size': 10, 'font-weight': 700 });
      tx.textContent = t; gira.appendChild(tx);
    });
    for (let n = 1; n <= 9; n++) {
      const [x, y] = pos(n), esp = n % 3 === 0;
      const g = svgEl('g', { class: 'nodo', 'data-n': n });
      g.appendChild(svgEl('circle', { cx: x, cy: y, r: 13, fill: esp ? '#e2b93b' : '#1b202c', stroke: esp ? '#fff1b8' : '#555', 'stroke-width': 2 }));
      const tx = svgEl('text', { x, y: y + 5, 'text-anchor': 'middle', fill: esp ? '#000' : '#fff', 'font-weight': 800, 'font-size': 14 });
      tx.textContent = n; g.appendChild(tx);
      g.addEventListener('click', () => cicloDuplicar(n, pos));
      tsvg.appendChild(g);
    }
    $('#triada-info').innerHTML = `La triada: <b>${grupos[gi].join(' · ')}</b>`;
  }
  function cicloDuplicar(n, pos) {
    const seq = []; let x = n;
    for (let i = 0; i < 7; i++) { seq.push(x); x = reducir(x * 2).pop().total; if (x === n) break; }
    const c = $('#ciclo'); c.innerHTML = '';
    const pts = [...seq, seq[0]].map(pos);
    const path = svgEl('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#1e8a4c', 'stroke-width': 3 });
    c.appendChild(path);
    const L = path.getTotalLength ? path.getTotalLength() : 600;
    path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
    path.getBoundingClientRect(); path.style.transition = 'stroke-dashoffset 1.4s'; path.style.strokeDashoffset = 0;
    $('#triada-info').innerHTML = `Duplicando ${n} y reduciendo: <b>${seq.join(' → ')}</b> → ${seq[0]}` +
      (n % 3 === 0 ? '<br>Los múltiplos de 3 se quedan entre 3, 6 y 9.' : '<br>Este ciclo nunca pasa por 3, 6 ni 9.');
  }
  $$('#tabs-triada button').forEach(b => b.addEventListener('click', () => {
    $$('#tabs-triada button').forEach(x => x.classList.remove('activo')); b.classList.add('activo'); dibujarTriada(+b.dataset.g);
  }));
  dibujarTriada(0);

  /* ---------- 5. Los 9 dones ---------- */
  const dones = ['Amor', 'Gozo', 'Paz', 'Paciencia', 'Benignidad', 'Bondad', 'Fe', 'Mansedumbre', 'Templanza'];
  $('#dones').innerHTML = dones.map((d, i) => `<div class="don"><div class="cara frente">${i + 1}</div><div class="cara dorso">${d}<small>Gálatas 5:22‑23</small></div></div>`).join('');
  $$('.don').forEach((d, i) => d.addEventListener('click', () => {
    d.classList.toggle('volteada');
    if ($$('.don.volteada').length === 9) confeti(50);
  }));

  /* ---------- 6. Reductor + Venn ---------- */
  function actualizarReductor() {
    const v = $('#entrada-num').value, p = reducir(v);
    $('#pasos').innerHTML = p.length ? textoPasos(p) + (p[p.length - 1].total === 1 ? '  ✦ el 1: el universo' : '') : 'Escribe un número…';
  }
  $('#entrada-num').addEventListener('input', actualizarReductor); actualizarReductor();

  // Zonas de intersección (máscaras simples con clipPath)
  const venn = $('#venn'), defs = svgEl('defs');
  [['ca', 160, 120], ['cb', 240, 120], ['cc', 200, 185]].forEach(([id, cx, cy]) => {
    const cp = svgEl('clipPath', { id }); cp.appendChild(svgEl('circle', { cx, cy, r: 80 })); defs.appendChild(cp);
  });
  venn.prepend(defs);
  const interAB = svgEl('g', { 'clip-path': 'url(#ca)' }); interAB.appendChild(svgEl('circle', { cx: 240, cy: 120, r: 80, class: 'inter', 'data-i': 'AB' }));
  const gABC = svgEl('g', { 'clip-path': 'url(#ca)' }), gBC = svgEl('g', { 'clip-path': 'url(#cb)' });
  gBC.appendChild(svgEl('circle', { cx: 200, cy: 185, r: 80, class: 'inter', 'data-i': 'ABC' })); gABC.appendChild(gBC);
  const etqA = $$('.etq', venn)[1];
  venn.insertBefore(interAB, etqA);
  venn.insertBefore(gABC, etqA);
  const vtxt = $('#venn-txt');
  function vennSel(zonas, texto) {
    $$('[data-z]', venn).forEach(z => z.classList.toggle('sel', zonas.includes(z.dataset.z)));
    $$('.inter', venn).forEach(z => z.classList.toggle('sel', zonas.includes(z.dataset.i)));
    vtxt.innerHTML = texto;
  }
  $$('[data-z]', venn).forEach(z => z.addEventListener('click', e => {
    e.stopPropagation(); z.classList.toggle('sel');
    const sel = $$('.sel[data-z]', venn).map(x => x.dataset.z);
    vtxt.innerHTML = sel.length ? 'Seleccionado: <b>' + sel.join(', ') + '</b>' : '';
  }));
  $$('.venn-op button').forEach(b => b.addEventListener('click', () => {
    const op = b.dataset.op;
    if (op === 'A∪B∪C') vennSel(['A', 'B', 'C'], 'La <b>unión</b> junta todo lo que está en A, B o C.');
    else if (op === 'A∩B∩C') vennSel(['ABC'], 'La <b>intersección</b> es lo que tienen en común los tres.');
    else if (op === 'A∩B') vennSel(['AB'], 'Lo que comparten A y B.');
    else if (op === 'U') { vennSel(['U', 'A', 'B', 'C'], 'El <b>universo U</b> lo contiene todo: en el análisis, <b>1 = el universo = Dios</b>.'); confeti(25); }
    else vennSel([], '');
  }));

  /* ---------- 7. OSI + chmod 777 ---------- */
  const capas = [
    ['Aplicación', 'HTTP, correo, DNS: lo que usa la persona.', '#c8102e'],
    ['Presentación', 'Formato, cifrado y compresión de los datos.', '#b5332a'],
    ['Sesión', 'Abre, mantiene y cierra la conversación.', '#a35a26'],
    ['Transporte', 'TCP/UDP: entrega fiable de segmentos.', '#8f7f22'],
    ['Red', 'IP: direcciones y rutas de los paquetes.', '#5c8a2c'],
    ['Enlace de datos', 'Tramas y direcciones MAC.', '#2e8a40'],
    ['Física', 'Cables, señales, bits.', '#1e6a8a']
  ];
  const osi = $('#osi');
  osi.innerHTML = capas.map((c, i) => `<div class="capa anim" style="background:${c[2]};animation-delay:${i * .08}s"><span class="n">${7 - i}</span><div><b style="color:#fff">${c[0]}</b><div class="desc">${c[1]}</div></div></div>`).join('');
  $$('.capa', osi).forEach(c => c.addEventListener('click', () => c.classList.toggle('abierta')));

  const quien = ['Dueño', 'Grupo', 'Otros'], bits = [4, 2, 1], letras = 'rwx';
  $('#chmod-cuerpo').innerHTML = quien.map((q, i) => `<tr><th>${q}</th>${bits.map(b => `<td><input type="checkbox" data-q="${i}" data-b="${b}" checked></td>`).join('')}<td class="d" id="d${i}">7</td></tr>`).join('');
  function actualizarChmod() {
    const dig = [0, 0, 0]; let cad = '';
    quien.forEach((q, i) => bits.forEach((b, j) => {
      const on = $(`input[data-q="${i}"][data-b="${b}"]`).checked;
      if (on) dig[i] += b; cad += on ? letras[j] : '-';
    }));
    dig.forEach((d, i) => $('#d' + i).textContent = d);
    const o = $('#octal'); o.textContent = dig.join(''); o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop');
    $('#cadena').textContent = cad;
    const p = reducir(dig.join(''));
    $('#chmod-suma').innerHTML = textoPasos(p) + (dig.join('') === '777' ? '  ✦ ¡el número mágico!' : '');
    if (dig.join('') === '777' && actualizarChmod.listo) confeti(40);
    actualizarChmod.listo = true;
  }
  $('#chmod-cuerpo').addEventListener('change', actualizarChmod); actualizarChmod();

  /* ---------- Fecha libre ---------- */
  function actualizarFecha() {
    const v = $('#entrada-fecha').value; if (!v) return;
    const [a, m, d] = v.split('-').map(Number);
    $('#pasos-fecha').innerHTML = textoPasos(reducir(`${d}${m}${a}`));
  }
  $('#entrada-fecha').addEventListener('input', actualizarFecha); actualizarFecha();

  /* ---------- Guion del video (tiempos aproximados) ---------- */
  const guion = [
    [0, '7 y 3 → 73; sumando da 10. El 7, número legendario; 10 de 10 como jugador.'],
    [9, 'Los años 2007 a 2013: 10 + 9 + 9 + 6 + 8 = 42; 4 + 2 = 6.'],
    [17, '6: la forma más perfecta del universo, el hexágono.'],
    [22, '3, 6, 9. El 3: Padre, Hijo, Espíritu Santo; sólido, líquido, gaseoso: la triada.'],
    [31, 'El 9: los dones, escritos en Gálatas y en Romanos.'],
    [37, '2008: los dígitos suman 10; 1 + 0 = 1. El 1 es el universo (conjuntos y diagramas de Venn).'],
    [47, 'Dios es 1. Todo el modelo OSI con los permisos 777: el número mágico.']
  ];
  const vid = $('video'), lis = $('#guion');
  lis.innerHTML = guion.map(([t, txt]) => `<li data-t="${t}"><a href="#" data-t="${t}">~${t}s</a> · ${txt}</li>`).join('');
  lis.addEventListener('click', e => { if (e.target.dataset.t) { e.preventDefault(); vid.currentTime = +e.target.dataset.t; vid.play(); } });
  vid.addEventListener('timeupdate', () => {
    let k = 0; guion.forEach((g, i) => { if (vid.currentTime >= g[0]) k = i; });
    $$('li', lis).forEach((li, i) => li.classList.toggle('activa', i === k));
  });

  /* ---------- Quiz ---------- */
  const preguntas = [
    { p: '¿En qué año ganó Cristiano su primer Balón de Oro?', o: ['2007', '2008', '2013', '2016'], r: 1 },
    { p: '¿Cuánto da 2 + 0 + 0 + 8, reducido a una cifra?', o: ['10', '8', '1', '2'], r: 2 },
    { p: '¿Qué polígono regular tiene 6 lados?', o: ['Pentágono', 'Octágono', 'Hexágono', 'Heptágono'], r: 2 },
    { p: '¿Cuántas capas tiene el modelo OSI?', o: ['5', '7', '9', '4'], r: 1 },
    { p: '¿Qué permisos da chmod 777?', o: ['Solo leer', 'Todo a todos', 'Nada', 'Solo al dueño'], r: 1 },
    { p: '¿En qué ciudad nació Cristiano Ronaldo?', o: ['Lisboa', 'Oporto', 'Funchal', 'Madrid'], r: 2 }
  ];
  let qi = 0, puntos = 0;
  function pintarQuiz() {
    const caja = $('#quiz-caja');
    if (qi >= preguntas.length) {
      caja.innerHTML = `<h3>¡Terminaste! ${puntos} / ${preguntas.length}</h3><p>${puntos === preguntas.length ? '¡10 de 10, como CR7! 🏆' : 'Buen intento. ¡Siuuu!'}</p><br><button class="btn" id="reiniciar">Jugar de nuevo</button>`;
      if (puntos === preguntas.length) confeti(100);
      $('#reiniciar').onclick = () => { qi = 0; puntos = 0; pintarQuiz(); };
      return;
    }
    const q = preguntas[qi];
    caja.innerHTML = `<h3>${qi + 1}. ${q.p}</h3><div class="opciones">${q.o.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div><p class="marcador">Puntos: ${puntos}</p>`;
    $$('.opciones button', caja).forEach(b => b.onclick = () => {
      const ok = +b.dataset.i === q.r;
      b.classList.add(ok ? 'bien' : 'mal');
      if (!ok) $$('.opciones button', caja)[q.r].classList.add('bien'); else puntos++;
      $$('.opciones button', caja).forEach(x => x.disabled = true);
      setTimeout(() => { qi++; pintarQuiz(); }, 1100);
    });
  }
  pintarQuiz();

  // Primer pintado de años/polígono
  actualizarAnios();
})();
