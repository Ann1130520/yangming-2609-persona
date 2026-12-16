document.addEventListener('DOMContentLoaded', () => {
  // 1. Tab switching
  const tabs = document.querySelectorAll('.nav-tab');
  const panels = document.querySelectorAll('.tab-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      panels.forEach(p => p.classList.toggle('hidden', p.id !== `tab-${target}`));
      window.scrollTo(0, 0);
    });
  });
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
    const t = document.querySelector(`.nav-tab[data-tab="${b.dataset.goto}"]`); if (t) t.click();
  }));

  // 2. Helper for Horizontal Bars
  function drawBars(id, rows, max, unit, defaultColor) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = rows.map(([label, val, color]) => {
      const pct = Math.min(100, Math.max(0, Math.abs(val) / max * 100));
      const barCol = color || defaultColor || '#4e6e81';
      return `
        <div class="grid grid-cols-12 items-center gap-2 text-xs">
          <span class="col-span-4 text-slate-300 font-medium truncate">${label}</span>
          <div class="col-span-6 bg-slate-200/70 rounded h-4 overflow-hidden flex items-center">
            <div style="width:${pct}%;background:${barCol};height:100%;border-radius:3px;"></div>
          </div>
          <span class="col-span-2 text-right font-mono font-bold text-slate-300">${val}${unit}</span>
        </div>
      `;
    }).join('');
  }

  drawBars('bar-cost', [['租船', 36, '#d64933'], ['燃油', 17], ['裝卸與倉儲', 13], ['內陸運輸', 9], ['港口與運河費', 5], ['其他', 20]], 38, '%', '#4e6e81');
  drawBars('bar-opm', [['2023', -1.2, '#c0392b'], ['2024', 30.3, '#11806f'], ['2025', 9.1, '#11806f'], ['2026 前三季', 18.5, '#11806f']], 35, '%', '#11806f');
  drawBars('bar-ocf', [['2023', 33.8], ['2024', 853.5], ['2025', 246.7], ['2026 前三季', 495.5]], 900, ' 億', '#11806f');
  drawBars('bar-gm', [['2023', 4.4], ['2024', 34.9], ['2025', 14.9], ['2026 前三季', 23.3]], 38, '%', '#4e6e81');
  drawBars('bar-peers', [['萬海 (2615)', 27.0], ['長榮 (2603)', 19.5], ['陽明 (2609)', 12.9, '#d64933']], 30, '%', '#4e6e81');
  drawBars('bar-stress', [['現況', 268.2, '#4e6e81'], ['毛利率不變', 194.5, '#a86b00'], ['回到 2025 毛利率', 121.6, '#d64933'], ['回到 2023 毛利率', -34.6, '#c0392b']], 280, ' 億', '#4e6e81');

  // Render Yang Ming Revenue Structure Chart
  const revCtx = document.getElementById('ymRevenueChart');
  if (revCtx && window.Chart) {
    new Chart(revCtx, {
      type: 'doughnut',
      data: {
        labels: ['歐洲線 (約 36%)', '美洲線 (約 34%)', '亞洲近洋/其他 (約 30%)'],
        datasets: [{ data: [36, 34, 30], backgroundColor: ['#3b82f6', '#10b981', '#a855f7'], borderColor: '#ffffff', borderWidth: 2 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#334155', font: { size: 10 } } } } }
    });
  }

  // 3. Persona & Dynamic Assessments Engine
  let latestPrice = 57.0;
  let currentPersona = 'balanced';

  const PERSONA_DATA = {
    conservative: {
      badge: '🛡️ 保守型投資人（安全邊際優先）',
      verdict: '建議：觀望等待，不急著進場',
      verdictColor: 'text-amber-300',
      targetRange: '46.6 元以下（歷史最低 0.47x 淨值比）',
      position: '單一持股 ≤ 總資金 3.3%；停損 −8%',
      summary: '保守型最在意下檔風險：陽明 2023 年本業虧損（-17 億）、2025Q4 本業再現虧損，且近四季 ROIC 約 5.0%~5.3% 低於 6.4% 股權成本、無長期定價權護城河。面對 2027 年新船運力增幅（約 9%）高於需求（6.3%）及蘇伊士復航壓力，現價缺乏足夠安全邊際。',
      actions: [
        '• <b>進場條件</b>：耐心等待市場極度恐慌、股價回測近四年最低淨值比價位（<b>46.6 元以下</b>）再考慮小額試單。',
        '• <b>停損紅線</b>：跌破進場成本 8%，或連續兩季營業利益轉負即無條件退場。'
      ]
    },
    balanced: {
      badge: '⚖️ 穩健型投資人（紀律分批配置）',
      verdict: '建議：合理偏低區，採 1/3 × 3 分批布局',
      verdictColor: 'text-blue-400',
      targetRange: '56 元以下（近四年 P25 淨值比 0.565x 支撐）',
      position: '單一持股 ≤ 總資金 5%，分三批；停損 −10%',
      summary: '採用 Piotroski 現金流與 CAPM（股權成本 6.4%）均衡標準：陽明負債比僅 27.2%、流動比率高達 472%、營業現金流大於淨利（495.5 億 > 259.7 億），財務極度安全。現價對應 P/B {PB}x，與近四年 P25（56 元）的關係見下方判定，ROE（8.4%）亦高於 6.4% 股權成本，具備下檔淨值保護。',
      actions: [
        '• <b>分三批（每批 1/3）</b>：三個月內每月投入一批（Vanguard, 2023 的三個月分批法），但只在股價 <b>56 元以下</b>（P25）且沒有觸發出場紅線時買；跌破平均成本 10% 即停損、不往下攤平。'
      ]
    },
    aggressive: {
      badge: '🚀 積極型投資人（波段與高彈性操作）',
      verdict: '建議：低基期估值修復，區間波段操作',
      verdictColor: 'text-emerald-400',
      targetRange: '63 元以下進場（中位數），71 元以上停利（P75）',
      position: '單一持股 ≤ 總資金 10%；停損 −20%',
      summary: '著眼於市場偏悲觀的定價：陽明帳上現金與金融資產逾 2,260 億（淨現金每股約 46 元），現價等同市場只給本業約 {NC} 元估值。且 2026Q3 單季 EPS 達 5.32 元，顯示旺季時獲利回升幅度大，但運價下跌時也會同樣快速縮水。',
      actions: [
        '• <b>波段操作</b>：<b>63 元（0.64x PB）以下</b>分批承接，觸及 <b>71 元（P75）</b>以上分批獲利了結。'
      ]
    }
  };

  function renderBasisBoxes(type) {
    // 公司體質評等不隨投資屬性改變
    const st = {
        p1: '均衡標準：營益率在 -1.2% 到 30.3% 間擺盪、2023 業外占稅前淨利 115%，判定「不穩定」。',
        p2: 'Piotroski (2000)：營業現金流 > 0 且 > 淨利 (495.5 億 > 259.7 億)，判定「安全」。',
        p4: 'CAPM 門檻：ROIC/ROE 對比股權成本 6.4%，ROE 8.4% 通過、ROIC 5.0% 未過，判定「警戒 (6過4)」。',
        p5: 'Koller et al. (2020)：2023 年以來僅 2024 年 ROIC 超過 6.4%，判定「弱」。',
        p7: '歷史分位數：' + latestPrice.toFixed(1) + ' 元 = ' + (latestPrice / 99.05).toFixed(2) + 'x P/B，貼近近四年 P25 (56 元)，判定「偏便宜」。'
      };
    const boxes = {
      'basis-co': ['富果法說會備忘錄（2026/12/11）、公司公告、自由財經', '依摘要項目（規模、營收與成本結構、聯盟、客戶、重大事件）整理', '只陳述事實，不評分'],
      'basis-p1': ['玩股網損益表季資料加總（原始來源為公開資訊觀測站）', 'Sloan (1996)：本業與現金支撐的盈餘較能持續；Novy-Marx (2013)：毛利衡量獲利能力', st.p1],
      'basis-p2': ['HiStock 現金流量表、財報狗（2026Q3）', 'Dechow (1994)：盈餘要和現金流對照；自由現金流＝營業現金流 − 資本支出', st.p2],
      'basis-p3': ['HiStock 資產負債表；流動比率取自富果法說會備忘錄', 'Altman (1968)：負債與流動性比率預警財務困境；Piotroski (2000)：看負債比變化方向', '負債比 29.5% → 28.1% → 27.2% 連降，流動比率 472%，判定「安全」'],
      'basis-p4': ['同①②③；股權成本 6.4% 見⑦', 'Koller et al. (2020)：ROIC 高於資本成本才創造價值；Piotroski (2000)：方向性訊號', st.p4],
      'basis-p5': ['毛利率、ROIC 取自①④；運能比較取自中央社與法說會', 'Porter (1979) 五力分析；Dorsey (2008) 護城河類型', st.p5],
      'basis-p6': ['玩股網、旺得富整理的三家公司季報', '同一段期間、同一個運價環境下比較毛利率與 EPS', '相對排名，不設門檻；萬海近洋毛利最高、長榮 ROIC 最高、陽明 P/B 最低'],
      'basis-p7': ['HiStock 月股價淨值比、財報狗每股淨值、經濟日報公債標售、Damodaran 產業 beta', '景氣循環股以淨值比為主（Damodaran, 2012）；股權成本用 CAPM 6.4%（Sharpe, 1964）', st.p7],
      'basis-p8': ['近四季損益（玩股網）；運能與運價預測取自 Xeneta、Drewry', '營收 −20% 壓力測試；Novy-Marx (2011)：固定成本高時獲利對營收更敏感', '實際運價崩跌時租金與油價也會下降，虧損通常比純固定成本模型小'],
      'basis-p9': ['⑨ 用⑦的歷史淨值比分位數；⑩ 用 2026 年前三季季報', 'Barber & Odean (2000)：交易越頻繁報酬越差；⑩ 沿用 Piotroski (2000) 訊號', '觸發價對應 P25／最低／P75；分批比例屬示範判斷'],
      'basis-p12': ['MoneyDJ、旺得富、富果、工商時報、自由財經近一個月新聞', 'Tetlock (2007)：媒體悲觀情緒短暫影響股價；De Bondt & Thaler (1985)：過度反應', '依「對未來一年營業利益的方向」人工判讀正面／中性／負面']
    };
    Object.entries(boxes).forEach(([id, [d, m, c]]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = `
        <div class="p-3.5 rounded-xl border border-dashed border-teal-600/50 bg-teal-500/5 text-xs space-y-1">
          <h4 class="font-bold text-cyan-400">本題依據</h4>
          <p class="text-slate-400"><b class="text-white">數據：</b>${d}</p>
          <p class="text-slate-400"><b class="text-white">方法：</b>${m}</p>
          <p class="text-slate-400"><b class="text-white">判讀標準：</b>${c}</p>
        </div>
      `;
    });
  }

  function updateAllAssessments(type) {
    const capNow = { conservative: 46.6, balanced: 56, aggressive: 63 }[type] || 56;
    const inZone = latestPrice <= capNow;
    const hdr = {
      conservative: inZone ? '進入進場區 / 小額分批' : '觀望 / 等 46.6 元以下',
      balanced: inZone ? '進入進場區 / 分三批' : '先等 / 回到 56 元以下再分批',
      aggressive: inZone ? '可小量波段 / 嚴設停損' : '先等 / 回到 63 元以下'
    };
    // 公司體質評等固定，只有操作建議依屬性改變
    const m = { hdr: hdr[type] || hdr.balanced, p1: '不穩定', p2: '安全', p3: '安全', p4: '綜合評級：警戒 (6過4)', p5: '弱', p7: '偏便宜' };
    const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    setTxt('header-verdict', m.hdr);
    setTxt('badge-p1', m.p1);
    setTxt('badge-p2', m.p2);
    setTxt('badge-p3', m.p3);
    setTxt('badge-p4', m.p4);
    setTxt('badge-p5', m.p5);
    setTxt('badge-p7', m.p7);

    const sixRows = [
        ['1. ROIC (投入資本回報率)', '近四季 5.0% 【推估】', '> CAPM 6.4%', '警戒 (低於資本成本)', 'text-amber-300 font-bold', '隨運價週期波動大'],
        ['2. ROE (股東權益報酬率)', '近四季 8.4%', '> CAPM 6.4%', '通過 (高於股權成本)', 'text-emerald-400 font-bold', '受惠低淨值基期與利息收益'],
        ['3. 營業利益率 (OPM)', '近四季 14.4%', '> 自身循環平均 12.7%', '健康 (通過)', 'text-emerald-400 font-bold', '已排除業外干擾'],
        ['4. 負債比率', '27.2%', '較前期 (29.5%) 下降', '極安全 (通過)', 'text-emerald-400 font-bold', '符合 Piotroski 降債訊號'],
        ['5. 自由現金流 (FCF)', '495.5 億 > 淨利 259.7 億', 'OCF > 0 且 > 淨利', '健康 (通過)', 'text-emerald-400 font-bold', '現金含金量高'],
        ['6. 營收年複合成長率', '2023→2025: +7.8%', '穩定成長', '需觀察 (波動劇烈)', 'text-amber-300 font-bold', '2027 需防供過於求']
      ];
    const tbody = document.getElementById('six-metrics-tbody');
    if (tbody) {
      tbody.innerHTML = sixRows.map(([name, val, thr, status, cls, note]) => `
        <tr>
          <td class="py-2.5 px-3 font-bold text-white">${name}</td>
          <td class="py-2.5 px-3 font-mono text-amber-300">${val}</td>
          <td class="py-2.5 px-3 text-slate-400">${thr}</td>
          <td class="py-2.5 px-3 ${cls}">${status}</td>
          <td class="py-2.5 px-3 text-slate-400">${note}</td>
        </tr>
      `).join('');
    }

    const grid12Data = [
        ['① 獲利體質', '不穩定', 'pill-warn', '營益率 −1% → 30% → 9%'],
        ['② 現金流', '安全', 'pill-ok', '每年營業現金流為正'],
        ['③ 負債', '安全', 'pill-ok', '負債比 27%'],
        ['④ 六指標', '警戒', 'pill-warn', '4 通過 2 警戒'],
        ['⑤ 護城河', '弱', 'pill-bad', '毛利率 4%–35%'],
        ['⑥ 同業比較', '萬海、長榮勝', 'pill-warn', '上半年毛利率最低'],
        ['⑦ 估值', '偏便宜', 'pill-ok', '淨值比 ' + (latestPrice / 99.05).toFixed(2) + ' 倍，近 P25'],
        ['⑧ 壓力測試', '−27% 到轉虧', 'pill-bad', '營收 −20% 時']
      ];
    const static4 = [
      ['⑨ 每週巡檢', '本週無動作', 'pill-info', '等待第一道門訊號'],
      ['⑩ 每季體檢', '通過，留意 Q4', 'pill-ok', '毛利率連三季升'],
      ['⑪ 公司摘要', '77.1 萬 TEU', 'pill-info', '99 艘船'],
      ['⑫ 新聞情緒', '正 4／中 4／負 5', 'pill-info', '11/10 起 13 則']
    ];
    const g12El = document.getElementById('grid12-container');
    if (g12El) {
      g12El.innerHTML = [...grid12Data, ...static4].map(([name, badge, cls, sub]) => `
        <div class="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
          <strong class="block text-sm text-white">${name}</strong>
          <span class="${cls} px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-block">${badge}</span>
          <p class="text-[11px] text-slate-400">${sub}</p>
        </div>
      `).join('');
    }

    const rulerEl = document.getElementById('price-ruler');
    if (rulerEl) {
      const X = v => Math.max(0, Math.min(100, (v - 30) / (110 - 30) * 100));
      rulerEl.innerHTML = `<div class="r"></div><div class="m" style="left:${X(latestPrice)}%">現價 ${latestPrice.toFixed(1)}</div>` +
        [30, 56, 71, 110].map(t => `<span class="t" style="left:${X(t)}%">${t}</span>`).join('');
    }

    renderBasisBoxes(type);

    // Dynamically update Tab 5 (4 Thinkers & Gates/Rules)
    const thinkersMap = {
      conservative: [
        ['批判觀點（致命質疑）', 'text-rose-400', 'border-rose-500/30', '7 倍本益比建立在 Q3 高峰，2027 年新船供給增幅（約 9%）高於需求（6.3%），運價一跌 EPS 可能只剩 1 元多。'],
        ['創意觀點（過度擔心）', 'text-emerald-400', 'border-emerald-500/30', '淨現金每股約 46 元，不會因負債倒閉；但新造船資本支出仍會消耗部分現金。'],
        ['溝通觀點（保守型結論）', 'text-cyan-400', 'border-cyan-500/30', '「寧可錯過，絕不套牢」— 現價 ' + latestPrice.toFixed(1) + ' 元安全邊際不足，耐心等 46.6 元以下的極端價位再看。'],
        ['互動觀點（驗證節點）', 'text-purple-400', 'border-purple-500/30', '必須看到 2027 淡季本業仍能獲利，且 ROIC 站穩 6.4% 以上才考慮進場。']
      ],
      balanced: [
        ['批判觀點（致命質疑）', 'text-rose-400', 'border-rose-500/30', '7 倍本益比建立在 Q3 高峰，2027 年新船供給增幅（約 9%）高於需求（6.3%），運價一跌 EPS 可能只剩 1 元多。'],
        ['創意觀點（過度擔心）', 'text-emerald-400', 'border-emerald-500/30', '淨現金每股約 46 元，市場等於只給本業約 ' + Math.max(0, latestPrice - 46).toFixed(0) + ' 元估值（現價 ' + latestPrice.toFixed(1) + ' − 46），且負債比僅 27.2%，不會倒閉。'],
        ['溝通觀點（穩健型結論）', 'text-cyan-400', 'border-cyan-500/30', '「公司很有錢，但賺多賺少自己決定不了」— 不適合重壓，只適合按 56 元以下區間紀律分批。'],
        ['互動觀點（驗證節點）', 'text-purple-400', 'border-purple-500/30', '緊盯 2027 年 3–4 月歐美線長約談判結果，以及蘇伊士運河全面復航後的運價走勢。']
      ],
      aggressive: [
        ['批判觀點（致命質疑）', 'text-rose-400', 'border-rose-500/30', '2027 年供給大於需求與蘇伊士復航是最大風險，一旦運價連跌需嚴格執行波段停損。'],
        ['創意觀點（過度擔心）', 'text-emerald-400', 'border-emerald-500/30', 'P/B ' + (latestPrice / 99.05).toFixed(2) + 'x 可能過度悲觀：2026Q3 單季 EPS 5.32 元，但能否延續要看運價。'],
        ['溝通觀點（積極型結論）', 'text-cyan-400', 'border-cyan-500/30', '「淨現金 46 元護體、估值修復空間大」— 63 元以下切入，71 元以上分批停利。'],
        ['互動觀點（驗證節點）', 'text-purple-400', 'border-purple-500/30', '觀察農曆年前備貨潮與 SCFI 歐洲線止跌反彈訊號，作為短線波段加減碼依據。']
      ]
    };
    const tg = document.getElementById('thinkers-grid');
    if (tg && thinkersMap[type]) {
      tg.innerHTML = thinkersMap[type].map(([title, col, bdr, desc]) => `
        <div class="bg-slate-950/80 p-4 rounded-xl border ${bdr}"><b class="${col} block mb-1">${title}</b><p class="text-slate-300">${desc}</p></div>
      `).join('');
    }

    const gatesMap = {
      conservative: {
        inGate: '🚪 進場三道門（保守型）：體質安全 → 價格 ≤46.6 元（≤0.47x P/B） → 淡季本業不虧損（單一持股 ≤3.3%）',
        outGate: '🚨 出場三條紅線：跌破進場成本 8%｜連續兩季營業利益為負｜全年自由現金流為負且流動比率 < 200%（Graham 防禦型標準）',
        basisStd: '保守型判讀標準：以歷史最低淨值比取安全邊際（≤46.6元），且設 8% 嚴格停損，絕不越跌越攤平。'
      },
      balanced: {
        inGate: '🚪 進場三道門（穩健型）：體質安全 → 價格 ≤56 元（P25 支撐） → 長約價與淡季獲利確認（三個月分 3 批，每批 1/3）',
        outGate: '🚨 出場三條紅線：連續兩季營業利益為負｜全年扣租賃 FCF 為負且流動比率 < 150%（Graham 積極型標準）｜跌破平均成本 10% 停損、絕不攤平',
        basisStd: '穩健型判讀標準：觸發價對應近四年 P25（56元），並以 Shefrin & Statman (1985) 克服「賺急賣、賠不賣」的處分效果。'
      },
      aggressive: {
        inGate: '🚪 進場三道門（積極型）：淨現金保護 → 63 元以下波段切入 → 長約價確認優於今年再加碼（目標 71 元以上停利）',
        outGate: '🚨 出場三條紅線：蘇伊士全面復航確認且 SCFI 連跌｜跌破平均成本 20%｜觸及 71 元 P75 分批獲利了結',
        basisStd: '積極型判讀標準：以每股淨現金 46 元為下檔保護，在中位數 63 元以下切入、P75 71 元以上分批停利。'
      }
    };
    const gb = document.getElementById('gates-rules-box');
    if (gb && gatesMap[type]) {
      gb.innerHTML = `
        <h3 class="text-sm font-black text-white border-b border-slate-800 pb-2">進場三道門 & 出場三條紅線（依目前風險屬性調整）</h3>
        <p class="text-emerald-400 font-bold">${gatesMap[type].inGate}</p>
        <p class="text-rose-400 font-bold">${gatesMap[type].outGate}</p>
        <div class="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1">
          <p class="text-amber-300 font-bold">⚠️ AI 使用三戒：</p>
          <p class="text-slate-300">一戒「問明牌」（只問明天會不會漲）；二戒「不查證」（未核對財報原始數字）；三戒「讓 AI 決定」（盈虧自負，AI 僅負責整理與壓力測試）。</p>
        </div>
        <div class="p-3.5 rounded-xl border border-dashed border-teal-600/50 bg-teal-500/5 text-xs space-y-1">
          <h4 class="font-bold text-cyan-400">本題依據（依目前風險屬性顯示）</h4>
          <p class="text-slate-400"><b class="text-white">數據：</b>HiStock 近四年淨值比分位數（P25=56元、中位=63.4元、P75=71.3元、最低=46.6元）與 2026Q3 財報。</p>
          <p class="text-slate-400"><b class="text-white">方法：</b>Shefrin & Statman (1985) 處分效果防範、Barber & Odean (2000) 先寫規則再看盤，分批依 Vanguard (2023) 三個月分批法；該研究也指出一次投入約三分之二的時候報酬較高，分批的好處是降低後悔與短期下跌風險。流動比率紅線依 Graham 第 14、15 章。</p>
          <p class="text-slate-400"><b class="text-white">判讀標準：</b>${gatesMap[type].basisStd}</p>
        </div>
      `;
    }
  }

  // 第二層：事實固定，只有門檻依風險承受度不同
  function renderFit(type) {
    const table = document.getElementById('fit-table');
    if (!table) return;
    const keys = ['conservative', 'balanced', 'aggressive'];
    const names = ['🛡️ 保守型', '⚖️ 穩健型', '🚀 積極型'];
    const price = latestPrice;
    // 每格：[門檻, 是否符合, 依據]
    const coe = '股權成本 6.4%＝2.0%＋0.87×5.01%（CAPM）';
    const rows = [
      ['本業獲利', '營業利益（億元）：2023 −17、2024 676、2025 148、2026 前三季 275', [
        ['2023–2025 每年為正', false, 'Graham 防禦型要求長期每年有盈餘（原為 10 年，本頁只有 3 年資料），並改用本業營業利益 (Sloan, 1996)'],
        ['2023–2025 平均為正（269 億）', true, '景氣循環股用多年平均看常態獲利 (Damodaran)'],
        ['2026 前三季為正', true, '以最新財報反映目前景氣；代價是忽略過去的虧損']]],
      ['ROE', '2023 1.6%、2024 20.8%、2025 5.2%、近四季 8.4%', [
        ['每年 ≥ 6.4%', false, `ROE 高於股權成本才創造價值 (Koller et al., 2020)；${coe}；要求每年達標`],
        ['三年平均 ≥ 6.4%（9.2%）', true, '同一門檻，用三年平均降低景氣高低點影響 (Damodaran)'],
        ['近四季 ≥ 6.4%', true, '同一門檻，只看最近一年']]],
      ['ROIC', '2023 −0.4%、2024 12.3%、2025 2.9%、近四季約 5.0%（推估）', [
        ['每年 ≥ 6.4%', false, 'ROIC 高於資本成本才創造價值 (Koller et al., 2020)；以股權成本近似資本成本'],
        ['三年平均 ≥ 6.4%（4.9%）', false, '同一門檻，用三年平均'],
        ['近四季 ≥ 6.4%', false, '同一門檻，只看最近一年']]],
      ['流動比率', '472%（2026Q3）；負債比 27.2%', [
        ['≥ 200%', true, 'Graham《智慧型股票投資人》第 14 章：防禦型投資人'],
        ['≥ 150%', true, 'Graham 第 15 章：積極型投資人（Graham 只分兩型，穩健型比照此標準）'],
        ['≥ 150%', true, 'Graham 第 15 章：積極型投資人']]],
      ['自由現金流（億元）', '2023 −113、2024 784、2025 −109、近四季 135', [
        ['2023–2025 每年為正', false, '要求現金流長期穩定；盈餘要和現金流對照 (Dechow, 1994)'],
        ['2023–2025 合計為正（562）', true, '造船支出集中在特定年度，用三年合計看'],
        ['近四季為正', true, '比照 Piotroski (2000) 看最近一年現金流的做法（原指標為營業現金流）']]],
      ['股價', `${price.toFixed(1)} 元（淨值 99.05 元）`, [
        ['≤ 46.6 元', price <= 46.6, '47 個月淨值比最低值 0.47 倍；安全邊際最大'],
        ['≤ 56 元', price <= 56, '淨值比第 25 百分位 0.565 倍：比歷史上四分之三的月份便宜'],
        ['≤ 63.4 元', price <= 63.4, '淨值比中位數 0.64 倍：不高於歷史常態']]]
    ];
    const sel = keys.indexOf(type);
    const mark = i => i === sel ? 'bg-blue-500/20' : '';
    const cell = (c, i) => `<td class="py-2.5 px-3 ${mark(i)}">${c
      ? `<b class="${c[1] ? 'text-emerald-400' : 'text-rose-400'}">${c[1] ? '✓ 符合' : '✗ 不符合'}</b><br><span class="text-slate-400">要求 ${c[0]}</span><br><span class="text-slate-500 text-[11px]">依據：${c[2]}</span>`
      : '<span class="text-slate-400">不列入</span>'}</td>`;
    table.innerHTML = `<thead><tr class="text-slate-400 border-b border-slate-800"><th class="py-2.5 px-3">項目</th><th class="py-2.5 px-3">公司數字（共同）</th>${
      names.map((n, i) => `<th class="py-2.5 px-3 ${mark(i)}">${n}</th>`).join('')}</tr></thead><tbody class="divide-y divide-slate-800/80">${
      rows.map(([item, fact, cells]) => `<tr><td class="py-2.5 px-3 font-bold text-white">${item}</td><td class="py-2.5 px-3">${fact}</td>${cells.map(cell).join('')}</tr>`).join('')}</tbody>`;
    const mine = rows.map(r => r[2][sel]).filter(Boolean);
    document.getElementById('fit-summary').textContent =
      `${names[sel]}：${mine.length} 項門檻中符合 ${mine.filter(c => c[1]).length} 項`;
  }

  function renderPersona(type) {
    currentPersona = type || currentPersona;
    updateAllAssessments(currentPersona);
    renderFit(currentPersona);
    renderBuyAnswer();
    const p = PERSONA_DATA[currentPersona];
    const container = document.getElementById('persona-content');
    if (!container || !p) return;
    const capP = { conservative: 46.6, balanced: 56, aggressive: 63 }[currentPersona];
    const okP = latestPrice <= capP, gapP = Math.abs(latestPrice - capP).toFixed(1);
    const verdictNow = {
      conservative: okP ? `建議：已進入進場區，可小額試單（低於進場價 ${gapP} 元）` : `建議：觀望等待，不急著進場（高於進場價 ${gapP} 元）`,
      balanced: okP ? `建議：已進入進場區，三個月分三批（低於進場價 ${gapP} 元）` : `建議：先等，回到 56 元以下再分三批（目前高 ${gapP} 元）`,
      aggressive: okP ? `建議：低基期，可分批波段（低於進場價 ${gapP} 元）` : `建議：先等，回到 63 元以下再分批（目前高 ${gapP} 元）`
    }[currentPersona];
    const colorNow = okP ? 'text-emerald-400' : 'text-amber-300';

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-5 bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2.5">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 inline-block">${p.badge}</span>
          <div class="text-base font-black ${colorNow}">${verdictNow}</div>
          <div class="space-y-1 pt-1 border-t border-slate-800/80 text-[11px]">
            <div><span class="text-slate-400">目前即時現價：</span><strong class="font-mono text-white">${latestPrice.toFixed(1)} 元</strong> (P/B ${(latestPrice / 99.05).toFixed(2)}x)</div>
            <div><span class="text-slate-400">建議操作區間：</span><strong class="font-mono text-amber-300">${p.targetRange}</strong></div>
            <div><span class="text-slate-400">資金控管建議：</span><strong class="text-cyan-300">${p.position}</strong></div>
          </div>
        </div>
        <div class="lg:col-span-7 bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2.5">
          <h4 class="font-bold text-white text-xs">📊 專屬評估依據（綜合三版財報數據）</h4>
          <p class="text-slate-300 leading-relaxed">${p.summary.replace('{PB}', (latestPrice / 99.05).toFixed(2)).replace('{NC}', (latestPrice - 46).toFixed(0))}</p>
          <div class="pt-2 border-t border-slate-800/80 space-y-1 text-slate-300 leading-relaxed">
            ${p.actions.map(a => `<p>${a}</p>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  const personaBtns = document.querySelectorAll('.persona-btn');
  const headerSelect = document.getElementById('header-persona-select');

  function syncPersonaUI(type) {
    personaBtns.forEach(b => {
      if (b.getAttribute('data-persona') === type) {
        b.className = 'persona-btn active px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white border border-blue-500 transition';
      } else {
        b.className = 'persona-btn px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-700 text-slate-300 hover:border-blue-500 transition';
      }
    });
    if (headerSelect) headerSelect.value = type;
    renderPersona(type);
  }

  personaBtns.forEach(btn => {
    btn.addEventListener('click', () => syncPersonaUI(btn.getAttribute('data-persona')));
  });

  if (headerSelect) {
    headerSelect.addEventListener('change', (e) => syncPersonaUI(e.target.value));
  }

  syncPersonaUI('balanced');

  // 4. Live Quote
  async function fetchLiveYangMingQuote() {
    try {
      const res = await fetch('https://ws.api.cnyes.com/ws/api/v1/quote/quotes/TWS:2609:STOCK?column=G');
      const json = await res.json();
      const q = json?.data?.[0];
      if (!q || !q['6']) return;

      const price = parseFloat(q['6']);
      latestPrice = price;
      // cnyes 欄位：11＝漲跌（元）、56＝漲跌幅（%）；舊版誤用不存在的 21 欄，導致永遠顯示 0.00%
      const chgAbs = parseFloat(q['11']);
      const prevClose = Number.isFinite(chgAbs) ? price - chgAbs : price;
      const pctRaw = parseFloat(q['56']);
      const changePct = Number.isFinite(pctRaw) ? pctRaw.toFixed(2) : (prevClose ? (((price - prevClose) / prevClose) * 100).toFixed(2) : '0.00');
      const dir = Math.abs(price - prevClose) < 1e-9 ? 0 : (price > prevClose ? 1 : -1);
      const sign = dir > 0 ? '+' : '';
      const colorCls = dir > 0 ? 'text-rose-600' : (dir < 0 ? 'text-emerald-600' : 'text-slate-900');

      const priceEl = document.getElementById('ym-live-price');
      const timeEl = document.getElementById('ym-live-time');
      if (priceEl) {
        priceEl.className = `text-base font-black font-mono ${colorCls}`;
        priceEl.innerHTML = `NT$ ${price.toFixed(1)} <span class="text-[11px] font-normal">(${sign}${changePct}%)</span>`;
      }
      if (timeEl) {
        const now = new Date();
        timeEl.textContent = `(${now.toTimeString().slice(0, 5)} 連線)`;
      }
      const heroDateEl = document.getElementById('hero-data-date');
      if (heroDateEl) {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hhmm = now.toTimeString().slice(0, 5);
        heroDateEl.textContent = `${yyyy}/${mm}/${dd} ${hhmm}`;
      }
      document.querySelectorAll('.ym-inline-price').forEach(el => {
        el.textContent = price.toFixed(1);
      });
      document.querySelectorAll('.pe-now').forEach(el => { el.textContent = (price / 8.03).toFixed(1); });
      renderPersona(currentPersona);
      updateJudge();
      updatePatrol();
    } catch (e) {
      console.warn('Live quote fetch failed:', e);
    }
  }
  // 週巡檢表：隨即時現價連動
  function updatePatrol() {
    const ev = document.getElementById('patrol-entry-v'), tv = document.getElementById('patrol-trim-v');
    if (!ev || !tv) return;
    const hitE = latestPrice <= 56, hitT = latestPrice >= 71;
    ev.textContent = hitE ? '是（已進入進場區）' : '否 (高 ' + (latestPrice - 56).toFixed(1) + ' 元)';
    tv.textContent = hitT ? '是（已觸及）' : '否';
    const t = document.getElementById('patrol-title'), b = document.getElementById('patrol-badge');
    const msg = hitT ? '已觸及減碼線' : (hitE ? '可進場第一批' : '本週無動作');
    if (t) t.textContent = '⑨⑩ ' + msg + '，本季通過';
    if (b) { b.textContent = msg + '；本季體檢通過'; b.className = (hitT ? 'pill-warn' : 'pill-ok') + ' px-2.5 py-0.5 rounded-full text-[10px] font-bold'; }
  }
  // 頁籤 5：直接回答「現價該不該買」，依所選屬性與即時現價判定
  function renderBuyAnswer() {
    const el = document.getElementById('buy-answer');
    if (!el) return;
    const P = latestPrice, T = {
      conservative: { n: '保守型', cap: 46.6, pass: '1/6', pos: '單一持股 ≤ 總資金 3.3%，停損 −8%', why: '本業曾虧損、ROIC 低於股權成本，六項檢查只通過 1 項', pbx: '0.47 倍淨值比（近四年最低）' },
      balanced: { n: '穩健型', cap: 56, pass: '4/6', pos: '單一持股 ≤ 總資金 5%，分三個月買完三批，停損 −10%', why: '六項檢查通過 4 項，價格要落在近四年 P25（56 元）以內', pbx: '0.565 倍淨值比（P25）' },
      aggressive: { n: '積極型', cap: 63, pass: '5/6', pos: '單一持股 ≤ 總資金 10%，分批，停損 −20%；71 元以上分批停利', why: '六項檢查通過 5 項，價格在近四年中位數（63 元）以內就可進場', pbx: '0.64 倍淨值比（中位數）' }
    }[currentPersona] || null;
    if (!T) return;
    const ok = P <= T.cap, diff = Math.abs(P - T.cap).toFixed(1), pct = (Math.abs(P - T.cap) / T.cap * 100).toFixed(1);
    const head = ok ? `可以買（${T.n}）` : `先不要買（${T.n}）`;
    const body = ok
      ? `現價 ${P.toFixed(1)} 元，低於${T.n}進場價 ${T.cap} 元 ${diff} 元（${pct}%）。${T.why}。做法：${T.pos}。`
      : `現價 ${P.toFixed(1)} 元，高於${T.n}進場價 ${T.cap} 元 ${diff} 元（${pct}%）。${T.why}。等跌到 ${T.cap} 元以下（${T.pbx}）再開始；${T.pos}。`;
    const box = (extra) => `<div class="rounded-xl border-2 ${ok ? 'border-emerald-500/60' : 'border-amber-500/60'} bg-slate-950/80 p-4 space-y-1.5">
      <span class="text-[11px] text-slate-400">直接回答（隨上方所選屬性與即時現價改變）</span>
      <strong class="block text-base ${ok ? 'text-emerald-400' : 'text-amber-300'}">${head}</strong>
      <p class="text-slate-300 leading-relaxed">${body}</p>
      ${extra}<p class="text-[11px] text-slate-400">這是依本頁各型門檻（見頁籤 0 第二層）算出的判定，不是個人化投資建議；每股淨值以 99.05 元計。</p></div>`;
    el.innerHTML = box('');
    // 步驟三：把七項審查的判定加總，說明它們怎麼支持上面的結論
    const el2 = document.getElementById('buy-answer2');
    if (el2) {
      const tally = {};
      el2.closest('div.bg-slate-900\\/90').querySelectorAll('table tbody tr').forEach(tr => {
        const k = tr.lastElementChild.textContent.trim(); tally[k] = (tally[k] || 0) + 1;
      });
      const parts = Object.entries(tally).map(([k, n]) => `${k} ${n} 項`).join('、');
      el2.innerHTML = box(`<p class="text-slate-300 leading-relaxed"><b>七項審查的加總：</b>${parts}。標「致命」的是風險確實存在，所以不重壓；標「過度擔心」的是數字撐得住，不必因單日下跌就恐慌；標「需追蹤」的要等 2027 年 3–4 月歐美線長約結果再確認。</p>`);
    }
  }

  // 決策一覽表：依即時現價與各型進場價重新判定
  function updateJudge() {
    renderBuyAnswer();
    document.querySelectorAll('.ym-pb').forEach(el => { el.textContent = (latestPrice / 99.05).toFixed(2); });
    document.querySelectorAll('.ym-roe').forEach(el => { el.textContent = (latestPrice / 99.05 * 6.4).toFixed(1); });
    document.querySelectorAll('.fit-judge').forEach(el => {
      const cap = parseFloat(el.dataset.cap);
      el.textContent = latestPrice <= cap ? el.dataset.in : `${el.dataset.out}（高於進場價 ${(latestPrice - cap).toFixed(1)} 元）`;
    });
  }
  updateJudge();
  fetchLiveYangMingQuote();
  setInterval(fetchLiveYangMingQuote, 30000);

  // 5. Interactive Simulator
  const sRate = document.getElementById('sim-rate');
  const sVol = document.getElementById('sim-vol');
  const sOil = document.getElementById('sim-oil');
  const sPbx = document.getElementById('sim-pbx');
  function calcSim() {
    if (!sRate || !sVol || !sOil || !sPbx) return;
    const r = +sRate.value / 100, v = +sVol.value / 100, o = +sOil.value / 100, pb = +sPbx.value;
    const rev = 641.47 * (1 + r) * (1 + v);
    const cogs = 403.15 * (0.17 * (1 + o) * (1 + v) + 0.27 * (1 + v) + 0.56);
    const oi = rev - cogs - 27.25;
    const pbt = oi + 21.21;
    const ni = pbt > 0 ? pbt * 0.8 : pbt;
    const q = ni / 34.92, y = q * 4;
    const BV = 99.05;
    document.getElementById('o_rate').textContent = (r >= 0 ? '+' : '') + Math.round(r * 100) + '%';
    document.getElementById('o_vol').textContent = (v >= 0 ? '+' : '') + Math.round(v * 100) + '%';
    document.getElementById('o_oil').textContent = (o >= 0 ? '+' : '') + Math.round(o * 100) + '%';
    document.getElementById('o_pbx').textContent = pb.toFixed(2) + ' 倍';
    document.getElementById('r_q').textContent = q.toFixed(2) + ' 元';
    document.getElementById('r_y').textContent = y.toFixed(1) + ' 元';
    document.getElementById('r_oi').textContent = oi.toFixed(1) + ' 億';
    document.getElementById('r_roe').textContent = (y / BV * 100).toFixed(1) + '%';
    document.getElementById('r_px').textContent = (pb * BV).toFixed(1) + ' 元';
    document.getElementById('r_pe').textContent = y > 0 ? (pb * BV / y).toFixed(1) + ' 倍' : '虧損';
    const f = (id, t) => { const e = document.getElementById('f_' + id); if (e) e.textContent = t; };
    f('q', `稅後淨利 ÷ 34.92 億股 = ${ni.toFixed(1)} ÷ 34.92；稅後淨利 = (營業利益 + 業外 21.21) × 0.8（虧損不打稅）`);
    f('y', `單季 EPS × 4 = ${q.toFixed(2)} × 4`);
    f('oi', `營收 − 營業成本 − 營業費用 27.25 = ${rev.toFixed(1)} − ${cogs.toFixed(1)} − 27.25；營收 = 641.47 × (1+運價) × (1+貨量)；成本 = 403.15 × [0.17×(1+油價)×(1+貨量) + 0.27×(1+貨量) + 0.56]`);
    f('roe', `年化 EPS ÷ 每股淨值 99.05 = ${y.toFixed(1)} ÷ 99.05`);
    f('px', `假設淨值比 × 每股淨值 99.05 = ${pb.toFixed(2)} × 99.05`);
    f('pe', y > 0 ? `假設股價 ÷ 年化 EPS = ${(pb * BV).toFixed(1)} ÷ ${y.toFixed(1)}` : '年化 EPS ≤ 0，不計算本益比');
  }
  [sRate, sVol, sOil, sPbx].forEach(el => { if (el) el.addEventListener('input', calcSim); });
  document.querySelectorAll('.sim-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sim-preset').forEach(b => {
        b.className = 'sim-preset px-2.5 py-1 rounded-lg border border-slate-700 text-slate-300 font-bold';
      });
      btn.className = 'sim-preset px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold';
      if (sRate) sRate.value = btn.dataset.r;
      if (sVol) sVol.value = btn.dataset.v;
      if (sOil) sOil.value = btn.dataset.o;
      calcSim();
    });
  });
  calcSim();

  // 6. News List with Filter & Links (Tab 6)
  const NEWS = [
    ['12/14', '中性', '供應鏈碎片化，陽明強化亞洲及南北向航線', 'MoneyDJ', 'https://tw.stock.yahoo.com/news/%E4%BE%9B%E6%87%89%E9%8F%88%E7%A2%8E%E7%89%87%E5%8C%96-%E9%99%BD%E6%98%8E%E5%BC%B7%E5%8C%96%E4%BA%9E%E6%B4%B2%E5%8F%8A%E5%8D%97%E5%8C%97%E5%90%91%E8%88%AA%E7%B7%9A%E5%B8%83%E5%B1%80-022900320.html'],
    ['12/11', '正面', '法說會：12 月中起運價可望走揚，明年歐美長約價有機會優於今年', '旺得富', 'https://wantrich.chinatimes.com/news/20261211900389-420101'],
    ['12/11', '負面', '法說會：2027 年運力增幅近 9%、需求 6.3%，蘇伊士復航運力回流', '旺得富', 'https://wantrich.chinatimes.com/news/20261211900389-420101'],
    ['12/11', '負面', 'Premier Alliance 地中海線 100% 復航蘇伊士，西北歐 75%', '富果', 'https://blog.fugle.tw/post/earnings-call-2609-2026-12-11'],
    ['12/11', '中性', '大盤重挫，貨櫃三雄齊跌，SCFI 卻連三漲', 'FTNN／Yahoo', 'https://tw.stock.yahoo.com/news/%E8%88%AA%E6%B5%B7%E7%8E%8B%E9%80%86%E9%A2%A8%E8%BF%8E%E5%88%A9%E5%A4%9A-%E8%B2%A8%E6%AB%83%E4%B8%89%E9%9B%84%E8%82%A1%E5%83%B9%E9%BD%8A%E8%B7%8C%E9%80%BE3-scfi%E5%8D%BB%E9%80%A33%E6%BC%B2-%E6%AD%90%E6%B4%B2%E7%B7%9A%E9%81%8B%E5%83%B9%E9%A3%8615-85-093600198.html'],
    ['12/11', '中性', '股利政策尚未決定', '中央社', 'https://www.cna.com.tw/news/afe/202612110206.aspx'],
    ['12/10', '負面', '2027 年全球貨櫃運力恐增約一成、供過於求', '商傳媒／PChome', 'https://news.pchome.com.tw/finance/sunmedia/20261210/index-79689038152228329003.html'],
    ['12/10', '正面', '貨櫃三雄 11 月營收年增 66% 起跳，法人估陽明全年營收挑戰史上第四高', '工商時報', 'https://ctee.com.tw/news/20261210700106-430503'],
    ['12/09', '正面', '11 月營收 211.7 億元，年增 66.51%', '自由財經', 'https://ec.ltn.com.tw/article/breakingnews/5668167'],
    ['12/09', '負面', '美國提出新一波 301 條款關稅', '自由財經', 'https://ec.ltn.com.tw/article/breakingnews/5668167'],
    ['12/09', '中性', '復航船舶集中到港，歐亞港口壅塞', '工商時報', 'https://ctee.com.tw/news/20261209701677-430503'],
    ['11/23', '負面', 'SCFI 連 3 週走跌至 3,503.78 點', '旺得富', 'https://wantrich.chinatimes.com/news/20261123900093-420101'],
    ['11/10', '正面', '第三季單季 EPS 5.32 元（僅見搜尋摘要）', '工商時報', 'https://www.ctee.com.tw/news/20261110701558-430503']
  ];
  let AUTO = [];
  const ALLNEWS = () => NEWS.map(([d, s, t, src, u]) => ({ iso: '2026-' + d.replace('/', '-'), date: d, sent: s, title: t, source: src, url: u, tag: '人工' }))
    .concat(AUTO.map(n => ({ ...n, tag: '自動' })))
    .sort((x, y) => y.iso.localeCompare(x.iso));
  let newsFilter = '全部';
  function drawNews(filter) {
    newsFilter = filter || newsFilter;
    const el = document.getElementById('news-list');
    if (!el) return;
    const pill = { '正面': 'pill-ok', '中性': 'pill-info', '負面': 'pill-bad' };
    const all = ALLNEWS();
    const cnt = k => all.filter(n => n.sent === k).length;
    const c1 = document.getElementById('news-count'), c2 = document.getElementById('news-sub');
    if (c1) c1.textContent = `正 ${cnt('正面')}／中 ${cnt('中性')}／負 ${cnt('負面')}`;
    if (c2 && all.length) c2.textContent = `${all[all.length - 1].iso.slice(0, 4)}/${all[all.length - 1].date} – ${all[0].date} 共 ${all.length} 則（人工 ${NEWS.length}、自動 ${AUTO.length}）。壞消息多半來自陽明自己的法說會，新聞標題通常只取好的那一半。`;
    el.innerHTML = all.filter(n => newsFilter === '全部' || n.sent === newsFilter).map(n => `
      <div class="py-2.5 flex items-start gap-3">
        <span class="font-mono text-slate-400 shrink-0">${n.date}</span>
        <span class="${pill[n.sent]} px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0">${n.sent}</span>
        <div>
          <a href="${n.url}" target="_blank" rel="noopener" class="font-medium text-cyan-400 hover:underline">${n.title}</a>
          <span class="text-slate-500 text-[11px] ml-1.5">(${n.source}・${n.tag}${n.tag === '自動' ? '判斷' : '判讀'})</span>
        </div>
      </div>
    `).join('');
  }
  async function loadAutoNews() {
    const live = document.getElementById('news-live');
    try {
      const r = await fetch('news.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      AUTO = Array.isArray(j.items) ? j.items : [];
      if (live) live.textContent = `自動新聞最後更新：${j.updated}（台灣時間，約每 30 分鐘檢查一次；情緒為關鍵字自動判斷）`;
    } catch (e) {
      if (live) live.textContent = '自動新聞暫時讀不到，目前只顯示人工整理的新聞。';
    }
    drawNews();
  }
  document.querySelectorAll('.nf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nf-btn').forEach(b => b.className = 'nf-btn px-2.5 py-1 rounded-lg border border-slate-700 text-slate-300 font-bold');
      btn.className = 'nf-btn px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold';
      drawNews(btn.dataset.f);
    });
  });
  drawNews('全部');
  loadAutoNews();
  setInterval(loadAutoNews, 10 * 60 * 1000);

  // 7. Academic Literature (Tab 7)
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
    ['Grable & Lytton (1999)', '風險承受度的衡量方法。本頁用於區分投資屬性。', 'Grable, J. E., & Lytton, R. H. (1999). Financial risk tolerance revisited: The development of a risk assessment instrument. Financial Services Review, 8(3), 163–181.'],
    ['Sloan (1996)', '本業與現金支撐的盈餘較能持續。', 'Sloan, R. G. (1996). Do stock prices fully reflect information in accruals and cash flows about future earnings? The Accounting Review, 71(3), 289–315.'],
    ['Dechow (1994)', '盈餘要和現金流對照。', 'Dechow, P. M. (1994). Accounting earnings and cash flows as measures of firm performance. Journal of Accounting and Economics, 18(1), 3–42.'],
    ['Novy-Marx (2013)', '毛利是衡量獲利能力的有效指標。', 'Novy-Marx, R. (2013). The other side of value: The gross profitability premium. Journal of Financial Economics, 108(1), 1–28.'],
    ['Novy-Marx (2011)', '固定成本高時，獲利對營收變動更敏感。', 'Novy-Marx, R. (2011). Operating leverage. Review of Finance, 15(1), 103–134.'],
    ['Sharpe (1964)', 'CAPM，用來計算股權成本 6.4%。', 'Sharpe, W. F. (1964). Capital asset prices: A theory of market equilibrium under conditions of risk. Journal of Finance, 19(3), 425–442.'],
    ['Porter (1979)', '五力分析：商品化產業缺乏定價權。', 'Porter, M. E. (1979). How competitive forces shape strategy. Harvard Business Review, 57(2), 137–145.'],
    ['Dorsey (2008)', '護城河的類型與辨識方法。', 'Dorsey, P. (2008). The little book that builds wealth. Wiley.'],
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
