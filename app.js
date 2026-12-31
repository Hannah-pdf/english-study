(() => {
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const nav = $('#nav');
const CH = window.HCLASS;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const done = () => store.get('hclass.done', []);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const chev = '<svg class="chev" viewBox="0 0 8 13"><path d="M1 1l5.5 5.5L1 12"/></svg>';
const check = '<span class="done"><svg viewBox="0 0 12 10"><path d="M4.2 9.4L.4 5.6l1.4-1.4 2.4 2.4L10.2.6l1.4 1.4z"/></svg></span>';
const allDrills = () => CH.flatMap(c => (c.drills || []).map(d => ({ ko: d[0], en: d[1], note: d[2] || '', ch: c })));
/* 오늘의 영작 기록: h.daily = { 'YYYY-MM-DD': { ko, en, note, cid, ct } } — 하루 한 번 고정 저장, 백업에 포함 */
const dkey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function dailyDrill() {
  const log = store.get('h.daily', {}), k = dkey();
  if (log[k]) return log[k];
  const all = allDrills(), used = new Set(Object.values(log).map(x => x.en));
  const fresh = all.filter(d => !used.has(d.en)), list = fresh.length ? fresh : all;
  const h = [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const t = list[h % list.length];
  log[k] = { ko: t.ko, en: t.en, note: t.note, cid: t.ch.id, ct: t.ch.title };
  store.set('h.daily', log);
  return log[k];
}

let prevDepth = 0;
function setNav({ back = null, title = '', act = '' }) {
  nav.innerHTML = `<div class="nav-row">
    ${back ? `<a class="nav-back" href="${back.href}"><svg viewBox="0 0 13 21"><path d="M11 1.5L2 10.5l9 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(back.label)}</a>` : '<span class="nav-back"></span>'}
    <span class="nav-title">${esc(title)}</span>
    <span class="nav-act">${act}</span></div>`;
}
function render(html, depth) {
  app.innerHTML = `<div class="view ${depth < prevDepth ? 'back' : ''}">${html}</div>`;
  prevDepth = depth;
  window.scrollTo(0, 0);
  onScroll();
}

/* ── Home ── */
function home() {
  const d = done().length, total = CH.length, pct = d / total;
  const C = 2 * Math.PI * 29;
  const drills = allDrills();
  const t = dailyDrill();
  const past = Object.keys(store.get('h.daily', {})).length - 1;
  setNav({ title: '영어 공부', act: '<a href="#/settings" aria-label="설정" class="gear"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5L19.4 13zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg></a>' });
  render(`<div class="home">
    <div class="home-head"><h1 class="large">영어 공부</h1>
    <p class="lead">${new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })}</p></div>
    <div class="hero">
      <svg class="ring" viewBox="0 0 66 66"><circle class="bg" cx="33" cy="33" r="29"/><circle class="fg" cx="33" cy="33" r="29" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 33 33)"/></svg>
      <div><h2>H-class ${Math.round(pct * 100)}%</h2><p>${total}개 챕터 중 ${d}개 학습 완료</p></div>
    </div>
    <div class="tiles">
      <a class="tile j" href="60-days-challenge/index.html?v=35"><span class="badge">매일 10문장</span><div><h3>English Journey</h3><p>문법 · 영작 · AI 첨삭 · 쉐도잉</p></div><span class="big">60</span></a>
      <a class="tile h" href="#/h"><span class="badge">과외 노트</span><div><h3>Tutoring Notes</h3><p>문법 ${total}챕터 · 영작 ${drills.length}문장</p></div><span class="big">H</span></a>
      <a class="tile" style="background:#17664c;color:white" href="australia-ready/index.html"><span class="badge">12주 실전 훈련</span><div><h3>Australia Ready</h3><p>생활 · 알바 · 경력 · 면접 영어</p></div><span class="big">AU</span></a>

    </div>
    <div class="group-list home-journey"><a class="row" href="#/journey"><span class="ic c-indigo">🔒</span><span class="t"><b>개인 학습 기록</b><small>Daily Conversation · English Diary</small></span>${chev}</a></div>
    <div class="home-today"><div class="sec-h">오늘의 영작</div>
    <button class="today" id="today" style="width:100%;text-align:left">
      <p class="ko">${esc(t.ko)}</p><p class="en">${esc(t.en)}</p>
      <div class="hint">탭해서 정답 보기 · <a href="#/h/${t.cid}">${esc(t.ct)} ›</a></div>
    </button>
    <div class="group-list" style="margin-top:10px">
      <a class="row" href="#/h/daily"><span class="ic c-indigo">◷</span><span class="t"><b>지난 오늘의 영작</b><small>${past > 0 ? `${past}일치 기록 · 어제 문장 다시 보기` : '내일부터 날짜별로 쌓여요'}</small></span>${chev}</a>
    </div></div>
  </div>`, 0);
  $('#today').onclick = e => { if (e.target.closest('a')) return; e.currentTarget.classList.toggle('show'); };
}

/* ── H-class list ── */
function hlist() {
  const d = done();
  setNav({ back: { href: '#/', label: '홈' }, title: 'H-class' });
  render(`<div class="wide hl">
    <h1 class="large">H-class</h1>
    <p class="lead">과외 필기 기반 문법 노트</p>
    <label class="search"><svg viewBox="0 0 16 16"><path d="M11.7 10.3l3.6 3.6-1.4 1.4-3.6-3.6a6.5 6.5 0 1 1 1.4-1.4zM6.5 11a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z"/></svg><input id="q" type="search" placeholder="검색 (예: 관계대명사, enough)"></label>
    <div class="group-list hl-tools">
      <a class="row" href="#/h/drill"><span class="ic c-blue">✎</span><span class="t"><b>영작 연습</b><small>전체 ${allDrills().length}문장 · 카드 / 목록</small></span>${chev}</a>
      <a class="row" href="#/h/fix"><span class="ic c-red">✕</span><span class="t"><b>오답노트</b><small>자주 틀린 표현 ${window.FIXES.length}개</small></span>${chev}</a>
    </div>
    <div class="sec-h">문법 챕터</div>
    <div class="group-list" id="chl">
      ${CH.map(c => `<a class="row" href="#/h/${c.id}" data-s="${esc((c.title + c.sub + c.html.replace(/<[^>]+>/g, ' ')).toLowerCase())}">
        <span class="ic c-${c.color}${c.glyph.length>4?' long':''}">${esc(c.glyph)}</span>
        <span class="t"><b>${c.no}. ${esc(c.title)}</b><small>${esc(c.sub)}</small></span>
        ${d.includes(c.id) ? check : ''}${chev}</a>`).join('')}
    </div>
    <p class="foot">원본: 영어과외 필기 148쪽 · 파란 <b>보충</b>은 필기에 없는 설명, 주황 <b>교정</b>은 바로잡은 부분</p>
  </div>`, 1);
  $('#q').oninput = e => {
    const v = e.target.value.trim().toLowerCase();
    document.querySelectorAll('#chl .row').forEach(r => r.style.display = !v || r.dataset.s.includes(v) ? '' : 'none');
  };
}

/* ── Chapter ── */
function chapter(id, tab) {
  const c = CH.find(x => x.id === id);
  if (!c) return hlist();
  const hasDrill = c.drills && c.drills.length;
  tab = hasDrill && tab === 'drill' ? 'drill' : 'note';
  const isDone = done().includes(c.id);
  const idx = CH.indexOf(c), next = CH[idx + 1];
  setNav({ back: { href: '#/h', label: 'H-class' }, title: c.title });
  render(`<div class="wide chp">
    <nav class="ch-side" aria-label="문법 챕터">${CH.map(x => `<a href="#/h/${x.id}"${x.id === c.id ? ' aria-current="page"' : ''}><i>${x.no}</i><span>${esc(x.title)}</span></a>`).join('')}</nav>
    <div class="ch-main">
    <div class="ch-head"><span class="ic c-${c.color}${c.glyph.length>4?' long':''}">${esc(c.glyph)}</span><div><h1>${esc(c.title)}</h1><p>${esc(c.sub)} · ${c.pages}</p></div></div>
    ${hasDrill ? `<div class="seg"><button data-t="note" class="${tab === 'note' ? 'on' : ''}">노트</button><button data-t="drill" class="${tab === 'drill' ? 'on' : ''}">영작 ${c.drills.length}</button></div>` : ''}
    <div id="body">${tab === 'note' ? c.html : drillList(c.drills.map(d => ({ ko: d[0], en: d[1], note: d[2] || '' })))}</div>
    <button class="donebtn ${isDone ? 'on' : ''}" id="done">${isDone ? '✓ 학습 완료' : '학습 완료로 표시'}</button>
    ${next ? `<div class="group-list" style="margin-top:12px"><a class="row" href="#/h/${next.id}"><span class="ic c-${next.color}${next.glyph.length>4?' long':''}">${esc(next.glyph)}</span><span class="t"><small>다음 챕터</small><b>${next.no}. ${esc(next.title)}</b></span>${chev}</a></div>` : ''}
    <p class="source">원본 필기 ${c.pages}</p>
    </div>
  </div>`, 2);
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { location.replace(`#/h/${c.id}${b.dataset.t === 'drill' ? '/drill' : ''}`); });
  $('#done').onclick = () => {
    let d = done(); d = d.includes(c.id) ? d.filter(x => x !== c.id) : [...d, c.id]; store.set('hclass.done', d);
    const on = d.includes(c.id); const b = $('#done'); b.classList.toggle('on', on); b.textContent = on ? '✓ 학습 완료' : '학습 완료로 표시';
  };
  bindDrills();
  document.querySelectorAll('.pic').forEach(p => p.onclick = () => p.classList.toggle('open'));
}

function drillList(list) {
  return `<div class="bar-btns"><button class="pbtn" id="openAll">모두 펼치기</button><button class="pbtn" id="closeAll">모두 접기</button></div>` +
    list.map((d, i) => `<button class="drill"><span class="q"><i>${i + 1}</i><span>${esc(d.ko)}</span></span>
      <span class="peek">탭해서 정답 보기</span>
      <span class="a"><div><p>${esc(d.en)}</p>${d.note ? `<small>${esc(d.note)}</small>` : ''}${d.ch ? `<span class="golink" data-href="#/h/${d.ch.id}">관련 문법 · ${esc(d.ch.title)} ›</span>` : ''}</div></span></button>`).join('');
}
function bindDrills() {
  document.querySelectorAll('.drill').forEach(b => b.onclick = e => {
    const g = e.target.closest('.golink'); if (g) { location.hash = g.dataset.href; return; }
    b.classList.toggle('open');
  });
  const o = $('#openAll'), c = $('#closeAll');
  if (o) o.onclick = () => document.querySelectorAll('.drill').forEach(b => b.classList.add('open'));
  if (c) c.onclick = () => document.querySelectorAll('.drill').forEach(b => b.classList.remove('open'));
}

/* ── All drills: flashcards / list ── */
function drills(mode) {
  let list = allDrills();
  mode = mode === 'list' ? 'list' : 'card';
  setNav({ back: { href: '#/h', label: 'H-class' }, title: '영작 연습' });
  const seg = `<div class="seg"><button data-m="card" class="${mode === 'card' ? 'on' : ''}">카드</button><button data-m="list" class="${mode === 'list' ? 'on' : ''}">목록</button></div>`;
  if (mode === 'list') {
    render(`<div class="wide"><h1 class="large">영작 연습</h1><p class="lead">한국어를 보고 먼저 말해 본 뒤 탭하세요</p>${seg}<div class="drill-cols">${drillList(list)}</div></div>`, 2);
    bindDrills();
  } else {
    let order = store.get('hclass.order', null);
    if (!order || order.length !== list.length) { order = list.map((_, i) => i); }
    let i = Math.min(store.get('hclass.pos', 0), list.length - 1);
    render(`<h1 class="large">영작 연습</h1><p class="lead">카드를 탭하면 뒤집혀요</p>${seg}
      <p class="fc-count" id="cnt"></p>
      <div class="flash" id="fc"><div class="inner"><div class="face front"><small id="fch"></small><p id="fko"></p></div><div class="face back"><small>정답</small><p id="fen"></p><em id="fnote"></em><span class="golink" id="fgo"></span></div></div></div>
      <div class="fc-nav"><button class="pbtn" id="prev">이전</button><button class="pbtn" id="shuf">섞기</button><button class="pbtn" id="next">다음</button></div>`, 2);
    const fc = $('#fc');
    const show = () => {
      const d = list[order[i]];
      fc.classList.remove('flip');
      setTimeout(() => { $('#fko').textContent = d.ko; $('#fen').textContent = d.en; $('#fnote').textContent = d.note; $('#fch').textContent = d.ch.title; $('#fgo').textContent = `관련 문법 · ${d.ch.title} ›`; $('#fgo').dataset.href = `#/h/${d.ch.id}`; }, fc.classList.contains('flip') ? 250 : 0);
      $('#cnt').textContent = `${i + 1} / ${list.length}`;
      store.set('hclass.pos', i);
    };
    fc.onclick = e => { const g = e.target.closest('.golink'); if (g && fc.classList.contains('flip')) { location.hash = g.dataset.href; return; } fc.classList.toggle('flip'); };
    $('#next').onclick = () => { i = (i + 1) % list.length; show(); };
    $('#prev').onclick = () => { i = (i - 1 + list.length) % list.length; show(); };
    $('#shuf').onclick = () => { for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } store.set('hclass.order', order); i = 0; show(); };
    let sx = 0; fc.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    fc.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) { (dx < 0 ? $('#next') : $('#prev')).click(); } });
    show();
  }
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => location.replace(`#/h/drill${b.dataset.m === 'list' ? '/list' : ''}`));
}

/* ── Fix note ── */
function fixes() {
  setNav({ back: { href: '#/h', label: 'H-class' }, title: '오답노트' });
  render(`<div class="wide"><h1 class="large">오답노트</h1><p class="lead">과외 첨삭에서 반복된 실수</p>
    <div class="fixlist"><div class="fixes">${window.FIXES.map(f => `<div><s>${esc(f[0])}</s><b>${esc(f[1])}</b>${f[2] ? `<small>${esc(f[2])}</small>` : ''}</div>`).join('')}</div></div></div>`, 2);
}


/* ── 백업 / 복원 / 설정 ── */
const BK_SKIP = ['toeic.pw', 'backup.last'];
function userKeys() { const ks = []; try { for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (!BK_SKIP.includes(key)) ks.push(key); } } catch {} return ks; }
function backupNudge() {
  const ks = userKeys().filter(k => /^(t\.(test\.log|known|notes|wrong|g\.log|done)|hclass\.done)$/.test(k));
  if (!ks.length) return '';
  const last = store.get('backup.last', 0), days = Math.floor((Date.now() - last) / 864e5);
  if (last && days < 7) return '';
  return `<a class="nudge" href="#/settings"><span class="ic sf" style="background:#ff9500"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="M12 3l-5 5h3v6h4V8h3l-5-5zM5 18v2h14v-2H5z"/></svg></span><span class="t"><b>학습 기록 백업하기</b><small>${last ? `${days}일 전에 마지막으로 백업했어요` : '기록은 이 휴대폰에만 있어요. 한 번 저장해 두세요'}</small></span>${chev}</a>`;
}
function exportData() {
  const data = {}; userKeys().forEach(k => { data[k] = localStorage.getItem(k); });
  return { app: 'english-study', v: 1, at: new Date().toISOString(), data };
}
async function doBackup(btn) {
  const json = JSON.stringify(exportData());
  const name = `영어공부-백업-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: '영어 공부 백업' }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
    store.set('backup.last', Date.now()); btn.textContent = '저장했어요 ✓'; settings();
  } catch (e) { if (e && e.name === 'AbortError') return; btn.textContent = '저장하지 못했어요'; }
}
function settings() {
  const last = store.get('backup.last', 0);
  const n = userKeys().length;
  setNav({ back: { href: '#/', label: '홈' }, title: '설정' });
  render(`
    <h1 class="large">설정</h1>
    <div class="sec-h">학습 기록 백업</div>
    <section class="card">
      <p style="margin-top:0">진도, 테스트 기록, 외운 단어, 오답노트는 <b>이 휴대폰에만</b> 저장돼요. 파일로 저장해 두면 휴대폰을 바꾸거나 앱을 지워도 되살릴 수 있어요.</p>
      <p class="mute">${last ? `마지막 백업: ${new Date(last).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : '아직 백업한 적이 없어요'} · 저장 항목 ${n}개</p>
      <button class="btn-primary" id="bk" type="button">백업 파일 저장</button>
      <label class="btn-plain filebtn">백업 파일로 복원<input type="file" id="rs" accept="application/json,.json" hidden></label>
      <p class="mute" id="rsmsg" style="text-align:center;margin:0"></p>
    </section>
    <p class="foot">아이폰은 '파일에 저장'을 고르면 iCloud Drive에 보관돼요. 일주일에 한 번 저장을 추천해요.</p>
    <div class="sec-h">단어 발음</div>
    <div class="group-list">
      <label class="row"><span class="t"><b>문제가 나오면 자동으로 발음</b><small>단어 테스트에서 영어 단어를 읽어 줘요</small></span><span class="sw"><input type="checkbox" id="as" ${store.get('t.autoSpeak', true) ? 'checked' : ''}><span></span></span></label>
    </div>`, 1);
  $('#bk').onclick = e => doBackup(e.currentTarget);
  $('#as').onchange = e => store.set('t.autoSpeak', e.target.checked);
  $('#rs').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== 'english-study' || !j.data) throw 0;
      Object.entries(j.data).forEach(([k, v]) => { if (!BK_SKIP.includes(k)) localStorage.setItem(k, v); });
      $('#rsmsg').textContent = `${new Date(j.at).toLocaleDateString('ko-KR')} 백업으로 되돌렸어요 ✓`;
    } catch { $('#rsmsg').textContent = '이 앱의 백업 파일이 아니에요'; }
  };
}

/* ── Placeholders ── */
function soon(name, sub) {
  setNav({ back: { href: '#/', label: '홈' }, title: name });
  render(`<h1 class="large">${name}</h1><p class="lead">${sub}</p>
    <div class="empty"><div class="em">곧 추가돼요</div><p>H-class처럼 챕터별로 채워질 공간이에요.</p></div>`, 1);
}

/* ── 지난 오늘의 영작 ── */
function dailyLog() {
  const log = store.get('h.daily', {});
  const keys = Object.keys(log).sort().reverse(), today = dkey();
  const y = new Date(); y.setDate(y.getDate() - 1); const yest = dkey(y);
  const label = k => { const [Y, M, D] = k.split('-').map(Number); const w = '일월화수목금토'[new Date(Y, M - 1, D).getDay()];
    return `${M}월 ${D}일 (${w})${k === today ? ' · 오늘' : k === yest ? ' · 어제' : ''}`; };
  setNav({ back: { href: '#/', label: '홈' }, title: '오늘의 영작 기록' });
  render(`
    <h1 class="large">오늘의 영작 기록</h1>
    <p class="lead">홈에 나왔던 문장이 날짜별로 남아요. 먼저 말해 보고 탭하세요</p>
    ${keys.map(k => { const t = log[k]; return `
      <div class="sec-h">${label(k)}</div>
      <button class="today dl" type="button" style="width:100%;text-align:left">
        <p class="ko">${esc(t.ko)}</p><p class="en">${esc(t.en)}</p>
        ${t.note ? `<div class="hint dn">${esc(t.note)}</div>` : ''}
        <div class="hint">탭해서 정답 보기 · <a href="#/h/${t.cid}">${esc(t.ct)}</a></div>
      </button>`; }).join('')}
  `, 1);
  document.querySelectorAll('.dl').forEach(b => b.onclick = e => { if (e.target.closest('a')) return; b.classList.toggle('show'); });
}

/* ── shared helpers for other sections ── */
window.UI = { setNav, render, esc, store, chev, check, $ };


/* Daily conversation archive */
const conversations = [{"date":"2026-12-01","title":"업무와 취미","rows":[["A","Hi! How are you?","안녕! 어떻게 지내?"],["B","I'm good. How about you?","잘 지내. 너는?"],["A","I'm doing great! What's been keeping you busy these days?","잘 지내! 요즘 뭐 때문에 바빠?"],["B","Currently, I'm a little busy because I'm managing a project, but it's almost finished.","프로젝트를 관리하느라 조금 바쁘지만 거의 끝났어."],["A","That sounds like a lot of work. What kind of project are you managing?","어떤 프로젝트를 관리하고 있어?"],["B","I'm managing a system using forest watershed data.","산림유역 데이터를 활용하는 시스템을 관리하고 있어."],["A","Is it a challenging project?","어려운 프로젝트야?"],["B","It has a relatively small budget, but it's quite challenging because we have to develop a lot of features.","예산은 적지만 개발할 기능이 많아서 어려워."],["A","Do you have to work on it late at night?","야근해야 해?"],["B","Sometimes I have to work late, but I don't want to because this project has a very small budget. So I don't want to spend too much time on it.","가끔 야근하지만 예산이 적어서 너무 많은 시간을 쓰고 싶지 않아."],["A","I totally get that. Working late for a small project feels like it's not worth it. What do you usually do to relax after you finish working?","이해해. 퇴근 후 보통 뭐 하면서 쉬어?"],["B","I usually play PC games, especially FPS games. These days, I've been playing Overwatch.","주로 PC 게임, 특히 FPS 게임을 해. 요즘은 오버워치를 해."],["A","What do you like about Overwatch?","오버워치의 어떤 점이 좋아?"],["B","This game doesn't have many characters, but each character has special abilities.","캐릭터가 많지는 않지만 각각 특별한 능력이 있어."],["A","Which one is your favorite?","가장 좋아하는 캐릭터는?"],["B","My favorite character is Anran. She's a Chinese character. She attacks nearby enemies with her flaming fans.","안란이야. 중국 캐릭터이고 불꽃 부채로 주변 적을 공격해."]],"fixes":[["work late night","work late","야근하다"],["this project is very small budget","this project has a very small budget","예산이 적다"],["spend time in this project","spend time on this project","spend time on + 대상"],["wanna want to","wanna / want to","wanna = want to"],["this game don't have","this game doesn't have","3인칭 단수"],["each characters have","each character has","each + 단수명사 + 단수동사"],["a forest watersheds","forest watershed data","data는 여기서 불가산명사"]],"grammar":[["a system using forest watershed data","현재분사: a system that uses forest watershed data"],["a project related to forests and watersheds","a project that is related to forests and watersheds"],["a report written in English","과거분사: a report that was written in English"],["I solved a problem discussed in yesterday's meeting.","solved는 본동사, discussed는 과거분사"]]},{"date":"2026-12-03","title":"Christmas, Friends & Daily Life","rows":[["A","Do you have a favorite holiday?","가장 좋아하는 기념일이 있어?"],["B","Christmas is my favorite holiday.","크리스마스가 가장 좋아하는 기념일이야."],["A","Do you usually decorate your home for it?","보통 집을 꾸며?"],["B","I used to put up a Christmas tree when I was in elementary school and college, but I don't do that anymore.","초등학생과 대학생 때는 트리를 설치하곤 했지만 이제는 하지 않아."],["A","What did your decorations look like?","장식은 어떻게 생겼어?"],["B","This year, I want to make a Christmas tree out of green grapes and tomatoes.","올해는 청포도와 토마토로 트리를 만들고 싶어."],["A","What other snacks would you use for the tree?","다른 어떤 간식을 사용할 거야?"],["B","I'll use cheese to make star-shaped decorations.","치즈로 별 모양 장식을 만들 거야."],["A","Do you think you'll actually try making a food tree this year?","올해 정말 음식으로 트리를 만들어 볼 거야?"],["B","Yes, I'm planning to make one this Christmas.","응, 이번 크리스마스에 만들 계획이야."],["A","Are you going to eat the decorations after you finish making it?","다 만들고 장식을 먹을 거야?"],["B","Yes, of course!","응, 당연하지!"],["A","Who are you making it for?","누구를 위해 만드는 거야?"],["B","Sorry, could you say that again?","미안, 다시 말해 줄래? (복습용 답변)"],["A","Do you like cooking your own meals at home?","집에서 직접 요리하는 걸 좋아해?"],["B","Actually, I got an oven for my birthday. If I have time, I'd like to bake some cookies.","사실 생일 선물로 오븐을 받았어. 시간이 나면 쿠키를 굽고 싶어. (문맥상 복원)"],["A","What kind of cookies do you want to make?","어떤 쿠키를 만들고 싶어?"],["B","I'd like to make chocolate cookies, too. But I've never used an oven before, so I don't know how to use it.","나도 초콜릿 쿠키를 만들고 싶지만 오븐을 써 본 적이 없어서 사용법을 몰라."],["A","Do you have someone who can help you learn how to use it?","사용법을 알려줄 사람이 있어?"],["B","If I have time, I'd like to invite my friends over so we can figure out how to use the oven together.","시간이 되면 친구들을 초대해서 함께 오븐 사용법을 알아보고 싶어."],["A","Do you and your friends often cook together?","친구들과 자주 요리해?"],["B","No, this will be our first time cooking together, but I often invite my friends over.","아니, 함께 요리하는 건 처음이지만 친구들을 자주 초대해."],["A","What do you and your friends usually do when they come over to your place?","친구들이 놀러 오면 보통 뭐 해?"],["B","These days, we don't have much time to meet up. But two or three years ago, I often met my friends because I lived in Seoul back then.","요즘은 만날 시간이 별로 없지만 2~3년 전 서울에 살 때는 자주 만났어."],["A","How do you like living there compared to Seoul?","서울과 비교해서 사는 건 어때?"],["B","Seoul is more crowded and has a lot of convenience stores. Daejeon is much quieter and less crowded.","서울은 사람이 많고 편의점도 많아. 대전은 훨씬 조용하고 덜 붐벼. (문맥상 복원)"],["A","Is it easy to get around your town without a car?","차 없이 이동하기 편해?"],["B","Actually, I don't have a car, so I don't go out much. That's why I often get bored.","차가 없어서 외출을 자주 하지 않아. 그래서 자주 심심해."],["A","Do you use public transportation, like buses or subways, to get around?","대중교통을 이용해?"],["B","I'd like to take the bus or subway, but public transportation isn't very convenient in my area. I have to wait a long time for the bus, so I need to leave early when I meet my friends.","버스나 지하철을 타고 싶지만 동네 교통이 불편해. 버스를 오래 기다려야 해서 친구를 만날 때 일찍 출발해야 해. (문맥상 복원)"],["A","Let's talk again soon, OK?","곧 다시 이야기하자."],["B","Sure! It was nice talking to you. See you later!","좋아! 이야기해서 즐거웠어. 또 봐! (복습용 답변)"]],"fixes":[["I made a tree.","I put up a Christmas tree.","트리 설치"],["Now I didn't make a tree.","I don't do that anymore.","현재 습관"],["green grape and tomato","green grapes and tomatoes","복수형"],["if I have a time","if I have time","불가산명사"],["I didn't use oven.","I've never used an oven before.","현재완료 경험"],["my friends and me","my friends and I","주어"],["it will first time","It will be the first time.","will be + 명사"],["invite my friends at my home","invite my friends over","집에 초대"],["This day","These days","요즘"],["I often meet my friends","I often met my friends","과거"],["I'm live in Seoul","I lived in Seoul back then.","과거 시제"],["Daejeon and Seoul is so far","Daejeon and Seoul are far apart.","복수 주어"],["convenient store","convenience store","편의점"],["I don't have cars","I don't have a car","단수"],["I'm very Sim Sim","I'm really bored.","심심하다"],["bus is very long time","I have to wait a long time for the bus.","문맥상 복원"]],"grammar":[["used to + 동사원형","과거 습관: I used to live in Seoul."],["I've never + p.p.","경험: I've never used an oven before."],["If I have time","time은 여기서 불가산명사."],["how to + 동사원형","방법: I don't know how to use it."],["more crowded / much quieter / less crowded","비교급"],["Sorry, I didn't catch that. / Could you say that again?","못 알아들었을 때 다시 질문하기"],["make A out of B / star-shaped / bake","재료로 만들다 / 별 모양 / 굽다"],["figure out / invite someone over / come over / meet up / back then","알아내다 / 초대하다 / 놀러 오다 / 만나다 / 그 당시"],["get around / public transportation / wait for / leave early","이동하다 / 대중교통 / 기다리다 / 일찍 출발하다"],["bored vs. boring","느끼는 사람은 bored, 원인은 boring"],["학습 자료 안내","Duolingo Lily 대화 19장 기반. 일부 음성 인식 오류는 문맥상 복원했으며 복습용 답변은 실제 발화와 구분함."]]}];
const learning = window.JourneyLearning;
const journeyToday = () => learning.today();
const studyDays = () => learning.read().records;
const archiveDates = () => [...new Set([...conversations.map(item => item.date),
  ...Object.keys(studyDays()).filter(date => studyDays()[date].conversation.length)])].sort().reverse();

function studyFields(item) {
  return [['영어 원문', item.original], ['교정 문장', item.corrected], ['자연스러운 표현', item.natural],
    ['문법 설명', item.grammarKo], ['복습 표현', item.reviewExpressions?.join(' · ')]]
    .filter(([, value]) => value).map(([label, value]) =>
      '<dt>' + label + '</dt><dd>' + esc(value) + '</dd>').join('');
}

function learningImport() {
  setNav({back:{href:'#/journey',label:'Journey'},title:'학습 기록 가져오기'});
  render('<h1 class="large">학습 기록 가져오기</h1><section class="card"><p>Dashboard에서 만든 JSON을 선택하세요. 가져온 일기와 회화는 이 브라우저에 저장됩니다.</p><label>학습 기록 JSON <input id="j-import" type="file" accept=".json,application/json"></label><p id="j-result" role="status"></p></section>',2);
  $('#j-import').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    const result = $('#j-result');
    try {
      learning.importRecords(JSON.parse(await file.text()));
      result.textContent = '학습 기록을 가져왔습니다.';
    } catch (error) {
      result.textContent = error instanceof SyntaxError ? 'JSON 파일 형식을 확인하세요.' : error.message;
    } finally {
      event.target.value = '';
    }
  };
}

function reviewTasks() {
  return learning.tasks(learning.read(), conversations, diaries());
}

function learningReview(date) {
  const day = learning.validDate(date) ? date : journeyToday();
  const fromCalendar = learning.validDate(date);
  const tasks = reviewTasks().filter(task => fromCalendar ? task.due === day : true);
  const groups = fromCalendar ? [['예정 및 완료', tasks]] : [
    ['오늘까지 복습', tasks.filter(task => !task.done && task.due <= day)],
    ['예정', tasks.filter(task => !task.done && task.due > day)],
    ['완료', tasks.filter(task => task.done)]
  ];
  setNav({back:{href:'#/journey/'+day,label:'Journey'},title:'1·3·7일 복습'});
  render('<h1 class="large">1·3·7일 복습</h1><p class="lead">'+day+'</p>'+groups.map(([label, items]) =>
    '<h2 class="sec-h">'+label+'</h2><section class="card">'+(items.length ? items.map(task =>
      '<div class="j-review-item"><label><input type="checkbox" '+(task.done?'checked':'')+' data-task="'+esc(task.key)+'"> '+
      esc(task.expressions.join(' · '))+'</label><small><a href="'+task.href+'">'+task.date+' 학습</a> · '+task.interval+'일차 · '+task.due+'</small></div>'
    ).join('') : '<p class="mute">복습할 표현이 없습니다.</p>')+'</section>').join('')+'<p id="j-review-error" role="alert"></p>',2);
  document.querySelectorAll('[data-task]').forEach(box => box.onchange = () => {
    try {
      learning.mark(box.dataset.task, box.checked);
    } catch {
      box.checked = !box.checked;
      $('#j-review-error').textContent = '복습 상태를 저장하지 못했습니다.';
    }
  });
}

function conversation(date, mode) {
  const legacy = conversations.find(x => x.date === date);
  const records = studyDays();
  const imported = records[date]?.conversation ?? [];
  const item = legacy || (imported.length ? {date, title:'Daily Conversation', rows:[], fixes:[], grammar:[]} : null);
  const details = imported.map(entry => '<section class="card"><dl class="j-study-fields">'+studyFields(entry)+'</dl></section>').join('');
  setNav({back:{href:item?'#/conversation':'#/journey',label:item?'회화 기록':'Journey'},title:'오늘의 영어회화'});
  if (!item) return render('<h1 class="large">오늘의 영어회화</h1><p class="lead">날짜별 대본 · 교정 · 말하기 복습</p><div class="group-list">'+archiveDates().map(date => conversations.find(item => item.date === date) || {date, title:records[date].conversation[0].title || 'Daily Conversation'}).map(x=>'<a class="row" href="#/conversation/'+x.date+'"><span class="ic c-indigo">A/B</span><span class="t"><b>'+esc(x.title)+'</b><small>'+esc(x.date)+'</small></span>'+chev+'</a>').join('')+'</div>',1);
  if (!legacy) return render('<h1 class="large">Daily Conversation</h1><p class="lead">'+date+'</p>'+details,2);
  const practice = mode === 'practice';
  const body = item.rows.map(([role,en,ko]) => practice && role === 'B' ? '<button class="drill"><span class="q"><i>B</i><span>'+esc(ko)+'</span></span><span class="peek">영어로 말한 뒤 정답 보기</span><span class="a"><div><p>'+esc(en)+'</p></div></span></button>' : '<section class="card"><b>'+role+'</b><p>'+esc(en)+'</p><small class="mute">'+esc(ko)+'</small></section>').join('');
  render('<h1 class="large">'+esc(item.title)+'</h1><p class="lead">'+item.date+'</p><div class="seg"><button id="cvscript" class="'+(!practice?'on':'')+'">대본</button><button id="cvpractice" class="'+(practice?'on':'')+'">말하기 복습</button></div>'+body+'<div class="sec-h">교정 표현</div><div class="fixlist"><div class="fixes">'+item.fixes.map(f=>'<div><s>'+esc(f[0])+'</s><b>'+esc(f[1])+'</b><small>'+esc(f[2])+'</small></div>').join('')+'</div></div><div class="sec-h">핵심 문법 및 표현</div><section class="card">'+item.grammar.map(g=>'<p><b>'+esc(g[0])+'</b><br><small>'+esc(g[1])+'</small></p>').join('')+'</section>',2);
  $('#cvscript').onclick=()=>location.hash='#/conversation/'+item.date;
  $('#cvpractice').onclick=()=>location.hash='#/conversation/'+item.date+'/practice';
  bindDrills();
}


const diarySeed = {"date":"2026-12-01","title":"A Productive Day","time":"","weather":"","photo":"","corrected":"I spent a productive day. I practiced speaking English.\nLately, I have felt overwhelmed because of the project, but it is almost finished, so I am relieved.\nToday, I reflected on my past. I wanted to make progress in my life, but lately I have struggled with it because I've been too busy.\nBut since yesterday, I've managed to make time to study English.\nI am looking forward to speaking English fluently. I am determined to keep practicing speaking English.\nCome on, Haneul. You can do this!","ko":"오늘 알찬 하루를 보냈다. 영어 말하기를 연습했다. 그동안 프로젝트 때문에 벅찼지만 거의 끝나서 안도감이 든다. 과거를 돌아보니 발전하고 싶었지만 너무 바빠 어려움을 겪었다. 어제부터는 시간을 내서 영어 공부를 하고 있다. 영어를 유창하게 말할 날을 기대하며 꾸준히 연습하기로 결심했다. 하늘아, 해보자!","notes":"a productive day: 형용사 + 명사\nbecause of + 명사 / because + 절\nmake progress in / make time (관사 없음)\nsince yesterday + 현재완료\nmanage to: 실제로 해내다 / try to: 시도하다\nlook forward to + 동명사\nbe determined to + 동사원형\nkeep practicing speaking English: practicing speaking English 전체가 keep의 보충어, speaking English는 practicing의 목적어, English는 speaking의 목적어.","links":["forms","tense","inf3","gerund","gerund-idioms","preps"]};
const diaryKey = 'journey.diaries';
const diarySeedDec2 = {"date":"2026-12-02","title":"Preparing for a Presentation (Practice Diary)","time":"","weather":"","photo":"","corrected":"Today, I was told by my coworker that there is an important presentation next week.\nApparently, our team is starting to prepare for the presentation tomorrow.\nI was told by my coworker to review the presentation materials.","ko":"오늘 회사 동료에게 다음 주에 중요한 발표가 있다고 들었다.\n듣자 하니 우리 팀은 내일부터 발표 준비를 시작할 예정이라고 한다.\n나는 동료에게 발표 자료를 검토하라는 말을 들었다.","notes":"I was told that + 절: ~라고 들었다.\nI was told to + 동사원형: ~하라는 말을 들었다.\nApparently: 듣자 하니.\nbe + -ing: 예정된 미래 일정.\nprepare for + 명사: ~을 준비하다.","links":["forms","tense","inf3","preps"]};
function diaries() {
  const imported = Object.fromEntries(Object.entries(studyDays()).filter(([,day]) => day.diary)
    .map(([date,day]) => [date, { ...day.diary, date, title:day.diary.title || 'English Diary', notes:day.diary.grammarKo }]));
  return { [diarySeed.date]:diarySeed, [diarySeedDec2.date]:{...diarySeedDec2, practice:true}, ...imported, ...store.get(diaryKey,{}) };
}
function journey(date){
 const day=learning.validDate(date)?date:journeyToday();
 const [y,m]=day.split('-').map(Number), first=new Date(y,m-1,1), count=new Date(y,m,0).getDate(), ds=diaries();
 const prev=dkey(new Date(y,m-2,1)), next=dkey(new Date(y,m,1));
 const available = new Set(archiveDates());
 const today = journeyToday();
 const cv=conversations.find(x=>x.date===day) || (available.has(day) ? {title:'Daily Conversation'} : null), entry=ds[day];
 const cells=Array(first.getDay()).fill('<span></span>').concat(Array.from({length:count},(_,i)=>{
 const k=dkey(new Date(y,m-1,i+1)), a=!!ds[k]&&!ds[k].practice, b=available.has(k);
 return '<a aria-label="'+k+(a?' 일기':'')+(b?' 회화':'')+'" '+(k===day?'aria-current="date" ':'')+'href="#/journey/'+k+'" class="j-day '+(k===day?'selected ':'')+(k===today?'current':'')+'">'+(i+1)+'<small class="j-mark">'+(a?'<i class="j-dot diary"></i>':'')+(b?'<i class="j-dot talk"></i>':'')+'</small></a>';
 })).join('');
 setNav({back:{href:'#/',label:'홈'},title:'개인 학습 기록',act:'<a href="#/archive-lock">잠그기</a>'});
 render('<h1 class="large">개인 학습 기록</h1><p class="lead">Daily Conversation · English Diary</p><div class="group-list"><a class="row" href="60-days-challenge/index.html"><span class="ic c-indigo">60</span><span class="t"><b>60 Days Challenge</b><small>DAY 01 · 영작 첨삭 · 원어민 영상</small></span>'+chev+'</a><a class="row" href="#/conversation"><span class="ic c-indigo">A/B</span><span class="t"><b>Daily Conversation</b><small>영어회화 기록 · 말하기 복습</small></span>'+chev+'</a><a class="row" href="#/journey/diary"><span class="ic c-blue">✎</span><span class="t"><b>English Diary</b><small>일기 작성 · 수정</small></span>'+chev+'</a><a class="row" href="#/journey/import"><span class="ic c-indigo">↓</span><span class="t"><b>학습 기록 가져오기</b><small>Dashboard JSON</small></span>'+chev+'</a></div><div class="sec-h">학습 캘린더</div><section class="card"><div style="display:flex;justify-content:space-between;align-items:center"><a href="#/journey/'+prev+'">‹ 이전</a><b>'+y+'년 '+m+'월</b><a href="#/journey/'+next+'">다음 ›</a></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:16px">'+['일','월','화','수','목','금','토'].map(x=>'<small style="text-align:center">'+x+'</small>').join('')+cells+'</div><p class="mute"><span class="j-dot diary"></span> 일기 &nbsp; <span class="j-dot talk"></span> 회화</p></section><div class="sec-h">'+day+' 기록</div><div class="group-list">'+(entry?'<a class="row" href="#/journey/diary/'+day+'">'+(entry.photo?'<img alt="일기 사진" style="width:48px;height:48px;object-fit:cover;border-radius:8px" src="'+esc(entry.photo)+'">':'<span class="ic c-blue">✎</span>')+'<span class="t"><b>'+esc(entry.title)+'</b><small>'+(entry.practice?'연습 예시':esc(entry.time||'')+' '+esc(entry.weather||''))+'</small></span>'+chev+'</a>':'<a class="row" href="#/journey/edit/'+day+'"><span class="t">+ 영어일기 등록</span>'+chev+'</a>')+(cv?'<a class="row" href="#/conversation/'+day+'"><span class="ic c-indigo">A/B</span><span class="t"><b>'+esc(cv.title)+'</b><small>영어회화</small></span>'+chev+'</a>':'')+'</div>',1);
}
const journeyParagraphs=[["I spent a productive day. I practiced speaking English.","오늘 알찬 하루를 보냈다. 영어 말하기를 연습했다.",[["parts","형용사 + 명사"],["gerund","practice + 동명사"]]],["Lately, I have felt overwhelmed because of the project, but it is almost finished, so I am relieved.","그동안 프로젝트 때문에 벅찼지만 거의 끝나서 안도감이 든다.",[["tense","현재완료"],["preps","because of + 명사"],["forms","2형식"]]],["Today, I reflected on my past. I wanted to make progress in my life, but lately I have struggled with it because I've been too busy.","오늘 과거를 돌아보았다. 발전하고 싶었지만 그동안 너무 바빠 어려움을 겪었다.",[["inf-verbs","want to + 동사원형"],["tense","현재완료"],["conj","because + 절"]]],["But since yesterday, I've managed to make time to study English.","하지만 어제부터 어떻게든 시간을 내서 영어 공부를 하고 있다.",[["tense","since + 현재완료"],["inf-verbs","manage to"],["inf3","목적의 to부정사"]]],["I am looking forward to speaking English fluently.","영어를 유창하게 말하게 될 날을 기대한다.",[["gerund-idioms","look forward to + 동명사"],["parts","부사"]]],["I am determined to keep practicing speaking English.","영어 말하기 연습을 계속하기로 굳게 결심했다.",[["forms","2형식"],["inf3","형용사 + to부정사"],["gerund","keep · practice + 동명사"]]],["Come on, Haneul. You can do this!","하늘아, 해보자!",[["modals","can + 동사원형"]]]];
function diaryList(){
 setNav({back:{href:'#/journey',label:'Journey'},title:'English Diary',act:'<a href="#/journey/edit/'+journeyToday()+'">＋</a>'});
 const entries=Object.values(diaries()).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date));
 render('<h1 class="large">English Diary</h1><p class="lead">하루의 영어 기록</p><div class="group-list">'+entries.map(d=>'<a class="row" href="#/journey/diary/'+d.date+'"><span class="ic c-blue">✎</span><span class="t"><b>'+esc(d.title)+'</b><small>'+esc(d.date)+'</small></span>'+chev+'</a>').join('')+'</div><a class="btn-primary" href="#/journey/edit/'+journeyToday()+'">오늘의 일기 작성</a>',1);
}
function diaryDetail(day){
 if(!day)return diaryList();
 if (!learning.validDate(day)) return diaryList();
 const d=diaries()[day];if(!d)return diaryEdit(day);
 setNav({back:{href:'#/journey/'+day,label:'Journey'},title:'English Diary',act:'<a href="#/journey/edit/'+day+'">수정</a>'});
 const seed=d.corrected===diarySeed.corrected && d.ko===diarySeed.ko;
 const en=(d.corrected||d.original||'').split(/\n+/).filter(Boolean), ko=(d.ko||'').split(/\n+/).filter(Boolean);
 const rows=seed?journeyParagraphs:en.map((p,i)=>[p,ko.length===en.length?ko[i]:'',[]]);
 const chips=links=>links.filter(([id])=>CH.some(c=>c.id===id)).map(([id,label])=>'<a class="j-chip" href="#/h/'+id+'">'+esc(label)+' <span aria-hidden="true">›</span></a>').join('');
 render('<article class="j-entry"><p class="j-date">'+esc(day+' '+(d.time||'')+' '+(d.weather||''))+'</p><h1 class="large">'+esc(d.title)+'</h1>'+(d.photo?'<img class="j-cover" alt="일기 사진" src="'+esc(d.photo)+'">':'')+(d.practice?'<p class="mute">연습 예시</p>':'')+(d.original&&d.corrected?'<details class="j-fold"><summary>영어 원문</summary><p class="j-en">'+esc(d.original)+'</p></details>':'')+rows.map(([en,ko,links])=>'<section class="j-paragraph"><p class="j-en">'+esc(en)+'</p>'+(ko?'<p class="j-ko">'+esc(ko)+'</p>':'')+'<div class="j-chips">'+chips(links)+'</div></section>').join('')+(!seed&&ko.length!==en.length&&d.ko?'<p class="j-ko">'+esc(d.ko)+'</p>':'')+(!seed&&d.notes?'<section class="card j-notes"><h3>핵심 문법</h3><p class="j-ko">'+esc(d.notes)+'</p></section>':'')+(!seed?'<div class="j-chips">'+chips((d.links||[]).map(id=>[id,CH.find(c=>c.id===id)?.title||id]))+'</div>':'')+(d.natural||d.reviewExpressions?.length?'<section class="card"><dl class="j-study-fields">'+studyFields({natural:d.natural,reviewExpressions:d.reviewExpressions})+'</dl></section>':'')+'</article>',2);
}
function diaryEdit(day){
 if(!learning.validDate(day))day=journeyToday();
 const d=diaries()[day]||{}, field=(id,label,type='text')=>'<label style="display:block;margin:12px 0">'+label+'<input id="j-'+id+'" type="'+type+'" value="'+esc(d[id]||'')+'" style="display:block;width:100%;padding:10px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit"></label>', area=(id,label)=>'<label style="display:block;margin:12px 0">'+label+'<textarea id="j-'+id+'" rows="5" style="display:block;width:100%;padding:10px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit">'+esc(id==='review'?(d.reviewExpressions||[]).join('\n'):d[id]||'')+'</textarea></label>';
 setNav({back:{href:'#/journey/'+day,label:'Journey'},title:'일기 작성'});
 render('<h1 class="large">영어일기 작성</h1><section class="card"><form id="j-form" class="j-form"><label>날짜<input id="j-date" type="date" required value="'+day+'" style="display:block;width:100%"></label>'+field('title','제목')+ '<details class="j-fold j-extra"><summary>날짜 외 추가 정보</summary>'+field('time','시간','time')+'<label>날씨<select id="j-weather" style="display:block;width:100%">'+['','맑음','흐림','비','눈','바람'].map(w=>'<option '+(w===(d.weather||'')?'selected':'')+'>'+w+'</option>').join('')+'</select></label><label class="j-upload">사진 추가<input id="j-photo" type="file" accept="image/*" style="display:block;width:100%"></label><img id="j-preview" alt="사진 미리보기" style="display:none"><button type="button" class="pbtn" id="j-remove">사진 제거</button></details>'+area('original','영어 원문')+ '<details class="j-fold"><summary>교정 및 문법 추가</summary>'+area('corrected','교정본')+area('natural','자연스러운 표현')+area('review','복습 표현 (줄마다 한 개)')+area('ko','한국어 해석')+area('notes','교정 및 문법')+'<p>관련 H-class 문법</p>'+CH.map(c=>'<label style="display:block"><input type="checkbox" name="j-link" value="'+c.id+'" '+((d.links||[]).includes(c.id)?'checked':'')+'> '+esc(c.title)+'</label>').join('')+'</details><p id="j-error" role="alert"></p><button class="btn-primary" type="submit">저장</button></form></section>',2);
 let photo=d.photo||''; const preview=$('#j-preview'); const showPhoto=src=>{preview.src=src;preview.style.display=src?'block':'none';};showPhoto(photo); $('#j-photo').onchange=()=>{const f=$('#j-photo').files[0];if(f){const reader=new FileReader();reader.onload=()=>showPhoto(reader.result);reader.readAsDataURL(f);}};
 $('#j-remove').onclick=()=>{photo='';$('#j-photo').value='';showPhoto('');};
 $('#j-form').onsubmit=async e=>{
 e.preventDefault();const k=$('#j-date').value, title=$('#j-title').value.trim(), error=$('#j-error');
 if(!learning.validDate(k)){error.textContent='유효한 날짜를 입력하세요.';return;}
 if(!title){error.textContent='제목을 입력하세요.';return;}
 if(k!==day&&diaries()[k]){error.textContent='해당 날짜에 이미 일기가 있습니다.';return;}
 try{
 const f=$('#j-photo').files[0];if(f){const url=URL.createObjectURL(f);try{const im=new Image();im.src=url;await im.decode();const ratio=Math.min(1,1000/Math.max(im.width,im.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(im.width*ratio));canvas.height=Math.max(1,Math.round(im.height*ratio));canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);photo=canvas.toDataURL('image/jpeg',0.7);}finally{URL.revokeObjectURL(url);}}
 const obj={date:k,title,photo,links:Array.from(document.querySelectorAll('input[name="j-link"]:checked'),x=>x.value)};
 for(const id of ['time','weather','original','corrected','ko','notes','natural'])obj[id]=$('#j-'+id).value;
 if(d.practice && !obj.original.trim())obj.practice=true;
 obj.reviewExpressions=[...new Set($('#j-review').value.split(/\r?\n/).map(value=>value.trim()).filter(Boolean))];
 const log=store.get(diaryKey,{});if(k!==day){log[day]=null;}log[k]=obj;localStorage.setItem(diaryKey,JSON.stringify(log));location.hash='#/journey/diary/'+k;
 }catch(err){error.textContent='저장하지 못했습니다. 사진 크기나 기기 저장 공간을 확인하세요.';}
 };
}

/* Personal archive UI lock; not encryption or server authentication. */
const archivePinKey="journey.archive.pin.v1";
let archiveUnlocked=false;
async function archiveDigest(pin,salt){const raw=new TextEncoder().encode(salt+":"+pin);const hash=await crypto.subtle.digest("SHA-256",raw);return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("")}
function archiveLock(){
 const saved=store.get(archivePinKey,null);
 setNav({back:{href:'#/',label:'홈'},title:'개인 학습 기록'});
 render('<h1 class="large">개인 학습 기록</h1><p class="lead">Daily Conversation · English Diary</p><section class="card" style="text-align:center;padding:24px 18px"><div style="font-size:34px;margin-bottom:14px">🔒</div><h2 style="font-size:21px">'+(saved?'기록이 잠겨 있어요':'잠금 비밀번호 설정')+'</h2><p class="mute">'+(saved?'비밀번호를 입력하면 기존 기록을 볼 수 있어요.':'처음 한 번 사용할 비밀번호를 정해 주세요.')+'</p><form id="archive-form"><input id="archive-pin" type="password" minlength="4" maxlength="64" required autocomplete="'+(saved?'current-password':'new-password')+'" placeholder="비밀번호 (4자 이상)" style="width:100%;box-sizing:border-box;padding:14px;font:inherit;color:inherit;background:var(--card2);border:1px solid var(--sep);border-radius:12px;margin:12px 0">'+(saved?'':'<input id="archive-confirm" type="password" minlength="4" maxlength="64" required autocomplete="new-password" placeholder="비밀번호 확인" style="width:100%;box-sizing:border-box;padding:14px;font:inherit;color:inherit;background:var(--card2);border:1px solid var(--sep);border-radius:12px;margin-bottom:12px">')+'<p id="archive-error" role="alert" class="mute"></p><button type="submit" class="btn-primary">'+(saved?'잠금 해제':'비밀번호 설정 및 열기')+'</button></form><p class="mute" style="font-size:12px;margin-top:16px">이 기기의 화면 잠금이며 데이터 암호화는 아닙니다.</p></section>',1);
 $('#archive-form').onsubmit=async e=>{e.preventDefault();const p=$('#archive-pin').value,err=$('#archive-error');try{if(p.length<4){err.textContent='4자 이상 입력해 주세요.';return}if(saved){if(await archiveDigest(p,saved.salt)!==saved.hash){err.textContent='비밀번호가 일치하지 않습니다.';return}}else{if(p!==$('#archive-confirm').value){err.textContent='비밀번호가 일치하지 않습니다.';return}const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');store.set(archivePinKey,{salt,hash:await archiveDigest(p,salt)});if(!store.get(archivePinKey,null))throw Error('storage')}archiveUnlocked=true;route()}catch{err.textContent='잠금을 설정하거나 해제할 수 없습니다. HTTPS 및 브라우저 저장 설정을 확인하세요.'}};
}

/* ── Router ── */
function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/');
  if(p[0]==='archive-lock'){archiveUnlocked=false;location.hash='#/journey';return}
  if(p[0]==='journey'||p[0]==='conversation'){if(!archiveUnlocked)return archiveLock()}else{archiveUnlocked=false}
  if (p[0] === 'h') {
    if (!p[1]) return hlist();
    if (p[1] === 'drill') return drills(p[2]);
    if (p[1] === 'fix') return fixes();
    if (p[1] === 'daily') return dailyLog();
    return chapter(p[1], p[2]);
  }
  if (p[0] === 'toeic') return window.TOEIC ? window.TOEIC.route(p.slice(1)) : soon('TOEIC 850+', '목표 점수 850점 이상');
  if (p[0] === 'journey' && p[1] === 'review') return journey(p[2]);
  if (p[0] === 'journey' && p[1] === 'import') return learningImport();
  if (p[0] === 'journey') return p[1]==='edit'?diaryEdit(p[2]):p[1]==='diary'?diaryDetail(p[2]):journey(p[1]);
  if (p[0] === 'conversation') return conversation(p[1], p[2]);
  if (p[0] === 'settings') return settings();
  if (p[0] === 'speaking') return soon('Speaking IH', '토익스피킹 Intermediate High');
  home();
}
function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 30); }
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('hashchange', route);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route); else route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
