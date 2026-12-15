"""抓 Google 新聞 RSS 的長榮海運相關新聞，依關鍵字規則標註情緒，輸出 news.json。
只用標準函式庫。情緒是關鍵字計分，不是人工或 AI 判讀，會判錯。"""
import json, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime

QUERIES = ['長榮海運 when:14d', '長榮 2603 when:14d']
NEED_ONE = ['長榮海運', '長榮(', '長榮（', '長榮 2603', '長榮2603', '2603']
SHIP_HINT = ['海運', '貨櫃', '航運', '運價', '2609', '航商', '萬海', '陽明', '船', '運力', '蘇伊士', '紅海', 'SCFI', '法說']
EXCLUDE = ['股市爆料同學會', '討論牆', '豐雲學堂', '主力進出分點', '今日股價與討論', '長榮航', '長榮鋼', '長榮大學', '長榮中學', '長榮桂冠', '長榮空廚', 'EVA Air']
POS = ['看旺', '拉貨', '增溫', '月增', '雙增', '年增', '增率', '喊漲', '看好', '調升', '上調', '走揚', '優於', '創高', '大漲', '漲停', '轉盈', '新高', '強勁', '回升', '利多', '上漲', '買超', '獲利成長', '營收成長', '成長']
NEG = ['內線', '疑雲', '年減', '衰退', '虧損', '看淡', '下修', '下調', '下跌', '走跌', '重挫', '大跌', '跌停', '供過於求', '復航', '壅塞', '關稅', '賣超', '利空', '疲弱', '轉虧', '走弱', '下滑', '崩', '減少', '縮水']
TW = timezone(timedelta(hours=8))
MAX_ITEMS = 40

def fetch(q):
    u = 'https://news.google.com/rss/search?q=' + urllib.parse.quote(q) + '&hl=zh-TW&gl=TW&ceid=TW:zh-Hant'
    req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
    return ET.fromstring(urllib.request.urlopen(req, timeout=30).read())

def sentiment(title):
    s = len(re.findall(r'增\d', title)) - len(re.findall(r'[減跌]\d', title)) + sum(title.count(w) for w in POS) - sum(title.count(w) for w in NEG)
    return '正面' if s > 0 else '負面' if s < 0 else '中性'

def main():
    seen, items = set(), []
    for q in QUERIES:
        try:
            root = fetch(q)
        except Exception as e:
            print('fetch failed', q, e, file=sys.stderr)
            continue
        for it in root.findall('./channel/item'):
            raw = (it.findtext('title') or '').strip()
            src = (it.findtext('source') or '').strip()
            title = re.sub(r'\s*-\s*' + re.escape(src) + r'\s*$', '', raw) if src else raw
            key = re.sub(r'[\s\W_]+', '', title)[:14]
            if not title or title in seen or key in seen:
                continue
            if any(x in title for x in EXCLUDE):
                continue
            if not any(x in title for x in NEED_ONE) or not any(x in title for x in SHIP_HINT):
                continue
            try:
                dt = parsedate_to_datetime(it.findtext('pubDate')).astimezone(TW)
            except Exception:
                continue
            seen.add(title); seen.add(key)
            items.append({'iso': dt.strftime('%Y-%m-%d'), 'date': dt.strftime('%m/%d'), 'title': title,
                          'source': src, 'url': (it.findtext('link') or '').strip(), 'sent': sentiment(title)})
    if not items:
        print('no items; keep old file', file=sys.stderr)
        return
    items.sort(key=lambda x: x['iso'], reverse=True)
    items = items[:MAX_ITEMS]
    try:
        old = json.load(open('evergreen-2603/news.json', encoding='utf-8'))
    except Exception:
        old = {}
    if old.get('items') == items:
        print('unchanged')
        return
    out = {'updated': datetime.now(TW).strftime('%Y-%m-%d %H:%M'), 'method': '關鍵字規則自動判斷情緒', 'items': items}
    json.dump(out, open('evergreen-2603/news.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    print('wrote', len(items))

main()
