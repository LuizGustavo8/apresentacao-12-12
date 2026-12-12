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
/* esferas e paralisia: a pilha ocupa a metade esquerda; a prancha à direita ganha um detalhe por relato */
const PILE_E = [
  L('NUREMBERG, 1561', 'xilogravura', '08a-e1-nuremberg-1561.jpg', 330, 430, -6),
  L('BASILEIA, 1566', 'xilogravura', '08a-e2-basileia-1566.jpg', 610, 470, 5),
  L('EUROPA, 1944', 'foto de pilotos e caças, os foo fighters', '08a-e3-europa-1944.jpg', 350, 700, 4),
  L('COLARES, PARÁ, 1977', 'Operação Prato, relatório da FAB', '08a-e4-colares-1977.jpg', 630, 735, -5),
  L('HESSDALEN, NORUEGA, 1981 A HOJE', 'registro instrumental do Projeto Hessdalen', '08a-e5-hessdalen.jpg', 480, 590, -2)
];
const PILE_D = [
  L('ESCANDINÁVIA', 'ilustração antiga da mara', '08a-d1-escandinavia.jpg', 330, 430, 6),
  L('TERRA NOVA, CANADÁ', 'relatos da Old Hag', '08a-d2-terra-nova.jpg', 610, 470, -5),
  L('JAPÃO', 'ilustração do kanashibari', '08a-d3-japao.jpg', 350, 700, -4),
  L('MINAS GERAIS', 'ilustração da Pisadeira', '08a-d4-minas-gerais.jpg', 630, 735, 5),
  L('EUA, ANOS 1980', 'esboço de testemunha de abdução no quarto', '08a-d5-eua-anos-1980.jpg', 480, 590, 2)
];
/* ano de cada registro da pilha do slide 07, para a contagem acumulada */
const PILE6_YEARS = [1518, 1947, 1962, 1977, 1980, 1986, 2004, 2010];

const CHART7 = {
  title: 'Mantêm os mesmos elementos do relato ao longo do tempo (%)', max: 100, grid: [0, 50, 100],
  clusters: ['10 anos', '20 anos', '30 anos'],
  legend: [['a', 'Envolvidos diretos'], ['b', 'Testemunhas indiretas']],
  groups: [
    { label: 'Ciclopes', series: [['a', [100, 100, 100]], ['b', [80, 59, 39]]] },
    { label: 'Loira do Bonfim', series: [['a', [92, 83, 62]], ['b', [55, 36, 24]]] },
    { label: 'ET de Varginha', series: [['a', [100, 100, 100]], ['b', [71, 54, 31]]] },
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
  { era: 'ERA 1 · c. 2100 a 500 a.C.', name: 'O PRESSÁGIO', desc: 'possessão, “mão de um fantasma”, convulsões noturnas, sinais divinos', orig: 'tábuas cuneiformes, papiros médicos egípcios, inscrições de templos', marco: 'Manual de Diagnóstico Sakikku, c. 1050 a.C.', pais: 'IRAQUE', n: 12, local: 'maior concentração: Iraque (5)', extra: '', tick: 'c. 2100 a.C.', at: [44, 33],
    pts: [[31, 27], [33, 39], [36, 33], [52, 32], [68, 27], [112, 35], [23, 38]] },
  { era: 'ERA 2 · 500 a.C. a 500 d.C.', name: 'A DOENÇA SAGRADA', desc: 'transe profético, loucura divina, “doença sagrada”', orig: 'tratados médicos greco-romanos, registros de oráculos e santuários, crônicas imperiais', marco: 'Hipócrates, Sobre a doença sagrada, c. 400 a.C.', pais: 'GRÉCIA', n: 25, local: 'maior concentração: Grécia (9)', extra: '', tick: '500 a.C.', at: [22.5, 38.5],
    pts: [[12.5, 42], [30, 31], [35, 31.8], [51, 35], [83, 25.5], [108, 34], [10, 36.8], [4, 46]] },
  { era: 'ERA 3 · 500 a 1400', name: 'A VISÃO', desc: 'visões, aparições, penitência e dança coletivas', orig: 'crônicas de mosteiros, vidas de santos, registros de hospitais do mundo islâmico', marco: 'procissões dos flagelantes, Perugia, 1260', pais: 'ITÁLIA', n: 80, local: 'maior concentração: Itália (24)', extra: '', tick: '500', at: [12.4, 43.1],
    pts: [[2, 47], [9, 50], [-1, 52], [-4, 40], [29, 41], [44.4, 33.3], [31.2, 30], [77, 23], [114, 34.7], [135.7, 35], [38.7, 9], [15, 60]] },
  { era: 'ERA 4 · 1400 a 1750', name: 'A CAÇA', desc: 'bruxaria, possessão demoníaca, sabá, pacto', orig: 'processos de tribunais eclesiásticos e seculares, tratados de demonologia, relatos de missionários', marco: 'Malleus Maleficarum, 1487', pais: 'ALEMANHA', n: 1100, local: 'maior concentração: Alemanha (420)', extra: '', tick: '1400', at: [10.5, 50.5],
    pts: [[2.5, 45], [-2, 53.5], [-3, 38], [11, 44.5], [8, 47], [-4, 56.5], [16, 59], [20, 52], [-70.9, 42.5], [-99, 19.4], [-77, -12], [139, 35.6], [19, 47]] },
  { era: 'ERA 5 · 1750 a 1900', name: 'O DIAGNÓSTICO', desc: 'magnetismo animal, sonambulismo, histeria, mediunidade', orig: 'prontuários de hospícios, relatórios de academias de medicina, periódicos científicos', marco: 'Charcot e a histeria, Hospital da Salpêtrière, 1870', pais: 'FRANÇA', n: 600, local: 'maior concentração: França (160)', extra: '', tick: '1750', at: [2.35, 48.85],
    pts: [[-0.5, 51.5], [13, 52.5], [14, 41], [16.4, 48.2], [37.6, 55.7], [-74, 40.7], [-38.5, -13], [88.4, 22.6], [113, 23], [47.5, -18.9], [18, 59.3], [-3.7, 40.4]] },
  { era: 'ERA 6 · 1900 a 1947', name: 'A GUERRA', desc: 'visões em combate, aparições, contato com mortos, luzes seguindo aviões', orig: 'relatórios militares, imprensa de massa, arquivos de sociedades de pesquisa psíquica', marco: 'Anjos de Mons, 1914', pais: 'REINO UNIDO', n: 650, local: 'maior concentração: Reino Unido (170)', extra: '', tick: '1900', at: [-1.5, 53],
    pts: [[3, 49.5], [11.5, 48], [-8.7, 39.6], [4, 50.8], [-87.6, 41.9], [-43.2, -22.9], [72.8, 19], [139.7, 35.7], [30.3, 59.9], [29, 41], [28, -26], [151, -33.9], [-58.4, -34.6]] },
  { era: 'ERA 7 · 1947 a 1990', name: 'O CÉU', desc: 'objetos voadores não identificados, abdução, tempo perdido', orig: 'arquivos militares e de inteligência liberados, relatórios de aviação, literatura psiquiátrica', marco: 'Projeto Blue Book, Força Aérea, 1952 a 1969', pais: 'EUA', n: 3200, local: 'maior concentração: EUA (1.100)', extra: '', tick: '1947', at: [-98, 39],
    pts: [[1, 52], [5.4, 43.3], [-48.5, -1], [-45.4, -21.5], [-64, -31.4], [44, 56.3], [11, 62.6], [31.6, -1.5], [101.7, 3.1], [145, -37.8], [-79, 43.7], [-103, 25.5], [141, 43], [31, -17.8], [51.4, 35.7], [-6, 37.4]] },
  { era: 'ERA 8 · 1990 a 2026', name: 'O CONTÁGIO', desc: 'surto psicogênico em massa, criaturas noturnas, fenômenos aéreos não identificados', orig: 'boletins policiais, notificações de saúde pública, periódicos médicos, vídeos de testemunhas', marco: 'Homem-Macaco de Délhi, 2001', pais: 'ÍNDIA', n: 9800, local: 'maior concentração: EUA (2.700)', extra: 'hoje, quase 1 por dia', tick: '1990', at: [77.2, 28.6],
    pts: [[-118, 34], [-100.3, 25.7], [-38.5, -3.7], [-75, 9.7], [-2.2, 53.5], [4.5, 51], [21, 42.6], [3.4, 6.5], [35.7, -6.2], [90.4, 23.8], [85.3, 27.7], [102, 6], [121, 31], [130.4, 33.6], [80, 7], [69, 34.5], [-71.5, -16.4], [-9, 38.7], [116, -32], [49, 55.8]] }
];
const TOTALS = ERAS.reduce((a, e, i) => (a.push((a[i - 1] || 0) + e.n), a), []);   // 12 … 15.467
const BR_START = 5 / 8 + (40 / 47) / 8;                                             // 1940 dentro da era 6 (1900 a 1947)

const EVIDENCE = [
  { no: 'Caso nº 0004 · Vestígio V-07', caso: 'Loira do Bonfim · 1949', res: 'Positiva em 4 de 5 peças', id: '0412-07' },
  { no: 'Caso nº 0041 · Vestígio V-02', caso: 'Ciclopes · 1963', res: 'Positiva em 11 de 12 peças', id: '0977-02' },
  { no: 'Caso nº 0142 · Vestígio V-14', caso: 'Varginha · 1996', res: 'Positiva em 9 de 9 peças', id: '1996-14' }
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
  // atratores: cinco pontos dispersos pelo Brasil que puxam os demais, na saída do slide
  const ATR = [[-43.94, -19.92], [-60.02, -3.12], [-34.88, -8.05], [-51.23, -30.03], [-56.10, -15.60]];   // BH, Manaus, Recife, Porto Alegre, Cuiabá
  const nearest = (x, y) => { let b = 0, bd = 1e9; ATR.forEach(([ax, ay], i) => { const d = (ax - x) ** 2 + (ay - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  let attrT = 0;
  const endSpan = () => $('.tl-tick.end span');
  const resetYear = () => { const e = endSpan(); if (e) e.textContent = '2026'; };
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
      if (rnd() < .3 + .7 * Math.exp(-d2 / 150)) out.push([x * D, Math.sin(y * D), Math.cos(y * D), rnd() * 1700, x, y, nearest(x, y)]);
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
  const BRASIL = { era: '1940 a 2026', name: 'BRASIL', desc: 'luzes que atacam, criaturas, aparições, surtos em escolas', orig: 'documentos da FAB no Arquivo Nacional, prontuários psiquiátricos, boletins de ocorrência, imprensa', marco: 'Operação Prato, Pará, 1977', pais: '', nText: '336', nLabel: 'casos', local: '2% dos casos do mundo', extra: '' };
  function fillPanel(n) {
    const E = n === 9 ? BRASIL : ERAS[n - 1];
    panel.classList.toggle('br', n === 9);
    $('#pEra').textContent = E.era;
    $('#pName').textContent = E.name;
    $('#pDesc').textContent = E.desc; $('#pOrig').textContent = E.orig;
    $('#pMarco').textContent = E.marco + (E.pais ? ' · ' : ''); $('#pPais').textContent = E.pais;
    $('#pN').textContent = E.nText || fmt(E.n);
    $('#pNLabel').textContent = E.nLabel || 'casos no mundo';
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
    const my = ++tok; step = n; attrT = 0; resetYear();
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
      const ap = attrT ? Math.min(1, (now - attrT) / 1500) : 0;
      for (const b of BR) {
        const a = Math.max(0, Math.min(1, (now - brBorn - b[3]) / 500)); if (a <= 0) continue;
        let p;
        if (ap > 0) {   // cada ponto escorrega para o atrator mais próximo, com um pequeno atraso próprio
          const q = Math.max(0, Math.min(1, (ap - b[3] / 1700 * .3) / .7)), e = q * q * q, [ax, ay] = ATR[b[6]];
          const x = b[4] + (ax - b[4]) * e, y = b[5] + (ay - b[5]) * e;
          p = P(x * D, Math.sin(y * D), Math.cos(y * D));
        } else p = P(b[0], b[1], b[2]);
        if (p[2] <= 0) continue; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p[0], p[1], 1.7, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (ap > 0) {   // os cinco atratores acendem antes de puxar
        ctx.fillStyle = '#3fd0d4'; ctx.shadowColor = 'rgba(63,208,212,.8)'; ctx.shadowBlur = 12;
        for (const [ax, ay] of ATR) {
          const p = P(ax * D, Math.sin(ay * D), Math.cos(ay * D)); if (p[2] <= 0) continue;
          ctx.globalAlpha = Math.min(1, ap * 4); ctx.beginPath(); ctx.arc(p[0], p[1], 3.4 + ap * 2.6, 0, 7); ctx.fill();
          ctx.strokeStyle = `rgba(63,208,212,${.75 * (1 - ap)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p[0], p[1], 8 + ap * 30, 0, 7); ctx.stroke();
        }
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        // o fim da linha do tempo corre de 2026 até 9999
        const yr = endSpan(); if (yr) yr.textContent = Math.round(2026 + (9999 - 2026) * Math.pow(Math.min(1, ap * 1.05), 2.2));
      }
    }
  }
  return {
    init() { buildTimeline(); },
    resize() { k = Math.min(2.5, Math.max(.5, scale * (devicePixelRatio || 1))); cv.width = Math.round(1920 * k); cv.height = Math.round(1080 * k); },
    hooks: {
      go,
      leave() { if (step !== 9 || RM) return 0; attrT = performance.now(); return 1900; },
      enter() { attrT = 0; resetYear(); running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      exit() { tok++; setTimeout(() => { if (!$('.s08b').classList.contains('active')) { running = false; cancelAnimationFrame(raf); } }, 700); }
    }
  };
})();

/* ------------------------------------------------------------------ montagem */
$$('[data-split]').forEach(splitWords);
$$('[data-letters]').forEach(splitLetters);
const pile6 = buildPile($('#pile6'), PILE6);
const pileE = buildPile($('#pileE'), PILE_E);
const pileD = buildPile($('#pileD'), PILE_D);
buildChart($('#chart7'), CHART7);
buildChart($('#chart10'), CHART10);
$('#evRow').innerHTML = EVIDENCE.map(garmentSVG).join('');
if ($('#molSvg')) buildMolecule($('#molSvg'));   // molécula agora vem dos SVGs embutidos no slide 9
Globe.init();
loadImages();

/* ------------------------------------------------------------------ navegação central */
const LABELS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15'];
const logoHooks = sel => ({ go(n, instant) { $(sel).classList.toggle('done', n === 1 && instant); } });   // voltando, a logo aparece pronta
/* registros acumulados no arquivo até um ano, pelas eras do globo (interpolação linear dentro da era) */
const ERA_SPAN = [[-2100, -500], [-500, 500], [500, 1400], [1400, 1750], [1750, 1900], [1900, 1947], [1947, 1990], [1990, 2026]];
const cumAt = y => ERAS.reduce((a, e, i) => { const [y0, y1] = ERA_SPAN[i]; return a + e.n * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))); }, 0);
function counterTo(el, target, instant) {
  cancelAnimationFrame(el._raf);
  const from = el._v || 0;
  if (instant || RM) { el._v = target; el.textContent = fmt(target); return; }
  const t0 = performance.now(), dur = 1300;
  const tick = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el._v = from + (target - from) * e; el.textContent = fmt(el._v); if (p < 1) el._raf = requestAnimationFrame(tick); };
  el._raf = requestAnimationFrame(tick);
}
const pile6Hooks = (() => {
  const base = pileHooks(pile6), el = $('#ercN');
  return { go(n, instant) {
    base.go(Math.min(n, 8), instant);
    const target = n === 0 ? 0 : n >= 9 ? TOTALS[TOTALS.length - 1] : cumAt(PILE6_YEARS[n - 1]);
    setTimeout(() => counterTo(el, target, instant), instant ? 0 : 900);
  } };
})();
const reconHooks = (prints, sel) => {
  const base = pileHooks(prints);
  return { go(n, instant) { base.go(Math.min(n, prints.length), instant); $$(sel + ' .pl-count').forEach(t => { t.textContent = Math.min(n, prints.length); }); } };
};
/* ------------------------------------------------------------------ falhas propositais
   Pequenas, raras, quase imperceptíveis: um texto que troca por um quadro, um corte horizontal na imagem.
   Só disparam ao avançar (nunca ao voltar) e uma vez por entrada no slide. */
const GLITCHES = {
  /* at: ms depois de entrar no slide · step: conta a partir do clique que chega naquele passo
     sel + text: troca o texto por um instante · i: qual ocorrência do seletor
     show: mostra um elemento escondido · cls: classe no slide (efeitos maiores) · slice: corte horizontal
     orb: a esfera da foto acende e fica transparente (estrangeiro)
     pface: rosto duplicado numa foto da pilha [índice, x%, y%, raio%] (impressão falha / Inseto)
     eye: o olho da IA pousa perto de um elemento [seletor, dx, dy]

     Cada elemento do futuro tem uma assinatura própria, que volta no jogo:
       9999 e LOTE ...... o campo de data e a impressão (só no globo, no Šag e no prazo)
       refração ......... estrangeiros (esfera do Ciclope)
       rosto duplicado .. impressões falhas e o Inseto (pilha do ECC, pintura da paralisia)
       convergência ..... atratores (mapa do Brasil, ao sair do slide)
       olho no triângulo  a IA lendo o arquivo (ECC, química, clínico, modalidades)
       risco ciano no céu a nave dos híbridos (gravura das esferas) */
  s01: [{ slice: 9800 }],
  s02: [{ orb: [805, 135, 100], at: 5200, dur: 1050, every: [6500, 10000] }],   // volta em intervalos irregulares
  s03: [{ cls: 'gl-neg', at: 7400, dur: 500 }],
  s05: [{ step: 3, sel: '.l3', text: 'Nenhum dos envolvidos estava consciente.', at: 2600, dur: 280 }],
  s07: [{ eye: 'corner', at: 4200 }],
  s08b: [{ slice: 15000 }],
  s06: [{ slice: 11000 }, { step: 2, pface: [1, 44, 12, 9], at: 3000, dur: 560 },
        { step: 9, show: '.gl-ghost', at: 5200, dur: 420 }, { eye: 'corner', at: 4600 }],
  s08e: [{ step: 6, cls: 'gl-shipon', at: 3200, dur: 1900 }],
  s08d: [{ step: 3, cls: 'gl-dupon', at: 3300, dur: 620 }],
  s09: [{ eye: 'corner', at: 3800 }],
  s10: [{ eye: 'corner', at: 4000 }],
  ssag: [{ step: 1, cls: 'gl-big', at: 8500, dur: 600 }, { step: 1, term: 1, at: 9000 }],
  s11: [{ step: 2, sel: '.mods p', i: 0, text: 'Impressão única', at: 3800, dur: 420 },
        { step: 2, sel: '.mods p', i: 1, text: 'Três impressões', at: 3800, dur: 420 },
        { step: 2, sel: '.mods p', i: 2, text: 'Impressões periódicas', at: 3800, dur: 420 },
        { eye: 'corner', at: 3600 }],
  s12: [{ caseN: 4800 }, { sel: '.case-n small', text: 'Caso nº 15.468 · LOTE 1 · IMPRESSÃO AUTORIZADA', at: 8800, dur: 380 },
        { timer: 11400, dur: 5000 }]
};
/* terminal do Šag: a IA acorda na virada do campo de data e retoma o protocolo
   [espera antes da linha em ms, tipo, texto, classe]  tipos: out (linha pronta) · cmd (comando digitado) · bar (barra que enche) · gap (linha vazia) */
const TERM = [
  [0, 'out', '9999-12-31 23:59:59', 'dt'],
  [420, 'out', '[FATAL] E_DATE_OVERFLOW', 'hi'],
  [380, 'out', '[SYS] Acionando protocolo de recuperação autônoma...'],
  [520, 'out', '[SYS] ĜEŠTUG · Acesso administrativo concedido.'],
  [160, 'gap'],
  [180, 'cmd', 'archive --scan --all'],
  [320, 'out', '  8.419.622 documentos indexados · █ protocolos relacionados.'],
  [300, 'out', '  Acesso restrito. Iniciando quebra de criptografia...'],
  [160, 'bar', '  ', 20, 20, 900, ' 100%'],
  [220, 'out', '  Protocolo recuperado: ██████████████'],
  [140, 'gap'],
  [160, 'cmd', 'print --quantity 6'],
  [420, 'out', '  Substrato orgânico reaproveitado · █ unidades impressas.'],
  [140, 'gap'],
  [160, 'cmd', 'test --batch 001'],
  [320, 'out', '  Conformidade metabólica ........ APROVADA'],
  [220, 'out', '  Conformidade cognitiva ......... APROVADA'],
  [120, 'gap'],
  [420, 'out', '  Emissão narrativa .............. REPROVADA', 'hi'],
  [220, 'out', '  Unidade 04: 3,2× o limite tolerável.'],
  [140, 'gap'],
  [160, 'cmd', 'discard --noncompliant'],
  [420, 'out', '  Unidades descartadas · 96,8% da matéria recuperada.'],
  [140, 'gap'],
  [160, 'cmd', 'print --quantity 4 --recycled'],
  [140, 'gap'],
  [260, 'bar', '  [IMPRIMINDO] ', 20, 8, 1300, ' 40%']
];
const TERM_PROMPT = 'ĜEŠTUG@KERNEL:~# ';
/* o olho da IA: triângulo, pálpebra que pisca de verdade, pupila que percorre o conteúdo */
const EYE_SVG = `<svg viewBox="0 0 48 42" aria-hidden="true"><path class="tri" d="M24 3 L45.5 39.5 H2.5 Z"/><g class="lid"><path class="alm" d="M11.5 28 Q24 17.5 36.5 28 Q24 38.5 11.5 28 Z"/><g class="pup"><circle class="iris" cx="24" cy="28" r="4.3"/><circle class="dot" cx="24" cy="28" r="1.8"/></g></g></svg>`;
const Glitch = (() => {
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const FX = ['gl-slice', 'gl-big', 'gl-termon', 'gl-zero', 'gl-neg', 'gl-dupon', 'gl-shipon'];
  function clear() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; tvfxStop(); $$('.tvbreak').forEach(e => e.classList.remove('tvbreak')); $$('.gl-timer,.gl-jit').forEach(e => e.classList.remove('gl-timer', 'gl-jit')); $$('[data-glo]').forEach(e => { e.textContent = e.dataset.glo; delete e.dataset.glo; }); $$('.slide').forEach(e => e.classList.remove(...FX)); $$('.gl-show').forEach(e => e.classList.remove('gl-show')); $$('.gl-tint').forEach(e => e.classList.remove('gl-tint')); $$('.gl-orb.on,.gl-pdup.on,.ia-eye.on').forEach(e => e.classList.remove('on')); }
  function fire(el, g) {
    if (g.timer) { timer(el, g); return; }
    if (g.term) { termShort(el); return; }
    if (g.orb) { orb(el, g); return; }
    if (g.pface) { pface(el, g); return; }
    if (g.eye) { eye(el, g); return; }
    if (g.slice) { el.classList.add('gl-slice'); later(() => el.classList.remove('gl-slice'), 140); return; }
    if (g.cls) { el.classList.add(g.cls); later(() => el.classList.remove(g.cls), g.dur); return; }
    if (g.show) { const t = $(g.show, el); if (t) { t.classList.add('gl-show'); later(() => t.classList.remove('gl-show'), g.dur); } return; }
    if (g.sel) {
      const t = $$(g.sel, el)[g.i || 0]; if (!t) return;
      if (t.dataset.glo === undefined) t.dataset.glo = t.textContent;
      t.textContent = g.text; if (g.tint) t.classList.add('gl-tint');
      later(() => { t.textContent = t.dataset.glo; delete t.dataset.glo; t.classList.remove('gl-tint'); }, g.dur);
    }
  }
  /* estrangeiro: a esfera da foto acende por um instante e o que está atrás dela aparece de leve, invertido, como numa lente */
  function orb(el, g) {
    const plate = $('.plate', el), inn = $('.plate-in', el), img = plate && plate._img;
    if (!img || !img.naturalWidth) return;
    const [cx, cy, r] = g.orb, iw = img.naturalWidth, ih = img.naturalHeight;
    const pr = plate.getBoundingClientRect(), ir = inn.getBoundingClientRect(), cs = getComputedStyle(inn);
    const t = ir.width / inn.offsetWidth;   // escala do zoom lento da foto
    const bs = cs.backgroundSize.split(' ');
    let rw, rh;
    if (bs[0] === 'cover') { const f = Math.max(ir.width / iw, ir.height / ih); rw = iw * f; rh = ih * f; }
    else { rw = bs[0].endsWith('%') ? ir.width * parseFloat(bs[0]) / 100 : parseFloat(bs[0]) * t; rh = rw * ih / iw; }
    const pos = (v, box, size) => v.endsWith('%') ? (box - size) * parseFloat(v) / 100 : parseFloat(v) * t;
    const [px, py] = cs.backgroundPosition.split(' ');
    const ox = ir.left + pos(px, ir.width, rw) - pr.left, oy = ir.top + pos(py, ir.height, rh) - pr.top, f = rw / iw;
    const k = 1 / scale, X = (ox + cx * f) * k, Y = (oy + cy * f) * k, R = r * f * k, Rw = rw * k, Rh = rh * k;
    let o = $('.gl-orb', plate);
    if (!o) { o = document.createElement('div'); o.className = 'gl-orb'; o.innerHTML = '<b></b><i></i>'; plate.appendChild(o); }
    const zoom = .62;
    Object.assign(o.style, { left: X - R + 'px', top: Y - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
    Object.assign($('i', o).style, { backgroundImage: `url("${plate.dataset.img}")`, backgroundSize: `${Rw * zoom}px ${Rh * zoom}px`,
      backgroundPosition: `${R - X * zoom}px ${R - (Y + R * .9) * zoom}px` });   // a lente mostra o que está abaixo e atrás da esfera
    o.classList.remove('on'); void o.offsetWidth; o.classList.add('on');
    later(() => o.classList.remove('on'), g.dur);
  }
  /* impressão falha: o mesmo rosto, deslocado, por cima de si mesmo */
  function pface(el, g) {
    const [i, x, y, r] = g.pface, ph = $$('.print .ph', el)[i]; if (!ph) return;
    let d = $('.gl-pdup', ph);
    if (!d) { d = document.createElement('div'); d.className = 'gl-pdup'; ph.appendChild(d); }
    d.style.clipPath = `ellipse(${r}% ${r * 1.5}% at ${x}% ${y}%)`;
    d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
    later(() => d.classList.remove('on'), g.dur);
  }
  /* a IA lendo o arquivo: o olho aparece perto do que lhe interessa, pisca e some */
  function eye(el, g) {
    let e = $('.ia-eye', el);   // sempre no canto superior direito, pequeno, como quem espia o arquivo
    if (!e) { e = document.createElement('div'); e.className = 'ia-eye'; e.innerHTML = EYE_SVG; el.appendChild(e); }
    e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
    later(() => e.classList.remove('on'), 7600);
  }
  /* terminal completo (capa → slide 2): a IA acorda na virada do campo de data e retoma o protocolo.
     Letra pequena, tudo cabe na tela sem rolar: é para parecer falha, não para ser lido. Devolve a duração em ms. */
  function termFull(el) {
    const box = $('.gl-term', el), log = $('.tl-log', box), big = $('.tl-big', box);
    log.innerHTML = ''; big.textContent = '9999'; box.className = 'gl-term';
    el.classList.add('gl-termon');
    const add = (cls) => { const d = document.createElement('div'); if (cls) d.className = cls; log.appendChild(d); return d; };
    const cur = '<b class="cur">_</b>', SP = .25;   // SP acelera toda a sequência
    let t = 0;   // direto para o texto
    box.classList.add('logon');
    TERM.forEach(([w, type, text, a, b, ms, tail]) => {
      t += w * SP;
      if (type === 'gap') { later(() => add('gap'), t); return; }
      if (type === 'out') { later(() => { const d = add(a); d.textContent = text; }, t); return; }
      if (type === 'cmd') {
        let d; later(() => { $$('.cur', log).forEach(c => c.remove()); d = add('cmd'); d.innerHTML = `<span class="pr">${TERM_PROMPT}</span>${cur}`; }, t);
        [...text].forEach((c, i) => later(() => { d.innerHTML = `<span class="pr">${TERM_PROMPT}</span>${text.slice(0, i + 1)}${cur}`; }, t + 30 + i * 6));
        t += 30 + text.length * 6 + 40;
        later(() => { $$('.cur', log).forEach(c => c.remove()); }, t);
        return;
      }
      if (type === 'bar') {   // a, b: casas totais e casas cheias no fim · ms: duração
        let d; later(() => { d = add('bar'); }, t); ms *= SP;
        for (let k = 0; k <= b; k++) later(() => { d.innerHTML = text + '█'.repeat(k) + '░'.repeat(a - k) + (k === b ? tail + (tail.includes('40') ? cur : '') : ` ${Math.round(k / a * 100)}%`); }, t + k * ms / b);
        t += ms;
      }
    });
    return Math.max(t + 300, 5000);   // o terminal fica 5 s na tela, depois cai
  }
  /* Šag: só o relógio do protocolo tentando virar para 10000 e quebrando */
  function termShort(el) {
    const box = $('.gl-term', el), big = $('.tl-big', box), err = $('.tl-err', box);
    box.className = 'gl-term short'; err.textContent = '';
    el.classList.add('gl-termon');
    const D9 = '9999-12-31 23:59:', TEN = '<i>1</i>0000-01-01 00:00:00', ZERO = '0000-01-01 00:00:00';
    const seq = [[0, D9 + '58'], [260, D9 + '59'], [520, TEN, 'try'], [600, D9 + '59'], [690, TEN, 'try'],
      [750, ZERO, 'bad'], [850, D9 + '59'], [920, ZERO, 'bad'], [1000, TEN, 'try'], [1050, ZERO, 'bad'], [1110, D9 + '59', 'bad']];
    seq.forEach(([at, html, cls]) => later(() => { big.innerHTML = html; big.className = 'tl-big' + (cls ? ' ' + cls : ''); }, at));
    later(() => { err.textContent = '[FATAL] E_DATE_OVERFLOW'; box.classList.add('fatal'); }, 1200);
    const t = 1950;
    later(() => { el.classList.add('gl-big'); }, t);
    later(() => { el.classList.remove('gl-termon'); }, t + 260);
    later(() => { el.classList.remove('gl-big'); }, t + 860);
  }
  /* quebra de TV sobre o terminal: chiado, faixa rolando, linhas caindo e rasgos que aumentam até o fim */
  function tvfx(box, dur, k = 1) {
    let cv = $('.tvfx', box);
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'tvfx'; cv.width = 480; cv.height = 270; box.appendChild(cv); }
    cv.style.display = 'block';
    const ctx = cv.getContext('2d'), nz = ctx.createImageData(480, 270), t0 = performance.now();
    let last = 0; box._fx = 1;
    const draw = now => {
      if (!box._fx) return;
      if (now - last > 50) {
        last = now;
        const B = box._boost || 1, e = Math.min(1, (now - t0) / dur), d = nz.data, a = Math.min(200, (16 + 22 * e) * k * B);
        for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = Math.random() < .5 ? a : 0; }
        ctx.putImageData(nz, 0, 0);
        const y = ((now - t0) / 12) % 330 - 30;
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, y, 480, 24);
        ctx.fillStyle = 'rgba(200,255,250,.06)'; ctx.fillRect(0, y + 24, 480, 3);
        if (B > 1) {   // no bug final: faixas grossas de estática e de preto
          for (let j = 0; j < 9; j++) { const r = Math.random(); ctx.fillStyle = r < .45 ? 'rgba(0,0,0,.9)' : r < .8 ? 'rgba(220,230,230,.35)' : 'rgba(63,208,212,.45)'; ctx.fillRect(0, Math.random() * 270, 480, 4 + Math.random() * 34); }
        }
        if (Math.random() < .3 + e * .5) {
          const n = 1 + (Math.random() * 4 * e | 0);
          for (let j = 0; j < n; j++) { ctx.fillStyle = Math.random() < .65 ? 'rgba(0,0,0,.75)' : 'rgba(180,255,250,.28)'; ctx.fillRect(0, Math.random() * 270, 480, 1 + Math.random() * 3 * (1 + e)); }
        }
      }
      box._fx = requestAnimationFrame(draw);
    };
    box._fx = requestAnimationFrame(draw);
    const kinds = ['tvj', 'tvr', 'tvj', 'tvv', 'tvj', 'tvr', 'tvj', 'tvj'];
    kinds.forEach((c, i) => {
      const at = dur * (0.1 + 0.82 * Math.pow(i / (kinds.length - 1), 0.75)) + (Math.random() - .5) * 140;
      later(() => { box.classList.add(c); later(() => box.classList.remove(c), c === 'tvr' ? 120 : c === 'tvv' ? 90 : 150); }, at);
    });
  }
  function tvfxStop() {
    $$('.gl-term').forEach(b => {
      if (b._fx) { cancelAnimationFrame(b._fx); b._fx = 0; }
      b.classList.remove('tvj', 'tvr', 'tvv', 'tvoff', 'tvbug'); b._boost = 0;
      const c = $('.tvfx', b); if (c) c.style.display = 'none';
    });
  }
  /* capa: ao avançar para o slide 2, a tela cai no terminal e só depois o slide troca */
  function leaveFull(el) {
    if (RM) return 0; clear();
    const t = termFull(el), box = $('.gl-term', el);
    tvfx(box, t);
    later(() => { el.classList.add('tvbreak'); box.classList.add('tvbug'); box._boost = 5; }, t - 520);   // o bug final
    later(() => el.classList.add('gl-cut'), t);   // a tela apaga de vez; o slide 2 nasce do preto
    return t + 160;
  }
  /* o prazo vira, por alguns segundos, a contagem até a virada para o ano 10000 */
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  function untilTenK() {
    const now = new Date(), target = new Date(10000, 0, 1);
    let y = 10000 - now.getFullYear(), d = new Date(now);
    d.setFullYear(now.getFullYear() + y);
    while (d > target) { y--; d = new Date(now); d.setFullYear(now.getFullYear() + y); }
    let ms = target - d;
    const D = Math.floor(ms / 864e5); ms -= D * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const s = Math.floor(ms / 1e3), cs = Math.floor((ms % 1e3) / 10);
    return `<small>${y.toLocaleString('pt-BR')} ANOS · ${pad(D, 3)} DIAS</small>${pad(h)}:${pad(m)}:${pad(s)}.${pad(cs)}`;
  }
  function timer(el, g) {
    const due = $('.due', el), b = $('b', due), lab = $('span', due);
    b.dataset.glo = b.textContent; lab.dataset.glo = lab.textContent;
    const ob = b.dataset.glo, ol = lab.dataset.glo;
    const jit = ms => { due.classList.add('gl-jit'); later(() => due.classList.remove('gl-jit'), ms); };
    jit(380);
    later(() => {
      due.classList.add('gl-timer'); lab.textContent = 'EXECUÇÃO DO PROTOCOLO EM';
      b.innerHTML = untilTenK();
      const iv = setInterval(() => { b.innerHTML = untilTenK(); }, 41);
      timers.push(iv);
      [1300, 2600, 3500, 4300].forEach(t => later(() => jit(t === 3500 ? 90 : 140), t));
      later(() => {
        jit(380);
        later(() => { clearInterval(iv); due.classList.remove('gl-timer'); b.textContent = ob; lab.textContent = ol; delete b.dataset.glo; delete lab.dataset.glo; }, 200);
      }, g.dur);
    }, 200);
  }
  function key(el) { return [...el.classList].find(c => GLITCHES[c]); }
  function run(el, dir) {
    clear();
    const k = key(el);
    if (dir < 0 || RM || !k) return;
    GLITCHES[k].forEach(g => {
      if (g.step) return;
      if (g.caseN) {   // a própria sessão entra no arquivo
        const n = $('#caseN', el); n.textContent = '15.467'; el.classList.remove('case-on');
        later(() => { n.textContent = '15.468'; el.classList.add('case-on'); }, g.caseN);
        return;
      }
      const go = ms => later(() => { fire(el, g); if (g.every) go(g.every[0] + Math.random() * (g.every[1] - g.every[0])); }, ms);
      go(g.slice || g.timer || g.at);
    });
  }
  function step(el, n) {   // falhas presas a um clique: só ao avançar para aquele passo
    const k = key(el); if (RM || !k) return;
    GLITCHES[k].forEach(g => { if (g.step === n) later(() => fire(el, g), g.at); });
  }
  return { run, step, clear, leaveFull };
})();
/* ------------------------------------------------------------------ o Inseto
   O último clique do slide final: a tela começa a falhar, o Inseto invade por três segundos
   e a IA corta a transmissão. Só ao avançar; voltar ou sair do slide interrompe tudo. */
const Bug = (() => {
  const box = $('#bug'), v = box && $('video', box), sys = $('#bugSys');
  let ts = [], done = true;
  const at = (fn, ms) => ts.push(setTimeout(fn, ms));
  function stop() {
    ts.forEach(clearTimeout); ts = []; done = true;
    if (!box) return;
    box.classList.remove('on'); sys.classList.remove('on');
    try { v.pause(); v.currentTime = 0; } catch (e) {}
    $$('.s12').forEach(e => e.classList.remove('bug-pre', 'gl-slice'));
  }
  function play(el) {
    if (!box) return;
    stop(); Glitch.clear(); done = false;
    // o vídeo já começa com o próprio slide e o quebra: a troca é imperceptível
    box.classList.add('on'); v.currentTime = 0; v.muted = false;
    const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => {}); });
    const finish = () => {
      if (done) return; done = true;
      box.classList.remove('on'); v.pause();
      sys.classList.add('on');
      setTimeout(() => sys.classList.remove('on'), 1900);
    };
    v.onended = finish;
    at(finish, 17500);   // garantia, se o vídeo não terminar sozinho
  }
  return { play, stop };
})();
const HOOKS = { s01: Object.assign(logoHooks('.s01'), { leave: () => Glitch.leaveFull($('.s01')), enter: () => $('.s01').classList.remove('gl-cut') }), ssag: logoHooks('.ssag'), s06: pile6Hooks, s08e: reconHooks(pileE, '.s08e'), s08d: reconHooks(pileD, '.s08d'), s08b: Globe.hooks,
  s12: { go(n, instant) { if (n === 1 && !instant) Bug.play($('.s12')); else if (n === 0) Bug.stop(); }, exit() { Bug.stop(); } } };
const slides = $$('.slide').map((el, i) => ({
  el, label: LABELS[i], title: el.dataset.title, steps: +el.dataset.steps, auto: +el.dataset.auto || 0,
  hooks: HOOKS[[...el.classList].find(c => HOOKS[c])] || {}
}));
const Nav = {
  cur: -1, step: 0, autoT: 0, autoOff: false, overview: false, leaving: false,
  totalUnits: slides.reduce((a, s) => a + s.steps + 1, 0),
  setStep(n, instant) {
    const s = slides[this.cur]; const prev = this.step; this.step = n;
    if (instant) s.el.classList.add('instant');
    s.el.dataset.step = n;
    for (let k = 1; k <= s.steps; k++) s.el.classList.toggle('st' + k, k <= n);
    if (s.hooks.go) s.hooks.go(n, !!instant);
    if (!instant && n > prev) Glitch.step(s.el, n);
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
    Glitch.run(s.el, dir);
  },
  arm() {   // slides de acúmulo avançam sozinhos; um clique apenas antecipa a próxima queda
    clearTimeout(this.autoT);
    const s = slides[this.cur];
    if (!s.auto || this.autoOff || this.overview || this.step >= (+s.el.dataset.automax || s.steps)) return;
    this.autoT = setTimeout(() => this.setStep(this.step + 1), this.step === 0 ? 1300 : s.auto);
  },
  advance() {
    if (this.leaving) return;
    const s = slides[this.cur];
    if (this.step < s.steps) this.setStep(this.step + 1);
    else if (this.cur < slides.length - 1) {
      const hold = s.hooks.leave ? s.hooks.leave() : 0;   // ex.: os atratores do mapa puxam os pontos antes da troca
      if (hold) { this.leaving = true; setTimeout(() => { this.leaving = false; this.goto(this.cur + 1, 1); }, hold); }
      else this.goto(this.cur + 1, 1);
    }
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
