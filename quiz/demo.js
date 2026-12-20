// 示範模式（網址加 ?demo=1）：不連 Google 後端，資料只留在這個瀏覽器分頁，用來預覽畫面與講義。
// 這裡沒有正確答案：示範模式的測驗一律以「作答題數」假裝計分，不代表真實成績。
// 閱讀門檻縮短為 1 分鐘，方便試走整個流程。
(function () {
  const cfg = { open: true, session: '示範模式', minMin: 1, pass: 80, pages: (window.LECTURE || []).length || 18, beatSec: 5 };
  const S = { me: null, sec: 0, page: 0, beat: 0, tries: 0, last: null, best: null, pass: false, people: [] };
  const QS = [
    { id: '1', multi: false, q: '（示範題）進入動物中心前，推車或籃子應放在哪裡？', pts: 50, last: 0, opts: [{ n: 1, t: '動物中心門外' }, { n: 2, t: '飼養房內' }, { n: 3, t: '走道上' }] },
    { id: '2', multi: true, q: '（示範題・複選）下列哪些卡牌由使用人填寫？', pts: 50, last: 4, opts: [{ n: 1, t: '籠卡' }, { n: 2, t: '適應期告示牌' }, { n: 3, t: '告知單' }, { n: 4, t: '以上皆是' }] },
  ];
  const done = () => S.sec >= cfg.minMin * 60 && S.page >= cfg.pages;
  const state = () => Object.assign({}, cfg, { me: S.me, read: { sec: S.sec, page: S.page, done: done() }, quiz: { tries: S.tries, last: S.last, best: S.best, pass: S.pass } });
  window.DEMO_CALL = async function (d) {
    await new Promise(r => setTimeout(r, 150));
    const fail = (m, code) => ({ ok: false, error: m, code: code || '' });
    switch (d.action) {
      case 'status': return Object.assign({ ok: true }, cfg);
      case 'login':
        if (!d.name || !d.unit || !d.email) return fail('姓名、單位/系所、E-mail 都要填');
        S.me = { sid: String(d.sid || '').toUpperCase(), name: d.name, unit: d.unit };
        return Object.assign({ ok: true, token: 'demo' }, state());
      case 'me': return S.me ? Object.assign({ ok: true }, state()) : fail('登入已失效，請重新登入', 'AUTH');
      case 'beat': {
        const now = Date.now();
        if (!d.fresh && S.beat && now - S.beat <= 75000) S.sec = Math.round(S.sec + (now - S.beat) / 1000);
        S.beat = now; S.page = Math.max(S.page, Math.min(cfg.pages, Number(d.page) || 0));
        return { ok: true, read: { sec: S.sec, page: S.page, done: done() }, open: true };
      }
      case 'quiz': return done() ? { ok: true, pass: cfg.pass, total: 100, questions: QS } : fail('要先完成閱讀才能測驗', 'READ');
      case 'submit': {
        const score = S.tries === 0 ? 50 : 100;      // 示範：第一次不及格、第二次通過，兩種畫面都看得到
        S.tries++; S.last = score; S.best = Math.max(S.best || 0, score); S.pass = S.pass || score >= cfg.pass;
        return { ok: true, score: score, pass: score >= cfg.pass, passScore: cfg.pass, total: 100, tries: S.tries, best: S.best, passed: S.pass };
      }
      case 't_login': return { ok: true, token: 'demo' };
      case 't_open': cfg.open = !!d.open; return { ok: true, open: cfg.open };
      case 't_data': return {
        ok: true, cfg: Object.assign({ total: 105 }, cfg), now: new Date().toLocaleString('zh-TW'), rosterCount: 5,
        people: [
          { sid: 'A001', name: '王小明', unit: '醫學系', mail: 'a001@example.com', match: '在名單', login: '09:01', sec: 960, page: 18, readDone: true, tries: 1, last: 95, best: 95, pass: true, active: false, stage: '已通過' },
          { sid: 'A002', name: '陳怡君', unit: '藥學系', mail: 'a002@example.com', match: '在名單', login: '09:02', sec: 930, page: 18, readDone: true, tries: 2, last: 75, best: 75, pass: false, active: true, stage: '測驗未通過' },
          { sid: 'A003', name: '林志豪', unit: '生物科技系', mail: 'a003@example.com', match: '姓名不符（名單：林志毫）', login: '09:03', sec: 905, page: 18, readDone: true, tries: 0, last: null, best: null, pass: false, active: true, stage: '可以測驗' },
          { sid: '校外-X999@EXAMPLE.COM', name: '張校外', unit: '○○醫院', mail: 'x999@example.com', match: '非名單', login: '09:05', sec: 420, page: 9, readDone: false, tries: 0, last: null, best: null, pass: false, active: true, stage: '閱讀中' },
        ],
        absent: [{ sid: 'A004', name: '黃雅婷', unit: '護理系' }, { sid: 'A005', name: '吳建宏', unit: '醫技系' }],
      };
    }
    return fail('unknown action');
  };
})();
