/**
 * Mushanhe Video Engine — 风格包 14 · 多巴胺（Dopamine）
 * ---------------------------------------------------------------------------
 * 与仓库其他风格包完全相同的组件签名与 { meta, theme, scenes } 剧本格式，10 大句型：
 * cover · stat · steps · checklist · compare · timeline · diagram · showcase[code|terminal|doc|image|video|product] · quote · outro
 *
 *   const comp = Dopamine.COMPONENTS[type].create(data, ctx)
 *   返回 : { el, layer:'world'|'screen', avatar, cams:[{t,x,y,zoom,rx,ry,rz}], update(localT), w? }
 *
 * 局部坐标安全区：x 60–1340，y 100–980（宿主页机位换算 (x-60, y, zoom×0.92)，与 09 相同）。
 * 美术：高饱和撞色底（热粉 + 柠檬黄 + 天蓝大色块），内容是圆鼓鼓的“果冻按钮”面板——上亮下暗、底下一条厚厚的同色边；亮面泡泡球、四角星、爱心在场上弹跳，东西弹弹弹地蹦出来。
 * 组件里不写死任何英文装饰字；所有上屏文字都来自剧本 data（没填的可选字段整块不出）。
 */
(function (global) {
  'use strict';

  const P = 'db';
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const EASE = {
    linear: (x) => x, out: (x) => 1 - Math.pow(1 - x, 3), soft: (x) => 1 - Math.pow(1 - x, 4),
    inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), in: (x) => x * x * x,
    back: (x) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    boing: (x) => (x === 0 || x === 1 ? x : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3.2) + 1),
    swing: (x) => 1 - Math.cos(x * Math.PI * 3) * Math.pow(1 - x, 2.4),
    step4: (x) => Math.min(1, Math.ceil((1 - Math.pow(1 - x, 2)) * 4) / 4)
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const blank = (s) => !String(s == null ? '' : s).trim();
  const hideIf = (el, cond) => { if (cond && el) el.style.display = 'none'; return el; };
  const mark = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<em>$1</em>').replace(/\n/g, '<br/>');
  function h(tag, cls, style, html) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (style) el.setAttribute('style', style);
    if (html != null) el.innerHTML = html;
    return el;
  }
  function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  class Animator {
    constructor() { this.map = new Map(); this.fns = []; }
    add(el, at, d, from, to, ease = 'out') {
      if (!el) return this;
      if (!this.map.has(el)) this.map.set(el, []);
      this.map.get(el).push({ at, d, from, to, ease });
      this.map.get(el).sort((a, b) => a.at - b.at);
      return this;
    }
    fn(f) { this.fns.push(f); return this; }
    update(t) {
      this.map.forEach((list, el) => {
        let a = list[0], p = 0;
        for (const it of list) if (t >= it.at) a = it;
        if (t >= a.at) p = EASE[a.ease](clamp01((t - a.at) / Math.max(0.001, a.d)));
        const st = {};
        ['x', 'y', 's', 'r', 'o', 'sx'].forEach((k) => {
          const dv = k === 's' || k === 'o' || k === 'sx' ? 1 : 0;
          const f = a.from[k] != null ? a.from[k] : (a.to[k] != null ? a.to[k] : dv);
          const tt = a.to[k] != null ? a.to[k] : f;
          st[k] = f + (tt - f) * (k === 'o' ? clamp01(p * 2.5) : p);
        });
        el.style.transform = `translate(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px) rotate(${st.r.toFixed(2)}deg) scale(${(st.s * st.sx).toFixed(4)}, ${st.s.toFixed(4)})`;
        el.style.opacity = clamp01(st.o).toFixed(3);
      });
      this.fns.forEach((f) => f(t));
    }
  }
  const hide0 = (A, el, from) => { if (el) A.add(el, -1, 0.01, { ...from, o: 0 }, { ...from, o: 0 }); };
  const CAM = (t, x = 700, y = 500, zoom = 1, rx = 0, ry = 0, rz = 0) => ({ t, x, y, zoom, rx, ry, rz });

  // ============================== 风格钩子（每个包只换这一段） ==============================
    // —— 多巴胺：高饱和撞色底 + 圆鼓鼓的“果冻按钮”面板（上亮下暗 + 厚厚的同色底边）+ 亮面泡泡球 / 四角星 / 爱心；东西弹弹弹地蹦出来 ——
  const BASE = ['#FFFFFF', '#FFE14D', '#5BC0FF', '#7BE87B', '#FF8A3D', '#A77BFF'];
  const LITE = ['#FFFFFF', '#FFF2A6', '#A9DEFF', '#B8F5B8', '#FFBE8F', '#CDB6FF'];
  const EDGE = ['#E3D7F2', '#E8B800', '#1E86D9', '#3DB53D', '#E25F12', '#7A49E0'];
  const INK = ['#2A1650', '#2A1650', '#2A1650', '#2A1650', '#2A1650', '#FFFFFF'];
  const VAR = { hot: 5, bad: 'bad', good: 3, list: 0, verdict: 'ink', show: 'ink', quote: 0, cta: 5 };
  const puffy = (k) => `background:linear-gradient(180deg,${LITE[k]} 0%,${BASE[k]} 55%);box-shadow:inset 0 8px 0 rgba(255,255,255,.65),inset 0 -12px 0 rgba(0,0,0,.08),0 16px 0 ${EDGE[k]},0 34px 40px rgba(60,10,80,.25);`;
  let G_SEQ = 0;   // 2026-12-05 修：渐变 id 加全局递增序号，同色泡泡球出现多次也不会有重复 id
  const BALL = (c, s) => { const gid = `db${c.slice(1)}_${++G_SEQ}`; return `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><defs><radialGradient id="${gid}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".85"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#${gid})"/><ellipse cx="36" cy="28" rx="14" ry="8" fill="#fff" opacity=".8" transform="rotate(-30 36 28)"/></svg>`; };
  const SPARK = (c, s) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><path d="M50 2 C54 38 62 46 98 50 C62 54 54 62 50 98 C46 62 38 54 2 50 C38 46 46 38 50 2Z" fill="${c}"/></svg>`;
  const HEART = (c, s) => `<svg viewBox="0 0 100 92" width="${s}" height="${s * 0.92}"><path d="M50 86 C10 58 4 36 14 20 C26 2 46 8 50 24 C54 8 74 2 86 20 C96 36 90 58 50 86Z" fill="${c}"/><ellipse cx="28" cy="26" rx="9" ry="5" fill="#fff" opacity=".7" transform="rotate(-30 28 26)"/></svg>`;
  const PILL = (c, s) => `<svg viewBox="0 0 120 50" width="${s}" height="${s * 0.42}"><rect x="2" y="2" width="116" height="46" rx="23" fill="${c}"/><rect x="14" y="8" width="60" height="10" rx="5" fill="#fff" opacity=".6"/></svg>`;
  const SHAPE = { ball: BALL, spark: SPARK, heart: HEART, pill: PILL };
  const HX = ['#FF3CAC', '#FFE14D', '#5BC0FF', '#7BE87B', '#FF8A3D', '#A77BFF'];
  const DECO = {
    cover:     [['ball', 2, 150, 1180, 760], ['spark', 1, 90, 650, 110], ['heart', 0, 90, 760, 860], ['ball', 3, 70, 40, 900], ['pill', 4, 150, 1000, 960]],
    stat:      [['ball', 1, 130, 1220, 110], ['spark', 2, 80, 1100, 230], ['heart', 4, 80, 40, 880], ['ball', 3, 60, 560, 840]],
    steps:     [['spark', 1, 100, 1220, 230], ['ball', 4, 110, 50, 830], ['heart', 0, 70, 680, 830], ['pill', 2, 130, 400, 880]],
    checklist: [['ball', 2, 200, 1100, 110], ['spark', 1, 100, 1220, 800], ['heart', 0, 90, 1060, 860]],
    compare:   [['ball', 3, 120, 1220, 100], ['spark', 1, 80, 660, 640], ['heart', 4, 70, 40, 900]],
    showcase:  [['ball', 4, 110, 1230, 120], ['spark', 1, 80, 1120, 230], ['heart', 0, 70, 30, 900]],
    outro:     [['ball', 2, 120, 1220, 110], ['heart', 0, 90, 640, 860], ['spark', 1, 90, 30, 880]],
    timeline:  [['ball', 1, 120, 1220, 110], ['spark', 2, 80, 30, 880]],
    diagram:   [['ball', 3, 110, 1230, 110], ['spark', 1, 80, 1110, 230], ['heart', 4, 70, 640, 930]]
  };
  const S = {
    CSS: `
  .db-zone{font-family:var(--db-font-cn);color:#fff}
  .db-zone em,.db-q em{font-style:normal;color:var(--db-pink)}
  .db-pn>.face{position:absolute;inset:0;border-radius:38px}
  .db-pn>.bd{z-index:1}
  .db-pn .ttl{position:absolute;left:28px;top:18px;z-index:2;padding:6px 18px;background:var(--db-lemon);color:var(--db-ink);border-radius:999px;font-size:20px;font-weight:900;box-shadow:inset 0 4px 0 rgba(255,255,255,.6),0 5px 0 #E8B800}
  .db-head{position:absolute;font-size:84px;font-weight:900;line-height:1.14;white-space:nowrap;color:#fff;text-shadow:0 2px 0 #7A2A9C,0 4px 0 #7A2A9C,0 6px 0 #7A2A9C,0 8px 0 #7A2A9C,0 16px 18px rgba(60,10,80,.3)}
  .db-head em{color:var(--db-lemon) !important}
  .db-title{position:absolute;font-size:150px;font-weight:900;line-height:1.12;white-space:nowrap}
  .db-title span{display:inline-block;color:var(--c);text-shadow:0 3px 0 #5A1A7C,0 6px 0 #5A1A7C,0 9px 0 #5A1A7C,0 12px 0 #5A1A7C,0 24px 24px rgba(60,10,80,.35)}
  .db-kicker{position:absolute;height:52px;display:flex;align-items:center;gap:10px;padding:0 26px;background:linear-gradient(180deg,#FFF2A6,#FFE14D 60%);color:var(--db-ink);border-radius:999px;font-size:24px;font-weight:900;letter-spacing:.08em;white-space:nowrap;box-shadow:inset 0 5px 0 rgba(255,255,255,.7),0 7px 0 #E8B800,0 14px 18px rgba(60,10,80,.25)}
  .db-cap{font-size:22px;font-weight:800;color:#fff;letter-spacing:.06em;padding:6px 18px;background:rgba(42,22,80,.72);border-radius:999px}
  .db-chap{position:absolute;width:420px;height:420px}
  .db-chap .b{position:absolute;left:30px;top:30px;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff 0,#A9DEFF 14%,#5BC0FF 55%,#1E86D9 100%);box-shadow:0 22px 0 #1565B0,0 40px 50px rgba(60,10,80,.3)}
  .db-chap .o{position:absolute}
  .db-chap .no{position:absolute;left:0;right:0;top:118px;text-align:center;font-family:var(--db-font-num);font-size:180px;font-weight:900;line-height:1;color:#fff;text-shadow:0 4px 0 #1565B0,0 8px 0 #1565B0,0 12px 0 #1565B0}
  .db-chap .lb{position:absolute;left:0;right:0;top:330px;text-align:center}
  .db-chap .lb span{display:inline-block;padding:6px 20px;background:var(--db-pink);color:#fff;border-radius:999px;font-size:22px;font-weight:900;box-shadow:inset 0 4px 0 rgba(255,255,255,.4),0 6px 0 #C2187F}
  .db-sub .bd{padding:28px 36px;font-size:38px;font-weight:900;line-height:1.5;white-space:nowrap}
  .db-stamp{position:absolute;z-index:9;padding:16px 34px 18px;background:linear-gradient(180deg,#B8F5B8,#7BE87B 60%);color:var(--db-ink);border-radius:999px;font-size:40px;font-weight:900;line-height:1.05;white-space:nowrap;box-shadow:inset 0 6px 0 rgba(255,255,255,.7),0 10px 0 #3DB53D,0 22px 26px rgba(60,10,80,.25)}
  .db-stamp small{display:block;font-size:.45em;margin-top:4px;letter-spacing:.08em}
  .db-stat .lb{display:inline-block;padding:4px 16px;background:var(--db-ink);color:#fff;border-radius:999px;font-size:23px;font-weight:900}
  .db-num{font-family:var(--db-font-num);font-weight:900}
  .db-meter{gap:8px !important}
  .db-meter i{border-radius:999px;background:rgba(42,22,80,.12);box-shadow:inset 0 3px 0 rgba(0,0,0,.08)}
  .db-step .n{display:inline-flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff 0,#FFB3DA 20%,#FF3CAC 70%);color:#fff;font-family:var(--db-font-num);font-size:32px;font-weight:900;box-shadow:0 6px 0 #C2187F}
  .db-step .t{font-size:46px;font-weight:900}
  .db-step .d{font-size:20px;font-weight:700;opacity:.75}
  .db-step.on .n{transform:scale(1.15)}
  .db-list .hd .t{font-size:58px;font-weight:900;color:var(--db-ink)}
  .db-list .hd .s{font-size:21px;font-weight:700;opacity:.6}
  .db-row .bx{border-radius:14px;background:rgba(42,22,80,.1);box-shadow:inset 0 4px 0 rgba(0,0,0,.08)}
  .db-row .bx b{position:absolute;inset:-4px;display:block;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff 0,#B8F5B8 22%,#3DB53D 80%)}
  .db-row .bx b::after{content:'';position:absolute;left:15px;top:11px;width:12px;height:22px;border:solid #fff;border-width:0 6px 6px 0;transform:rotate(40deg)}
  .db-row .k{font-size:40px;font-weight:900}
  .db-row .d{font-size:19px;font-weight:700;opacity:.6}
  .db-memo{font-size:34px;font-weight:900}
  .db-memo small{display:block;font-size:19px;opacity:.6;margin-bottom:6px}
  .db-count{font-family:var(--db-font-num);font-size:170px;font-weight:900;color:var(--db-lemon);text-shadow:0 4px 0 #B07A00,0 8px 0 #B07A00,0 12px 0 #B07A00,0 26px 26px rgba(60,10,80,.35)}
  .db-cmp .lb{display:inline-block;padding:4px 16px;background:var(--db-ink);color:#fff;border-radius:999px;font-size:22px;font-weight:900}
  .db-cmp .t{font-size:58px;font-weight:900}
  .db-cmp .d{font-size:23px;font-weight:700;opacity:.85}
  .db-cmp.bad .t{text-decoration:line-through;text-decoration-thickness:5px;opacity:.55}
  .db-cross{position:absolute;z-index:9;padding:12px 30px;background:linear-gradient(180deg,#FF8FB0,#FF3C6E 60%);color:#fff;border-radius:999px;font-size:30px;font-weight:900;white-space:nowrap;box-shadow:inset 0 5px 0 rgba(255,255,255,.5),0 8px 0 #C21848}
  .db-verdict .bd{font-size:42px;font-weight:900;color:#fff}
  .db-verdict .bd b{padding:4px 16px;background:var(--db-lemon);color:var(--db-ink);border-radius:999px;font-size:22px}
  .db-verdict .bd em{color:var(--db-lemon)}
  .db-code{top:60px;font-family:var(--db-font-mono);font-size:30px;color:#fff}
  .db-doc .db-code{font-family:var(--db-font-cn);font-size:34px;font-weight:700}
  .db-code .ln{color:rgba(255,255,255,.35)}.db-code .c{color:#C9B8F2}.db-code .k{color:#FF8FC8}.db-code .ok{color:#9CF59C}
  .db-code .cur{background:var(--db-lemon);color:var(--db-lemon)}
  .db-callout .ln{background:#fff;height:6px !important;border-radius:3px}
  .db-callout span{padding:6px 18px;background:var(--db-lemon);color:var(--db-ink);border-radius:999px;font-size:26px;font-weight:900;box-shadow:0 5px 0 #E8B800}
  .db-prod{top:30px !important}
  .db-prod .pic{border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff 0,#FFBE8F 20%,#FF8A3D 70%)}
  .db-prod .nm{font-size:56px;font-weight:900}
  .db-prod .tg{padding:4px 16px;background:var(--db-pink);color:#fff;border-radius:999px;font-size:22px;font-weight:900}
  .db-prod .specs{border-top:5px solid rgba(255,255,255,.6)}
  .db-prod .row{border-bottom:2px solid rgba(255,255,255,.2)}
  .db-prod .row .k{font-size:20px;font-weight:700;opacity:.7}.db-prod .row .v{font-size:26px;font-weight:900}
  .db-q .k{display:inline-block;padding:4px 16px;background:var(--db-pink);color:#fff;border-radius:999px;font-size:22px;font-weight:900}
  .db-q .t{font-size:68px;font-weight:900;color:var(--db-ink)}
  .db-q .by{font-size:22px;font-weight:700;opacity:.6}
  .db-act .no{border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff 0,#FFB3DA 20%,#FF3CAC 70%);color:#fff;font-family:var(--db-font-num);font-size:50px;font-weight:900;box-shadow:0 7px 0 #C2187F}
  .db-act .tg{display:inline-block;padding:2px 12px;background:var(--db-ink);color:#fff;border-radius:999px;font-size:16px;font-weight:900}
  .db-act .t{font-size:40px;font-weight:900}
  .db-act .d{font-size:19px;font-weight:700;opacity:.65}
  .db-cta .k{padding:4px 16px;background:var(--db-ink);color:#fff;border-radius:999px;font-size:22px;font-weight:900}
  .db-cta .t{font-size:80px;font-weight:900;color:#fff;text-shadow:0 3px 0 #5A1A7C,0 6px 0 #5A1A7C,0 9px 0 #5A1A7C}
  .db-cta .repo{font-family:var(--db-font-mono);font-size:20px;font-weight:700;opacity:.8}
  .db-cta .btns span{background:#fff;color:var(--db-ink);border-radius:999px;font-size:30px;font-weight:900;box-shadow:inset 0 5px 0 rgba(255,255,255,.7),0 8px 0 #D9C8EC}
  .db-tl .tm{font-family:var(--db-font-num);font-size:46px;font-weight:900;color:var(--db-pink)}
  .db-tl .t{font-size:32px;font-weight:900}
  .db-tl .d{font-size:17px;font-weight:700;opacity:.65}
  .db-axis{position:absolute;height:22px;margin-top:-11px;transform-origin:left center;border-radius:11px;background:linear-gradient(90deg,#FF3CAC,#FF8A3D,#FFE14D,#7BE87B,#5BC0FF,#A77BFF);box-shadow:inset 0 5px 0 rgba(255,255,255,.45),0 7px 0 rgba(90,26,124,.35)}
  .db-dg .l{font-size:36px;font-weight:900}
  .db-dg .s{font-family:var(--db-font-mono);font-size:15px;font-weight:700;opacity:.65}
  .db-tag{padding:4px 14px;background:var(--db-lemon);color:var(--db-ink);border-radius:999px;font-size:17px;font-weight:900;box-shadow:0 4px 0 #E8B800}
  `,
    meterCls: 'db-meter',
    panel(cls, style, v, title) {
      const vv = VAR[v] != null ? VAR[v] : (typeof v === 'number' ? v % 6 : 0);
      let st, ink;
      if (vv === 'bad') { st = 'background:linear-gradient(180deg,#EFE8F5,#D9D0E3 55%);box-shadow:inset 0 8px 0 rgba(255,255,255,.6),0 12px 0 #B9AECA,0 26px 30px rgba(60,10,80,.2);'; ink = '#6E6480'; }
      else if (vv === 'ink') { st = 'background:linear-gradient(180deg,#4A2C80,#2A1650 55%);box-shadow:inset 0 8px 0 rgba(255,255,255,.18),0 16px 0 #160A30,0 34px 40px rgba(60,10,80,.3);'; ink = '#FFFFFF'; }
      else { st = puffy(vv); ink = INK[vv]; }
      const el = h('div', `db-pn ${cls || ''} ${vv === 'bad' ? 'bad' : ''}`, `${style || ''};color:${ink};`, `<div class="face" style="${st}"></div><div class="bd"></div>`);
      if (title) { el.insertAdjacentHTML('beforeend', `<div class="ttl">${esc(title)}</div>`); el.querySelector('.bd').style.top = '60px'; }
      return el;
    },
    kicker: (text, style) => hideIf(h('div', 'db-kicker', style, esc(text)), blank(text)),
    head: (html, style, fs) => h('div', 'db-head', `${style}${fs ? `font-size:${fs}px;` : ''}`, html),
    title(text, style) {
      const cs = ['#FFFFFF', '#FFE14D', '#FFFFFF', '#A9DEFF', '#FFFFFF', '#B8F5B8'];
      let k = 0;
      return h('div', 'db-title', style, esc(text).split('\n').map((ln) => ln.split('').map((ch) => `<span style="--c:${cs[k++ % cs.length]}">${ch}</span>`).join('')).join('<br/>'));
    },
    chapter: (no, label, style) => h('div', 'db-chap', style, `<div class="b"></div><div class="o" style="left:330px;top:10px">${BALL('#FFE14D', 90)}</div><div class="o" style="left:0;top:290px">${BALL('#FF3CAC', 70)}</div><div class="o" style="left:350px;top:300px">${SPARK('#FFFFFF', 60)}</div>${blank(no) ? '' : `<div class="no">${esc(no)}</div>`}${blank(label) ? '' : `<div class="lb"><span>${esc(label)}</span></div>`}`),
    stamp: (text, small, style) => hideIf(h('div', 'db-stamp', style, `<b>${esc(text)}</b>${small ? `<small>${esc(small)}</small>` : ''}`), blank(text)),
    meterCell(c, on, i, v) { const col = HX[(i + v + 1) % 6]; c.style.background = on ? `linear-gradient(180deg,#fff -40%,${col} 60%)` : ''; c.style.boxShadow = on ? `0 4px 0 rgba(90,26,124,.25)` : ''; },
    stepNo: (i) => String(i + 1),
    checkBox: () => '<b></b>',
    tick(bx, k) { const b = bx.firstChild; b.style.transform = `scale(${EASE.boing(k).toFixed(3)})`; },
    count: (n) => h('div', 'db-count', null, `0/${n}`),
    setCount: (el, d, n) => { el.textContent = `${d}/${n}`; },
    arrow: (style) => { const gid = `dbAr_${++G_SEQ}`; return h('div', 'db-deco', `${style}width:130px;height:90px;filter:drop-shadow(0 7px 0 rgba(90,26,124,.35))`, `<svg viewBox="0 0 130 90" width="130" height="90"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2A6"/><stop offset=".6" stop-color="#FFE14D"/></linearGradient></defs><path d="M10 30 L70 30 L70 10 Q72 4 78 8 L122 40 Q128 45 122 50 L78 82 Q72 86 70 80 L70 60 L10 60 Q4 60 4 54 L4 36 Q4 30 10 30Z" fill="url(#${gid})"/></svg>`); },   // 2026-12-05：箭头渐变 id 加递增计数，同一页多个箭头不重复（与 BALL 同法）
    crossPos: 'left:360px;top:704px;',
    cross: (text, style) => hideIf(h('div', 'db-cross', style, esc(text)), blank(text)),
    productSVG: BALL('#FFE14D', 260),
    button(b, on, i) { const BC = ['#FF3CAC', '#5BC0FF', '#7BE87B']; b.style.background = on ? BC[i % 3] : ''; b.style.color = on ? '#fff' : ''; b.style.transform = on ? 'translateY(6px)' : ''; b.style.boxShadow = on ? '0 2px 0 rgba(90,26,124,.3)' : ''; },
    axis: (style) => h('div', 'db-axis', style),
    dot(isNow, style, i) { const s = isNow ? 80 : 56; return h('div', `${P}-dot`, `${style}width:${s}px;height:${s}px;margin:-${s / 2}px 0 0 -${s / 2}px;`, BALL(isNow ? '#FF3CAC' : HX[(i + 1) % 6], s)); },
    linkSVG: (j, g) => `<line class="ln" data-j="${j}" x1="${g.x0}" y1="${g.y0}" x2="${g.x0}" y2="${g.y0}" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" style="filter:drop-shadow(0 5px 0 rgba(90,26,124,.3))"/><g class="pl" data-j="${j}" style="opacity:0"><circle r="13" fill="#FFE14D"/><circle cx="-4" cy="-4" r="4" fill="#fff" opacity=".8"/></g>`,
    deco(el, type, A) {
      (DECO[type] || []).forEach(([k, ci, s, x, y], i) => {
        const d = h('div', `${P}-deco db-bob`, `left:${x}px;top:${y}px;filter:drop-shadow(0 10px 12px rgba(60,10,80,.25));`, SHAPE[k](HX[ci % 6], s));
        d.dataset.ph = i; d.dataset.k = k; el.insertBefore(d, el.firstChild); d.style.transformOrigin = '50% 100%';
        hide0(A, d, { s: 0, y: 40 }); A.add(d, 0.2 + i * 0.12, 0.8, { s: 0, y: 40, o: 0 }, { s: 1, y: 0, o: 1 }, 'boing');
      });
    },
    live(el, t) {
      el.querySelectorAll('.db-bob').forEach((d) => {
        const sv = d.firstChild, ph = +d.dataset.ph; if (!sv) return;
        // 弹跳：每 1.4 秒落地一次，落地时压扁一下
        const q = ((t * 0.72 + ph * 0.23) % 1), hgt = 4 * q * (1 - q), sq = q < 0.08 || q > 0.92 ? 0.86 : 1;
        sv.style.transformOrigin = '50% 100%';
        sv.style.transform = d.dataset.k === 'spark' ? `rotate(${(Math.sin(t * 2 + ph) * 15).toFixed(1)}deg) scale(${(1 + Math.sin(t * 3 + ph) * 0.12).toFixed(3)})` : `translateY(${(-hgt * 22).toFixed(1)}px) scale(${(2 - sq).toFixed(3)},${sq})`;
      });
    },
    enter(A, el, at, kind, i) {
      if (!el) return;
      if (kind === 'panel' || kind === 'badge') { el.style.transformOrigin = '50% 100%'; hide0(A, el, { y: 70, s: 0.5 }); A.add(el, at, 0.75, { y: 70, s: 0.5, o: 0 }, { y: 0, s: 1, o: 1 }, 'boing'); }
      else if (kind === 'head') { el.style.transformOrigin = '0 100%'; hide0(A, el, { y: 40, s: 0.8 }); A.add(el, at, 0.7, { y: 40, s: 0.8, o: 0 }, { y: 0, s: 1, o: 1 }, 'boing'); }
      else if (kind === 'stamp') { el.style.transformOrigin = 'center'; hide0(A, el, { s: 0, r: -20 }); A.add(el, at, 0.8, { s: 0, r: -20, o: 0 }, { s: 1, r: -6, o: 1 }, 'boing'); }
      else if (kind === 'row') { el.style.transformOrigin = '0 50%'; hide0(A, el, { x: -30, s: 0.85 }); A.add(el, at, 0.6, { x: -30, s: 0.85, o: 0 }, { x: 0, s: 1, o: 1 }, 'boing'); }
      else { el.style.transformOrigin = 'center'; hide0(A, el, { s: 0 }); A.add(el, at, 0.6, { s: 0, o: 0 }, { s: 1, o: 1 }, 'boing'); }
    }
  };


  function injectCSS() {
    if (document.getElementById(`${P}-components-css`)) return;
    const st = document.createElement('style'); st.id = `${P}-components-css`; st.textContent = BASE_CSS + S.CSS; document.head.appendChild(st);
  }
  /** 公共排版骨架（颜色 / 质感全部在 S.CSS 里） */
  const BASE_CSS = `
  .${P}-zone{position:absolute;width:1400px;height:1100px}
  .${P}-pn{position:absolute;box-sizing:border-box}
  .${P}-pn>.bd{position:absolute;inset:0;overflow:hidden}
  .${P}-cap{position:absolute;white-space:nowrap}
  .${P}-num{white-space:nowrap;line-height:1}
  .${P}-num .u,.${P}-num .pf{font-size:.26em;margin:0 .1em}
  .${P}-stat .lb{position:absolute;left:30px;top:26px;white-space:nowrap}
  .${P}-stat .${P}-num{position:absolute;left:28px;top:84px}
  .${P}-stat .${P}-meter{position:absolute;left:30px;right:30px;bottom:30px;height:34px}
  .${P}-meter{display:flex;gap:6px}.${P}-meter i{flex:1;display:block}
  .${P}-step .bd{padding:26px 24px}
  .${P}-step .n{white-space:nowrap}
  .${P}-step .t{white-space:nowrap;margin-top:16px}
  .${P}-step .d{white-space:nowrap;margin-top:10px}
  .${P}-list .hd{position:absolute;left:34px;right:34px;top:28px}
  .${P}-list .hd .t{white-space:nowrap}
  .${P}-list .hd .s{white-space:nowrap;margin-top:8px}
  .${P}-row{position:absolute;left:34px;right:34px;height:92px}
  .${P}-row .bx{position:absolute;left:0;top:22px;width:46px;height:46px}
  .${P}-row .k{position:absolute;left:74px;top:10px;white-space:nowrap}
  .${P}-row .d{position:absolute;left:76px;top:62px;white-space:nowrap}
  .${P}-memo{position:absolute;left:34px;white-space:nowrap}
  .${P}-count{position:absolute;left:1000px;top:340px;width:330px;text-align:center;line-height:1}
  .${P}-cmp .bd{padding:30px 34px}
  .${P}-cmp .t{white-space:nowrap;margin-top:14px;line-height:1.16}
  .${P}-cmp .d{position:absolute;left:34px;right:34px;bottom:30px;line-height:1.45}
  .${P}-verdict .bd{display:flex;align-items:center;gap:20px;padding:0 36px;white-space:nowrap}
  .${P}-code{position:absolute;left:0;right:0;top:0;padding:20px 36px;white-space:pre;line-height:1.62}
  .${P}-code .ln{display:inline-block;width:58px}
  .${P}-code .cur{display:inline-block;width:.6em}
  .${P}-media{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .${P}-callout{position:absolute;z-index:7;display:flex;align-items:center}
  .${P}-callout .ln{width:46px;height:4px}
  .${P}-callout span{white-space:nowrap}
  .${P}-prod .pic{position:absolute;left:36px;top:36px;width:440px;height:440px;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .${P}-prod .pic img{width:100%;height:100%;object-fit:cover}
  .${P}-prod .pic svg{width:76%;height:auto}
  .${P}-prod .info{position:absolute;left:520px;right:36px;top:36px}
  .${P}-prod .nm{white-space:nowrap;line-height:1.08}
  .${P}-prod .tg{display:inline-block;margin-top:12px;white-space:nowrap}
  .${P}-prod .specs{margin-top:20px}
  .${P}-prod .row{display:flex;justify-content:space-between;gap:20px;padding:12px 0;white-space:nowrap}
  .${P}-q{top:150px;width:fit-content;min-width:460px;max-width:780px}
  .${P}-q>.bd{position:relative;inset:auto;padding:44px 52px 48px}
  .${P}-q .t{line-height:1.3;margin-top:18px}
  .${P}-q .by{margin-top:16px}
  .${P}-act .bd{padding:18px 22px 0 140px}
  .${P}-act .no{position:absolute;left:22px;top:20px;width:96px;height:96px;display:flex;align-items:center;justify-content:center}
  .${P}-act .t{white-space:nowrap;line-height:1.2;margin-top:4px}
  .${P}-act .d{white-space:nowrap;margin-top:4px}
  .${P}-cta .bd{padding:0}
  .${P}-cta .k{position:absolute;left:36px;top:34px;white-space:nowrap}
  .${P}-cta .t{position:absolute;left:36px;top:96px;white-space:nowrap;line-height:1.1}
  .${P}-cta .repo{position:absolute;left:40px;top:196px;white-space:nowrap}
  .${P}-cta .btns{position:absolute;left:36px;right:36px;bottom:40px;display:flex;gap:16px}
  .${P}-cta .btns span{flex:1;text-align:center;padding:14px 0}
  .${P}-tl{width:256px;height:186px;z-index:3}
  .${P}-tl .bd{padding:18px 20px}
  .${P}-tl .tm{white-space:nowrap;line-height:1}
  .${P}-tl .t{white-space:nowrap;margin-top:10px}
  .${P}-tl .d{margin-top:6px;line-height:1.35}
  .${P}-dot{position:absolute;z-index:4}
  .${P}-dg{width:270px;height:118px;z-index:3}
  .${P}-dg .bd{padding:14px 18px}
  .${P}-dg .l{white-space:nowrap;line-height:1.1}
  .${P}-dg .s{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:6px}
  .${P}-svg{position:absolute;left:0;top:0;overflow:visible;z-index:2;pointer-events:none}
  .${P}-tagw{position:absolute;z-index:4;transform:translate(-50%,-50%)}
  .${P}-tag{white-space:nowrap}
  .${P}-deco{position:absolute;pointer-events:none}
  `;
  const svgEl = (w, hh, inner) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', `${P}-svg`); s.setAttribute('width', String(w)); s.setAttribute('height', String(hh)); s.innerHTML = inner; return s; };
  /** 面板：S.panel 负责外观，这里统一返回 { el, bd } */
  function panel(cls, style, v, title, html) { const el = S.panel(cls, style, v, title); const bd = el.querySelector('.bd'); if (html) bd.innerHTML = html; return { el, bd }; }
  const meter = (n, v) => { const m = h('div', `${P}-meter ${S.meterCls || ''}`, null, '<i></i>'.repeat(n)); m.dataset.v = v || 0; return m; };
  const setMeter = (m, k) => { const c = m.children, on = Math.round(c.length * clamp01(k)); for (let i = 0; i < c.length; i++) S.meterCell(c[i], i < on, i, +m.dataset.v); };
  const num = (it, fs) => `<div class="${P}-num ${S.numCls || ''}" style="font-size:${fs}px;">${it.prefix ? `<span class="pf">${esc(it.prefix)}</span>` : ''}<b>0</b><span class="u">${esc(it.unit || '')}</span></div>`;

  // ============================== 1. cover ==============================
  function cover(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const title = S.title(data.title || '', 'left:56px;top:160px;');
    const badge = hideIf(S.chapter(data.chapter, data.chapterLabel, 'left:880px;top:120px;'), blank(data.chapter) && blank(data.chapterLabel));   // v3.5 铁律：章号与章名都空时整块不出
    const sub = hideIf(panel(`${P}-sub`, 'left:60px;top:560px;width:720px;height:190px;', 1, '', mark(data.subtitle)).el, blank(data.subtitle));
    const dim = hideIf(h('div', `${P}-cap`, 'left:64px;top:790px;', esc(data.dim || '')), blank(data.dim));
    const st = S.stamp(data.stamp || '', data.stampSmall || '', 'left:1120px;top:640px;');
    el.append(badge, kick, title, sub, dim, st);
    S.deco(el, 'cover', A, D);
    S.enter(A, kick, 0.1, 'small', 0);
    S.enter(A, badge, 0.3, 'badge', 0);
    S.enter(A, title, 0.5, 'head', 0);
    S.enter(A, sub, 1.2, 'panel', 1);
    S.enter(A, dim, 1.6, 'small', 1);
    S.enter(A, st, Math.min(D - 1.4, 2.0), 'stamp', 0);
    if (S.live) A.fn((t) => S.live(el, t));
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 620, 440, 1.16, 1, -2, -0.6), CAM(1.8, 700, 500, 1.0, 0.5, -0.8, 0), CAM(D, 712, 505, 1.03, 0.3, 0.8, 0.2)] };
  }

  // ============================== 2. stat ==============================
  function decOf(v) { const s = String(v); return s.includes('.') ? Math.min(2, s.split('.')[1].length) : 0; }
  function fmtNum(v, dec) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function stat(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const items = (data.items || []).slice(0, 3); const n = Math.max(1, items.length);
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const head = S.head(mark(data.title), 'left:56px;top:150px;');
    const gap = 56, w = (1270 - gap * (n - 1)) / n, fs = n === 1 ? 220 : n === 2 ? 170 : 120, SEG = n === 1 ? 20 : n === 2 ? 14 : 9;
    const Ps = items.map((it, i) => {
      const { el: p, bd } = panel(`${P}-stat`, `left:${60 + i * (w + gap)}px;top:310px;width:${w}px;height:420px;`, i === n - 1 && n > 1 ? 'hot' : i, '',
        `${blank(it.label) ? '' : `<div class="lb">${esc(it.label)}</div>`}${num(it, fs)}`);
      const m = meter(SEG, i); bd.appendChild(m); p.m = m; el.appendChild(p); return p;
    });
    const nums = Ps.map((p) => p.querySelector(`.${P}-num b`));
    const decs = items.map((it) => (it.decimals != null ? it.decimals : decOf(it.value || 0)));
    const st = data.delta ? S.stamp(data.delta, data.deltaSmall || '', 'left:1110px;top:730px;') : null;
    const note = data.note ? h('div', `${P}-cap`, 'left:64px;top:790px;', esc(data.note)) : null;
    el.prepend(kick, head);
    if (note) el.appendChild(note);
    if (st) el.appendChild(st);
    S.deco(el, 'stat', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, head, 0.2, 'head', 0);
    const tIn = Ps.map((_, i) => 0.55 + i * 0.42);
    Ps.forEach((p, i) => S.enter(A, p, tIn[i], 'panel', i));
    S.enter(A, note, D - 2.6, 'small', 2);
    if (st) S.enter(A, st, Math.min(D - 1.3, tIn[n - 1] + 2.0), 'stamp', 1);
    A.fn((t) => { items.forEach((it, i) => {
      const k = EASE.out(clamp01((t - tIn[i] - 0.35) / 1.3));
      nums[i].textContent = fmtNum((it.value || 0) * k, decs[i]);
      setMeter(Ps[i].m, (it.bar != null ? it.bar : 1) * k);
    }); if (S.live) S.live(el, t); });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 540, 1.1, 1, -2, -0.4), CAM(1.3, 700, 505, 1.0, 0.6, -0.8, 0), CAM(D, 708, 505, 1.03, 0.3, 0.8, 0.2)] };
  }

  // ============================== 3. steps ==============================
  function steps(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const items = (data.items || []).slice(0, 5); const n = Math.max(1, items.length);
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const head = S.head(mark(data.title), 'left:56px;top:150px;');
    const tag = hideIf(S.kicker(data.dim || '', 'left:1110px;top:176px;'), blank(data.dim));
    const gap = 40, cw = (1280 - gap * (n - 1)) / n, top = 380, ch = 320;
    const link = S.stepLink ? S.stepLink(top + ch / 2) : null;
    if (link) el.appendChild(link);
    const cards = items.map((it, i) => panel(`${P}-step`, `left:${60 + i * (cw + gap)}px;top:${top + (S.stagger ? (i % 2) * 40 : 0)}px;width:${cw}px;height:${ch}px;`, i, '',
      `<div class="n">${S.stepNo(i)}</div><div class="t">${esc(it.title)}</div>${blank(it.desc) ? '' : `<div class="d">${esc(it.desc)}</div>`}`).el);
    const label = data.label ? S.stamp(data.label, data.labelSmall || '', 'left:1090px;top:760px;') : null;
    el.append(kick, head, tag, ...cards);
    if (label) el.appendChild(label);
    S.deco(el, 'steps', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, head, 0.2, 'head', 0); S.enter(A, tag, 0.6, 'small', 1);
    if (link) { A.add(link, -1, 0.01, { sx: 0 }, { sx: 0 }); A.add(link, 0.6, 0.7, { sx: 0 }, { sx: 1 }, 'out'); }
    const t0 = 1.0, t1 = Math.min(Math.max(t0 + 0.6, D - 2.2), t0 + 0.85 * (n - 1)), stp = n > 1 ? (t1 - t0) / (n - 1) : 0;
    const at = cards.map((_, i) => t0 + i * stp);
    cards.forEach((c, i) => S.enter(A, c, at[i], 'panel', i));
    if (label) S.enter(A, label, Math.min(D - 1.2, t1 + 0.7), 'stamp', 0);
    A.fn((t) => { let on = -1; at.forEach((a, i) => { if (t >= a) on = i; }); cards.forEach((c, i) => c.classList.toggle('on', i === on)); if (S.live) S.live(el, t); });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 760, 560, 1.12, 1, -2, -0.4), CAM(1.3, 700, 530, 1.0, 0.6, -0.8, 0), CAM(D, 706, 530, 1.03, 0.3, 0.8, 0.2)] };
  }

  // ============================== 4. checklist ==============================
  function checklist(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const items = (data.items || []).slice(0, 5); const n = items.length;
    const RH = 92, R0 = 150;
    const H = R0 + n * RH + (data.note ? 120 : 30);
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:150px;');
    const { el: box, bd } = panel(`${P}-list`, `left:60px;top:230px;width:900px;height:${H}px;`, 'list', data.file || '',
      `<div class="hd"><div class="t">${esc(data.title)}</div>${blank(data.subtitle) ? '' : `<div class="s">${esc(data.subtitle)}</div>`}</div>`);
    const rows = items.map((it, i) => { const r = h('div', `${P}-row`, `top:${R0 + i * RH}px;`, `<div class="bx">${S.checkBox(i)}</div><div class="k">${esc(it.k)}</div><div class="d">${esc(it.d || '')}</div>`); bd.appendChild(r); return r; });
    let memo = null;
    if (data.note) { memo = h('div', `${P}-memo`, `top:${R0 + n * RH + 18}px;`, `${blank(data.noteLead) ? '' : `<small>${esc(data.noteLead)}</small>`}<em>${mark(data.note)}</em>`); bd.appendChild(memo); }
    const cnt = S.count(n);
    el.append(kick, box, cnt);
    S.deco(el, 'checklist', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, box, 0.2, 'panel', 0); S.enter(A, cnt, 0.7, 'badge', 1);
    const t0 = 1.1, t1 = Math.min(Math.max(t0 + 0.4, D - (memo ? 2.8 : 1.8)), t0 + 0.75 * Math.max(0, n - 1)), stp = n > 1 ? (t1 - t0) / (n - 1) : 0;
    rows.forEach((r, i) => S.enter(A, r, t0 + i * stp - 0.3, 'row', i));
    S.enter(A, memo, D - 2.2, 'small', 2);
    const ticks = rows.map((r) => r.querySelector('.bx'));
    A.fn((t) => {
      let d = 0;
      ticks.forEach((b, i) => { const k = clamp01((t - t0 - i * stp) / 0.35); if (k > 0) d++; S.tick(b, k, i); });
      S.setCount(cnt, d, n);
      if (S.live) S.live(el, t);
    });
    const bottom = 230 + H, scanY = 500 + Math.max(0, bottom - 1000);
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 520, 1.05, 1, -1.5, 0), CAM(1.0, 700, 500, 1.01, 0.6, -0.6, 0), CAM(Math.max(1.1, D - 2.3), 700, 500, 1.01, 0.3, -0.3, 0), CAM(Math.max(1.2, D - 1.5), 700, scanY, 1.0, 0.3, 0, 0), CAM(D, 700, scanY, 1.0, 0, 0.4, 0)] };
  }

  // ============================== 5. compare ==============================
  function compare(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const w = data.wrong || {}, r = data.right || {};
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const head = S.head(mark(data.title), 'left:56px;top:150px;');
    const L = panel(`${P}-cmp`, 'left:60px;top:310px;width:560px;height:420px;', 'bad', '', `${blank(w.label) ? '' : `<div class="lb">${esc(w.label)}</div>`}<div class="t">${esc(w.title).replace(/\n/g, '<br/>')}</div>${blank(w.desc) ? '' : `<div class="d">${esc(w.desc)}</div>`}`).el;
    const R = panel(`${P}-cmp`, 'left:780px;top:300px;width:560px;height:430px;', 'good', '', `${blank(r.label) ? '' : `<div class="lb">${esc(r.label)}</div>`}<div class="t">${mark(r.title)}</div>${blank(r.desc) ? '' : `<div class="d">${esc(r.desc)}</div>`}`).el;
    const arr = S.arrow('left:636px;top:450px;');
    const xs = S.cross(w.stamp || '', S.crossPos || 'left:300px;top:690px;');
    const verdict = hideIf(panel(`${P}-verdict`, 'left:60px;top:800px;width:1280px;height:120px;', 'verdict', '', `${blank(data.verdictLabel) ? '' : `<b>${esc(data.verdictLabel)}</b>`}<span>${mark(data.verdict || '')}</span>`).el, blank(data.verdict));
    el.append(kick, head, L, R, arr, xs, verdict);
    S.deco(el, 'compare', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, head, 0.2, 'head', 0);
    S.enter(A, L, 0.5, 'panel', 0);
    const tX = Math.min(D * 0.24, 1.6);
    S.enter(A, xs, tX, 'stamp', 0);
    S.enter(A, arr, tX + 0.4, 'small', 1);
    const tR = Math.min(D * 0.42, tX + 1.1);
    S.enter(A, R, tR, 'panel', 1);
    S.enter(A, verdict, Math.min(D - 1.6, tR + 1.4), 'panel', 2);
    if (S.live) A.fn((t) => S.live(el, t));
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 530, 1.1, 0.8, -1.8, 0), CAM(1.1, 700, 505, 1.0, 0.4, -0.7, 0), CAM(D, 704, 508, 1.02, 0.3, 0.8, 0)] };
  }

  // ============================== 6. showcase ==============================
  function showcase(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const kind = data.kind || 'code';
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const head = S.head(mark(data.title), 'left:56px;top:146px;', 76);
    const { el: pn, bd } = panel(`${kind === 'doc' ? `${P}-doc` : ''}`, 'left:60px;top:270px;width:1240px;height:640px;', 'show', data.file || '');
    let codeEl = null, media = null, prod = null;
    const lines = data.lines || [];
    if (kind === 'product') {
      prod = h('div', `${P}-prod`, 'position:absolute;inset:0;');
      const pic = h('div', 'pic'); if (data.src) { const im = h('img'); im.src = data.src; pic.appendChild(im); } else pic.innerHTML = S.productSVG;
      const info = h('div', 'info', null, `<div class="nm">${esc(data.name || '')}</div>${data.tagline ? `<div class="tg">${esc(data.tagline)}</div>` : ''}`);
      const specs = h('div', 'specs'); prod.rows = (data.specs || []).slice(0, 6).map((sp) => { const rr = h('div', 'row', null, `<span class="k">${esc(sp.k)}</span><span class="v">${esc(sp.v)}</span>`); specs.appendChild(rr); return rr; });
      info.appendChild(specs); prod.append(pic, info);
      prod.price = data.price ? S.stamp(data.price, data.priceSmall || '', 'right:30px;bottom:30px;') : null;
      if (prod.price) prod.appendChild(prod.price);
      bd.appendChild(prod);
    } else if (kind === 'image' && data.src) { media = h('img', `${P}-media`); media.src = data.src; bd.appendChild(media); }
    else if (kind === 'video' && data.src) { media = h('video', `${P}-media`); media.src = data.src; media.muted = true; media.loop = true; media.playsInline = true; media.preload = 'auto'; bd.appendChild(media); }
    else { codeEl = h('div', `${P}-code`); bd.appendChild(codeEl); }
    const notes = (data.notes || []).filter((nt) => nt && !blank(nt.text)).slice(0, 3).map((nt, i) => {
      const px = 60 + 1240 * (((nt.at && nt.at[0]) || 60) / 100), py = 270 + 640 * (((nt.at && nt.at[1]) || 30 + i * 20) / 100);
      return h('div', `${P}-callout`, `left:${px.toFixed(0)}px;top:${(py - 22).toFixed(0)}px;`, `<div class="ln"></div><span>${esc(nt.text)}</span>`);
    });
    el.append(kick, head, pn, ...notes);
    S.deco(el, 'showcase', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, head, 0.2, 'head', 0);
    S.enter(A, pn, 0.4, 'panel', 0);
    const tType0 = 1.0, tType1 = Math.max(tType0 + 0.6, D * 0.42);
    const total = lines.reduce((a, l) => a + String(l.t != null ? l.t : l).length, 0);
    const tN0 = tType1 + 0.2, nStep = notes.length ? Math.max(0.4, (D - 0.9 - tN0) / notes.length) : 0;
    notes.forEach((p, i) => S.enter(A, p, tN0 + i * nStep, 'small', i));
    if (prod) {
      prod.rows.forEach((rr, i) => S.enter(A, rr, 1.0 + i * 0.22, 'row', i));
      if (prod.price) S.enter(A, prod.price, Math.min(D - 1.2, 1.3 + prod.rows.length * 0.22), 'stamp', 0);
    }
    A.fn((t) => {
      if (codeEl) {
        let budget = Math.floor(total * clamp01((t - tType0) / (tType1 - tType0))), html = '', cur = false;
        lines.forEach((l, i) => {
          const tx = String(l.t != null ? l.t : l), cls = l.c || '';
          const k = Math.min(tx.length, budget); budget -= k;
          if (k <= 0 && i > 0) return;
          html += `<span class="ln">${String(i + 1).padStart(2, '0')}</span>${cls ? `<span class="${cls}">${esc(tx.slice(0, k))}</span>` : esc(tx.slice(0, k))}`;
          if (k < tx.length && !cur) { html += '<span class="cur">_</span>'; cur = true; }
          html += '\n';
        });
        codeEl.innerHTML = html;
      }
      if (media && media.tagName === 'VIDEO' && media.readyState >= 1 && media.duration) {
        const want = Math.max(0, t - 0.3) % media.duration;
        if (media.paused && Math.abs(media.currentTime - want) > 0.08) { try { media.currentTime = want; } catch (_) {} }
      }
      if (S.live) S.live(el, t);
    });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t), media,
      cams: [CAM(0, 700, 570, 0.96, 1, -1.2, 0), CAM(1.3, 700, 525, 1.0, 0.6, -0.8, 0), CAM(D, 712, 535, 1.04, 0.5, 0.8, 0)] };
  }

  // ============================== 7. quote ==============================
  function quote(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const el = h('div', `${P}-screen-wrap`, 'position:absolute;inset:0;pointer-events:none;');
    const right = data.pos === 'right';
    const card = panel(`${P}-q`, right ? 'right:100px;' : 'left:80px;', 'quote', '', `${blank(data.kicker) ? '' : `<div class="k">${esc(data.kicker)}</div>`}<div class="t">${mark(data.text)}</div>${blank(data.by) ? '' : `<div class="by">${esc(data.by)}</div>`}`).el;
    const st = S.stamp(data.stamp || '', data.stampSmall || '', `${right ? 'right:130px;' : 'left:600px;'}top:${data.stampTop || 690}px;`);
    el.append(card, st);
    S.enter(A, card, 0.3, 'panel', 0);
    S.enter(A, st, Math.min(D - 1.0, D * 0.42), 'stamp', 0);
    if (S.live) A.fn((t) => S.live(el, t));
    return { el, layer: 'screen', avatar: 'full', update: (t) => A.update(t), cams: [CAM(0), CAM(D)] };
  }

  // ============================== 8. outro ==============================
  function outro(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const head = S.head(mark(data.title), 'left:56px;top:150px;');
    const acts = (data.actions || []).slice(0, 3).map((a, i) => panel(`${P}-act`, `left:60px;top:${290 + i * 176}px;width:590px;height:150px;`, i, '', `<div class="no">${i + 1}</div>${blank(a.tag) ? '' : `<div class="tg">${esc(a.tag)}</div>`}<div class="t">${esc(a.title)}</div>${blank(a.desc) ? '' : `<div class="d">${esc(a.desc)}</div>`}`).el);
    const c = data.cta || {};
    const noCta = blank(c.kicker) && blank(c.title) && blank(c.repo) && !(c.buttons || []).some((b) => !blank(b));
    const cta = hideIf(panel(`${P}-cta`, 'left:700px;top:280px;width:630px;height:500px;', 'cta', '', `${blank(c.kicker) ? '' : `<div class="k">${esc(c.kicker)}</div>`}<div class="t">${esc(c.title || '')}</div>${blank(c.repo) ? '' : `<div class="repo">${esc(c.repo)}</div>`}${(c.buttons || []).some((b) => !blank(b)) ? `<div class="btns">${(c.buttons || []).filter((b) => !blank(b)).slice(0, 3).map((b) => `<span>${esc(b)}</span>`).join('')}</div>` : ''}`).el, noCta);
    const go = S.stamp(c.stamp || '', c.stampSmall || '', 'left:1170px;top:790px;');
    el.append(kick, head, ...acts, cta, go);
    S.deco(el, 'outro', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, head, 0.2, 'head', 0);
    const t0 = 0.6, stp = Math.min(0.45, (D * 0.3) / Math.max(1, acts.length));
    acts.forEach((a, i) => S.enter(A, a, t0 + i * stp, 'panel', i));
    const tC = t0 + acts.length * stp;
    S.enter(A, cta, tC, 'panel', 3);
    const btns = Array.from(cta.querySelectorAll('.btns span'));
    const tP = tC + 1.3;
    A.fn((t) => { btns.forEach((b, i) => S.button(b, t >= tP + i * 0.3, i)); if (S.live) S.live(el, t); });
    S.enter(A, go, Math.min(D - 0.9, tP + btns.length * 0.3 + 0.2), 'stamp', 0);
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 530, 1.06, 0.8, -1.8, 0), CAM(1.3, 700, 505, 1.0, 0.4, -0.6, 0), CAM(D, 700, 500, 0.99, 0, 0.6, 0)] };
  }

  // ============================== 9. timeline ==============================
  function timeline(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const nodes = (data.nodes || []).slice(0, 8); const n = Math.max(1, nodes.length);
    const NWD = 256, SP = n <= 5 ? Math.min(330, (1280 - NWD) / Math.max(1, n - 1)) : 300;
    const W = n <= 5 ? 1400 : 60 + (n - 1) * SP + NWD + 60, now = data.now != null ? data.now : n - 1;
    const el = h('div', `${P}-zone`, `width:${W}px;`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const head = S.head(mark(data.title), 'left:56px;top:150px;');
    const Y = 570;
    const axis = S.axis(`left:40px;top:${Y}px;width:${W - 80}px;`);
    el.append(kick, head, axis);
    const t0 = 1.0, tEnd = Math.max(t0 + 0.5, D - 3.2), stp = n > 1 ? (tEnd - t0) / (n - 1) : 0;
    const parts = nodes.map((nd, i) => {
      const x = 60 + i * SP, up = i % 2 === 0, at = t0 + i * stp, isNow = i === now;
      const dot = S.dot(isNow, `left:${x + 30}px;top:${Y}px;`, i);
      const card = panel(`${P}-tl`, `left:${x}px;top:${up ? 330 : 620}px;`, isNow ? 'hot' : i, '', `<div class="tm">${esc(nd.time || '')}</div><div class="t">${esc(nd.title || '')}</div><div class="d">${esc(nd.desc || '')}</div>`).el;
      el.append(card, dot);
      S.enter(A, dot, at - 0.1, 'dot', i);
      S.enter(A, card, at, 'panel', i);
      return { x, up, at };
    });
    if (parts[now] && data.nowLabel) {
      const p = parts[now];
      const ns = S.stamp(data.nowLabel, data.nowSmall || '', `left:${Math.min(W - 230, p.x + 170)}px;top:${p.up ? 620 : 420}px;`);
      el.appendChild(ns); S.enter(A, ns, Math.min(D - 0.9, p.at + 0.6), 'stamp', 0);
    }
    S.deco(el, 'timeline', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, head, 0.2, 'head', 0);
    A.add(axis, -1, 0.01, { sx: 0 }, { sx: 0 }); A.add(axis, 0.4, 0.7, { sx: 0 }, { sx: 1 }, 'out');
    if (S.live) A.fn((t) => S.live(el, t));
    const endX = W - 700;
    return { el, w: W, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 530, 1.08, 1, -2, -0.3), CAM(0.9, 700, 508, 1.0, 0.6, -0.8, 0), CAM(Math.max(1.0, tEnd + 0.3), endX, 508, 1.0, 0.3, 0.8, 0), CAM(D, endX + 8, 505, 1.02, 0.2, 0.8, 0.2)] };
  }

  // ============================== 10. diagram ==============================
  function diagram(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const nodes = (data.nodes || []).slice(0, 8), links = (data.links || []).slice(0, 12);
    const L = 60, T = 290, AW = 1280, AH = 610, NW = 270, NH = 118;
    const el = h('div', `${P}-zone`);
    const kick = S.kicker(data.kicker, 'left:60px;top:100px;');
    const head = S.head(mark(data.title), 'left:56px;top:150px;');
    el.append(kick, head);
    const pos = {}, appear = {};
    const stp = Math.min(0.45, (D * 0.38) / Math.max(1, nodes.length));
    const fi = nodes.findIndex((nd) => nd.id === data.focus);
    const nodeEls = nodes.map((nd, i) => {
      const at = nd.at || [0, 0], x = L + (AW - NW) * clamp01(at[0] / 100), y = T + (AH - NH) * clamp01(at[1] / 100);
      pos[nd.id] = { x, y }; appear[nd.id] = 0.6 + i * stp;
      const e = panel(`${P}-dg`, `left:${x}px;top:${y}px;`, i === fi ? 'hot' : i, '', `<div class="l">${esc(nd.label || nd.id)}</div><div class="s">${esc(nd.sub || '')}</div>`).el;
      el.appendChild(e); S.enter(A, e, appear[nd.id], 'panel', i);
      return e;
    });
    const geo = links.map((lk) => {
      const a = pos[lk.from], b = pos[lk.to]; if (!a || !b) return null;
      const ax = a.x + NW / 2, ay = a.y + NH / 2, bx = b.x + NW / 2, by = b.y + NH / 2;
      let x0 = ax, y0 = ay, x1 = bx, y1 = by;
      if (Math.abs(bx - ax) * NH > Math.abs(by - ay) * NW) { x0 = ax + Math.sign(bx - ax) * (NW / 2 + 8); x1 = bx - Math.sign(bx - ax) * (NW / 2 + 8); } else { y0 = ay + Math.sign(by - ay) * (NH / 2 + 8); y1 = by - Math.sign(by - ay) * (NH / 2 + 8); }
      const len = Math.hypot(x1 - x0, y1 - y0);
      return { x0, y0, x1, y1, len, mid: { x: (x0 + x1) / 2, y: (y0 + y1) / 2 } };
    });
    const tDraw = links.map((lk) => (pos[lk.from] && pos[lk.to] ? Math.max(appear[lk.from], appear[lk.to]) + 0.3 : 0));
    let inner = '';
    geo.forEach((g, j) => { if (!g) return; inner += S.linkSVG(j, g); });
    const svg = svgEl(1400, 1100, inner);
    el.insertBefore(svg, el.firstChild);
    const lnEls = Array.from(svg.querySelectorAll('.ln')), plEls = Array.from(svg.querySelectorAll('.pl'));
    geo.forEach((g, j) => {
      if (!g || !links[j].label) return;
      const wrap = h('div', `${P}-tagw`, `left:${g.mid.x.toFixed(0)}px;top:${g.mid.y.toFixed(0)}px;`);
      const tg = h('div', `${P}-tag`, null, esc(links[j].label)); wrap.appendChild(tg); el.appendChild(wrap);
      S.enter(A, tg, tDraw[j] + 0.35, 'small', j);
    });
    const tF = Math.max(D - 1.8, 0.6 + nodes.length * stp + 0.9);
    if (fi >= 0 && data.focusLabel) {
      const p = pos[data.focus];
      const st = S.stamp(data.focusLabel, data.focusSmall || '', `left:${Math.min(1200, p.x + 200)}px;top:${p.y - 80}px;`);
      el.appendChild(st); S.enter(A, st, tF + 0.2, 'stamp', 0);
    }
    S.deco(el, 'diagram', A, D);
    S.enter(A, kick, 0.05, 'small', 0); S.enter(A, head, 0.2, 'head', 0);
    A.fn((t) => {
      lnEls.forEach((p) => { const j = +p.dataset.j, g = geo[j], k = EASE.out(clamp01((t - tDraw[j]) / 0.4)); p.setAttribute('x2', (g.x0 + (g.x1 - g.x0) * k).toFixed(1)); p.setAttribute('y2', (g.y0 + (g.y1 - g.y0) * k).toFixed(1)); p.style.opacity = k > 0 ? '1' : '0'; });
      plEls.forEach((r) => { const j = +r.dataset.j, g = geo[j], live = t - tDraw[j] - 0.5; if (live < 0) { r.style.opacity = '0'; return; } const u = (live * 0.55) % 1; r.style.opacity = '1'; r.setAttribute('transform', `translate(${(g.x0 + (g.x1 - g.x0) * u).toFixed(1)} ${(g.y0 + (g.y1 - g.y0) * u).toFixed(1)})`); });
      if (S.live) S.live(el, t);
    });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 560, 1.1, 1, -2, -0.3), CAM(1.3, 700, 518, 1.0, 0.6, -0.8, 0), CAM(D, 706, 515, 1.03, 0.3, 0.8, 0.2)] };
  }

  global.Dopamine = {
    version: '1.0.0', Animator, EASE, injectCSS,
    COMPONENTS: {
      cover: { create: cover }, stat: { create: stat }, steps: { create: steps }, checklist: { create: checklist },
      compare: { create: compare }, timeline: { create: timeline }, diagram: { create: diagram },
      showcase: { create: showcase }, quote: { create: quote }, outro: { create: outro }
    }
  };
})(window);
