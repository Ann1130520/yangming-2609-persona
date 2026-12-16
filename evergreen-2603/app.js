document.addEventListener('DOMContentLoaded', () => {
  // ── 分頁 ──
  const tabs = document.querySelectorAll('.nav-tab');
  const panels = document.querySelectorAll('.tab-panel');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-tab');
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    panels.forEach(p => p.classList.toggle('hidden', p.id !== `tab-${target}`));
    window.scrollTo(0, 0);
  }));
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
    const t = document.querySelector(`.nav-tab[data-tab="${b.dataset.goto}"]`); if (t) t.click();
  }));

  function drawBars(id, rows, max, unit, defaultColor) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = rows.map(([label, val, color]) => {
      const pct = Math.min(100, Math.max(0, Math.abs(val) / max * 100));
      const barCol = color || defaultColor || '#4e6e81';
      return `<div class="grid grid-cols-12 items-center gap-2 text-xs">
        <span class="col-span-4 text-slate-300 font-medium truncate">${label}</span>
        <div class="col-span-6 bg-slate-200/70 rounded h-4 overflow-hidden flex items-center"><div style="width:${pct}%;background:${barCol};height:100%;border-radius:3px;"></div></div>
        <span class="col-span-2 text-right font-mono font-bold text-slate-300">${val}${unit}</span></div>`;
    }).join('');
  }
  drawBars('bar-opm', [['2022', 59.8], ['2023', 12.6, '#c0392b'], ['2024', 34.5], ['2025', 19.6], ['2026 前三季', 23.7]], 60, '%', '#11806f');
  drawBars('bar-ocf', [['2022', 4224.3], ['2023', -138.3, '#c0392b'], ['2024', 1922.6], ['2025', 1012.0], ['2026 前三季', 1053.0]], 4300, ' 億', '#11806f');
  drawBars('bar-gm-eg', [['2023', 18.1], ['2024', 38.0], ['2025', 24.4], ['2026 前三季', 27.7]], 40, '%', '#11806f');
  drawBars('bar-gm-ym', [['2023', 4.4], ['2024', 34.9], ['2025', 14.9], ['2026 前三季', 23.3]], 40, '%', '#4e6e81');
  drawBars('bar-stress', [['現況（近四季）', 885, '#4e6e81'], ['營收 −20%，毛利率不變', 667, '#a86b00'], ['… 毛利率回 2025', 623, '#a86b00'], ['… 毛利率回 2023', 407, '#d64933'], ['2023 年實績', 348, '#c0392b']], 900, ' 億', '#4e6e81');

  drawBars('bar-cost', [['港埠費用', 38, '#d64933'], ['燃油', 22], ['內陸運輸及轉船', 10], ['艙租', 2], ['其他', 28]], 40, '%', '#4e6e81');
  drawBars('bar-peers', [['萬海 (2615)', 27.0], ['長榮 (2603)', 19.5, '#1f9d55'], ['陽明 (2609)', 12.9, '#d64933']], 30, '%', '#4e6e81');
  const revCtx = document.getElementById('egRevenueChart');
  if (revCtx && window.Chart) {
    new Chart(revCtx, { type: 'doughnut',
      data: { labels: ['美洲線 39%', '歐洲線 28%', '亞洲線 18%', '其他 15%'], datasets: [{ data: [39, 28, 18, 15], backgroundColor: ['#3b82f6', '#10b981', '#a855f7', '#f59e0b'], borderColor: '#ffffff', borderWidth: 2 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#334155', font: { size: 10 } } } } } });
  }

  // ── 常數：每股淨值與 47 個月淨值比分位數（HiStock，2023/01–2026/12）──
  const BVPS = 281.15, KE = 6.4;
  const Q = { min: 0.36, p25: 0.695, med: 0.78, p75: 0.865, max: 1.05 };
  const CAP = { conservative: 101, balanced: 195, aggressive: 219 };
  const P75 = 243;
  const EPS_TTM = 36.72;
  let latestPrice = 247.0;
  let currentPersona = 'balanced';
  const NAMES = { conservative: '🛡️ 保守型', balanced: '⚖️ 穩健型', aggressive: '🚀 積極型' };
  const posText = pb => pb <= Q.min ? '低於歷史最低' : pb <= Q.p25 ? '低於 P25（偏低區）' : pb <= Q.med ? 'P25 與中位數之間（合理區）' : pb <= Q.p75 ? '中位數與 P75 之間（合理區）' : '高於 P75（偏高區）';

  const PERSONA = {
    conservative: {
      badge: '🛡️ 保守型（安全邊際優先）', position: '單一持股 ≤ 總資金 3.3%；停損 −8%', range: '101 元以下（歷史最低 0.36x 淨值比）',
      summary: '保守型最在意下檔風險：長榮 2023 年營業現金流為負（−138 億）、自由現金流為負（約 −262 億），負債比自 34.1% 升到 37.9%，流動比率 195% 未達 Graham 防禦型 200%。股價要到歷史最低淨值比才有最大的安全邊際。',
      act: ['• <b>進場條件</b>：等股價回到近 47 個月最低淨值比價位（<b>101 元以下</b>）再考慮小額試單；現價離這條線很遠，實務上可能長期等不到。', '• <b>停損紅線</b>：跌破進場成本 8%，或連續兩季營業利益為負。']
    },
    balanced: {
      badge: '⚖️ 穩健型（紀律分批配置）', position: '單一持股 ≤ 總資金 5%，分三批；停損 −10%', range: '195 元以下（近 47 個月 P25 淨值比 0.695x）',
      summary: '用 Piotroski 現金流與 CAPM 股權成本 6.4% 為標準：營業現金流大於淨利（近四季 1,253 億 > 794.7 億）、近四季 ROE 約 13.1% 高於 6.4%，但負債比上升。現價對應 P/B {PB}x，與 P25（195 元）的關係見下方判定。',
      act: ['• <b>分三批（每批 1/3）</b>：三個月內每月投入一批（Vanguard, 2023 的三個月分批法），只在股價 <b>195 元以下</b>（P25）且沒有觸發出場紅線時買；跌破平均成本 10% 即停損、不往下攤平。']
    },
    aggressive: {
      badge: '🚀 積極型（波段與高彈性）', position: '單一持股 ≤ 總資金 10%；停損 −20%', range: '219 元以下進場（中位數），243 元以上停利（P75）',
      summary: '著眼於旺季獲利彈性與股利：2026Q3 單季 EPS 21.53 元、2025 年度現金股利 16 元（以 247 元計殖利率約 6.5%）；但近四季 EPS 的 59% 來自這一季，運價下跌時也會同樣快速縮水。',
      act: ['• <b>波段操作</b>：<b>219 元（0.78x PB）以下</b>分批承接，觸及 <b>243 元（P75）</b>以上分批獲利了結；現價已在 P75 附近或之上，追價的風險大於報酬。']
    }
  };

  // ── 第二層：事實固定，門檻依屬性 ──
  const coe = '股權成本 6.4%＝2.0%＋0.87×5.01%（CAPM，沿用陽明站輸入）';
  function fitRows() {
    const price = latestPrice;
    return [
      ['本業獲利', '營業利益（億元）：2023 年 348、2024 年 1,599、2025 年 741、2026 前三季 802', [
        ['2023–2025 每年為正', true, 'Graham 防禦型要求長期每年有盈餘（原為 10 年，本頁只有 3 年），並改用本業營業利益 (Sloan, 1996)'],
        ['2023–2025 平均為正（896 億）', true, '景氣循環股用多年平均看常態獲利 (Damodaran, 2012)'],
        ['2026 前三季為正', true, '以最新財報反映目前景氣；代價是忽略過去的低谷']]],
      ['ROE', '2023 年 7.6%、2024 年 26.8%、2025 年 11.8%（HiStock）；近四季約 13.1%（本站自算）', [
        ['每年 ≥ 6.4%', true, `ROE 高於股權成本才創造價值 (Koller et al., 2020)；${coe}`],
        ['三年平均 ≥ 6.4%（15.4%）', true, '同一門檻，用三年平均降低景氣高低點影響 (Damodaran, 2012)'],
        ['近四季 ≥ 6.4%', true, '同一門檻，只看最近一年']]],
      ['流動比率', '195%（2026Q3）；2025 年底 160%；負債比 37.9%', [
        ['≥ 200%', false, 'Graham《智慧型股票投資人》第 14 章：防禦型投資人（只二手摘要核對）'],
        ['≥ 150%', true, 'Graham 第 15 章：積極型投資人（Graham 只分兩型，穩健型比照此標準）'],
        ['≥ 150%', true, 'Graham 第 15 章：積極型投資人']]],
      ['自由現金流（億元，本站自算）', '營業現金流量減購置不動產廠房設備：2023 年 −262、2024 年 1,700、2025 年 793、近四季 1,027', [
        ['2023–2025 每年為正', false, '要求現金流長期穩定；盈餘要和現金流對照 (Dechow, 1994)'],
        ['2023–2025 合計為正（2,231）', true, '造船支出集中在特定年度，用三年合計看'],
        ['近四季為正', true, '比照 Piotroski (2000) 看最近一年現金流的做法（原指標為營業現金流）']]],
      ['現金股利', '2022–2025 年度每股 70、9.97、32.5、16 元', [
        ['2022–2025 每年有現金股利', true, 'Graham 防禦型要求連續配息（原為 20 年，本頁只有 4 年）'],
        null, null]],
      ['股價', `${price.toFixed(1)} 元（淨值 ${BVPS} 元）`, [
        [`≤ ${CAP.conservative} 元`, price <= CAP.conservative, '47 個月淨值比最低值 0.36 倍；安全邊際最大'],
        [`≤ ${CAP.balanced} 元`, price <= CAP.balanced, '淨值比第 25 百分位 0.695 倍：比歷史上四分之三的月份便宜'],
        [`≤ ${CAP.aggressive} 元`, price <= CAP.aggressive, '淨值比中位數 0.78 倍：不高於歷史常態']]]
    ];
  }
  function renderFit(type) {
    const table = document.getElementById('fit-table');
    if (!table) return;
    const keys = ['conservative', 'balanced', 'aggressive'];
    const rows = fitRows();
    const sel = keys.indexOf(type);
    const mark = i => i === sel ? 'bg-blue-500/20' : '';
    const cell = (c, i) => `<td class="py-2.5 px-3 ${mark(i)}">${c
      ? `<b class="${c[1] ? 'text-emerald-400' : 'text-rose-400'}">${c[1] ? '✓ 符合' : '✗ 不符合'}</b><br><span class="text-slate-400">要求 ${c[0]}</span><br><span class="text-slate-500 text-[11px]">依據：${c[2]}</span>`
      : '<span class="text-slate-400">不列入</span>'}</td>`;
    table.innerHTML = `<thead><tr class="text-slate-400 border-b border-slate-800"><th class="py-2.5 px-3">項目</th><th class="py-2.5 px-3">公司數字（共同）</th>${
      keys.map((k, i) => `<th class="py-2.5 px-3 ${mark(i)}">${NAMES[k]}</th>`).join('')}</tr></thead><tbody class="divide-y divide-slate-800/80">${
      rows.map(([item, fact, cells]) => `<tr><td class="py-2.5 px-3 font-bold text-white">${item}</td><td class="py-2.5 px-3">${fact}</td>${cells.map(cell).join('')}</tr>`).join('')}</tbody>`;
    const mine = rows.map(r => r[2][sel]).filter(Boolean);
    const ok = mine.filter(c => c[1]).length;
    document.getElementById('fit-summary').textContent = `${NAMES[type]}：${mine.length} 項門檻中符合 ${ok} 項`;
    return { total: mine.length, ok, fails: mine.filter(c => !c[1]).map(c => c[0]) };
  }

  // ── 本題依據方塊 ──
  function renderBasisBoxes() {
    const boxes = {
      'basis-co': ['長榮 2025 年報（航線貨運收入、運力需求預估、競爭對手運能）、長榮 2026/10/08 法說簡報（船隊、成本、聯盟、新能源船隊）、HiStock 股利', '依摘要項目（規模、營收與成本結構、聯盟、新船、股利）整理；新船艙位 +16% 為本站依簡報兩年總艙位自算', '只陳述事實，不評分；簡報成本占比與船隊數字為圖表文字辨讀，欄位依版面順序對應'],
      'basis-p6': ['富邦長榮、萬海、陽明季損益表；運能取自長榮年報引用的 Alphaliner 2026/03', '同一段期間（2026 上半年）比較毛利率，不設門檻', '相對排名：萬海毛利率最高、長榮居中、陽明最低；EPS 因股數不同不可直接比'],
      'basis-p9': ['⑨ 用⑦的歷史淨值比分位數；⑩ 用 2026 年各季損益與現金流量表', 'Barber & Odean (2000)：交易越頻繁報酬越差；⑩ 沿用 Piotroski (2000) 訊號', '觸發價對應 P25／P75；單季自由現金流＝營業現金流 − 設備支出（本站自算）'],
      'basis-p1': ['富邦年度與季損益表（原始來源為公開資訊觀測站）', 'Sloan (1996)：本業與現金支撐的盈餘較能持續；Novy-Marx (2013)：毛利衡量獲利能力', '營益率 12.6%–59.8% 間擺盪、2023 年業外占稅前淨利 45.8%，判定「不穩定」'],
      'basis-p2': ['富邦年度與季現金流量表', 'Dechow (1994)：盈餘要和現金流對照；自由現金流＝營業現金流 − 資本支出（本站自算）', '2023 年營業現金流為負，其餘年份為正且大於淨利，判定「大致安全」'],
      'basis-p3': ['HiStock 負債比、流速動比率、每股淨值；富邦資產負債表', 'Altman (1968)：負債與流動性比率預警財務困境；Piotroski (2000)：看負債比變化方向', '負債比 34.1% → 34.5% → 37.9% 上升、流動比率 195%，判定「留意」'],
      'basis-p4': ['同①②③；股權成本 6.4% 見⑦', 'Koller et al. (2020)：報酬率高於資本成本才創造價值；Piotroski (2000)：方向性訊號', '2 項通過、1 項部分通過、2 項警戒；ROIC 查不到未列入'],
      'basis-p5': ['毛利率取自富邦損益表；陽明數字取自陽明站', 'Porter (1979) 五力分析：運價由市場決定、航商間差異化小', '毛利率 18%–38% 仍大幅波動，判定「中偏弱」（本頁判斷）'],
      'basis-p7': ['HiStock 月股價淨值比與每股淨值；股權成本沿用陽明站', '景氣循環股以淨值比為主（Damodaran, 2012）；合理淨值比＝ROE ÷ 股權成本（Koller et al., 2020）', '與近 47 個月分位數比較：高於 P75 判定「偏高」'],
      'basis-p8': ['近四季損益（富邦季損益表加總）', '營收 −20% 壓力測試；固定費用假設見表下說明；Novy-Marx (2011)：固定成本高時獲利對營收更敏感', '實際運價崩跌時租金與油價也會下降，本表為簡化算術'],
      'basis-p12': ['Google 新聞 RSS 自動抓取（長榮海運關鍵字）', 'Tetlock (2007)：媒體悲觀情緒短暫影響股價；De Bondt & Thaler (1985)：過度反應', '標題關鍵字計分，會誤判；治理事件與營運獲利無必然關係']
    };
    Object.entries(boxes).forEach(([id, [d, m, c]]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = `<div class="p-3.5 rounded-xl border border-dashed border-teal-600/50 bg-teal-500/5 text-xs space-y-1">
        <h4 class="font-bold text-cyan-400">本題依據</h4>
        <p class="text-slate-400"><b class="text-white">數據：</b>${d}</p>
        <p class="text-slate-400"><b class="text-white">方法：</b>${m}</p>
        <p class="text-slate-400"><b class="text-white">判讀標準：</b>${c}</p></div>`;
    });
  }

  const NEWSCOUNT = { t: '' };
  function updateAssessments(type) {
    const cap = CAP[type];
    const inZone = latestPrice <= cap;
    const pb = latestPrice / BVPS;
    const hdr = {
      conservative: inZone ? '進入進場區 / 小額分批' : `觀望 / 等 ${CAP.conservative} 元以下`,
      balanced: inZone ? '進入進場區 / 分三批' : `先等 / 回到 ${CAP.balanced} 元以下再分批`,
      aggressive: inZone ? '可小量波段 / 嚴設停損' : `先等 / 回到 ${CAP.aggressive} 元以下`
    };
    const setTxt = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    setTxt('header-verdict', hdr[type]);
    setTxt('badge-p4', '綜合：留意（2 過 1 部分 2 警戒）');
    const b7 = document.getElementById('badge-p7');
    if (b7) {
      const hi = pb > Q.p75, lo = pb <= Q.p25;
      b7.textContent = hi ? '偏高' : lo ? '偏便宜' : '合理';
      b7.className = `${hi ? 'pill-bad' : lo ? 'pill-ok' : 'pill-warn'} px-2.5 py-0.5 rounded-full text-[11px] font-bold`;
    }
    setTxt('pos-text', `${pb.toFixed(2)} 倍，${posText(pb)}`);

    const sixRows = [
      ['1. ROE（股東權益報酬率）', '近四季約 13.1%（自算）；2025 年 11.8%', '> 股權成本 6.4%', '通過', 'text-emerald-400 font-bold', '2023 年最差仍有 7.6%'],
      ['2. 營業利益率 (OPM)', '近四季 20.9%', '> 2023–2025 平均 22.2%', '略低（需觀察）', 'text-amber-300 font-bold', '2026 前三季 23.7% 高於平均'],
      ['3. 負債比率', '37.85%', '較前期（2025 年底 34.45%）下降', '上升（警戒）', 'text-amber-300 font-bold', 'Piotroski 降債訊號未通過'],
      ['4. 營業現金流 vs 淨利', '近四季 1,253 億 > 794.7 億', 'OCF > 0 且 > 淨利', '通過', 'text-emerald-400 font-bold', '現金含金量高'],
      ['5. 流動比率', '195%', '≥ 150%（積極型）；≥ 200%（防禦型）', '部分通過', 'text-amber-300 font-bold', '未達防禦型 200%']
    ];
    const tbody = document.getElementById('six-metrics-tbody');
    if (tbody) tbody.innerHTML = sixRows.map(([n, v, t, s, c, note]) => `<tr><td class="py-2.5 px-3 font-bold text-white">${n}</td><td class="py-2.5 px-3 font-mono text-amber-300">${v}</td><td class="py-2.5 px-3 text-slate-400">${t}</td><td class="py-2.5 px-3 ${c}">${s}</td><td class="py-2.5 px-3 text-slate-400">${note}</td></tr>`).join('');

    const g = [
      ['① 獲利體質', '不穩定', 'pill-warn', '營益率 60% → 13% → 35% → 20%'],
      ['② 現金流', '大致安全', 'pill-ok', '2023 年為負，其餘為正'],
      ['③ 負債', '留意', 'pill-warn', '負債比 37.9%，上升中'],
      ['④ 五指標', '留意', 'pill-warn', '2 過 1 部分 2 警戒'],
      ['⑤ 護城河', '中偏弱', 'pill-warn', '毛利率 18%–38%'],
      ['⑥ 同業比較', '長榮較厚', 'pill-ok', '毛利率高於陽明'],
      ['⑦ 估值', pb > Q.p75 ? '偏高' : pb <= Q.p25 ? '偏便宜' : '合理', pb > Q.p75 ? 'pill-bad' : pb <= Q.p25 ? 'pill-ok' : 'pill-warn', `淨值比 ${pb.toFixed(2)} 倍，${posText(pb)}`],
      ['⑧ 壓力測試', '不轉虧', 'pill-ok', '營收 −20% 營益仍 407–667 億'],
      ['⑨ 現金能撐多久', '約 8 個月', 'pill-info', '零營收、成本照付'],
      ['⑩ 股利', '殖利率約 6.5%', 'pill-info', '2025 年度 16 元（247 元計）'],
      ['⑪ 公司摘要', '逾 200 艘', 'pill-info', '官網簡介，未標日期'],
      ['⑫ 新聞情緒', NEWSCOUNT.t || '載入中', 'pill-info', '自動抓取，關鍵字判斷']
    ];
    const gc = document.getElementById('grid-container');
    if (gc) gc.innerHTML = g.map(([n, b, c, s]) => `<div class="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5"><strong class="block text-sm text-white">${n}</strong><span class="${c} px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-block">${b}</span><p class="text-[11px] text-slate-400">${s}</p></div>`).join('');

    const ruler = document.getElementById('price-ruler');
    if (ruler) {
      const X = v => Math.max(0, Math.min(100, (v - 80) / (320 - 80) * 100));
      ruler.innerHTML = `<div class="r"></div><div class="m" style="left:${X(latestPrice)}%">現價 ${latestPrice.toFixed(1)}</div>` + [101, 195, 243, 295].map(t => `<span class="t" style="left:${X(t)}%">${t}</span>`).join('');
    }
    const pt = document.getElementById('patrol-tbody');
    if (pt) {
      const okp = '<span class="pill-ok px-2 py-0.5 rounded-full text-[10px]">通過</span>';
      pt.innerHTML = [
        ['進場第一批', `≤ P25 0.695 倍 (約 ${CAP.balanced} 元)`, latestPrice <= CAP.balanced ? '是' : `否 (高 ${(latestPrice - CAP.balanced).toFixed(0)} 元)`],
        ['減碼', `≥ ${P75} 元減碼 (P75)`, latestPrice >= P75 ? '是（已觸及）' : '否'],
        ['2026 單季毛利率', '15.5% → 22.8% → 38.5%', okp],
        ['2026 單季營業利益率', '10.3% → 18.4% → 35.3%', okp],
        ['2026 單季自由現金流（自算）', '140.9 → 108.4 → 620.1 億', okp]
      ].map(([a, b, c]) => `<tr><td class="py-1.5 px-2 font-sans font-bold">${a}</td><td class="py-1.5 px-2">${b}</td><td class="py-1.5 px-2 font-sans">${c}</td></tr>`).join('');
      const ptl = document.getElementById('patrol-title');
      if (ptl) ptl.textContent = `⑨⑩ ${latestPrice >= P75 ? '已觸及減碼線' : '本週無動作'}，本季通過`;
      const pb2 = document.getElementById('patrol-badge');
      if (pb2) { pb2.textContent = latestPrice >= P75 ? '已觸及減碼線；本季體檢通過' : '本週無動作；本季體檢通過'; pb2.className = `${latestPrice >= P75 ? 'pill-warn' : 'pill-ok'} px-2.5 py-0.5 rounded-full text-[10px] font-bold`; }
    }
    renderBasisBoxes();

    const p = latestPrice.toFixed(1);
    const thinkers = {
      conservative: [
        ['批判觀點（致命質疑）', 'text-rose-400', 'border-rose-500/30', `本益比 ${(latestPrice / EPS_TTM).toFixed(1)} 倍建立在 2026Q3 旺季（單季 EPS 21.53 元占近四季 59%）；報導稱 2027 年新船交付進入高峰，運價一跌 EPS 可能回到 2023 年的 16.70 元。`],
        ['創意觀點（過度擔心）', 'text-emerald-400', 'border-emerald-500/30', '帳上現金約 2,238 億（每股約 103 元，未扣借款），2023 年最差的一年營業利益仍有 348 億，不太會因虧損倒閉。'],
        ['溝通觀點（保守型結論）', 'text-cyan-400', 'border-cyan-500/30', `「寧可錯過，絕不套牢」— 現價 ${p} 元離 ${CAP.conservative} 元的進場線很遠，沒有安全邊際。`],
        ['互動觀點（驗證節點）', 'text-purple-400', 'border-purple-500/30', '要看到負債比回頭下降、淡季本業仍能獲利，且內線交易案不影響公司經營，才考慮進場。']
      ],
      balanced: [
        ['批判觀點（致命質疑）', 'text-rose-400', 'border-rose-500/30', `現價已高於歷史 P75（${P75} 元）；近四季 EPS 36.72 元中 59% 來自 2026Q3，旺季過後獲利可能快速縮水。`],
        ['創意觀點（過度擔心）', 'text-emerald-400', 'border-emerald-500/30', '近四季 ROE 約 13.1% 高於股權成本 6.4%，壓力測試回到 2023 年低點本業仍賺錢；淨值比隱含的 ROE 只有約 5.6%。'],
        ['溝通觀點（穩健型結論）', 'text-cyan-400', 'border-cyan-500/30', `「公司很穩，但價格已不便宜」— 只適合在 ${CAP.balanced} 元以下紀律分批，現價不是進場區。`],
        ['互動觀點（驗證節點）', 'text-purple-400', 'border-purple-500/30', '留意 12 月營收與 2027 年首季運價、新船交付進度，以及董座涉內線案的後續。']
      ],
      aggressive: [
        ['批判觀點（致命質疑）', 'text-rose-400', 'border-rose-500/30', `價格已在 P75（${P75} 元）附近或之上，進場空間小；旺季獲利若無法延續，高點追價的虧損會很快放大。`],
        ['創意觀點（過度擔心）', 'text-emerald-400', 'border-emerald-500/30', `2025 年度現金股利 16 元，以 ${p} 元計殖利率 ${(16 / latestPrice * 100).toFixed(1)}%；2026Q3 單季 EPS 21.53 元顯示旺季彈性大。`],
        ['溝通觀點（積極型結論）', 'text-cyan-400', 'border-cyan-500/30', `「有彈性但別追高」— ${CAP.aggressive} 元以下才進場，${P75} 元以上分批停利。`],
        ['互動觀點（驗證節點）', 'text-purple-400', 'border-purple-500/30', '觀察農曆年前備貨與運價止跌訊號，作為短線加減碼依據；單季營益掉回百億以下就收手。']
      ]
    };
    const tg = document.getElementById('thinkers-grid');
    if (tg) tg.innerHTML = thinkers[type].map(([t, col, b, d]) => `<div class="bg-slate-950/80 p-4 rounded-xl border ${b}"><b class="${col} block mb-1">${t}</b><p class="text-slate-300">${d}</p></div>`).join('');

    const gates = {
      conservative: {
        inG: `🚪 進場三道門（保守型）：體質檢核無重大警訊 → 價格 ≤${CAP.conservative} 元（≤0.36x P/B） → 淡季本業不虧損（單一持股 ≤3.3%）`,
        outG: '🚨 出場三條紅線：跌破進場成本 8%｜連續兩季營業利益為負｜全年自由現金流為負且流動比率 < 200%（Graham 防禦型標準）',
        std: `保守型判讀標準：以歷史最低淨值比取安全邊際（≤${CAP.conservative} 元），設 8% 嚴格停損，不攤平。`
      },
      balanced: {
        inG: `🚪 進場三道門（穩健型）：體質檢核通過 → 價格 ≤${CAP.balanced} 元（P25） → 淡季獲利確認（三個月分 3 批，每批 1/3）`,
        outG: '🚨 出場三條紅線：連續兩季營業利益為負｜全年自由現金流為負且流動比率 < 150%（Graham 積極型標準）｜跌破平均成本 10% 停損、不攤平',
        std: `穩健型判讀標準：觸發價對應 47 個月 P25（${CAP.balanced} 元），並以 Shefrin & Statman (1985) 克服「賺急賣、賠不賣」。`
      },
      aggressive: {
        inG: `🚪 進場三道門（積極型）：現金與獲利彈性 → ${CAP.aggressive} 元以下波段切入 → 單季營業利益維持高於 150 億（目標 ${P75} 元以上停利）`,
        outG: `🚨 出場三條紅線：運價連續走跌｜跌破平均成本 20%｜觸及 ${P75} 元（P75）分批獲利了結`,
        std: `積極型判讀標準：在中位數 ${CAP.aggressive} 元以下切入，P75 ${P75} 元以上分批停利。「單季營益 150 億」是本頁設定的警戒線，沒有文獻依據。`
      }
    };
    const gb = document.getElementById('gates-rules-box');
    if (gb) gb.innerHTML = `
      <h3 class="text-sm font-black text-white border-b border-slate-800 pb-2">進場三道門 &amp; 出場三條紅線（依目前風險屬性調整）</h3>
      <p class="text-emerald-400 font-bold">${gates[type].inG}</p><p class="text-rose-400 font-bold">${gates[type].outG}</p>
      <div class="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1"><p class="text-amber-300 font-bold">⚠️ AI 使用三戒：</p>
        <p class="text-slate-300">一戒「問明牌」；二戒「不查證」（未核對財報原始數字）；三戒「讓 AI 決定」（盈虧自負，AI 僅負責整理與壓力測試）。</p></div>
      <div class="p-3.5 rounded-xl border border-dashed border-teal-600/50 bg-teal-500/5 text-xs space-y-1">
        <h4 class="font-bold text-cyan-400">本題依據</h4>
        <p class="text-slate-400"><b class="text-white">數據：</b>HiStock 近 47 個月淨值比分位數（最低 ${CAP.conservative} 元、P25 ${CAP.balanced} 元、中位 ${CAP.aggressive} 元、P75 ${P75} 元）與 2026Q3 財報。</p>
        <p class="text-slate-400"><b class="text-white">方法：</b>Shefrin &amp; Statman (1985)、Barber &amp; Odean (2000)：先寫規則再看盤；分批依 Vanguard (2023) 三個月分批法，該研究也指出一次投入約三分之二的時候報酬較高。</p>
        <p class="text-slate-400"><b class="text-white">判讀標準：</b>${gates[type].std}</p></div>`;
  }

  // 直接回答「現價該不該買」
  function renderBuyAnswer() {
    const type = currentPersona, cap = CAP[type];
    const gap = latestPrice - cap, ok = latestPrice <= cap, pct = Math.abs(gap) / cap * 100;
    const fit = renderFit(type);
    const pb = latestPrice / BVPS;
    const txt = ok
      ? `<b>${NAMES[type]}：現價 ${latestPrice.toFixed(1)} 元已低於進場價 ${cap} 元（低 ${Math.abs(gap).toFixed(1)} 元、${pct.toFixed(1)}%）。</b>${fit.total} 項門檻通過 ${fit.ok} 項；可依規則分批，不要一次買滿，並先設好停損。`
      : `<b>${NAMES[type]}：現價 ${latestPrice.toFixed(1)} 元高於進場價 ${cap} 元（高 ${gap.toFixed(1)} 元、${pct.toFixed(1)}%），先不買。</b>${fit.total} 項門檻通過 ${fit.ok} 項${fit.fails.length ? '，未通過：' + fit.fails.join('、') : ''}。現價淨值比 ${pb.toFixed(2)} 倍，${posText(pb)}；等股價回到 ${cap} 元以下再看。`;
    ['buy-answer', 'buy-answer2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = `<div class="p-4 rounded-xl border ${ok ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-amber-500/50 bg-amber-500/10'} text-slate-300 leading-relaxed text-sm">${txt}<br><span class="text-[11px] text-slate-400">這是依本站門檻機械算出的結果，不是個人化投資建議。</span></div>`;
    });
  }

  function renderPersona(type) {
    currentPersona = type || currentPersona;
    updateAssessments(currentPersona);
    renderBuyAnswer();
    const p = PERSONA[currentPersona];
    const c = document.getElementById('persona-content');
    if (!c) return;
    const cap = CAP[currentPersona], ok = latestPrice <= cap, gap = Math.abs(latestPrice - cap).toFixed(1);
    const verdict = {
      conservative: ok ? `建議：已進入進場區，可小額試單（低於進場價 ${gap} 元）` : `建議：觀望等待，不急著進場（高於進場價 ${gap} 元）`,
      balanced: ok ? `建議：已進入進場區，三個月分三批（低於進場價 ${gap} 元）` : `建議：先等，回到 ${cap} 元以下再分三批（目前高 ${gap} 元）`,
      aggressive: ok ? `建議：可分批波段（低於進場價 ${gap} 元）` : `建議：先等，回到 ${cap} 元以下再分批（目前高 ${gap} 元）`
    }[currentPersona];
    c.innerHTML = `<div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-5 bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2.5">
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 inline-block">${p.badge}</span>
        <div class="text-base font-black ${ok ? 'text-emerald-400' : 'text-amber-300'}">${verdict}</div>
        <div class="space-y-1 pt-1 border-t border-slate-800/80 text-[11px]">
          <div><span class="text-slate-400">目前即時現價：</span><strong class="font-mono text-white">${latestPrice.toFixed(1)} 元</strong> (P/B ${(latestPrice / BVPS).toFixed(2)}x)</div>
          <div><span class="text-slate-400">建議操作區間：</span><strong class="font-mono text-amber-300">${p.range}</strong></div>
          <div><span class="text-slate-400">資金控管建議：</span><strong class="text-cyan-300">${p.position}</strong></div></div></div>
      <div class="lg:col-span-7 bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2.5">
        <h4 class="font-bold text-white text-xs">📊 專屬評估依據（綜合財報數據）</h4>
        <p class="text-slate-300 leading-relaxed">${p.summary.replace('{PB}', (latestPrice / BVPS).toFixed(2))}</p>
        <div class="pt-2 border-t border-slate-800/80 space-y-1 text-slate-300 leading-relaxed">${p.act.map(a => `<p>${a}</p>`).join('')}</div></div></div>`;
  }

  const personaBtns = document.querySelectorAll('.persona-btn');
  const headerSelect = document.getElementById('header-persona-select');
  function syncUI(type) {
    personaBtns.forEach(b => {
      b.className = b.getAttribute('data-persona') === type
        ? 'persona-btn active px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white border border-blue-500 transition'
        : 'persona-btn px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-700 text-slate-300 hover:border-blue-500 transition';
    });
    if (headerSelect) headerSelect.value = type;
  }
  personaBtns.forEach(b => b.addEventListener('click', () => { syncUI(b.dataset.persona); renderPersona(b.dataset.persona); }));
  if (headerSelect) headerSelect.addEventListener('change', e => { syncUI(e.target.value); renderPersona(e.target.value); });

  // 現價連動：一覽表判定、本益比、淨值比
  function updateJudge() {
    document.querySelectorAll('.fit-judge').forEach(el => {
      const cap = parseFloat(el.dataset.cap);
      el.textContent = latestPrice <= cap ? el.dataset.in : el.dataset.out;
    });
    document.querySelectorAll('.ym-pb').forEach(el => { el.textContent = (latestPrice / BVPS).toFixed(2); });
    document.querySelectorAll('.ym-roe').forEach(el => { el.textContent = (latestPrice / BVPS * KE).toFixed(1); });
    document.querySelectorAll('.pe-now').forEach(el => { el.textContent = (latestPrice / EPS_TTM).toFixed(1); });
    const pt = document.getElementById('pe-table');
    if (pt) pt.innerHTML = [['現況（近四季）', 36.72], ['回到 2025 年', 31.68], ['回到 2023 年', 16.70], ['2024 年（高峰年）', 64.87]]
      .map(([n, e]) => `<tr><td class="py-2 px-3 font-sans">${n}</td><td class="py-2 px-3">${e.toFixed(2)}</td><td class="py-2 px-3">${(latestPrice / e).toFixed(1)} 倍</td></tr>`).join('');
  }

  async function fetchLiveQuote() {
    try {
      const res = await fetch('https://ws.api.cnyes.com/ws/api/v1/quote/quotes/TWS:2603:STOCK?column=G');
      const q = (await res.json())?.data?.[0];
      if (!q || !q['6']) return;
      const price = parseFloat(q['6']);
      latestPrice = price;
      // cnyes 欄位：11＝漲跌（元）、56＝漲跌幅（%）；舊版誤用不存在的 21 欄，導致永遠顯示 0.00%
      const chgAbs = parseFloat(q['11']);
      const prev = Number.isFinite(chgAbs) ? price - chgAbs : price;
      const pctRaw = parseFloat(q['56']);
      const chg = Number.isFinite(pctRaw) ? pctRaw.toFixed(2) : (prev ? (((price - prev) / prev) * 100).toFixed(2) : '0.00');
      const dir = Math.abs(price - prev) < 1e-9 ? 0 : (price > prev ? 1 : -1);
      const up = dir > 0;
      const colorCls = dir > 0 ? 'text-rose-600' : (dir < 0 ? 'text-emerald-600' : 'text-slate-900');
      const pe = document.getElementById('ym-live-price'), te = document.getElementById('ym-live-time');
      if (pe) { pe.className = `text-base font-black font-mono ${colorCls}`; pe.innerHTML = `NT$ ${price.toFixed(1)} <span class="text-[11px] font-normal">(${up ? '+' : ''}${chg}%)</span>`; }
      if (te) te.textContent = `(${new Date().toTimeString().slice(0, 5)} 連線)`;
      const hd = document.getElementById('hero-data-date');
      if (hd) { const n = new Date(); hd.textContent = `${n.getFullYear()}/${String(n.getMonth() + 1).padStart(2, '0')}/${String(n.getDate()).padStart(2, '0')} ${n.toTimeString().slice(0, 5)}`; }
      document.querySelectorAll('.ym-inline-price').forEach(el => { el.textContent = price.toFixed(1); });
      renderPersona(currentPersona);
      updateJudge();
    } catch (e) { console.warn('Live quote fetch failed:', e); }
  }

  // ── 新聞（自動抓取）──
  let AUTO = [], newsFilter = '全部';
  function drawNews(filter) {
    newsFilter = filter || newsFilter;
    const el = document.getElementById('news-list');
    if (!el) return;
    const pill = { '正面': 'pill-ok', '中性': 'pill-info', '負面': 'pill-bad' };
    const cnt = k => AUTO.filter(n => n.sent === k).length;
    NEWSCOUNT.t = `正 ${cnt('正面')}／中 ${cnt('中性')}／負 ${cnt('負面')}`;
    const c1 = document.getElementById('news-count'), c2 = document.getElementById('news-sub');
    if (c1) c1.textContent = NEWSCOUNT.t;
    if (c2 && AUTO.length) c2.textContent = `${AUTO[AUTO.length - 1].iso} – ${AUTO[0].iso} 共 ${AUTO.length} 則，全部由程式依標題關鍵字自動判斷情緒。`;
    el.innerHTML = AUTO.filter(n => newsFilter === '全部' || n.sent === newsFilter).map(n => `
      <div class="py-2.5 flex items-start gap-3"><span class="font-mono text-slate-400 shrink-0">${n.date}</span>
        <span class="${pill[n.sent]} px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0">${n.sent}</span>
        <div><a href="${n.url}" target="_blank" rel="noopener" class="font-medium text-cyan-400 hover:underline">${n.title}</a>
        <span class="text-slate-500 text-[11px] ml-1.5">(${n.source}・自動判斷)</span></div></div>`).join('') || '<p class="py-3 text-slate-400">目前沒有符合的新聞。</p>';
    const g = document.getElementById('grid-container');
    if (g) updateAssessments(currentPersona);
  }
  async function loadNews() {
    const live = document.getElementById('news-live');
    try {
      const r = await fetch('news.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      AUTO = Array.isArray(j.items) ? j.items : [];
      if (live) live.textContent = `自動新聞最後更新：${j.updated}（台灣時間）`;
    } catch (e) { if (live) live.textContent = '自動新聞暫時讀不到。'; }
    drawNews();
  }
  document.querySelectorAll('.nf-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.nf-btn').forEach(b => b.className = 'nf-btn px-2.5 py-1 rounded-lg border border-slate-700 text-slate-300 font-bold');
    btn.className = 'nf-btn px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold';
    drawNews(btn.dataset.f);
  }));

  // ── 互動情境模擬器 ──
  const SIM = { rev: 1467.76, cogs: 903.06, opex: 45.87, nonop: 18.51, k: 466.15 / 537.34, sh: 21.65, eq: 6086.94 };
  const sl = id => document.getElementById(id);
  function calcSim() {
    if (!sl('sim-rate')) return;
    const r = +sl('sim-rate').value / 100, v = +sl('sim-vol').value / 100, o = +sl('sim-oil').value / 100, pbx = +sl('sim-pbx').value;
    sl('o_rate').textContent = `${r * 100 > 0 ? '+' : ''}${(r * 100).toFixed(0)}%`;
    sl('o_vol').textContent = `${v * 100 > 0 ? '+' : ''}${(v * 100).toFixed(0)}%`;
    sl('o_oil').textContent = `${o * 100 > 0 ? '+' : ''}${(o * 100).toFixed(0)}%`;
    sl('o_pbx').textContent = `${pbx.toFixed(2)} 倍`;
    const rev = SIM.rev * (1 + r) * (1 + v);
    const cogs = SIM.cogs * (0.22 * (1 + o) * (1 + v) + 0.48 * (1 + v) + 0.30);
    const oi = rev - cogs - SIM.opex, pbt = oi + SIM.nonop, ni = pbt > 0 ? pbt * SIM.k : pbt;
    const q = ni / SIM.sh, y = q * 4, roe = ni * 4 / SIM.eq * 100, px = pbx * BVPS, pe = y > 0 ? px / y : null;
    const set = (id, t) => { sl(id).textContent = t; };
    set('r_q', `${q.toFixed(2)} 元`); set('r_y', `${y.toFixed(1)} 元`); set('r_oi', `${oi.toFixed(1)} 億`); set('r_roe', `${roe.toFixed(1)}%`);
    set('r_px', `${px.toFixed(0)} 元`); set('r_pe', pe ? `${pe.toFixed(1)} 倍` : '虧損');
    set('f_q', `稅後淨利 ÷ 21.65 億股 = ${ni.toFixed(1)} ÷ 21.65；稅後淨利 = (營業利益 ${oi.toFixed(1)} + 業外 18.51) × 86.8%（虧損時不乘）`);
    set('f_y', `單季 EPS × 4 = ${q.toFixed(2)} × 4`);
    set('f_oi', `營收 − 營業成本 − 營業費用 = ${rev.toFixed(1)} − ${cogs.toFixed(1)} − 45.87`);
    set('f_roe', `單季稅後淨利 × 4 ÷ 權益 6,086.94 億 = ${ni.toFixed(1)} × 4 ÷ 6,086.94`);
    set('f_px', `假設淨值比 × 每股淨值 = ${pbx.toFixed(2)} × 281.15`);
    set('f_pe', pe ? `假設股價 ÷ 年化 EPS = ${px.toFixed(0)} ÷ ${y.toFixed(1)}` : '年化 EPS ≤ 0，本益比無意義');
  }
  ['sim-rate', 'sim-vol', 'sim-oil', 'sim-pbx'].forEach(id => sl(id) && sl(id).addEventListener('input', calcSim));
  document.querySelectorAll('.sim-preset').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.sim-preset').forEach(b => { b.className = 'sim-preset px-2.5 py-1 rounded-lg border border-slate-700 text-slate-300 font-bold'; });
    btn.className = 'sim-preset px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold';
    sl('sim-rate').value = btn.dataset.r; sl('sim-vol').value = btn.dataset.v; sl('sim-oil').value = btn.dataset.o;
    calcSim();
  }));
  calcSim();

  renderPersona('balanced');
  updateJudge();
  fetchLiveQuote();
  setInterval(fetchLiveQuote, 30000);
  loadNews();
  setInterval(loadNews, 10 * 60 * 1000);

  // ── 文獻 ──
  const LITS = [
    ['Piotroski (2000)', '用多項財報訊號分辨體質強弱，對低淨值比股票特別有效。', 'Piotroski, J. D. (2000). Value investing: The use of historical financial statement information to separate winners from losers. Journal of Accounting Research, 38(Supplement), 1–41.'],
    ['Altman (1968)', '負債與流動性比率可有效預警企業財務困境。', 'Altman, E. I. (1968). Financial ratios, discriminant analysis and the prediction of corporate bankruptcy. Journal of Finance, 23(4), 589–609.'],
    ['Koller et al. (2020)', 'ROIC 高於資本成本才創造價值；合理淨值比＝ROE ÷ 股權成本。', 'Koller, T., Goedhart, M., & Wessels, D. (2020). Valuation: Measuring and managing the value of companies (7th ed.). Wiley.'],
    ['Damodaran (2012)', '景氣循環股應以多年正常化獲利與淨值比為主，不宜用高峰本益比。', 'Damodaran, A. (2012). Investment valuation: Tools and techniques for determining the value of any asset (3rd ed.). Wiley.'],
    ['Tetlock (2007)', '媒體悲觀情緒會短暫壓低股價，之後回歸基本面。', 'Tetlock, P. C. (2007). Giving content to investor sentiment: The role of media in the stock market. Journal of Finance, 62(3), 1139–1168.'],
    ['Barber & Odean (2000)', '交易越頻繁報酬越差，需事先寫好進出場規則再看盤。', 'Barber, B. M., & Odean, T. (2000). Trading is hazardous to your wealth. Journal of Finance, 55(2), 773–806.'],
    ['Graham (1973)', '【核對狀態：只核對過二手摘要，未讀原書／原頁全文】防禦型與積極型投資人的選股標準：流動比率、盈餘穩定、分散持有 10–30 檔。本頁用於門檻、持股上限與現金紅線。', 'Graham, B. (1973). The intelligent investor (4th rev. ed.). Harper & Row.'],
    ['Finlay & Zorn (2023)', '三個月分批投入的比較：一次投入約三分之二的時候勝出；很怕虧損的人仍可考慮分批。本頁用於分三批。', 'Finlay, M., & Zorn, J. (2023). Cost averaging: Invest now or temporarily hold your cash? Vanguard.'],
    ['O\u0027Neil (2009)', '【核對狀態：只核對過二手摘要，未讀原書／原頁全文】買進後下跌 7–8% 就停損。本頁用於保守型停損。', 'O\u0027Neil, W. J. (2009). How to make money in stocks (4th ed.). McGraw-Hill.'],
    ['Han, Zhou & Zhu', '10% 停損可降低動能投資組合的重挫幅度。本頁用於穩健型停損。', 'Han, Y., Zhou, G., & Zhu, Y. (n.d.). Taming momentum crashes: A simple stop-loss strategy [Working paper].'],
    ['Elder (1993)', '【核對狀態：只核對過二手摘要，未讀原書／原頁全文】單筆虧損不超過總資金 2%。本頁用於積極型停損。', 'Elder, A. (1993). Trading for a living. Wiley.'],
    ['Kaminski & Lo (2014)', '股價隨機漫步時停損會降低期望報酬；有動能時才可能加分。', 'Kaminski, K. M., & Lo, A. W. (2014). When do stop-loss rules stop losses? Journal of Financial Markets, 18, 234–254.'],
    ['Sloan (1996)', '本業與現金支撐的盈餘較能持續。', 'Sloan, R. G. (1996). Do stock prices fully reflect information in accruals and cash flows about future earnings? The Accounting Review, 71(3), 289–315.'],
    ['Dechow (1994)', '盈餘要和現金流對照。', 'Dechow, P. M. (1994). Accounting earnings and cash flows as measures of firm performance. Journal of Accounting and Economics, 18(1), 3–42.'],
    ['Novy-Marx (2013)', '毛利是衡量獲利能力的有效指標。', 'Novy-Marx, R. (2013). The other side of value: The gross profitability premium. Journal of Financial Economics, 108(1), 1–28.'],
    ['Novy-Marx (2011)', '固定成本高時，獲利對營收變動更敏感。', 'Novy-Marx, R. (2011). Operating leverage. Review of Finance, 15(1), 103–134.'],
    ['Sharpe (1964)', 'CAPM，用來計算股權成本 6.4%。', 'Sharpe, W. F. (1964). Capital asset prices: A theory of market equilibrium under conditions of risk. Journal of Finance, 19(3), 425–442.'],
    ['Porter (1979)', '五力分析：商品化產業缺乏定價權。', 'Porter, M. E. (1979). How competitive forces shape strategy. Harvard Business Review, 57(2), 137–145.'],
    ['Shefrin & Statman (1985)', '投資人容易太早賣賺錢股、抱住賠錢股，所以要先寫好停損。', 'Shefrin, H., & Statman, M. (1985). The disposition to sell winners too early and ride losers too long. Journal of Finance, 40(3), 777–790.'],
    ['防禦區間比率 (Defensive Interval Ratio)', '【核對狀態：只核對過二手摘要，未讀原書／原頁全文】流動性資產 ÷ 每日營運現金支出，算出不靠營收還能撐幾天。本頁用簡化版算「現金能撐多久」。', 'Corporate Finance Institute. (n.d.). Defensive interval ratio. https://corporatefinanceinstitute.com/resources/commercial-lending/defensive-interval-ratio/；AccountingTools. (n.d.). Defensive interval ratio definition and usage. https://www.accountingtools.com/articles/defensive-interval-ratio-definition-and-usage.html'],
    ['De Bondt & Thaler (1985)', '市場對消息會過度反應。', 'De Bondt, W. F. M., & Thaler, R. (1985). Does the stock market overreact? Journal of Finance, 40(3), 793–805.']
  ];
  const litGrid = document.getElementById('lit-grid');
  if (litGrid) {
    litGrid.innerHTML = LITS.map(([title, desc, apa], i) => `
      <div class="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between gap-2">
        <div>
          <strong class="text-white block">${title}</strong>
          <p class="text-slate-300 mt-1 leading-relaxed">${desc}</p>
          <p class="text-[10px] text-slate-500 mt-1.5 font-mono">${apa}</p>
        </div>
        <button type="button" data-apa="${i}" class="copy-apa-btn self-start px-2.5 py-1 rounded-lg border border-slate-700 text-slate-300 hover:border-blue-500 text-[11px] font-bold">複製 APA 引文</button>
      </div>
    `).join('');
    litGrid.addEventListener('click', async e => {
      const btn = e.target.closest('.copy-apa-btn');
      if (!btn) return;
      try {
        await navigator.clipboard.writeText(LITS[+btn.dataset.apa][2]);
        btn.textContent = '已複製 ✓';
        setTimeout(() => { btn.textContent = '複製 APA 引文'; }, 1800);
      } catch (_) {}
    });
  }

});
