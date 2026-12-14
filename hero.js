// 首屏：指標卡公式說明、依時間與月相變化的天空
document.addEventListener('DOMContentLoaded', () => {
  const art = document.getElementById('hero-art');
  const panel = document.getElementById('hero-info');
  const svg = document.getElementById('hero-ship');
  if (!art || !panel || !svg) return;

  // ── 指標公式（資產負債表單位：億元，2026Q3） ──
  const price = () => parseFloat(document.querySelector('.hero-kpi .ym-inline-price')?.textContent) || 57;
  const bs = '<a href="https://fubon-ebrokerdj.fbs.com.tw/z/zc/zcp/zcpa/zcpa_2609.djhtm" target="_blank">富邦：資產負債表（季表）</a>';
  const INFO = {
    pb: () => ({
      title: '股價淨值比 (P/B)',
      formula: '股價 ÷ 每股淨值',
      calc: `${price().toFixed(1)} ÷ 99.05 ＝ ${(price() / 99.05).toFixed(2)} 倍`,
      notes: ['每股淨值 99.05 元 ≈ 歸屬母公司權益 3,459 億 ÷ 34.92 億股。', '低於 1 倍代表市價低於帳面價值。近 47 個月中位數 0.64 倍、第 25 百分位 0.565 倍。', '景氣循環股的獲利起伏大，用淨值比較不容易看錯 (Damodaran, 2012)。'],
      src: bs
    }),
    pe: () => ({
      title: '本益比 (P/E)',
      formula: '股價 ÷ 近四季 EPS',
      calc: `${price().toFixed(1)} ÷ 8.03 ＝ ${(price() / 8.03).toFixed(1)} 倍`,
      notes: ['四季 EPS：25Q4 0.65＋26Q1 0.41＋26Q2 1.64＋26Q3 5.32＝8.02 元（與本頁 8.03 的差異為四捨五入）。', '其中第三季旺季就占約三分之二，運價下跌時本益比會快速升高。', '近五年本益比落在 0.95–38.1 倍，只看本益比容易誤判。'],
      src: '<a href="https://www.wantgoo.com/stock/2609/financial-statements/eps" target="_blank">玩股網：每股盈餘</a>'
    }),
    debt: () => ({
      title: '負債比',
      formula: '負債總額 ÷ 資產總額',
      calc: '1,296.7 億 ÷ 4,764.3 億 ＝ 27.2%',
      notes: ['每 100 元資產中約 27 元來自借款與其他負債。', '2023 年起由 29.3% 緩降。負債比是預警財務困境的常用變數 (Altman, 1968)。'],
      src: bs
    }),
    current: () => ({
      title: '流動比率',
      formula: '流動資產 ÷ 流動負債',
      calc: '2,288.2 億 ÷ 484.3 億 ＝ 472%',
      notes: ['一年內可變現的資產是一年內到期負債的 4.7 倍。', 'Graham 的標準：防禦型 ≥ 200%、積極型 ≥ 150%。'],
      src: bs
    }),
    supply: () => ({
      title: '2027 運力增幅 vs 需求',
      formula: '供給（運力）成長率 − 需求（貨量）成長率',
      calc: '約 9% − 6.3% ≈ 2.7 個百分點的缺口',
      notes: ['這是 12/11 法說會的預估值，不是已發生的數字。', '船增加得比貨快，運價有下跌壓力；蘇伊士復航會再釋出運力。', '高運價引來造船、之後壓低報酬，是航運典型循環 (Greenwood & Hanson, 2015)。'],
      src: '<a href="https://wantrich.chinatimes.com/news/20261211900389-420101" target="_blank">旺得富 12/11：法說會 2027 展望</a>'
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

  // ── 天空：依瀏覽者的當地時間 ──
  const PHASES = [
    // 起始小時, 名稱, 天頂, 地平線, 海面, 深海, 星星, 太陽/月亮
    [0, '深夜', '#02080f', '#0b2c45', '#0a3248', '#030c13', 1, 'moon'],
    [5, '清晨', '#2b3a67', '#f2a37b', '#2a5a75', '#0a2536', 0.3, 'sun'],
    [7, '白天', '#4aa3df', '#bfe4f7', '#1f7ea8', '#0a4462', 0, 'sun'],
    [11, '中午', '#1e86d6', '#9fd8fb', '#1b86b5', '#094a6b', 0, 'sun'],
    [14, '下午', '#3f8fc9', '#f6dca6', '#1c739a', '#093e59', 0, 'sun'],
    [17, '傍晚', '#3b2f63', '#ff8a5b', '#3c5070', '#141f36', 0.2, 'sun'],
    [19, '晚上', '#05131c', '#14506e', '#0c3c55', '#041018', 0.8, 'moon'],
    [23, '深夜', '#02080f', '#0b2c45', '#0a3248', '#030c13', 1, 'moon']
  ];
  const SUN_POS = { '清晨': [70, 190, '#ffd2a1'], '白天': [130, 90, '#fff1a8'], '中午': [260, 58, '#fffbe0'], '下午': [420, 90, '#ffe08a'], '傍晚': [455, 190, '#ff7a4d'] };

  // 月相：以 2000-01-06 18:14 UTC 新月起算的朔望月近似，誤差約一天
  const SYNODIC = 29.530588853;
  const moonPhase = date => {
    const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
    return (((days / SYNODIC) % 1) + 1) % 1;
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
  const moonShape = (p, cx, cy, r) => {
    const rx = (r * Math.abs(Math.cos(2 * Math.PI * p))).toFixed(2);
    const outer = p < 0.5 ? 1 : 0;                       // 盈：右側亮；虧：左側亮
    const inner = p < 0.5 ? (p < 0.25 ? 0 : 1) : (p < 0.75 ? 0 : 1);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#24455a" opacity=".55"/>` +
      `<path d="M${cx} ${cy - r} A${r} ${r} 0 0 ${outer} ${cx} ${cy + r} A${rx} ${r} 0 0 ${inner} ${cx} ${cy - r}Z" fill="#f4e3c1"/>`;
  };

  const paint = (now = new Date()) => {
    const h = now.getHours();
    const [, name, top, horizon, sea, deep, stars, body] = [...PHASES].reverse().find(p => h >= p[0]);
    const stop = (id, a, b) => {
      const s = svg.querySelectorAll(`#${id} stop`);
      s[0].setAttribute('stop-color', a); s[1].setAttribute('stop-color', b);
    };
    stop('sky', top, horizon);
    stop('sea', sea, deep);
    svg.querySelector('#sky-stars').setAttribute('opacity', stars);
    const p = moonPhase(now);
    let html;
    if (body === 'sun') {
      const [x, y, c] = SUN_POS[name];
      html = `<circle cx="${x}" cy="${y}" r="42" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="24" fill="${c}"/>` + moonShape(p, 492, 354, 13); // 白天在右下角標示今日月相
    } else {
      html = moonShape(p, 430, 70, 26);
    }
    svg.querySelector('#sky-body').innerHTML = html;
    const label = `${now.getMonth() + 1}/${now.getDate()} ${name}｜月相：${moonName(p)}`;
    svg.querySelector('#sky-label').textContent = label;
    svg.setAttribute('aria-label', `海上航行的陽明貨櫃輪，${label}`);
  };
  paint();
  setInterval(paint, 60000);
  window.paintSky = paint; // 方便測試其他時間
});
