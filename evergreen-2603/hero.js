// 首屏：指標卡公式說明、依時間與月相變化的天空
document.addEventListener('DOMContentLoaded', () => {
  const art = document.getElementById('hero-art');
  const panel = document.getElementById('hero-info');
  const svg = document.getElementById('hero-ship');
  if (!art || !panel || !svg) return;

  // ── 指標公式（資產負債表單位：億元，2026Q3） ──
  const price = () => parseFloat(document.querySelector('.hero-kpi .ym-inline-price')?.textContent) || 247;
  const bs = '<a href="https://fubon-ebrokerdj.fbs.com.tw/z/zc/zcp/zcpa_2603.djhtm" target="_blank">富邦：資產負債表</a>';
  const INFO = {
    pb: () => ({
      title: '股價淨值比 (P/B)',
      formula: '股價 ÷ 每股淨值',
      calc: `${price().toFixed(1)} ÷ 281.15 ＝ ${(price() / 281.15).toFixed(2)} 倍`,
      notes: ['每股淨值 281.15 元 ≈ 歸屬母公司權益 6,086.94 億 ÷ 21.65 億股。', '近 47 個月：最低 0.36、P25 0.695、中位數 0.78、P75 0.865、最高 1.05 倍。', '景氣循環股的獲利起伏大，用淨值比較不容易看錯 (Damodaran, 2012)。'],
      src: '<a href="https://histock.tw/stock/2603/%E6%AF%8F%E8%82%A1%E6%B7%A8%E5%80%BC" target="_blank">HiStock：每股淨值</a>'
    }),
    pe: () => ({
      title: '本益比 (P/E)',
      formula: '股價 ÷ 近四季 EPS',
      calc: `${price().toFixed(1)} ÷ 36.72 ＝ ${(price() / 36.72).toFixed(1)} 倍`,
      notes: ['四季 EPS：25Q4 3.94＋26Q1 3.84＋26Q2 7.41＋26Q3 21.53＝36.72 元。', '其中第三季旺季就占約 59%；EPS 回到 2023 年的 16.70 元時，本益比會是 14.8 倍。'],
      src: '<a href="https://fubon-ebrokerdj.fbs.com.tw/z/zc/zcq/zcq_2603.djhtm" target="_blank">富邦：季損益表</a>'
    }),
    debt: () => ({
      title: '負債比',
      formula: '負債總額 ÷ 資產總額',
      calc: '3,845.13 億 ÷ 10,159.24 億 ＝ 37.85%',
      notes: ['2024 年底 34.10%、2025 年底 34.45%，在上升。', '負債比是預警財務困境的常用變數 (Altman, 1968)；Piotroski (2000) 看「是否下降」。'],
      src: bs
    }),
    current: () => ({
      title: '流動比率',
      formula: '流動資產 ÷ 流動負債',
      calc: '3,068.74 億 ÷ 1,569.96 億 ＝ 195.5%',
      notes: ['Graham 的標準：防禦型 ≥ 200%、積極型 ≥ 150%；長榮介於兩者之間。', '2025 年底曾降到 159.7%。'],
      src: bs
    }),
    supply: () => ({
      title: '2026 運力增幅 vs 需求',
      formula: '供給（運力）成長率 − 需求（貨量）成長率',
      calc: '3.8% − 2.5% ＝ 1.3 個百分點的缺口',
      notes: ['這是長榮 2025 年報引用 IMF 與 Alphaliner 的 2026 年預估，不是已發生的數字。', '年報同時指出碼頭延誤、紅海繞航與好望角改道使有效運力受壓縮。', '長榮自己的雙能源新船到 2027 年累積 33 艘，總艙位預計比 2026 年底多約 16%（簡報，本站自算）。'],
      src: '<a href="https://www.evergreen-marine.com/doc/financial/pdf/zh-tw/annualReports/2025AR.pdf" target="_blank">長榮 2025 年報</a>'
    })
  };

  let timer;
  const show = key => {
    clearTimeout(timer);
    const d = INFO[key]();
    panel.innerHTML = `<h3>${d.title}</h3><p class="f">公式：${d.formula}</p><p class="c">${d.calc}</p><ul>${d.notes.map(n => `<li>${n}</li>`).join('')}</ul><p class="s">來源：${d.src}</p>`;
    art.classList.add('showing');
  };
  const hideNow = () => { art.classList.remove('showing'); };
  // 稍微延遲，讓滑鼠能移到說明框點來源連結
  const hide = () => { clearTimeout(timer); timer = setTimeout(hideNow, 250); };

  document.querySelectorAll('.hero-kpi[data-info]').forEach(card => {
    const key = card.dataset.info;
    card.addEventListener('mouseenter', () => show(key));
    card.addEventListener('mouseleave', hide);
    card.addEventListener('focus', () => show(key));
    card.addEventListener('blur', hide);
    card.addEventListener('click', () => show(key));
  });
  panel.addEventListener('mouseenter', () => clearTimeout(timer));
  panel.addEventListener('mouseleave', hide);

  // ── 天空：依基隆港的實際日月位置（時間一律用台灣時間） ──
  // 天文算式參考 SunCalc（V. Agafonkin, BSD 授權）的低精度公式
  const LAT = 25.13, LON = 121.74;
  const RAD = Math.PI / 180, E = RAD * 23.4397;
  const days = t => t / 86400000 - 0.5 + 2440588 - 2451545;
  const ra = (l, b) => Math.atan2(Math.sin(l) * Math.cos(E) - Math.tan(b) * Math.sin(E), Math.cos(l));
  const dec = (l, b) => Math.asin(Math.sin(b) * Math.cos(E) + Math.cos(b) * Math.sin(E) * Math.sin(l));
  const sunEq = d => {
    const M = RAD * (357.5291 + 0.98560028 * d);
    const L = M + RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + RAD * 102.9372 + Math.PI;
    return { ra: ra(L, 0), dec: dec(L, 0) };
  };
  const moonEq = d => {
    const L = RAD * (218.316 + 13.176396 * d), M = RAD * (134.963 + 13.064993 * d), F = RAD * (93.272 + 13.22935 * d);
    const l = L + RAD * 6.289 * Math.sin(M), b = RAD * 5.128 * Math.sin(F);
    return { ra: ra(l, b), dec: dec(l, b), dist: 385001 - 20905 * Math.cos(M) };
  };
  // 回傳高度角與方位角（方位以正南為 0、向西為正），單位：度
  const position = (t, eq) => {
    const d = days(t), c = eq(d), phi = RAD * LAT;
    const H = RAD * (280.16 + 360.9856235 * d) + RAD * LON - c.ra;
    return {
      alt: Math.asin(Math.sin(phi) * Math.sin(c.dec) + Math.cos(phi) * Math.cos(c.dec) * Math.cos(H)) / RAD,
      az: Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(c.dec) * Math.cos(phi)) / RAD
    };
  };
  const moonPhase = t => {
    const d = days(t), s = sunEq(d), m = moonEq(d), sdist = 149598000;
    const phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
    const inc = Math.atan2(sdist * Math.sin(phi), m.dist - sdist * Math.cos(phi));
    const angle = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
    return 0.5 + 0.5 * inc * (angle < 0 ? -1 : 1) / Math.PI;
  };
  const TW = 8 * 3600000;
  const hhmm = t => new Date(t + TW).toISOString().slice(11, 16);
  // 台灣當天 00:00–24:00 的升起與落下時間；有些日子沒有月出或月落
  const riseSet = (now, eq, h0) => {
    const start = Math.floor((now + TW) / 86400000) * 86400000 - TW, step = 600000;
    let rise = null, set = null, prev = position(start, eq).alt - h0;
    for (let t = start + step; t <= start + 86400000; t += step) {
      const cur = position(t, eq).alt - h0;
      if (prev < 0 && cur >= 0) rise = t - step + step * (-prev / (cur - prev));
      if (prev >= 0 && cur < 0) set = t - step + step * (prev / (prev - cur));
      prev = cur;
    }
    return { rise: rise === null ? '無' : hhmm(rise), set: set === null ? '無' : hhmm(set) };
  };

  // 新月、弦月、滿月只在前後約一天內使用，其餘依區間命名
  const moonName = p => {
    const near = x => Math.abs(p - x) <= 0.034;
    if (near(0) || near(1)) return '新月';
    if (near(0.25)) return '上弦月';
    if (near(0.5)) return '滿月';
    if (near(0.75)) return '下弦月';
    return p < 0.25 ? '眉月' : p < 0.5 ? '盈凸月' : p < 0.75 ? '虧凸月' : '殘月';
  };
  const moonShape = (p, cx, cy, r, opacity = 1) => {
    const rx = (r * Math.abs(Math.cos(2 * Math.PI * p))).toFixed(2);
    const outer = p < 0.5 ? 1 : 0;                       // 盈：右側亮；虧：左側亮
    const inner = p < 0.5 ? (p < 0.25 ? 0 : 1) : (p < 0.75 ? 0 : 1);
    return `<g opacity="${opacity}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#24455a" opacity=".45"/>` +
      `<path d="M${cx} ${cy - r} A${r} ${r} 0 0 ${outer} ${cx} ${cy + r} A${rx} ${r} 0 0 ${inner} ${cx} ${cy - r}Z" fill="#f4e3c1"/></g>`;
  };

  const SKY = {
    深夜: ['#02080f', '#0b2c45', '#0a3248', '#030c13', 1],
    清晨: ['#2b3a67', '#f2a37b', '#2a5a75', '#0a2536', 0.2],
    白天: ['#4aa3df', '#bfe4f7', '#1f7ea8', '#0a4462', 0],
    中午: ['#1e86d6', '#9fd8fb', '#1b86b5', '#094a6b', 0],
    下午: ['#3f8fc9', '#f6dca6', '#1c739a', '#093e59', 0],
    傍晚: ['#3b2f63', '#ff8a5b', '#3c5070', '#141f36', 0.2],
    晚上: ['#05131c', '#14506e', '#0c3c55', '#041018', 0.8]
  };
  const phaseName = (alt, h) => {
    if (alt < -12) return h >= 17 ? '晚上' : '深夜';
    if (alt < 10) return h < 12 ? '清晨' : '傍晚';
    return h < 11 ? '白天' : h < 14 ? '中午' : '下午';
  };
  // 面向南方看：左東、右西；地平線在 y=240
  const place = q => ({ x: 260 + 220 * Math.sin(q.az * RAD), y: 240 - Math.max(0, q.alt) / 90 * 205 });
  const compass = az => ['南', '西南', '西', '西北', '北', '東北', '東', '東南'][Math.round((az + 360) / 45) % 8];

  const paint = (now = new Date()) => {
    const t = now.getTime(), tw = new Date(t + TW);
    const sun = position(t, sunEq), moon = position(t, moonEq), p = moonPhase(t);
    const name = phaseName(sun.alt, tw.getUTCHours());
    const [top, horizon, sea, deep, stars] = SKY[name];
    const stop = (id, x, y) => {
      const s = svg.querySelectorAll(`#${id} stop`);
      s[0].setAttribute('stop-color', x); s[1].setAttribute('stop-color', y);
    };
    stop('sky', top, horizon);
    stop('sea', sea, deep);
    svg.querySelector('#sky-stars').setAttribute('opacity', stars);
    let html = '';
    if (sun.alt > -0.833) {
      const s = place(sun), c = sun.alt < 10 ? '#ff8a50' : '#fff1a8';
      html += `<circle cx="${s.x}" cy="${s.y}" r="38" fill="${c}" opacity=".25"/><circle cx="${s.x}" cy="${s.y}" r="22" fill="${c}"/>`;
    }
    const moonUp = moon.alt > 0.133;
    if (moonUp) {
      const m = place(moon);
      html += moonShape(p, m.x, m.y, 24, sun.alt > 0 ? 0.6 : 1);
    }
    html += moonShape(p, 492, 354, 13); // 右下角固定標示今日月相
    svg.querySelector('#sky-body').innerHTML = html;
    const date = `${tw.getUTCMonth() + 1}/${tw.getUTCDate()}`;
    const mr = riseSet(t, moonEq, 0.133);
    const where = moonUp ? `${compass(moon.az)}方、高度 ${Math.round(moon.alt)}°` : '在地平線下';
    const line1 = `月亮${where}｜月出 ${mr.rise}　月落 ${mr.set}`;
    const line2 = `基隆 ${date} ${hhmm(t)} ${name}｜月相：${moonName(p)}`;
    svg.querySelector('#sky-moon').textContent = line1;
    svg.querySelector('#sky-label').textContent = line2;
    svg.setAttribute('aria-label', `海上航行的長榮貨櫃輪，${line2}，${line1}`);
  };
  paint();
  setInterval(paint, 60000);
  window.paintSky = paint; // 方便測試其他時間
});

// 手機版面：頁首只固定分頁列；寬表格改成上下排列
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('header'), nav = header?.querySelector('nav');
  const stick = () => { if (nav) header.style.top = window.innerWidth < 640 ? `-${nav.offsetTop}px` : ''; };
  stick();
  addEventListener('resize', stick);
  addEventListener('load', stick);

  const label = table => {
    const heads = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
    table.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { td.dataset.l = heads[i] || ''; }));
    table.classList.add('stack');
  };
  document.querySelectorAll('#tab-persona table, #tab-action table').forEach(table => {
    if (table.closest('#patrol-box, #gates-rules-box')) return;
    label(table);
    new MutationObserver(() => label(table)).observe(table, { childList: true });
  });

  // 手機點指標卡後，把說明捲進畫面
  document.querySelectorAll('.hero-kpi[data-info]').forEach(card => card.addEventListener('click', () => {
    if (window.innerWidth < 1024) document.getElementById('hero-info').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }));
});
