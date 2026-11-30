/* ARQUIVO ĜEŠTUG · motor da apresentação
   Estrutura: utilidades · dados do roteiro · componentes de slide (hooks) · navegação central */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('#stage');
let scale = 1;

/* ------------------------------------------------------------------ utilidades */
function fit() {
  scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
  Globe.resize();
}
function splitWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}"><span>${w}</span></span>`).join(' ');
}
function splitLetters(el) {
  el.innerHTML = [...el.textContent].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('');
}
function typeText(el, text, delay, instant) {
  clearTimeout(el._d); clearInterval(el._t); el.classList.remove('typing');
  if (instant || RM) { el.textContent = text; return; }
  el.textContent = '';
  el._d = setTimeout(() => {
    let i = 0; el.classList.add('typing');
    el._t = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) { clearInterval(el._t); setTimeout(() => el.classList.remove('typing'), 500); }
    }, 46);
  }, delay);
}
function loadImages(root = document) {
  $$('[data-img]', root).forEach(el => {
    const img = new Image();
    img.decoding = 'async';
    const ready = () => {
      const target = el.classList.contains('plate') ? $('.plate-in', el) : el;
      target.style.backgroundImage = `url("${el.dataset.img}")`;
      el.classList.add('has-img');
    };
    img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(ready);
    img.src = el.dataset.img;
    el._img = img;   // mantém a imagem decodificada em memória
  });
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const fmt = n => Math.round(n).toLocaleString('pt-BR');

/* ------------------------------------------------------------------ dados do roteiro */
const PILE6 = [
  { cap: 'ESTRASBURGO, 1518', desc: 'gravura da praga da dança', file: '06-01-estrasburgo-1518.jpg', x: 520, y: 380, r: -8 },
  { cap: 'ROSWELL, EUA, 1947', desc: 'manchete do jornal', file: '06-02-roswell-1947.jpg', x: 1020, y: 320, r: 5 },
  { cap: 'TANGANICA, 1962', desc: 'escola de Kashasha', file: '06-03-tanganica-1962.jpg', x: 1440, y: 420, r: -4 },
  { cap: 'ENFIELD, INGLATERRA, 1977', desc: 'foto do poltergeist', file: '06-04-enfield-1977.jpg', x: 690, y: 700, r: 6 },
  { cap: 'RENDLESHAM, INGLATERRA, 1980', desc: 'memorando militar', file: '06-05-rendlesham-1980.jpg', x: 1190, y: 660, r: -7 },
  { cap: 'BRASIL, 1986', desc: 'Noite Oficial dos OVNIs, ofício da FAB', file: '06-06-brasil-1986.jpg', x: 860, y: 470, r: 3 },
  { cap: 'PORTA-AVIÕES NIMITZ, 2004', desc: 'quadro do vídeo do radar', file: '06-07-nimitz-2004.jpg', x: 1380, y: 720, r: 9 },
  { cap: 'BRASIL, CEARÁ, 2010', desc: 'escola onde os alunos entraram em transe', file: '06-08-ceara-2010.jpg', x: 1010, y: 580, r: -3 }
];
const L = (cap, desc, file, x, y, r) => ({ cap, desc, file, x, y, r });
const PILE8_LEFT = [
  L('NUREMBERG, 1561', 'xilogravura', '08a-e1-nuremberg-1561.jpg', 400, 420, -7),
  L('BASILEIA, 1566', 'xilogravura', '08a-e2-basileia-1566.jpg', 590, 500, 5),
  L('EUROPA, 1944', 'foto de pilotos e caças, os foo fighters', '08a-e3-europa-1944.jpg', 380, 640, 4),
  L('COLARES, PARÁ, 1977', '', '08a-e4-colares-1977.jpg', 600, 730, -6),
  L('HESSDALEN, NORUEGA, 1981 A HOJE', '', '08a-e5-hessdalen.jpg', 480, 570, -2)
];
const PILE8_RIGHT = [
  L('ESCANDINÁVIA', 'ilustração antiga da mara', '08a-d1-escandinavia.jpg', 1370, 430, 6),
  L('INGLATERRA, 1781', 'O Pesadelo, de Fuseli', '08a-d2-inglaterra-1781.jpg', 1560, 520, -5),
  L('JAPÃO', 'ilustração do kanashibari', '08a-d3-japao.jpg', 1340, 650, -4),
  L('MINAS GERAIS', 'ilustração da Pisadeira', '08a-d4-minas-gerais.jpg', 1570, 740, 7),
  L('EUA, ANOS 1980', 'esboço de testemunha de abdução no quarto', '08a-d5-eua-anos-1980.jpg', 1450, 580, 2)
];
const PILE8 = []; PILE8_LEFT.forEach((p, i) => PILE8.push(p, PILE8_RIGHT[i]));   // alterna esquerda e direita

const CHART7 = {
  title: 'Mantêm o mesmo relato ao longo do tempo (%)', max: 100, grid: [0, 50, 100],
  clusters: ['10 anos', '20 anos', '30 anos'],
  legend: [['a', 'Envolvidos diretos'], ['b', 'Testemunhas indiretas']],
  groups: [
    { label: 'Loira do Bonfim', series: [['a', [92, 83, 62]], ['b', [55, 36, 24]]] },
    { label: 'ET de Varginha', series: [['a', [100, 100, 100]], ['b', [71, 54, 31]]] },
    { label: 'Ciclopes', series: [['a', [100, 100, 100]], ['b', [80, 59, 39]]] },
    { label: 'Todos os casos do Brasil', hl: true, series: [['a', ['96,1', '92,4', '87,3']], ['b', [64, 45, 29]]] }
  ]
};
const CHART10 = {
  title: 'Alterações cognitivas persistentes após o primeiro relato', max: 40, grid: [0, 10, 20, 30, 40],
  clusters: ['10 anos', '20 anos', '30 anos'],
  legend: [['a', 'Envolvidos diretos'], ['b', 'Testemunhas indiretas'], ['c', 'Grupo comparador']],
  groups: [{ series: [['a', ['10%', '24%', '38%']], ['b', ['5%', '10%', '14%']], ['c', ['2%', '7%', '12%']]] }]
};

/* Slide 8B. lon/lat do país em foco; pts = uma marca por região com registros na era (posições ilustrativas) */
const ERAS = [
  { era: 'ERA 1 · c. 2100 a 500 a.C.', name: 'O PRESSÁGIO', desc: 'possessão, “mão de um fantasma”, convulsões noturnas, sinais divinos', orig: 'tábuas cuneiformes, papiros médicos egípcios, inscrições de templos', marco: 'Manual de Diagnóstico Sakikku, c. 1050 a.C.', pais: 'IRAQUE', n: 412, local: 'maior concentração: Iraque (188)', extra: '', tick: 'c. 2100 a.C.', at: [44, 33],
    pts: [[31, 27], [33, 39], [36, 33], [52, 32], [68, 27], [112, 35], [23, 38]] },
  { era: 'ERA 2 · 500 a.C. a 500 d.C.', name: 'A DOENÇA SAGRADA', desc: 'transe profético, loucura divina, “doença sagrada”', orig: 'tratados médicos greco-romanos, registros de oráculos e santuários, crônicas imperiais', marco: 'Hipócrates, Sobre a doença sagrada, c. 400 a.C.', pais: 'GRÉCIA', n: 792, local: 'maior concentração: Grécia (241)', extra: '', tick: '500 a.C.', at: [22.5, 38.5],
    pts: [[12.5, 42], [30, 31], [35, 31.8], [51, 35], [83, 25.5], [108, 34], [10, 36.8], [4, 46]] },
  { era: 'ERA 3 · 500 a 1400', name: 'A VISÃO', desc: 'visões, aparições, penitência e dança coletivas', orig: 'crônicas de mosteiros, vidas de santos, registros de hospitais do mundo islâmico', marco: 'procissões dos flagelantes, Perugia, 1260', pais: 'ITÁLIA', n: 1386, local: 'maior concentração: Itália (389)', extra: '', tick: '500', at: [12.4, 43.1],
    pts: [[2, 47], [9, 50], [-1, 52], [-4, 40], [29, 41], [44.4, 33.3], [31.2, 30], [77, 23], [114, 34.7], [135.7, 35], [38.7, 9], [15, 60]] },
  { era: 'ERA 4 · 1400 a 1750', name: 'A CAÇA', desc: 'bruxaria, possessão demoníaca, sabá, pacto', orig: 'processos de tribunais eclesiásticos e seculares, tratados de demonologia, relatos de missionários', marco: 'Malleus Maleficarum, 1487', pais: 'ALEMANHA', n: 3917, local: 'maior concentração: Alemanha (1.958)', extra: '', tick: '1400', at: [10.5, 50.5],
    pts: [[2.5, 45], [-2, 53.5], [-3, 38], [11, 44.5], [8, 47], [-4, 56.5], [16, 59], [20, 52], [-70.9, 42.5], [-99, 19.4], [-77, -12], [139, 35.6], [19, 47]] },
  { era: 'ERA 5 · 1750 a 1900', name: 'O DIAGNÓSTICO', desc: 'magnetismo animal, sonambulismo, histeria, mediunidade', orig: 'prontuários de hospícios, relatórios de academias de medicina, periódicos científicos', marco: 'Charcot e a histeria, Hospital da Salpêtrière, 1870', pais: 'FRANÇA', n: 5602, local: 'maior concentração: França (1.487)', extra: '', tick: '1750', at: [2.35, 48.85],
    pts: [[-0.5, 51.5], [13, 52.5], [14, 41], [16.4, 48.2], [37.6, 55.7], [-74, 40.7], [-38.5, -13], [88.4, 22.6], [113, 23], [47.5, -18.9], [18, 59.3], [-3.7, 40.4]] },
  { era: 'ERA 6 · 1900 a 1947', name: 'A GUERRA', desc: 'visões em combate, aparições, contato com mortos, luzes seguindo aviões', orig: 'relatórios militares, imprensa de massa, arquivos de sociedades de pesquisa psíquica', marco: 'Anjos de Mons, 1914', pais: 'REINO UNIDO', n: 6814, local: 'maior concentração: Reino Unido (1.736)', extra: '', tick: '1900', at: [-1.5, 53],
    pts: [[3, 49.5], [11.5, 48], [-8.7, 39.6], [4, 50.8], [-87.6, 41.9], [-43.2, -22.9], [72.8, 19], [139.7, 35.7], [30.3, 59.9], [29, 41], [28, -26], [151, -33.9], [-58.4, -34.6]] },
  { era: 'ERA 7 · 1947 a 1990', name: 'O CÉU', desc: 'objetos voadores não identificados, abdução, tempo perdido', orig: 'arquivos militares e de inteligência liberados, relatórios de aviação, literatura psiquiátrica', marco: 'Projeto Blue Book, Força Aérea, 1952 a 1969', pais: 'EUA', n: 9633, local: 'maior concentração: EUA (3.107)', extra: '', tick: '1947', at: [-98, 39],
    pts: [[1, 52], [5.4, 43.3], [-48.5, -1], [-45.4, -21.5], [-64, -31.4], [44, 56.3], [11, 62.6], [31.6, -1.5], [101.7, 3.1], [145, -37.8], [-79, 43.7], [-103, 25.5], [141, 43], [31, -17.8], [51.4, 35.7], [-6, 37.4]] },
  { era: 'ERA 8 · 1990 a 2026', name: 'O CONTÁGIO', desc: 'surto psicogênico em massa, criaturas noturnas, fenômenos aéreos não identificados', orig: 'boletins policiais, notificações de saúde pública, periódicos médicos, vídeos de testemunhas', marco: 'Homem-Macaco de Délhi, 2001', pais: 'ÍNDIA', n: 12824, local: 'maior concentração: Índia (3.012)', extra: 'quase 1 por dia', tick: '1990', at: [77.2, 28.6],
    pts: [[-118, 34], [-100.3, 25.7], [-38.5, -3.7], [-75, 9.7], [-2.2, 53.5], [4.5, 51], [21, 42.6], [3.4, 6.5], [35.7, -6.2], [90.4, 23.8], [85.3, 27.7], [102, 6], [121, 31], [130.4, 33.6], [80, 7], [69, 34.5], [-71.5, -16.4], [-9, 38.7], [116, -32], [49, 55.8]] }
];
const TOTALS = ERAS.reduce((a, e, i) => (a.push((a[i - 1] || 0) + e.n), a), []);   // 412 … 41.380
const BR_START = 5 / 8 + (43 / 47) / 8;                                             // 1943 dentro da era 6 (1900 a 1947)

const EVIDENCE = [
  { no: 'Caso nº 0004 · Vestígio V-07', caso: 'Loira do Bonfim · 1956', res: 'Positiva em 4 de 5 peças', id: '0412-07' },
  { no: 'Caso nº 0203 · Vestígio V-02', caso: 'Ciclopes · 1963', res: 'Positiva em 11 de 12 peças', id: '0977-02' },
  { no: 'Caso nº 0531 · Vestígio V-14', caso: 'Varginha · 1996', res: 'Positiva em 9 de 9 peças', id: '1996-14' }
];

/* ------------------------------------------------------------------ construtores */
function buildPile(host, items) {
  return items.map((p, i) => {
    const el = document.createElement('div');
    el.className = 'print';
    const r0 = (i % 2 ? -1 : 1) * (9 + (i * 5) % 8);
    el.style.cssText = `--x:${p.x}px;--y:${p.y}px;--r:${p.r}deg;--r0:${r0}deg;z-index:${i + 1}`;
    el.innerHTML = `<div class="ph" data-img="assets/${p.file}"><span>${p.desc || 'imagem de arquivo pendente'}</span><i>assets/${p.file}</i></div><div class="cap"></div>`;
    host.appendChild(el);
    return { el, cap: $('.cap', el), text: p.cap, on: false };
  });
}
function pileHooks(prints) {
  return {
    go(n, instant) {
      prints.forEach((p, i) => {
        const on = i < n;
        if (on && !p.on) {
          p.el.classList.toggle('noanim', !!instant);
          p.el.classList.add('on');
          typeText(p.cap, p.text, 780, instant);
        } else if (!on && p.on) {
          p.el.classList.remove('on', 'noanim');
          typeText(p.cap, '', 0, true);
        }
        p.on = on;
      });
    }
  };
}
function buildChart(host, c) {
  const pct = v => parseFloat(String(v).replace(',', '.')) / c.max * 100;
  let d = 0;
  const groups = c.groups.map(g => {
    const clusters = c.clusters.map((cl, ci) => {
      const bars = g.series.map(([cls, vals]) =>
        `<div class="bc-bar ${cls}" style="--d:${d++}"><div class="bc-val">${vals[ci]}</div><div class="bc-rect" style="height:calc(var(--h)*${pct(vals[ci]) / 100})"></div></div>`).join('');
      return `<div class="bc-cluster">${bars}<div class="bc-clabel">${cl}</div></div>`;
    }).join('');
    return `<div class="bc-group${g.hl ? ' hl' : ''}"><div class="bc-clusters">${clusters}</div>${g.label ? `<div class="bc-glabel">${g.label}</div>` : '<div style="height:52px"></div>'}</div>`;
  }).join('');
  const grid = c.grid.map((v, i) => `<div class="${v === 0 ? 'zero' : ''}" style="--i:${i};bottom:${v / c.max * 100}%"></div><span style="bottom:${v / c.max * 100}%;transform:translateY(50%)">${v}</span>`).join('');
  const legend = c.legend.map(([cls, t]) => `<span class="${cls}"><i></i>${t}</span>`).join('');
  host.innerHTML = `<div class="bc-title">${c.title}</div><div class="bc-body"><div class="bc-grid">${grid}</div><div class="bc-groups">${groups}</div></div><div class="bc-legend">${legend}</div>`;
}

/* peças de roupa: par de fotografias, luz comum e ultravioleta */
function garmentSVG(e, i) {
  return `<figure class="ev" style="--i:${i}">
  <div class="shot"><img class="lit" src="assets/09-${e.id}-luz.jpg" alt="${e.no} sob luz comum"><img class="uvl" src="assets/09-${e.id}-uv.jpg" alt="${e.no} sob luz ultravioleta"></div>
  <figcaption><span class="no">${e.no}</span><span class="case">${e.caso}</span><span class="res">${e.res}</span></figcaption>
</figure>`;
}
function buildMolecule(svg) {
  const A = { b0: [0, 60], b1: [52, 30], b2: [52, -30], b3: [0, -60], b4: [-52, -30], b5: [-52, 30], c3: [109, 48.5], c2: [144.3, 0], n1: [109, -48.5],
    ca: [139, 100.5], cb: [191, 70.5], nn: [243, 100.5], m1: [243, 160.5], m2: [295, 70.5], o1: [-109, 48.5], cm: [-144.3, 0], o2: [-109, -48.5] };
  const label = { n1: 'NH', nn: 'N', o1: 'O', o2: 'O' };
  let idx = 0;
  const line = (p, q, i) => `<line x1="${p[0].toFixed(1)}" y1="${(-p[1]).toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${(-q[1]).toFixed(1)}" pathLength="1" style="--i:${i}"/>`;
  const bond = (a, b, dbl, cen) => {
    let p = A[a].slice(), q = A[b].slice();
    const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    if (label[a]) { p = [p[0] + ux * 17, p[1] + uy * 17]; }
    if (label[b]) { q = [q[0] - ux * 17, q[1] - uy * 17]; }
    const i = idx++;
    let out = line(p, q, i);
    if (dbl) {   // segunda linha, deslocada para dentro do anel
      let nx = -uy, ny = ux; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if ((cen[0] - mx) * nx + (cen[1] - my) * ny < 0) { nx = -nx; ny = -ny; }
      out += line([p[0] + ux * 9 + nx * 9, p[1] + uy * 9 + ny * 9], [q[0] - ux * 9 + nx * 9, q[1] - uy * 9 + ny * 9], i);
    }
    return out;
  };
  const benz = [0, 0], pyr = [93, 0];
  const base = [['b0', 'b1'], ['b1', 'b2', 1, benz], ['b2', 'b3'], ['b3', 'b4', 1, benz], ['b4', 'b5'], ['b5', 'b0', 1, benz],
    ['b1', 'c3'], ['c3', 'c2', 1, pyr], ['c2', 'n1'], ['n1', 'b2'], ['c3', 'ca'], ['ca', 'cb'], ['cb', 'nn'], ['nn', 'm1'], ['nn', 'm2']].map(b => bond(...b)).join('');
  idx = 0;
  const dock = [['b5', 'o1', 0], ['b4', 'o2', 0], ['o1', 'cm', 1], ['o2', 'cm', 1]].map(([a, b, k]) => { idx = k; return bond(a, b); }).join('');   // cresce a partir do anel
  const txt = k => `<text x="${A[k][0]}" y="${-A[k][1]}">${label[k]}</text>`;
  svg.innerHTML = `<g class="all"><g class="base">${base}${txt('n1')}${txt('nn')}</g><g class="dock">${dock}${txt('o1')}${txt('o2')}</g></g>`;
}

/* ------------------------------------------------------------------ globo em wireframe (slide 8B) */
const Globe = (() => {
  const cv = $('#globe'), ctx = cv.getContext('2d');
  const CX = 1340, CY = 490, D = Math.PI / 180;
  const geo = window.GESTUG_GEO || { land: [], brazil: [] };
  const land = geo.land.map(r => r.map(([lo, la]) => [lo * D, Math.sin(la * D), Math.cos(la * D)]));
  const grat = [];
  for (let lo = -180; lo < 180; lo += 20) { const a = []; for (let la = -80; la <= 80; la += 4) a.push([lo * D, Math.sin(la * D), Math.cos(la * D)]); grat.push(a); }
  for (let la = -60; la <= 60; la += 20) { const a = []; for (let lo = -180; lo <= 180; lo += 4) a.push([lo * D, Math.sin(la * D), Math.cos(la * D)]); grat.push(a); }
  // 817 pontos dentro do território brasileiro, levemente concentrados no Sudeste
  const BR = (() => {
    const poly = geo.brazil, out = [], rnd = mulberry(1943);
    if (!poly.length) return out;
    const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    let guard = 0;
    while (out.length < 817 && guard++ < 400000) {
      const x = -74 + rnd() * 40, y = -34 + rnd() * 40;
      if (!inside(x, y)) continue;
      const d2 = (x + 45.5) ** 2 + (y + 21.5) ** 2;
      if (rnd() < .3 + .7 * Math.exp(-d2 / 150)) out.push([x * D, Math.sin(y * D), Math.cos(y * D), rnd() * 1700]);
    }
    return out;
  })();

  const V = { lam: 20, phi: 14, R: 360 };
  let anim = null, mode = 'spin', step = 0, tok = 0, raf = 0, running = false, last = 0, k = 1;
  let eraBorn = [], brBorn = 0, sl = 0, cl = 1, sp = 0, cp = 1;
  const panel = $('#panel'), link = $('.link'), linkPath = $('#linkPath'), tl = $('#tl'), counterEl = $('#counter');
  let ticks = [], counterVal = 0, counterAnim = 0;

  function buildTimeline() {
    ERAS.forEach((e, i) => { const t = document.createElement('div'); t.className = 'tl-tick'; t.style.left = (i + .5) / 8 * 100 + '%'; t.innerHTML = `<span>${e.tick}</span>`; tl.appendChild(t); ticks.push(t); });
    const end = document.createElement('div'); end.className = 'tl-tick end'; end.style.left = '100%'; end.innerHTML = '<span>2026</span>'; tl.appendChild(end); ticks.push(end);
  }
  function setTimeline(n) {
    const s = tl.style;
    if (n === 0) { s.setProperty('--a', 0); s.setProperty('--b', 0); s.setProperty('--ms', 0); }
    else if (n <= 8) { const p = (n - .5) / 8; s.setProperty('--a', 0); s.setProperty('--b', p); s.setProperty('--m', p); s.setProperty('--ms', 1); }
    else { s.setProperty('--a', BR_START); s.setProperty('--b', 1); s.setProperty('--ms', 0); }
    ticks.forEach((t, i) => t.classList.toggle('on', n <= 8 ? i < n : i >= 6));
  }
  function setCounter(target, instant) {
    cancelAnimationFrame(counterAnim);
    if (instant || RM) { counterVal = target; counterEl.textContent = fmt(target); return; }
    const from = counterVal, t0 = performance.now();
    const tick = now => { const p = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - p, 3); counterVal = from + (target - from) * e; counterEl.textContent = fmt(counterVal); if (p < 1) counterAnim = requestAnimationFrame(tick); };
    counterAnim = requestAnimationFrame(tick);
  }
  const BRASIL = { era: '1943 a 2026', name: 'BRASIL', desc: 'luzes que atacam, criaturas, aparições, surtos em escolas', orig: 'documentos da FAB no Arquivo Nacional, prontuários psiquiátricos, boletins de ocorrência, imprensa', marco: 'Operação Prato, Pará, 1977', pais: '', nText: '817', nLabel: 'registros', local: '2% do que o mundo documentou', extra: '' };
  function fillPanel(n) {
    const E = n === 9 ? BRASIL : ERAS[n - 1];
    panel.classList.toggle('br', n === 9);
    $('#pEra').textContent = E.era;
    $('#pName').textContent = E.name;
    $('#pDesc').textContent = E.desc; $('#pOrig').textContent = E.orig;
    $('#pMarco').textContent = E.marco + (E.pais ? ' · ' : ''); $('#pPais').textContent = E.pais;
    $('#pN').textContent = E.nText || fmt(E.n);
    $('#pNLabel').textContent = E.nLabel || 'registros no mundo';
    $('#pLocal').textContent = E.local;
    $('#pExtra').textContent = E.extra || '';
  }
  function animTo(to, dur) {
    if (dur <= 0 || RM) { Object.assign(V, to); anim = null; return; }
    const dl = ((((to.lam - V.lam) % 360) + 540) % 360) - 180;
    anim = { t0: performance.now(), dur, f: { ...V }, dl, dphi: to.phi - V.phi, dR: to.R - V.R };
  }
  function viewFor(n) {
    if (n === 9) return { lam: -52, phi: -14, R: 600 };
    const [lo, la] = ERAS[n - 1].at;
    return { lam: lo + 14, phi: Math.max(8, la - 16), R: 360 };
  }
  function go(n, instant) {
    const my = ++tok; step = n;
    panel.classList.remove('show'); link.classList.remove('show');
    if (n === 0) { mode = 'spin'; animTo({ lam: V.lam + 30, phi: 14, R: 360 }, instant ? 0 : 1200); eraBorn = []; brBorn = 0; setTimeline(0); setCounter(0, instant); return; }
    mode = 'focus';
    const now = performance.now();
    const apply = () => {
      if (my !== tok) return;
      const t = performance.now();
      eraBorn.length = Math.min(eraBorn.length, Math.min(n, 8));
      for (let e = 0; e < Math.min(n, 8); e++) if (eraBorn[e] === undefined) eraBorn[e] = instant ? -1e6 : t;
      brBorn = n === 9 ? (instant ? -1e6 : t + 500) : 0;
      fillPanel(n); panel.classList.add('show');
      if (n <= 8) link.classList.add('show');
      setTimeline(n); setCounter(TOTALS[Math.min(n, 8) - 1], instant);
    };
    if (instant) { animTo(viewFor(n), 0); apply(); }
    else { setTimeout(() => { if (my === tok) animTo(viewFor(n), n === 9 ? 1700 : 1000); }, 300); setTimeout(apply, n === 9 ? 1500 : 1350); }
  }

  function P(lo, s, c) {   // projeção ortográfica
    const dl = lo - sl0, cd = Math.cos(dl);
    const z = sp * s + cp * c * cd;
    return [CX + Rr * c * Math.sin(dl), CY - Rr * (cp * s - sp * c * cd), z];
  }
  let sl0 = 0, Rr = 360;
  function strokeLines(sets) {
    ctx.beginPath();
    for (const ring of sets) { let pen = false; for (const pt of ring) { const p = P(pt[0], pt[1], pt[2]); if (p[2] > 0) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false; } }
    ctx.stroke();
  }
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (anim) { const p = Math.min(1, (now - anim.t0) / anim.dur), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; V.lam = anim.f.lam + anim.dl * e; V.phi = anim.f.phi + anim.dphi * e; V.R = anim.f.R + anim.dR * e; if (p >= 1) anim = null; }
    else if (mode === 'spin' && !RM) V.lam += dt * 6;
    const drift = mode === 'focus' && !RM ? 2.2 * Math.sin(now / 2600) : 0;
    sl0 = (V.lam + drift) * D; sp = Math.sin(V.phi * D); cp = Math.cos(V.phi * D); Rr = V.R;

    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(242,242,242,.075)'; strokeLines(grat);
    ctx.strokeStyle = step === 9 ? '#5c5c5c' : '#888888'; ctx.lineWidth = .95; strokeLines(land);
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(CX, CY, Rr, 0, 7); ctx.stroke();

    // pontos acumulados por era
    let main = null;
    for (let e = 0; e < eraBorn.length; e++) {
      const E = ERAS[e], cur = e === step - 1, born = eraBorn[e];
      const all = E.pts.concat([E.at]);
      for (let j = 0; j < all.length; j++) {
        const a = Math.max(0, Math.min(1, (now - born - j * 85) / 600)); if (a <= 0) continue;
        const la = all[j][1] * D, p = P(all[j][0] * D, Math.sin(la), Math.cos(la)); if (p[2] <= 0) continue;
        const isMain = j === all.length - 1;
        if (isMain && cur) { main = p; continue; }
        ctx.globalAlpha = a;
        ctx.fillStyle = step === 9 ? '#303030' : (cur ? '#F2F2F2' : '#9a9a9a');
        ctx.beginPath(); ctx.arc(p[0], p[1], (cur ? 3 : 2.3) * (Rr / 360) ** .4, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (main && step <= 8) {
      const ph = (now / 1700) % 1;
      ctx.fillStyle = '#F2F2F2'; ctx.beginPath(); ctx.arc(main[0], main[1], 5, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(242,242,242,${(1 - ph) * .8})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(main[0], main[1], 6 + ph * 26, 0, 7); ctx.stroke();
      const pe = $('#pPais');   // a linha sai do nome do país, na linha do marco
      const x0 = panel.offsetLeft + pe.offsetLeft + pe.offsetWidth + 16, y0 = panel.offsetTop + pe.offsetTop + pe.offsetHeight * .5;
      const xm = Math.max(x0 + 30, main[0] - Math.abs(main[1] - y0));
      linkPath.setAttribute('d', `M${x0.toFixed(1)},${y0.toFixed(1)} L${xm.toFixed(1)},${y0.toFixed(1)} L${main[0].toFixed(1)},${main[1].toFixed(1)}`);
    }
    if (brBorn) {
      ctx.fillStyle = '#F2F2F2';
      for (const b of BR) { const a = Math.max(0, Math.min(1, (now - brBorn - b[3]) / 500)); if (a <= 0) continue; const p = P(b[0], b[1], b[2]); if (p[2] <= 0) continue; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p[0], p[1], 1.7, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  return {
    init() { buildTimeline(); },
    resize() { k = Math.min(2.5, Math.max(.5, scale * (devicePixelRatio || 1))); cv.width = Math.round(1920 * k); cv.height = Math.round(1080 * k); },
    hooks: {
      go,
      enter() { running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      exit() { tok++; setTimeout(() => { if (!$('.s08b').classList.contains('active')) { running = false; cancelAnimationFrame(raf); } }, 700); }
    }
  };
})();

/* ------------------------------------------------------------------ montagem */
$$('[data-split]').forEach(splitWords);
$$('[data-letters]').forEach(splitLetters);
const pile6 = buildPile($('#pile6'), PILE6);
const pile8 = buildPile($('#pile8'), PILE8);
buildChart($('#chart7'), CHART7);
buildChart($('#chart10'), CHART10);
$('#evRow').innerHTML = EVIDENCE.map(garmentSVG).join('');
if ($('#molSvg')) buildMolecule($('#molSvg'));   // molécula agora vem dos SVGs embutidos no slide 9
Globe.init();
loadImages();

/* ------------------------------------------------------------------ navegação central */
const LABELS = ['01', '02', '03', '04', '05', '06', '07', '08A', '08B', '09', '10', '10B', '11', '12'];
const logoHooks = sel => ({ go(n, instant) { $(sel).classList.toggle('done', n === 1 && instant); } });   // voltando, a logo aparece pronta
const HOOKS = { s01: logoHooks('.s01'), ssag: logoHooks('.ssag'), s06: pileHooks(pile6), s08a: pileHooks(pile8), s08b: Globe.hooks };
const slides = $$('.slide').map((el, i) => ({
  el, label: LABELS[i], title: el.dataset.title, steps: +el.dataset.steps, auto: +el.dataset.auto || 0,
  hooks: HOOKS[[...el.classList].find(c => HOOKS[c])] || {}
}));
const Nav = {
  cur: -1, step: 0, autoT: 0, autoOff: false, overview: false,
  totalUnits: slides.reduce((a, s) => a + s.steps + 1, 0),
  setStep(n, instant) {
    const s = slides[this.cur]; this.step = n;
    if (instant) s.el.classList.add('instant');
    s.el.dataset.step = n;
    for (let k = 1; k <= s.steps; k++) s.el.classList.toggle('st' + k, k <= n);
    if (s.hooks.go) s.hooks.go(n, !!instant);
    if (instant) { void s.el.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => s.el.classList.remove('instant'))); }
    this.hud(); this.arm();
  },
  goto(i, dir = 1) {
    if (i < 0 || i >= slides.length) return;
    clearTimeout(this.autoT);
    const old = slides[this.cur];
    if (old && i !== this.cur) { const o = old.el; o.classList.remove('active'); clearTimeout(o._off); if (dir > 0 && slides[i].el.classList.contains('plate-slide')) o.classList.add('hold'); o._off = setTimeout(() => { if (!o.classList.contains('active')) o.classList.remove('on', 'hold'); }, 2000); if (old.hooks.exit) old.hooks.exit(); }
    this.cur = i; this.autoOff = dir < 0;
    const s = slides[i];
    this.setStep(dir < 0 ? s.steps : 0, true);
    clearTimeout(s.el._off); s.el.classList.remove('on', 'hold'); void s.el.offsetWidth;
    s.el.classList.add('active', 'on');
    if (s.hooks.enter) s.hooks.enter(dir);
  },
  arm() {   // slides de acúmulo avançam sozinhos; um clique apenas antecipa a próxima queda
    clearTimeout(this.autoT);
    const s = slides[this.cur];
    if (!s.auto || this.autoOff || this.overview || this.step >= s.steps) return;
    this.autoT = setTimeout(() => this.setStep(this.step + 1), this.step === 0 ? 1300 : s.auto);
  },
  advance() {
    const s = slides[this.cur];
    if (this.step < s.steps) this.setStep(this.step + 1);
    else if (this.cur < slides.length - 1) this.goto(this.cur + 1, 1);
  },
  back() {
    if (this.step > 0) { this.autoOff = true; this.setStep(this.step - 1); }
    else if (this.cur > 0) this.goto(this.cur - 1, -1);
  },
  hud() {
    const s = slides[this.cur];
    $('#hudNum').textContent = s.label;
    const dots = $('#hudDots');
    if (dots.childElementCount !== s.steps) dots.innerHTML = '<i></i>'.repeat(s.steps);
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k < this.step));
    let done = 0; for (let k = 0; k < this.cur; k++) done += slides[k].steps + 1;
    $('#progress i').style.transform = `scaleX(${(done + this.step + 1) / this.totalUnits})`;
    $$('#ovList li').forEach((li, k) => li.classList.toggle('cur', k === this.cur));
  },
  toggleOverview(force) {
    this.overview = force === undefined ? !this.overview : force;
    $('#overview').classList.toggle('open', this.overview);
    if (this.overview) clearTimeout(this.autoT); else this.arm();
  }
};

$('#ovList').innerHTML = slides.map((s, i) => `<li><button type="button" data-i="${i}"><span>${s.label}</span>${s.title}</button></li>`).join('');
$('#ovList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  e.stopPropagation(); Nav.toggleOverview(false); Nav.goto(+b.dataset.i, 1);
});

document.addEventListener('click', e => { if (Nav.overview) { if (!e.target.closest('#ovList')) Nav.toggleOverview(false); return; } Nav.advance(); });
document.addEventListener('contextmenu', e => { e.preventDefault(); if (!Nav.overview) Nav.back(); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (k === 'Escape') { Nav.toggleOverview(); return; }
  if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); return; }
  if (Nav.overview) return;
  if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); Nav.advance(); }
  else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); Nav.back(); }
  else if (k === 'Home') Nav.goto(0, 1);
  else if (k === 'End') Nav.goto(slides.length - 1, 1);
});
addEventListener('resize', fit);
fit();
Nav.goto(0, 1);
window.GESTUG = { Nav, slides };   // para inspeção e testes
})();
