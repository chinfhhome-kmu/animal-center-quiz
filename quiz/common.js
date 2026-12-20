// 學員頁與教師頁共用：呼叫後端、重試、跳脫文字
const PARAMS = new URLSearchParams(location.search);
const DEMO = PARAMS.get('demo') === '1';                       // 網址加 ?demo=1：不連後端的示範模式，用來預覽畫面
const API = PARAMS.get('api') || window.QUIZ_API;
const READY = DEMO || /^https?:\/\//.test(API || '');
const $ = id => document.getElementById(id);
const esc = v => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** 多人同時送出時 Google 可能暫時拒絕，網路類錯誤自動重試；後端明確說「不行」的就直接回報 */
async function call(body, tries = 5) {
  if (!READY) throw new Error('系統還沒接上後端，請承辦人確認 config.js 的網址');
  for (let i = 0; ; i++) {
    let o = null;
    try {
      if (DEMO) o = await window.DEMO_CALL(body);
      else {
        const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 30000);
        const r = await fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify(body), signal: ctl.signal });
        o = await r.json(); clearTimeout(timer);
      }
    } catch (_) {
      if (i >= tries - 1) throw new Error('連線失敗，請確認網路後再試一次');
      await sleep(800 * Math.pow(1.7, i) + Math.random() * 1200); continue;
    }
    if (o.ok) return o;
    const e = new Error(o.error || '發生錯誤'); e.code = o.code; throw e;
  }
}
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('ulquiz.' + k)); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem('ulquiz.' + k, JSON.stringify(v)); } catch (_) {} },
  del(k) { try { localStorage.removeItem('ulquiz.' + k); } catch (_) {} },
};
const mmss = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
/** 示範模式才載入 demo.js；正式使用時不會載入 */
function boot(start) {
  if (!DEMO) return start();
  const s = document.createElement('script'); s.src = 'demo.js'; s.onload = start; s.onerror = start; document.head.appendChild(s);
}
