/**
 * Mushanhe Video Engine — 风格包 13 · 极繁拼盘（Maximalism）
 * ---------------------------------------------------------------------------
 * 与仓库其他风格包完全相同的组件签名与 { meta, theme, scenes } 剧本格式，10 大句型：
 * cover · stat · steps · checklist · compare · timeline · diagram · showcase[code|terminal|doc|image|video|product] · quote · outro
 *
 *   const comp = Maximalism.COMPONENTS[type].create(data, ctx)
 *   返回 : { el, layer:'world'|'screen', avatar, cams:[{t,x,y,zoom,rx,ry,rz}], update(localT), w? }
 *
 * 局部坐标安全区：x 60–1340，y 100–980（宿主页机位换算 (x-60, y, zoom×0.92)，与 09 相同）。
 * 美术：图案叠图案（条纹 / 波点 / 棋盘 / 波浪）、撞色字块、花朵勋章、波浪边印章、满屏贴纸（星 / 闪电 / 花 / 螺旋 / 波浪线）、
 *      双层彩色硬投影；“乱中有章法”——全包只用一套 6 色色板 + 墨黑描边把所有东西串起来。
 * 组件里不写死任何英文装饰字；所有上屏文字都来自剧本 data（没填的可选字段整块不出）。
 */
(function (global) {
  'use strict';

  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const EASE = {
    linear: (x) => x,
    out: (x) => 1 - Math.pow(1 - x, 3),
    soft: (x) => 1 - Math.pow(1 - x, 4),
    inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    in: (x) => x * x * x,
    back: (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    boing: (x) => (x === 0 || x === 1 ? x : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3.2) + 1)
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
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /** 确定性补间（与其他风格包同款） */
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
          st[k] = f + (tt - f) * p;
        });
        el.style.transform = `translate(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px) rotate(${st.r.toFixed(2)}deg) scale(${(st.s * st.sx).toFixed(4)}, ${st.s.toFixed(4)})`;
        el.style.opacity = clamp01(st.o).toFixed(3);
      });
      this.fns.forEach((f) => f(t));
    }
  }

  // ============================== 色板 + 图案（全包唯一的一套，靠它“乱中有章法”） ==============================
  const C = ['var(--mx-pink)', 'var(--mx-sun)', 'var(--mx-cobalt)', 'var(--mx-mint)', 'var(--mx-tang)', 'var(--mx-violet)'];
  const ON = ['var(--mx-ink)', 'var(--mx-ink)', '#FFFFFF', 'var(--mx-ink)', 'var(--mx-ink)', '#FFFFFF'];
  const PAT = {
    stripe: (a = 'var(--mx-pink)', b = 'var(--mx-sun)', w = 14) => `repeating-linear-gradient(45deg,${a} 0 ${w}px,${b} ${w}px ${w * 2}px)`,
    dots: (a = 'var(--mx-cobalt)', b = 'var(--mx-mint)', s = 24) => `radial-gradient(${a} 26%,transparent 29%) 0 0/${s}px ${s}px,${b}`,
    check: (a = 'var(--mx-ink)', b = 'var(--mx-cream)', s = 28) => `conic-gradient(${a} 25%,${b} 0 50%,${a} 0 75%,${b} 0) 0 0/${s}px ${s}px`,
    wave: (a = '%23161320', b = '#FFC93C') => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20'%3E%3Cpath d='M0 10 Q10 0 20 10 T40 10' fill='none' stroke='${a}' stroke-width='3'/%3E%3C/svg%3E") 0 0/40px 20px,${b}`,
    lines: (a = 'var(--mx-ink)', b = 'var(--mx-cream)') => `repeating-linear-gradient(90deg,${a} 0 4px,${b} 4px 14px)`
  };
  const PATS = [PAT.stripe(), PAT.dots(), PAT.check(), PAT.wave(), PAT.stripe('var(--mx-violet)', 'var(--mx-mint)'), PAT.dots('var(--mx-pink)', 'var(--mx-sun)')];

  // ============================== 纯 SVG 贴纸 ==============================
  function starPts(n, R, r, cx, cy, rot = -90) {
    const p = [];
    for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r : R; p.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`); }
    return p.join(' ');
  }
  const STK = {
    star: (c) => `<svg viewBox="-55 -55 110 110" style="overflow:visible"><polygon points="${starPts(5, 50, 22, 0, 0)}" fill="${c}" stroke="#161320" stroke-width="6" stroke-linejoin="round"/></svg>`,
    bolt: (c) => `<svg viewBox="0 0 70 110" style="overflow:visible"><path d="M40 4 L8 62 L32 62 L24 106 L62 40 L38 40 L48 4Z" fill="${c}" stroke="#161320" stroke-width="6" stroke-linejoin="round"/></svg>`,
    flower: (c) => `<svg viewBox="-60 -60 120 120" style="overflow:visible">${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3; return `<circle cx="${(Math.cos(a) * 30).toFixed(1)}" cy="${(Math.sin(a) * 30).toFixed(1)}" r="24" fill="${c}" stroke="#161320" stroke-width="6"/>`; }).join('')}<circle r="20" fill="#FFC93C" stroke="#161320" stroke-width="6"/></svg>`,
    squig: (c) => `<svg viewBox="0 0 140 40" style="overflow:visible"><path d="M6 24 Q20 4 34 22 T62 22 T90 22 T118 22 T136 18" fill="none" stroke="#161320" stroke-width="16" stroke-linecap="round"/><path d="M6 24 Q20 4 34 22 T62 22 T90 22 T118 22 T136 18" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/></svg>`,
    spiral: (c) => { let d = 'M0 0'; for (let i = 1; i <= 60; i++) { const a = i * 0.32, r = i * 0.8; d += ` L${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; } return `<svg viewBox="-55 -55 110 110" style="overflow:visible"><path d="${d}" fill="none" stroke="#161320" stroke-width="14" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/></svg>`; },
    heart: (c) => `<svg viewBox="0 0 100 92" style="overflow:visible"><path d="M50 86 C10 58 4 36 14 20 C26 2 46 8 50 24 C54 8 74 2 86 20 C96 36 90 58 50 86Z" fill="${c}" stroke="#161320" stroke-width="6" stroke-linejoin="round"/></svg>`
  };
  /** 贴纸：随机自转摇摆（确定性） */
  function sticker(kind, size, color, style) { const e = h('div', 'mx-stk', `width:${size}px;height:${size}px;${style || ''}`, STK[kind](color)); return e; }
  /** 波浪边印章（24 瓣）+ 文字 */
  function seal(text, small, size, color, style, ink) {
    const el = h('div', 'mx-seal', `width:${size}px;height:${size}px;${style || ''}`,
      `<svg viewBox="0 0 200 200" width="${size}" height="${size}" style="overflow:visible"><polygon points="${starPts(24, 100, 88, 100, 100)}" fill="#161320" transform="translate(7 7)"/><polygon points="${starPts(24, 100, 88, 100, 100)}" fill="${color}" stroke="#161320" stroke-width="5"/><circle cx="100" cy="100" r="70" fill="none" stroke="#161320" stroke-width="3" stroke-dasharray="6 6"/></svg>
       <div class="tx" style="color:${ink || 'var(--mx-ink)'};font-size:${Math.round(size * 0.19)}px"><b>${esc(text)}</b>${small ? `<small>${esc(small)}</small>` : ''}</div>`);
    return hideIf(el, blank(text));
  }
  /** 花朵勋章（10 瓣撞色 + 波点花心） */
  function medal(d, inner, style) {
    const R = d / 2, petals = [];
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; petals.push(`<circle cx="${(R + Math.cos(a) * R * 0.62).toFixed(1)}" cy="${(R + Math.sin(a) * R * 0.62).toFixed(1)}" r="${(R * 0.34).toFixed(1)}" fill="${['#FF4F8B', '#FFC93C', '#3DD6B0', '#FF7A2F', '#8B5CF6'][i % 5]}" stroke="#161320" stroke-width="6"/>`); }
    const el = h('div', 'mx-medal', `width:${d}px;height:${d}px;${style || ''}`,
      `<svg class="pt" viewBox="0 0 ${d} ${d}" width="${d}" height="${d}" style="overflow:visible">${petals.join('')}</svg><div class="core" style="left:${R * 0.36}px;top:${R * 0.36}px;width:${R * 1.28}px;height:${R * 1.28}px;">${inner || ''}</div>`);
    return el;
  }
  function kicker(text, style) { return hideIf(h('div', 'mx-kicker', style, `<i></i>${esc(text)}`), blank(text)); }
  /** 撞色字块标题：每个字一块不同颜色 / 图案的方块 */
  function tiles(text, size, seed) {
    const R = rng(seed || 7), out = h('div', 'mx-tiles', `font-size:${size}px;`), list = [];
    let k = 0;
    String(text || '').split('').forEach((ch) => {
      if (ch === '\n') { out.appendChild(document.createElement('br')); return; }
      if (ch === ' ') { out.appendChild(h('span', 'gap')); return; }
      const i = k % 6, pat = k % 4 === 3;
      const s = h('span', 'tl', `background:${pat ? PATS[(k >> 2) % PATS.length] : C[i]};color:${pat ? 'var(--mx-ink)' : ON[i]};`, `<b${pat ? ' class="on-pat"' : ''}>${esc(ch)}</b>`);
      s.dataset.r = ((R() - 0.5) * 9).toFixed(1); out.appendChild(s); list.push(s); k++;
    });
    return { el: out, list };
  }
  function scatter(el, list) {
    return list.map(([kind, x, y, s, c]) => { const e = sticker(kind, s, c, `left:${x}px;top:${y}px;`); el.appendChild(e); return e; });
  }
  const wobble = (A, els, ph = 0) => A.fn((t) => els.forEach((e, i) => { const sv = e.firstChild; if (sv) sv.style.transform = `rotate(${(Math.sin(t * 2.2 + i * 1.3 + ph) * 12).toFixed(1)}deg) scale(${(1 + 0.06 * Math.sin(t * 3.1 + i)).toFixed(3)})`; }));
  const pop = (A, el, at, r = 0, d = 0.65) => A.add(el, at, d, { s: 0.1, o: 0, r: r - 40 }, { s: 1, o: 1, r }, 'boing');
  const fadeUp = (A, el, at, dy = 30, d = 0.55) => A.add(el, at, d, { y: dy, o: 0 }, { y: 0, o: 1 }, 'back');
  const CAM = (t, x = 700, y = 500, zoom = 1, rx = 0, ry = 0, rz = 0) => ({ t, x, y, zoom, rx, ry, rz });
  /** 彩纸屑（确定性），返回 { el, update(t, t0) } */
  function confetti(n, x, y, seed) {
    const R = rng(seed), el = h('div', 'mx-conf', `left:${x}px;top:${y}px;`), bits = [];
    for (let i = 0; i < n; i++) {
      const b = h('i', null, `background:${C[i % 6]};width:${8 + R() * 12}px;height:${6 + R() * 8}px;border-radius:${R() < 0.3 ? '50%' : '2px'};`);
      el.appendChild(b); bits.push({ b, a: R() * Math.PI * 2, v: 240 + R() * 320, s: (R() - 0.5) * 900 });
    }
    return { el, update(t, t0) { const q = t - t0; bits.forEach((it) => { if (q < 0) { it.b.style.opacity = '0'; return; } const x = Math.cos(it.a) * it.v * q, y = Math.sin(it.a) * it.v * q * 0.8 + 520 * q * q; it.b.style.opacity = clamp01(1.6 - q).toFixed(2); it.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(it.s * q).toFixed(0)}deg)`; }); } };
  }

  // ============================== 样式 ==============================
  const CSS = `
  .mx-zone{position:absolute;width:1400px;height:1100px;font-family:var(--mx-font-cn);color:var(--mx-ink)}
  .mx-zone em,.mx-q em{font-style:normal;background:var(--mx-sun);padding:0 .12em;border-radius:.12em;box-shadow:inset 0 -.12em 0 var(--mx-tang)}
  .mx-kicker{position:absolute;display:flex;align-items:center;gap:12px;padding:8px 24px 10px 12px;border:4px solid var(--mx-ink);border-radius:999px;background:var(--mx-cream);font-size:22px;font-weight:900;letter-spacing:.08em;white-space:nowrap;box-shadow:5px 5px 0 var(--mx-pink),10px 10px 0 var(--mx-ink)}
  .mx-kicker i{display:block;width:30px;height:30px;border-radius:50%;border:3px solid var(--mx-ink);background:${PAT.stripe('var(--mx-cobalt)', 'var(--mx-sun)', 5)}}
  .mx-head{position:absolute;font-weight:900;line-height:1.12;white-space:nowrap;color:var(--mx-ink);text-shadow:4px 4px 0 var(--mx-sun),8px 8px 0 var(--mx-pink)}
  .mx-cap{position:absolute;font-family:var(--mx-font-mono);font-size:19px;color:var(--mx-ink);white-space:nowrap}
  .mx-card{position:absolute;box-sizing:border-box;border:5px solid var(--mx-ink);border-radius:26px;background:var(--mx-cream);box-shadow:9px 9px 0 var(--mx-pink),18px 18px 0 var(--mx-ink)}
  .mx-card.c1{box-shadow:9px 9px 0 var(--mx-sun),18px 18px 0 var(--mx-ink)}
  .mx-card.c2{box-shadow:9px 9px 0 var(--mx-mint),18px 18px 0 var(--mx-ink)}
  .mx-card.c3{box-shadow:9px 9px 0 var(--mx-cobalt),18px 18px 0 var(--mx-ink)}
  .mx-band{position:absolute;left:0;right:0;top:0;height:22px;border-bottom:5px solid var(--mx-ink);border-radius:20px 20px 0 0}
  .mx-stk{position:absolute;z-index:9;pointer-events:none}
  .mx-stk svg{width:100%;height:100%;display:block;filter:drop-shadow(5px 5px 0 rgba(22,19,32,.85))}
  .mx-seal{position:absolute;z-index:10}
  .mx-seal svg{position:absolute;inset:0}
  .mx-seal .tx{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-weight:900;line-height:1.05}
  .mx-seal b{white-space:nowrap}
  .mx-seal small{display:block;margin-top:6px;font-size:.42em;letter-spacing:.06em;white-space:nowrap}
  .mx-medal{position:absolute;z-index:3}
  .mx-medal .pt{position:absolute;inset:0}
  .mx-medal .core{position:absolute;box-sizing:border-box;border-radius:50%;border:6px solid var(--mx-ink);background:${PAT.dots('rgba(22,19,32,.14)', 'var(--mx-cream)', 18)};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .mx-tiles{position:absolute;font-weight:900;line-height:1.3;white-space:nowrap}
  .mx-tiles .tl{display:inline-block;margin:0 .05em .12em;padding:.02em .14em .06em;border:5px solid var(--mx-ink);border-radius:.14em;box-shadow:6px 6px 0 var(--mx-ink);line-height:1.08}
  .mx-tiles .tl b.on-pat{display:inline-block;padding:0 .04em;background:var(--mx-cream);border-radius:.1em;line-height:1}
  .mx-tiles .gap{display:inline-block;width:.3em}
  .mx-conf{position:absolute;z-index:11;width:0;height:0;pointer-events:none}
  .mx-conf i{position:absolute;left:0;top:0;display:block;border:2px solid var(--mx-ink)}
  .mx-ribbon{position:absolute;padding:12px 40px 14px;background:var(--mx-cobalt);color:#fff;font-size:38px;font-weight:900;line-height:1.4;white-space:nowrap;border:5px solid var(--mx-ink);
    clip-path:polygon(0 0,100% 0,calc(100% - 22px) 50%,100% 100%,0 100%,22px 50%);filter:drop-shadow(6px 6px 0 var(--mx-ink))}
  .mx-ribbon em{color:var(--mx-ink)}
  /* stat */
  .mx-stat .lb{position:absolute;left:0;right:0;top:0;height:64px;border-bottom:5px solid var(--mx-ink);border-radius:20px 20px 0 0;display:flex;align-items:center;padding-left:26px}
  .mx-stat .lb span{padding:4px 16px;background:var(--mx-cream);border:4px solid var(--mx-ink);border-radius:999px;font-size:24px;font-weight:900;white-space:nowrap}
  .mx-stat .num{position:absolute;left:30px;top:110px;font-weight:900;letter-spacing:-.02em;line-height:1;white-space:nowrap;font-family:var(--mx-font-num);text-shadow:6px 6px 0 var(--mx-pink)}
  .mx-stat .num .u{font-family:var(--mx-font-cn);font-size:.28em;margin-left:.12em;text-shadow:none}
  .mx-stat .num .pf{font-family:var(--mx-font-cn);font-size:.28em;margin-right:.1em;text-shadow:none}
  .mx-stat .track{position:absolute;left:30px;right:30px;bottom:34px;height:56px;border:5px solid var(--mx-ink);border-radius:999px;background:var(--mx-cream);overflow:hidden}
  .mx-stat .fill{position:absolute;left:0;top:0;bottom:0;border-right:5px solid var(--mx-ink);background:${PAT.stripe('var(--mx-tang)', 'var(--mx-sun)', 12)}}
  .mx-stat.hot{background:var(--mx-sun)}
  .mx-stat.hot .fill{background:${PAT.stripe('var(--mx-pink)', 'var(--mx-violet)', 12)}}
  /* steps */
  .mx-path{position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:1}
  .mx-stn{position:absolute;z-index:3}
  .mx-stn .core b{font-family:var(--mx-font-num);font-weight:900;font-size:46px;line-height:1}
  .mx-scard{position:absolute;width:236px;padding:16px 18px 18px;text-align:center;z-index:4}
  .mx-scard .t{font-size:42px;font-weight:900;line-height:1.1;white-space:nowrap}
  .mx-scard .d{margin-top:8px;font-size:20px;line-height:1.3;font-family:var(--mx-font-mono)}
  .mx-scard.on{background:var(--mx-sun)}
  /* checklist */
  .mx-list{position:absolute;left:60px;top:250px;width:880px}
  .mx-list .hd{position:absolute;left:0;right:0;top:0;height:140px;border-bottom:5px solid var(--mx-ink);border-radius:20px 20px 0 0}
  .mx-list .hd .t{position:absolute;left:36px;top:18px;padding:2px 22px 6px;background:var(--mx-cream);border:5px solid var(--mx-ink);border-radius:18px;font-size:54px;font-weight:900;white-space:nowrap;box-shadow:6px 6px 0 var(--mx-ink)}
  .mx-list .hd .s{position:absolute;left:40px;top:102px;padding:0 12px;background:var(--mx-ink);color:var(--mx-cream);font-size:22px;font-weight:700;white-space:nowrap;border-radius:6px}
  .mx-row{position:absolute;left:34px;right:34px;height:96px;border-bottom:4px dotted rgba(22,19,32,.3)}
  .mx-row .bx{position:absolute;left:0;top:22px;width:50px;height:50px;border:5px solid var(--mx-ink);border-radius:10px;background:var(--mx-cream);box-sizing:border-box}
  .mx-row .bx .mx-stk{left:-18px;top:-22px;width:84px;height:84px}
  .mx-row .hl{position:absolute;left:78px;top:46px;height:26px;width:300px;background:var(--mx-sun);transform-origin:left center;border-radius:6px}
  .mx-row .k{position:absolute;left:84px;top:12px;font-size:40px;font-weight:900;white-space:nowrap}
  .mx-row .d{position:absolute;left:86px;top:62px;font-size:20px;font-family:var(--mx-font-mono);white-space:nowrap}
  .mx-memo{position:absolute;left:36px;font-size:34px;font-weight:900;white-space:nowrap}
  .mx-memo small{display:block;font-size:20px;font-weight:700;margin-bottom:6px}
  .mx-tower{position:absolute;left:1020px;top:260px;width:280px;height:640px}
  .mx-tower .blk{position:absolute;left:0;width:280px;height:100px;box-sizing:border-box;border:5px solid var(--mx-ink);border-radius:16px;box-shadow:6px 6px 0 var(--mx-ink)}
  .mx-tower .cnt{position:absolute;left:0;right:0;bottom:-74px;text-align:center;font-family:var(--mx-font-num);font-weight:900;font-size:66px;text-shadow:5px 5px 0 var(--mx-pink)}
  /* compare */
  .mx-cmp .lb{position:absolute;left:30px;top:26px;padding:4px 16px;border:4px solid var(--mx-ink);border-radius:999px;background:var(--mx-cream);font-size:22px;font-weight:900;white-space:nowrap}
  .mx-cmp .t{position:absolute;left:32px;top:96px;font-size:60px;font-weight:900;line-height:1.16;white-space:nowrap}
  .mx-cmp .d{position:absolute;left:32px;right:30px;bottom:32px;font-size:24px;line-height:1.45}
  .mx-dull{position:absolute;box-sizing:border-box;border-radius:6px;background:#DAD7D1;color:#8E8A84}
  .mx-dull .lb{border:0;background:#C9C5BE;color:#77736D;border-radius:4px}
  .mx-x{position:absolute;z-index:9;padding:8px 24px;background:var(--mx-ink);color:var(--mx-cream);border-radius:10px;font-size:34px;font-weight:900;white-space:nowrap}
  .mx-verdict{position:absolute;left:60px;top:818px;width:1280px;height:100px;display:flex;align-items:center;gap:22px;box-sizing:border-box;padding:0 40px;font-size:44px;font-weight:900;white-space:nowrap}
  .mx-verdict b{padding:4px 16px;border:4px solid var(--mx-ink);border-radius:999px;background:var(--mx-pink);font-size:22px}
  /* showcase */
  .mx-frame{position:absolute;left:60px;top:262px;width:1240px;height:640px;box-sizing:border-box;border:5px solid var(--mx-ink);border-radius:30px;padding:26px;background:${PAT.stripe('var(--mx-pink)', 'var(--mx-sun)', 16)};box-shadow:10px 10px 0 var(--mx-cobalt),20px 20px 0 var(--mx-ink)}
  .mx-frame .scr{position:relative;width:100%;height:100%;box-sizing:border-box;border:5px solid var(--mx-ink);border-radius:18px;overflow:hidden;background:#1C1830}
  .mx-frame .scr.light{background:var(--mx-cream)}
  .mx-file{position:absolute;left:26px;top:18px;padding:4px 16px;border:3px solid var(--mx-sun);border-radius:999px;font-family:var(--mx-font-mono);font-size:19px;color:var(--mx-sun);white-space:nowrap}
  .mx-frame .scr.light .mx-file{border-color:var(--mx-ink);color:var(--mx-ink)}
  .mx-code{position:absolute;left:0;right:0;top:72px;padding:12px 40px;font-family:var(--mx-font-mono);font-size:30px;line-height:1.62;white-space:pre;color:#F4EEFF}
  .mx-frame .scr.light .mx-code{font-family:var(--mx-font-cn);font-size:34px;color:var(--mx-ink)}
  .mx-code .ln{display:inline-block;width:58px;color:#6F679A}
  .mx-code .c{color:#9E97C9}.mx-code .k{color:#FFC93C}.mx-code .ok{color:#3DD6B0}
  .mx-code .cur{display:inline-block;width:.6em;background:var(--mx-pink);color:var(--mx-pink)}
  .mx-media{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
  .mx-callout{position:absolute;z-index:7;display:flex;align-items:center}
  .mx-callout .dt{width:22px;height:22px;border-radius:50%;background:var(--mx-pink);border:4px solid var(--mx-ink)}
  .mx-callout .ln{width:44px;height:5px;background:var(--mx-ink)}
  .mx-callout span{padding:8px 22px;border:4px solid var(--mx-ink);border-radius:12px;background:var(--mx-mint);font-size:26px;font-weight:900;white-space:nowrap;box-shadow:5px 5px 0 var(--mx-ink)}
  .mx-prod{position:absolute;inset:0}
  .mx-prod .ped{position:absolute;left:40px;top:70px;width:420px;height:440px}
  .mx-prod .ped .top{position:absolute;left:20px;bottom:30px;width:380px;height:90px;border-radius:50%;border:5px solid var(--mx-ink);background:${PAT.check('var(--mx-ink)', 'var(--mx-sun)', 22)}}
  .mx-prod .ped .pic{position:absolute;left:60px;bottom:90px;width:300px;height:300px;display:flex;align-items:flex-end;justify-content:center}
  .mx-prod .ped .pic img{max-width:100%;max-height:100%;object-fit:contain}
  .mx-prod .ped .pic svg{width:92%;height:auto}
  .mx-prod .info{position:absolute;left:500px;right:30px;top:60px;color:#F4EEFF}
  .mx-prod .nm{font-size:56px;font-weight:900;line-height:1.08;white-space:nowrap}
  .mx-prod .tg{display:inline-block;margin-top:12px;padding:4px 16px;border:3px solid var(--mx-sun);border-radius:999px;color:var(--mx-sun);font-size:22px;font-weight:900;white-space:nowrap}
  .mx-prod .specs{margin-top:20px}
  .mx-prod .row{display:flex;justify-content:space-between;gap:20px;padding:12px 0;border-bottom:3px dotted rgba(244,238,255,.25);white-space:nowrap}
  .mx-prod .row .k{font-size:20px;color:#B9B2E0}
  .mx-prod .row .v{font-size:26px;font-weight:900;color:var(--mx-mint)}
  /* quote */
  .mx-q{position:absolute;top:150px;width:fit-content;min-width:440px;max-width:780px;padding:44px 52px 50px;box-sizing:border-box;border:6px solid var(--mx-ink);border-radius:34px;background:var(--mx-cream);
    box-shadow:12px 12px 0 var(--mx-pink),24px 24px 0 var(--mx-sun),36px 36px 0 var(--mx-ink)}
  .mx-q .k{display:inline-flex;align-items:center;gap:10px;padding:6px 18px;border:4px solid var(--mx-ink);border-radius:999px;background:var(--mx-mint);font-size:20px;font-weight:900}
  .mx-q .t{font-size:68px;font-weight:900;line-height:1.34;margin-top:22px}
  .mx-q .by{margin-top:18px;font-size:22px;font-weight:900}
  .mx-q .strip{position:absolute;left:-6px;right:-6px;bottom:-6px;height:30px;border:6px solid var(--mx-ink);border-radius:0 0 34px 34px;background:${PAT.check('var(--mx-ink)', 'var(--mx-cream)', 22)}}
  /* outro */
  .mx-act{position:absolute;left:60px;width:580px;height:150px;padding:20px 26px 0 150px;box-sizing:border-box}
  .mx-act .no{position:absolute;left:20px;top:18px;width:106px;height:106px;border:5px solid var(--mx-ink);border-radius:50%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-family:var(--mx-font-num);font-weight:900;font-size:52px}
  .mx-act .tg{display:inline-block;padding:2px 12px;border:3px solid var(--mx-ink);border-radius:999px;font-size:17px;font-weight:900}
  .mx-act .t{font-size:40px;font-weight:900;line-height:1.2;margin-top:6px;white-space:nowrap}
  .mx-act .d{font-size:20px;margin-top:2px;white-space:nowrap;font-family:var(--mx-font-mono)}
  .mx-cta{position:absolute;left:690px;top:262px;width:640px;height:520px;overflow:hidden}
  .mx-cta .hd{position:absolute;left:0;right:0;top:0;height:170px;border-bottom:5px solid var(--mx-ink)}
  .mx-cta .k{position:absolute;left:36px;top:30px;padding:4px 18px;border:4px solid var(--mx-ink);border-radius:999px;background:var(--mx-cream);font-size:22px;font-weight:900;white-space:nowrap}
  .mx-cta .t{position:absolute;left:36px;top:200px;font-size:72px;font-weight:900;line-height:1.1;white-space:nowrap;text-shadow:5px 5px 0 var(--mx-sun)}
  .mx-cta .repo{position:absolute;left:40px;top:296px;font-family:var(--mx-font-mono);font-size:20px;white-space:nowrap}
  .mx-cta .btns{position:absolute;left:36px;right:36px;bottom:40px;display:flex;gap:16px}
  .mx-cta .btns span{flex:1;text-align:center;padding:14px 0;border:5px solid var(--mx-ink);border-radius:999px;background:var(--mx-cream);font-size:30px;font-weight:900;box-shadow:5px 5px 0 var(--mx-ink)}
  /* timeline */
  .mx-tl-svg{position:absolute;left:0;top:0;overflow:visible;z-index:1}
  .mx-tl-node{position:absolute;width:250px;padding:16px 20px 18px;z-index:3}
  .mx-tl-node .tm{font-family:var(--mx-font-num);font-weight:900;font-size:46px;line-height:1;white-space:nowrap;text-shadow:4px 4px 0 var(--mx-pink)}
  .mx-tl-node .t{font-size:34px;font-weight:900;margin-top:10px;white-space:nowrap}
  .mx-tl-node .d{font-size:19px;margin-top:6px;line-height:1.35;font-family:var(--mx-font-mono)}
  .mx-tl-node.now{background:var(--mx-sun)}
  .mx-tl-dot{position:absolute;width:44px;height:44px;border:5px solid var(--mx-ink);border-radius:50%;box-sizing:border-box;z-index:4}
  /* diagram */
  .mx-dg-node{position:absolute;width:280px;height:118px;padding:0 22px 0 104px;display:flex;flex-direction:column;justify-content:center;z-index:3;border-radius:60px}
  .mx-dg-node .ic{position:absolute;left:16px;top:14px;width:80px;height:80px;border:5px solid var(--mx-ink);border-radius:50%;box-sizing:border-box}
  .mx-dg-node .l{font-size:36px;font-weight:900;white-space:nowrap;line-height:1.1}
  .mx-dg-node .s{font-family:var(--mx-font-mono);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px}
  .mx-dg-node.hot{background:var(--mx-sun)}
  .mx-dg-svg{position:absolute;left:0;top:0;overflow:visible;z-index:2;pointer-events:none}
  .mx-dg-tagw{position:absolute;z-index:4;transform:translate(-50%,-50%)}
  .mx-dg-tag{padding:4px 14px;border:4px solid var(--mx-ink);border-radius:999px;background:var(--mx-mint);font-size:18px;font-weight:900;white-space:nowrap}
  `;
  function injectCSS() {
    if (document.getElementById('mx-components-css')) return;
    const st = document.createElement('style'); st.id = 'mx-components-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  // ============================== 1. cover 撞色字块标题 + 花朵勋章 + 满屏贴纸 ==============================
  function cover(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const T = tiles(data.title, 118, 21); T.el.style.left = '52px'; T.el.style.top = '176px';
    const sub = hideIf(h('div', 'mx-ribbon', 'left:58px;top:560px;', mark(data.subtitle)), blank(data.subtitle));
    const dim = hideIf(h('div', 'mx-cap', 'left:62px;top:760px;font-size:22px;font-weight:700;padding:4px 14px;background:var(--mx-cream);border:3px solid var(--mx-ink);border-radius:8px;', esc(data.dim || '')), blank(data.dim));
    const chN = data.chapter || '';
    const M = medal(400, `${blank(data.chapterLabel) ? '' : `<span style="font-size:22px;font-weight:900">${esc(data.chapterLabel)}</span>`}${blank(chN) ? '' : `<b style="font-family:var(--mx-font-num);font-size:140px;line-height:1;font-weight:900;text-shadow:6px 6px 0 var(--mx-pink)">${esc(chN)}</b>`}`, 'left:800px;top:150px;');
    hideIf(M, blank(chN) && blank(data.chapterLabel));   // v3.5 铁律：章号与章名都空时整块勋章不出
    const st = seal(data.stamp || '', data.stampSmall || '', 190, 'var(--mx-mint)', 'left:1120px;top:560px;');
    const strip = h('div', null, `position:absolute;left:760px;top:600px;width:330px;height:46px;border:5px solid var(--mx-ink);border-radius:10px;background:${PAT.check()};transform:rotate(-6deg)`);
    const cf = confetti(28, 1000, 350, 3);
    el.append(kick, T.el, sub, dim, strip, M, st, cf.el);
    const stk = scatter(el, [['star', 740, 110, 76, 'var(--mx-sun)'], ['bolt', 1250, 110, 70, 'var(--mx-tang)'], ['squig', 470, 470, 150, 'var(--mx-pink)'], ['spiral', 1210, 420, 80, 'var(--mx-violet)'], ['heart', 720, 700, 74, 'var(--mx-pink)'], ['flower', 600, 120, 70, 'var(--mx-mint)']]);
    A.add(kick, 0.1, 0.5, { x: -40, o: 0 }, { x: 0, o: 1 }, 'back');
    T.list.forEach((s, i) => A.add(s, 0.25 + i * 0.07, 0.7, { y: -160, r: +s.dataset.r * 4, o: 0 }, { y: 0, r: +s.dataset.r, o: 1 }, 'boing'));
    const tB = 0.5 + T.list.length * 0.07;
    A.add(M, 0.3, 1.0, { s: 0, r: -180, o: 0 }, { s: 1, r: 0, o: 1 }, 'back');
    A.add(strip, tB, 0.5, { sx: 0, o: 0, r: -6 }, { sx: 1, o: 1, r: -6 }, 'back');
    A.add(sub, tB + 0.1, 0.6, { x: -200, o: 0, r: -2 }, { x: 0, o: 1, r: -1.5 }, 'back');
    fadeUp(A, dim, tB + 0.4);
    stk.forEach((s, i) => pop(A, s, 0.6 + i * 0.14, (i % 2 ? 1 : -1) * 8));
    pop(A, st, Math.min(D - 1.4, tB + 0.9), -10);
    wobble(A, stk);
    const tC = Math.min(D - 1.4, tB + 0.9);
    A.fn((t) => { M.querySelector('.pt').style.transform = `rotate(${(t * 14).toFixed(1)}deg)`; cf.update(t, tC); });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 620, 440, 1.16, 1, -2, -0.6), CAM(1.8, 700, 500, 1.0, 0.5, -0.8, 0), CAM(D, 712, 505, 1.03, 0.3, 0.8, 0.2)] };
  }

  // ============================== 2. stat 图案头大数字 + 糖果条进度 ==============================
  function decOf(v) { const s = String(v); return s.includes('.') ? Math.min(2, s.split('.')[1].length) : 0; }
  function fmtNum(v, dec) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function stat(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const items = (data.items || []).slice(0, 3); const n = Math.max(1, items.length);
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const head = h('div', 'mx-head', 'left:56px;top:156px;font-size:84px;', mark(data.title));
    const gap = 56, w = (1270 - gap * (n - 1)) / n, fs = n === 1 ? 220 : n === 2 ? 170 : 120;
    const cards = items.map((it, i) => {
      const hot = i === n - 1 && n > 1;
      const c = h('div', `mx-card mx-stat c${i % 3 + 1}${hot ? ' hot' : ''}`, `left:${60 + i * (w + gap)}px;top:310px;width:${w}px;height:420px;`,
        `<div class="lb" style="background:${PATS[(i * 2 + 1) % PATS.length]}"><span>${esc(it.label || '')}</span></div>
         <div class="num" style="font-size:${fs}px;">${it.prefix ? `<span class="pf">${esc(it.prefix)}</span>` : ''}<b>0</b><span class="u">${esc(it.unit || '')}</span></div>
         <div class="track"><div class="fill" style="width:0"></div></div>`);
      if (!it.label) c.querySelector('.lb span').style.display = 'none';
      el.appendChild(c); return c;
    });
    const nums = cards.map((c) => c.querySelector('.num b')), fills = cards.map((c) => c.querySelector('.fill'));
    const decs = items.map((it) => (it.decimals != null ? it.decimals : decOf(it.value || 0)));
    const st = data.delta ? seal(data.delta, data.deltaSmall || '', 200, 'var(--mx-pink)', 'left:1150px;top:640px;') : null;
    const note = data.note ? h('div', 'mx-cap', 'left:62px;top:800px;font-size:22px;font-weight:700;', `※ ${esc(data.note)}`) : null;
    const cf = confetti(26, 1240, 700, 9);
    el.prepend(kick, head);
    if (note) el.appendChild(note);
    if (st) el.appendChild(st);
    el.appendChild(cf.el);
    const stk = scatter(el, [['star', 1250, 150, 70, 'var(--mx-sun)'], ['squig', 900, 190, 130, 'var(--mx-mint)'], ['heart', 40, 740, 60, 'var(--mx-pink)']]);
    A.add(kick, 0.1, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    fadeUp(A, head, 0.2);
    const tIn = cards.map((_, i) => 0.45 + i * 0.45);
    cards.forEach((c, i) => A.add(c, tIn[i], 0.75, { y: 140, r: i % 2 ? 6 : -6, o: 0 }, { y: 0, r: i % 2 ? 1 : -1, o: 1 }, 'boing'));
    stk.forEach((s, i) => pop(A, s, 0.7 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 1);
    if (note) fadeUp(A, note, D - 2.6);
    const tS = Math.min(D - 1.3, tIn[n - 1] + 2.0);
    if (st) pop(A, st, tS, -9);
    A.fn((t) => {
      items.forEach((it, i) => {
        const p = EASE.out(clamp01((t - tIn[i] - 0.4) / 1.3));
        nums[i].textContent = fmtNum((it.value || 0) * p, decs[i]);
        fills[i].style.width = `${(clamp01(it.bar != null ? it.bar : 1) * p * 100).toFixed(1)}%`;
        fills[i].style.backgroundPosition = `${(t * 40).toFixed(0)}px 0`;
      });
      if (st) cf.update(t, tS + 0.1);
    });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 540, 1.1, 1, -2, -0.4), CAM(1.3, 700, 505, 1.0, 0.6, -0.8, 0), CAM(D, 708, 505, 1.03, 0.3, 0.8, 0.2)] };
  }

  // ============================== 3. steps 图案丝带 + 花朵站点 + 跳跳星 ==============================
  function steps(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const items = (data.items || []).slice(0, 5); const n = Math.max(1, items.length);
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const head = h('div', 'mx-head', 'left:56px;top:156px;font-size:84px;', mark(data.title));
    const tag = hideIf(h('div', 'mx-kicker', 'left:1110px;top:176px;font-size:20px;', `${esc(data.dim || '')}`), blank(data.dim));
    const X0 = 80, X1 = 1320, YB = 560;
    const curve = (u) => ({ x: X0 + (X1 - X0) * u, y: YB + Math.sin(u * Math.PI * 2.2 - 0.6) * 44 });
    let d = ''; for (let k = 0; k <= 80; k++) { const q = curve(k / 80); d += (k ? ' L' : 'M') + `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'mx-path'); svg.setAttribute('width', '1400'); svg.setAttribute('height', '1100');
    svg.innerHTML = `<defs><pattern id="mxrib" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="28" fill="#FF4F8B"/><rect x="14" width="14" height="28" fill="#FFC93C"/></pattern></defs>
      <path d="${d}" fill="none" stroke="#161320" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" opacity=".18"/>
      <path class="ink" d="${d}" fill="none" stroke="#161320" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>
      <path class="rib" d="${d}" fill="none" stroke="url(#mxrib)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>`;
    const ink = svg.querySelector('.ink'), rib = svg.querySelector('.rib');
    const US = items.map((_, i) => (n === 1 ? 0.5 : 0.08 + (0.84 * i) / (n - 1)));
    const cw = n >= 5 ? 220 : 236;
    const stns = [], cards = [];
    items.forEach((it, i) => {
      const q = curve(US[i]);
      const s = medal(128, `<b>${esc(it.no || String(i + 1))}</b>`, `left:${(q.x - 64).toFixed(0)}px;top:${(q.y - 64).toFixed(0)}px;`); s.classList.add('mx-stn');
      const c = h('div', `mx-card mx-scard c${i % 3 + 1}`, `left:${(q.x - cw / 2).toFixed(0)}px;top:${(q.y + 92).toFixed(0)}px;width:${cw}px;`, `<div class="t">${esc(it.title)}</div>${blank(it.desc) ? '' : `<div class="d">${esc(it.desc)}</div>`}`);
      stns.push(s); cards.push(c);
    });
    const hop = sticker('star', 84, 'var(--mx-sun)', 'left:0;top:0;');
    const label = data.label ? seal(data.label, data.labelSmall || '', 170, 'var(--mx-mint)', 'left:1170px;top:250px;') : null;
    el.append(kick, head, tag, svg, ...cards, ...stns, hop);
    if (label) el.appendChild(label);
    const stk = scatter(el, [['bolt', 980, 180, 60, 'var(--mx-tang)'], ['heart', 70, 860, 56, 'var(--mx-pink)'], ['spiral', 640, 860, 64, 'var(--mx-cobalt)']]);
    A.add(kick, 0.1, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    fadeUp(A, head, 0.2);
    A.add(tag, 0.6, 0.5, { s: 0, o: 0 }, { s: 1, o: 1 }, 'boing');
    stk.forEach((s, i) => pop(A, s, 0.8 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 2);
    const t0 = 1.0, t1 = Math.min(Math.max(t0 + 0.6, D - 2.2), t0 + 0.85 * (n - 1)), stp = n > 1 ? (t1 - t0) / (n - 1) : 0;
    const arrive = US.map((_, i) => t0 + i * stp);
    stns.forEach((s, i) => A.add(s, arrive[i] - 0.15, 0.6, { s: 0, r: -120, o: 0 }, { s: 1, r: 0, o: 1 }, 'back'));
    cards.forEach((c, i) => A.add(c, arrive[i], 0.6, { y: 60, o: 0, r: i % 2 ? 5 : -5 }, { y: 0, o: 1, r: i % 2 ? 1.5 : -1.5 }, 'boing'));
    if (label) pop(A, label, Math.min(D - 1.2, t1 + 0.8), 10);
    A.fn((t) => {
      const ribP = clamp01((t - 0.4) / Math.max(0.3, t1 + 0.4 - 0.4));
      ink.setAttribute('stroke-dashoffset', (1000 * (1 - ribP)).toFixed(1)); rib.setAttribute('stroke-dashoffset', (1000 * (1 - ribP)).toFixed(1));
      let k = -1; arrive.forEach((a, i) => { if (t >= a - 0.4) k = i; });
      let x, y;
      if (k < 0) { const q = curve(US[0]); x = q.x; y = q.y - 260; }
      else {
        const qa = curve(US[Math.max(0, k - 1)]), qb = curve(US[k]), p = k === 0 ? 1 : clamp01((t - (arrive[k] - 0.4)) / 0.4);
        x = qa.x + (qb.x - qa.x) * EASE.inOut(p); y = qa.y + (qb.y - qa.y) * p - 120 - Math.sin(p * Math.PI) * 120;
      }
      hop.style.transform = `translate(${(x - 42).toFixed(1)}px,${(y - 42 - 20).toFixed(1)}px) rotate(${(t * 90).toFixed(0)}deg)`;
      hop.style.opacity = clamp01((t - arrive[0] + 0.6) / 0.3).toFixed(2);
      let on = -1; arrive.forEach((a, i) => { if (t >= a) on = i; });
      cards.forEach((c, i) => c.classList.toggle('on', i === on));
      stns.forEach((s) => { const pt = s.querySelector('.pt'); pt.style.transform = `rotate(${(t * 20).toFixed(1)}deg)`; });
    });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 760, 560, 1.12, 1, -2, -0.4), CAM(1.3, 700, 520, 1.0, 0.6, -0.8, 0), CAM(D, 706, 516, 1.03, 0.3, 0.8, 0.2)] };
  }

  // ============================== 4. checklist 波点表头清单 + 星星盖章 + 彩色积木塔 ==============================
  function checklist(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const items = (data.items || []).slice(0, 5); const n = items.length;
    const RH = 96, R0 = 166;
    const H = R0 + n * RH + (data.note ? 130 : 30);
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:150px;');
    const box = h('div', 'mx-card mx-list c2', `height:${H}px;`,
      `<div class="hd" style="background:${PAT.dots('var(--mx-pink)', 'var(--mx-violet)', 26)}"><div class="t">${esc(data.title)}</div>${blank(data.subtitle) ? '' : `<div class="s">${esc(data.subtitle)}</div>`}</div>`);
    const rows = items.map((it, i) => {
      const r = h('div', 'mx-row', `top:${R0 + i * RH}px;`, `<div class="hl"></div><div class="bx"></div><div class="k">${esc(it.k)}</div><div class="d">${esc(it.d || '')}</div>`);
      const s = sticker('star', 84, C[i % 6], ''); r.querySelector('.bx').appendChild(s);
      box.appendChild(r); return { r, s };
    });
    let memo = null;
    if (data.note) { memo = h('div', 'mx-memo', `top:${R0 + n * RH + 24}px;`, `${blank(data.noteLead) ? '' : `<small>${esc(data.noteLead)}</small>`}<em>${mark(data.note)}</em>`); box.appendChild(memo); }
    const tower = h('div', 'mx-tower');
    const blks = items.map((_, i) => { const b = h('div', 'blk', `bottom:${i * 108}px;background:${i % 2 ? C[(i + 2) % 6] : PATS[i % PATS.length]};width:${280 - (i % 2) * 30}px;left:${(i % 2) * 15}px;`); tower.appendChild(b); return b; });
    const cnt = h('div', 'cnt', null, `0/${n}`); tower.appendChild(cnt);
    el.prepend(kick);
    el.append(box, tower);
    const stk = scatter(el, [['flower', 1250, 160, 70, 'var(--mx-pink)'], ['bolt', 960, 240, 60, 'var(--mx-sun)']]);
    A.add(kick, 0.05, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    A.add(box, 0, 0.8, { y: 120, r: -3, o: 0 }, { y: 0, r: -0.6, o: 1 }, 'boing');
    stk.forEach((s, i) => pop(A, s, 0.6 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 3);
    const t0 = 1.1, t1 = Math.min(Math.max(t0 + 0.4, D - (memo ? 2.8 : 1.8)), t0 + 0.75 * Math.max(0, n - 1)), stp = n > 1 ? (t1 - t0) / (n - 1) : 0;
    rows.forEach(({ r, s }, i) => {
      const at = t0 + i * stp;
      A.add(r, at - 0.35, 0.35, { o: 0.35, x: -12 }, { o: 1, x: 0 }, 'soft');
      A.add(r.querySelector('.hl'), at + 0.1, 0.35, { sx: 0 }, { sx: 1 }, 'back');
      A.add(s, -1, 0.01, { o: 0 }, { o: 0 });
      A.add(s, at, 0.5, { s: 2.4, o: 0, r: -60 }, { s: 1, o: 1, r: (i % 2 ? 12 : -12) }, 'back');
      A.add(blks[i], -1, 0.01, { o: 0 }, { o: 0 });
      A.add(blks[i], at + 0.05, 0.6, { y: -700, o: 1, r: (i % 2 ? 14 : -14) }, { y: 0, o: 1, r: (i % 2 ? 2 : -2) }, 'boing');
    });
    if (memo) fadeUp(A, memo, D - 2.2, 20, 0.5);
    let measured = false;
    A.fn((t) => {
      if (!measured) rows.forEach(({ r }) => { const k = r.querySelector('.k'), w = k.scrollWidth; if (w > 0) { r.querySelector('.hl').style.width = `${w + 14}px`; measured = true; } });
      let done = 0; rows.forEach((_, i) => { if (t >= t0 + i * stp) done++; });
      cnt.textContent = `${done}/${n}`;
    });
    const bottom = 250 + H, scanY = 500 + Math.max(0, bottom - 1000);
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 520, 1.05, 1, -1.5, 0), CAM(1.0, 700, 500, 1.01, 0.6, -0.6, 0), CAM(Math.max(1.1, D - 2.3), 700, 500, 1.01, 0.3, -0.3, 0), CAM(Math.max(1.2, D - 1.5), 700, scanY, 1.0, 0.3, 0, 0), CAM(D, 700, scanY, 1.0, 0, 0.4, 0)] };
  }

  // ============================== 5. compare 寡淡灰卡 vs 极繁彩卡 ==============================
  function compare(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const w = data.wrong || {}, r = data.right || {};
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const head = h('div', 'mx-head', 'left:56px;top:156px;font-size:84px;', mark(data.title));
    const L = h('div', 'mx-dull mx-cmp', 'left:60px;top:310px;width:560px;height:420px;',
      `${blank(w.label) ? '' : `<div class="lb">${esc(w.label)}</div>`}<div class="t">${esc(w.title).replace(/\n/g, '<br/>')}</div>${blank(w.desc) ? '' : `<div class="d">${esc(w.desc)}</div>`}`);
    const R = h('div', 'mx-card mx-cmp c3', `left:770px;top:300px;width:570px;height:430px;background:var(--mx-sun);overflow:hidden`,
      `<div class="mx-band" style="height:16px;background:${PAT.stripe('var(--mx-pink)', 'var(--mx-cobalt)', 8)}"></div>${blank(r.label) ? '' : `<div class="lb" style="top:34px;background:var(--mx-mint)">${esc(r.label)}</div>`}<div class="t" style="top:104px">${esc(r.title).replace(/\n/g, '<br/>')}</div>${blank(r.desc) ? '' : `<div class="d">${esc(r.desc)}</div>`}`);
    const vs = sticker('bolt', 110, 'var(--mx-tang)', 'left:640px;top:440px;');
    const xs = hideIf(h('div', 'mx-x', 'left:380px;top:420px;', esc(w.stamp || '')), blank(w.stamp));
    const rStk = scatter(el, [['star', 1270, 260, 80, 'var(--mx-pink)'], ['flower', 1250, 650, 76, 'var(--mx-violet)'], ['squig', 1000, 690, 120, 'var(--mx-mint)']]);
    const verdict = hideIf(h('div', 'mx-card mx-verdict c1', null, `${blank(data.verdictLabel) ? '' : `<b>${esc(data.verdictLabel)}</b>`}<span>${mark(data.verdict || '')}</span>`), blank(data.verdict));
    const cf = confetti(30, 1050, 500, 17);
    el.append(kick, head, L, R, vs, xs, verdict, cf.el);
    rStk.forEach((s) => el.appendChild(s));
    A.add(kick, 0.1, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    fadeUp(A, head, 0.2);
    A.add(L, 0.45, 0.6, { y: 30, o: 0 }, { y: 0, o: 1 }, 'soft');
    const tX = Math.min(D * 0.24, 1.6);
    A.add(xs, tX, 0.4, { s: 2, o: 0, r: -16 }, { s: 1, o: 1, r: -6 }, 'back');
    pop(A, vs, tX + 0.2, 8);
    const tR = Math.min(D * 0.42, tX + 1.1);
    A.add(R, tR, 0.8, { s: 0.3, r: 12, o: 0 }, { s: 1, r: 1.5, o: 1 }, 'boing');
    rStk.forEach((s, i) => pop(A, s, tR + 0.3 + i * 0.12, (i % 2 ? 1 : -1) * 12));
    wobble(A, [vs, ...rStk], 4);
    fadeUp(A, verdict, Math.min(D - 1.6, tR + 1.4), 40, 0.6);
    A.fn((t) => cf.update(t, tR + 0.15));
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 530, 1.1, 0.8, -1.8, 0), CAM(1.1, 700, 505, 1.0, 0.4, -0.7, 0), CAM(D, 704, 508, 1.02, 0.3, 0.8, 0)] };
  }

  // ============================== 6. showcase 条纹画框屏 / 棋盘展台 ==============================
  const DEVICE_SVG = `<svg viewBox="0 0 400 300"><rect x="40" y="86" width="320" height="174" rx="30" fill="#3DD6B0" stroke="#161320" stroke-width="10"/><rect x="80" y="56" width="90" height="34" rx="12" fill="#FF4F8B" stroke="#161320" stroke-width="8"/><circle cx="200" cy="173" r="62" fill="#FFC93C" stroke="#161320" stroke-width="10"/><circle cx="200" cy="173" r="28" fill="#161320"/><circle cx="312" cy="118" r="12" fill="#FF7A2F" stroke="#161320" stroke-width="6"/></svg>`;
  function showcase(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const kind = data.kind || 'code';
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const head = h('div', 'mx-head', 'left:56px;top:150px;font-size:76px;', mark(data.title));
    const fr = h('div', 'mx-frame');
    const light = kind === 'doc';
    const scr = h('div', `scr${light ? ' light' : ''}`);
    fr.appendChild(scr);
    if (!blank(data.file)) scr.appendChild(h('div', 'mx-file', null, `${esc(data.file)}`));
    let codeEl = null, media = null, prod = null;
    const lines = data.lines || [];
    if (kind === 'product') {
      prod = h('div', 'mx-prod');
      const ped = h('div', 'ped', null, '<div class="top"></div>');
      const pic = h('div', 'pic'); if (data.src) { const im = h('img'); im.src = data.src; pic.appendChild(im); } else pic.innerHTML = DEVICE_SVG;
      ped.appendChild(pic);
      const info = h('div', 'info', null, `<div class="nm">${esc(data.name || '')}</div>${data.tagline ? `<div class="tg">${esc(data.tagline)}</div>` : ''}`);
      const specs = h('div', 'specs'); prod.rows = (data.specs || []).slice(0, 6).map((sp) => { const r = h('div', 'row', null, `<span class="k">${esc(sp.k)}</span><span class="v">${esc(sp.v)}</span>`); specs.appendChild(r); return r; });
      info.appendChild(specs); prod.append(ped, info); prod.pic = pic;
      prod.price = data.price ? seal(data.price, data.priceSmall || '', 150, 'var(--mx-pink)', 'right:20px;bottom:20px;') : null;
      if (prod.price) prod.appendChild(prod.price);
      scr.appendChild(prod);
    }
    else if (kind === 'image' && data.src) { media = h('img', 'mx-media'); media.src = data.src; scr.appendChild(media); }
    else if (kind === 'video' && data.src) { media = h('video', 'mx-media'); media.src = data.src; media.muted = true; media.loop = true; media.playsInline = true; media.preload = 'auto'; scr.appendChild(media); }
    else { codeEl = h('div', 'mx-code'); scr.appendChild(codeEl); }
    const notes = (data.notes || []).filter((nt) => nt && !blank(nt.text)).slice(0, 3).map((nt, i) => {
      const px = 92 + 1160 * (((nt.at && nt.at[0]) || 60) / 100), py = 294 + 580 * (((nt.at && nt.at[1]) || 30 + i * 20) / 100);
      return h('div', 'mx-callout', `left:${px.toFixed(0)}px;top:${(py - 24).toFixed(0)}px;`, `<div class="dt"></div><div class="ln"></div><span>${esc(nt.text)}</span>`);
    });
    el.append(kick, head, fr, ...notes);
    const stk = scatter(el, [['star', 1250, 200, 76, 'var(--mx-sun)'], ['heart', 30, 860, 64, 'var(--mx-pink)'], ['spiral', 1180, 860, 70, 'var(--mx-mint)']]);
    A.add(kick, 0.1, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    fadeUp(A, head, 0.2);
    A.add(fr, 0.3, 0.9, { y: 160, r: 3, o: 0 }, { y: 0, r: 0, o: 1 }, 'boing');
    stk.forEach((s, i) => pop(A, s, 0.9 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 5);
    const tType0 = 1.2, tType1 = Math.max(tType0 + 0.6, D * 0.45);
    const total = lines.reduce((a, l) => a + String(l.t != null ? l.t : l).length, 0);
    const tN0 = tType1 + 0.2, nStep = notes.length ? Math.max(0.4, (D - 0.9 - tN0) / notes.length) : 0;
    notes.forEach((p, i) => A.add(p, tN0 + i * nStep, 0.6, { s: 0.2, o: 0, r: -10 }, { s: 1, o: 1, r: [-2, 2, -1][i] }, 'boing'));
    if (prod) {
      prod.rows.forEach((r, i) => A.add(r, 1.3 + i * 0.28, 0.45, { x: 60, o: 0 }, { x: 0, o: 1 }, 'back'));
      A.add(prod.pic, 1.1, 0.8, { y: -140, o: 0 }, { y: 0, o: 1 }, 'boing');
      if (prod.price) pop(A, prod.price, Math.min(D - 1.2, 1.5 + prod.rows.length * 0.28 + 0.3), -8);
    }
    A.fn((t) => {
      fr.style.backgroundPosition = `${(t * 30).toFixed(0)}px 0`;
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
    });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t), media,
      cams: [CAM(0, 700, 570, 0.96, 1, -1.2, 0), CAM(1.3, 700, 525, 1.0, 0.6, -0.8, 0), CAM(D, 712, 535, 1.04, 0.5, 0.8, 0)] };
  }

  // ============================== 7. quote 三层彩色投影金句卡 + 棋盘底边 + 贴纸 ==============================
  function quote(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const el = h('div', 'mx-screen-wrap', 'position:absolute;inset:0;pointer-events:none;');
    const right = data.pos === 'right';
    const card = h('div', 'mx-q', right ? 'right:90px;' : 'left:70px;',
      `${blank(data.kicker) ? '' : `<div class="k">${esc(data.kicker)}</div>`}<div class="t">${mark(data.text)}</div>${blank(data.by) ? '' : `<div class="by">${esc(data.by)}</div>`}<div class="strip"></div>`);
    const st = seal(data.stamp || '', data.stampSmall || '', 180, 'var(--mx-pink)', `${right ? 'right:110px;' : 'left:560px;'}top:${data.stampTop || 680}px;`);
    el.append(card, st);
    const stk = [['star', right ? 1700 : 120, 90, 80, 'var(--mx-sun)'], ['bolt', right ? 1180 : 690, 140, 70, 'var(--mx-tang)'], ['flower', right ? 1650 : 520, 880, 76, 'var(--mx-mint)']]
      .map(([k, x, y, s, c]) => { const e = sticker(k, s, c, `left:${x}px;top:${y}px;`); el.appendChild(e); return e; });
    A.add(card, 0.3, 0.9, { y: 120, r: right ? 6 : -6, s: 0.8, o: 0 }, { y: 0, r: right ? 1 : -1, s: 1, o: 1 }, 'boing');
    stk.forEach((s, i) => pop(A, s, 0.7 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 6);
    pop(A, st, Math.min(D - 1.0, D * 0.42), right ? 8 : -8);
    return { el, layer: 'screen', avatar: 'full', update: (t) => A.update(t), cams: [CAM(0), CAM(D)] };
  }

  // ============================== 8. outro 撞色行动卡 + 图案头关注卡 ==============================
  function outro(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const head = h('div', 'mx-head', 'left:56px;top:150px;font-size:84px;', mark(data.title));
    const acts = (data.actions || []).slice(0, 3).map((a, i) => h('div', `mx-card mx-act c${i + 1}`, `top:${280 + i * 176}px;`,
      `<div class="no" style="background:${C[[0, 3, 1][i]]}">${i + 1}</div>${blank(a.tag) ? '' : `<div class="tg">${esc(a.tag)}</div>`}<div class="t">${esc(a.title)}</div>${blank(a.desc) ? '' : `<div class="d">${esc(a.desc)}</div>`}`));
    const c = data.cta || {};
    const noCta = blank(c.kicker) && blank(c.title) && blank(c.repo) && !(c.buttons || []).some((b) => !blank(b));
    const cta = hideIf(h('div', 'mx-card mx-cta c3', null,
      `<div class="hd" style="background:${PAT.check('var(--mx-ink)', 'var(--mx-pink)', 34)}"></div>${blank(c.kicker) ? '' : `<div class="k">${esc(c.kicker)}</div>`}<div class="t">${esc(c.title || '')}</div>${blank(c.repo) ? '' : `<div class="repo">${esc(c.repo)}</div>`}${(c.buttons || []).some((b) => !blank(b)) ? `<div class="btns">${(c.buttons || []).filter((b) => !blank(b)).slice(0, 3).map((b) => `<span>${esc(b)}</span>`).join('')}</div>` : ''}`), noCta);
    const M = medal(150, '', 'left:450px;top:20px;'); cta.appendChild(M);
    const go = seal(c.stamp || '', c.stampSmall || '', 160, 'var(--mx-sun)', 'left:1220px;top:790px;');
    const cf = confetti(34, 1010, 520, 29);
    el.append(kick, head, ...acts, cta, go, cf.el);
    const stk = scatter(el, [['star', 600, 130, 70, 'var(--mx-sun)'], ['heart', 1260, 160, 64, 'var(--mx-pink)']]);
    A.add(kick, 0.1, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    fadeUp(A, head, 0.2);
    const t0 = 0.6, stp = Math.min(0.5, (D * 0.3) / Math.max(1, acts.length));
    acts.forEach((a, i) => A.add(a, t0 + i * stp, 0.7, { x: -160, r: -8, o: 0 }, { x: 0, r: [-1, 1, -0.6][i], o: 1 }, 'boing'));
    const tC = t0 + acts.length * stp;
    A.add(cta, tC, 0.9, { y: 200, r: 8, o: 0 }, { y: 0, r: 1, o: 1 }, 'boing');
    stk.forEach((s, i) => pop(A, s, 0.8 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 7);
    const btns = Array.from(cta.querySelectorAll('.btns span'));
    const tP = tC + 1.4, tGo = Math.min(D - 0.9, tP + btns.length * 0.35 + 0.2);
    A.fn((t) => {
      M.querySelector('.pt').style.transform = `rotate(${(t * 30).toFixed(1)}deg)`;
      btns.forEach((b, i) => {
        const p = clamp01((t - (tP + i * 0.35)) / 0.3), on = t >= tP + i * 0.35 + 0.1;
        const k = p <= 0 || p >= 1 ? 0 : (p < 0.4 ? p / 0.4 : 1 - (p - 0.4) / 0.6);
        b.style.transform = `translate(${(5 * k).toFixed(1)}px,${(5 * k).toFixed(1)}px)`;
        b.style.boxShadow = k > 0 ? 'none' : '5px 5px 0 var(--mx-ink)';
        b.style.background = on ? C[[0, 1, 3][i % 3]] : 'var(--mx-cream)';
      });
      cf.update(t, tGo);
    });
    pop(A, go, tGo, -10);
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 530, 1.06, 0.8, -1.8, 0), CAM(1.3, 700, 505, 1.0, 0.4, -0.6, 0), CAM(D, 700, 500, 0.99, 0, 0.6, 0)] };
  }

  // ============================== 9. timeline 多图案分段丝带 ==============================
  function timeline(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const nodes = (data.nodes || []).slice(0, 8); const n = Math.max(1, nodes.length);
    const NWD = 250, SP = n <= 5 ? Math.min(330, (1280 - NWD) / Math.max(1, n - 1)) : 300;
    const W = n <= 5 ? 1400 : 60 + (n - 1) * SP + NWD + 60, now = data.now != null ? data.now : n - 1;
    const el = h('div', 'mx-zone', `width:${W}px;`);
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const head = h('div', 'mx-head', 'left:56px;top:156px;font-size:84px;', mark(data.title));
    const Y = 560, x0 = 60 + 22, segs = [];
    el.append(kick, head);
    for (let i = 0; i < n - 1; i++) {
      const s = h('div', null, `position:absolute;left:${x0 + i * SP}px;top:${Y - 16}px;width:${SP}px;height:32px;border:5px solid var(--mx-ink);box-sizing:border-box;border-radius:10px;background:${PATS[i % PATS.length]};transform-origin:left center;z-index:1`);
      el.appendChild(s); segs.push(s);
    }
    const t0 = 1.0, tEnd = Math.max(t0 + 0.5, D - 3.2), stp = n > 1 ? (tEnd - t0) / (n - 1) : 0;
    const parts = nodes.map((nd, i) => {
      const x = 60 + i * SP, up = i % 2 === 0, at = t0 + i * stp, isNow = i === now;
      const dot = h('div', 'mx-tl-dot', `left:${x}px;top:${Y - 22}px;background:${isNow ? 'var(--mx-pink)' : C[(i + 1) % 6]};`);
      const card = h('div', `mx-card mx-tl-node c${i % 3 + 1}${isNow ? ' now' : ''}`, `left:${x}px;top:${up ? 300 : 640}px;`,
        `<div class="tm">${esc(nd.time || '')}</div><div class="t">${esc(nd.title || '')}</div><div class="d">${esc(nd.desc || '')}</div>`);
      el.append(card, dot);
      A.add(dot, at - 0.1, 0.6, { s: 0, o: 0 }, { s: 1, o: 1 }, 'boing');
      A.add(card, at + 0.05, 0.7, { y: up ? -90 : 90, r: up ? -8 : 8, o: 0 }, { y: 0, r: up ? -1 : 1, o: 1 }, 'boing');
      if (segs[i]) A.add(segs[i], at, Math.max(0.3, stp), { sx: 0 }, { sx: 1 }, 'out');
      return { x, up, at };
    });
    if (parts[now] && data.nowLabel) {
      const p = parts[now];
      const ns = seal(data.nowLabel, data.nowSmall || '', 150, 'var(--mx-mint)', `left:${Math.min(W - 200, p.x + 170)}px;top:${p.up ? 600 : 400}px;`);
      el.appendChild(ns); pop(A, ns, Math.min(D - 0.9, p.at + 0.7), -8);
    }
    const stk = scatter(el, [['star', Math.min(W - 160, 1250), 170, 64, 'var(--mx-sun)'], ['squig', 900, 200, 120, 'var(--mx-pink)']]);
    stk.forEach((s, i) => pop(A, s, 0.6 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 8);
    A.add(kick, 0.1, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    fadeUp(A, head, 0.2);
    const endX = W - 700;
    return { el, w: W, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 530, 1.08, 1, -2, -0.3), CAM(0.9, 700, 508, 1.0, 0.6, -0.8, 0), CAM(Math.max(1.0, tEnd + 0.3), endX, 508, 1.0, 0.3, 0.8, 0), CAM(D, endX + 8, 505, 1.02, 0.2, 0.8, 0.2)] };
  }

  // ============================== 10. diagram 图案胶囊节点 + 粗墨连线 + 彩色光点 ==============================
  const bez = (p0, c1, c2, p1, u) => { const m = 1 - u; return { x: m * m * m * p0.x + 3 * m * m * u * c1.x + 3 * m * u * u * c2.x + u * u * u * p1.x, y: m * m * m * p0.y + 3 * m * m * u * c1.y + 3 * m * u * u * c2.y + u * u * u * p1.y }; };
  function linkGeom(a, b, NW, NH) {
    const ax = a.x + NW / 2, ay = a.y + NH / 2, bx = b.x + NW / 2, by = b.y + NH / 2, dx = bx - ax, dy = by - ay;
    let p0, p1, c1, c2;
    if (Math.abs(dx) * NH >= Math.abs(dy) * NW) { const sx = Math.sign(dx) || 1; p0 = { x: ax + sx * NW / 2, y: ay }; p1 = { x: bx - sx * (NW / 2 + 20), y: by }; const mx = (p0.x + p1.x) / 2; c1 = { x: mx, y: p0.y }; c2 = { x: mx, y: p1.y }; }
    else { const sy = Math.sign(dy) || 1; p0 = { x: ax, y: ay + sy * NH / 2 }; p1 = { x: bx, y: by - sy * (NH / 2 + 20) }; const my = (p0.y + p1.y) / 2; c1 = { x: p0.x, y: my }; c2 = { x: p1.x, y: my }; }
    let len = 0, prev = p0;
    for (let k = 1; k <= 24; k++) { const q = bez(p0, c1, c2, p1, k / 24); len += Math.hypot(q.x - prev.x, q.y - prev.y); prev = q; }
    return { p0, p1, c1, c2, len, mid: bez(p0, c1, c2, p1, 0.5), d: `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}` };
  }
  let DG_SEQ = 0;
  function diagram(data, ctx) {
    const D = ctx.dur, A = new Animator();
    const nodes = (data.nodes || []).slice(0, 8), links = (data.links || []).slice(0, 12);
    const L = 60, T = 290, AW = 1280, AH = 610, NW = 280, NH = 118;
    const el = h('div', 'mx-zone');
    const kick = kicker(data.kicker, 'left:60px;top:100px;');
    const head = h('div', 'mx-head', 'left:56px;top:156px;font-size:84px;', mark(data.title));
    el.append(kick, head);
    const pos = {}, appear = {};
    const stp = Math.min(0.45, (D * 0.38) / Math.max(1, nodes.length));
    const nodeEls = nodes.map((nd, i) => {
      const at = nd.at || [0, 0], x = L + (AW - NW) * clamp01(at[0] / 100), y = T + (AH - NH) * clamp01(at[1] / 100);
      pos[nd.id] = { x, y }; appear[nd.id] = 0.6 + i * stp;
      const e = h('div', `mx-card mx-dg-node c${i % 3 + 1}`, `left:${x}px;top:${y}px;`, `<div class="ic" style="background:${PATS[i % PATS.length]}"></div><div class="l">${esc(nd.label || nd.id)}</div><div class="s">${esc(nd.sub || '')}</div>`);
      el.appendChild(e);
      A.add(e, -1, 0.01, { o: 0 }, { o: 0 });
      A.add(e, appear[nd.id], 0.7, { s: 0.3, r: -10, o: 0 }, { s: 1, r: 0, o: 1 }, 'boing');
      return e;
    });
    const mid = `mxdg${++DG_SEQ}`;
    const geo = links.map((lk) => (pos[lk.from] && pos[lk.to] ? linkGeom(pos[lk.from], pos[lk.to], NW, NH) : null));
    const tDraw = links.map((lk) => (pos[lk.from] && pos[lk.to] ? Math.max(appear[lk.from], appear[lk.to]) + 0.35 : 0));
    let inner = `<defs><marker id="${mid}" viewBox="0 0 12 12" refX="2" refY="6" markerWidth="22" markerHeight="22" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L12 6 L0 12Z" fill="#161320"/></marker></defs>`;
    geo.forEach((g, j) => {
      if (!g) return;
      inner += `<path class="ln" data-j="${j}" d="${g.d}" stroke="#161320" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${g.len.toFixed(1)}" stroke-dashoffset="${g.len.toFixed(1)}" marker-end="url(#${mid})"/>`;
      inner += `<path class="ln2" data-j="${j}" d="${g.d}" stroke="${['#FF4F8B', '#FFC93C', '#3DD6B0', '#8B5CF6'][j % 4]}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="${g.len.toFixed(1)}" stroke-dashoffset="${g.len.toFixed(1)}"/>`;
      inner += `<circle class="pl" data-j="${j}" r="11" fill="#FFC93C" stroke="#161320" stroke-width="4" opacity="0"/>`;
    });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'mx-dg-svg'); svg.setAttribute('width', '1400'); svg.setAttribute('height', '1100');
    svg.innerHTML = inner; el.insertBefore(svg, el.firstChild);
    const lnEls = Array.from(svg.querySelectorAll('.ln,.ln2')), plEls = Array.from(svg.querySelectorAll('.pl'));
    geo.forEach((g, j) => {
      if (!g || !links[j].label) return;
      const wrap = h('div', 'mx-dg-tagw', `left:${g.mid.x.toFixed(0)}px;top:${g.mid.y.toFixed(0)}px;`);
      const tg = h('div', 'mx-dg-tag', null, esc(links[j].label));
      wrap.appendChild(tg); el.appendChild(wrap);
      A.add(tg, tDraw[j] + 0.4, 0.5, { o: 0, s: 0.3 }, { o: 1, s: 1 }, 'boing');
    });
    const fi = nodes.findIndex((nd) => nd.id === data.focus);
    const tF = Math.max(D - 1.8, 0.6 + nodes.length * stp + 0.9);
    if (fi >= 0 && data.focusLabel) {
      const p = pos[data.focus];
      const st = seal(data.focusLabel, data.focusSmall || '', 130, 'var(--mx-pink)', `left:${Math.min(1230, p.x + 220)}px;top:${p.y - 90}px;`);
      el.appendChild(st); pop(A, st, tF + 0.25, -8);
    }
    const stk = scatter(el, [['star', 1250, 170, 60, 'var(--mx-sun)'], ['flower', 640, 300, 60, 'var(--mx-violet)']]);
    stk.forEach((s, i) => pop(A, s, 0.5 + i * 0.2, (i % 2 ? 1 : -1) * 10));
    wobble(A, stk, 9);
    A.add(kick, 0.1, 0.4, { x: -30, o: 0 }, { x: 0, o: 1 }, 'back');
    fadeUp(A, head, 0.2);
    A.fn((t) => {
      lnEls.forEach((p) => { const j = +p.dataset.j, g = geo[j]; p.setAttribute('stroke-dashoffset', (g.len * (1 - EASE.inOut(clamp01((t - tDraw[j]) / 0.5)))).toFixed(1)); });
      plEls.forEach((r) => {
        const j = +r.dataset.j, g = geo[j], live = t - tDraw[j] - 0.6;
        if (live < 0) { r.setAttribute('opacity', '0'); return; }
        const q = bez(g.p0, g.c1, g.c2, g.p1, (live * 0.5) % 1);
        r.setAttribute('opacity', '1'); r.setAttribute('cx', q.x.toFixed(1)); r.setAttribute('cy', q.y.toFixed(1));
      });
      if (fi >= 0) nodeEls[fi].classList.toggle('hot', t >= tF);
    });
    return { el, layer: 'world', avatar: 'card', update: (t) => A.update(t),
      cams: [CAM(0, 700, 560, 1.1, 1, -2, -0.3), CAM(1.3, 700, 518, 1.0, 0.6, -0.8, 0), CAM(D, 706, 515, 1.03, 0.3, 0.8, 0.2)] };
  }

  global.Maximalism = {
    version: '1.0.0',
    Animator, EASE, injectCSS, PAT, PATS, STK, starPts,
    COMPONENTS: {
      cover: { create: cover }, stat: { create: stat }, steps: { create: steps }, checklist: { create: checklist },
      compare: { create: compare }, timeline: { create: timeline }, diagram: { create: diagram },
      showcase: { create: showcase }, quote: { create: quote }, outro: { create: outro }
    }
  };
})(window);
