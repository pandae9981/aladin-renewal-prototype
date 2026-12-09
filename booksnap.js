// 북스냅 올리기 플로우 — Figma 「북스냅 올리기 플로우 1」 재현
(function () {
  const stage = document.getElementById('stage');
  const A = '';
  const screens = {};
  const labels = {
    feed: '06 북스냅 피드', upload: '07-1 영상 올리기', dialog: '07-1a 파일 선택',
    search: '07-2a 책 검색', results: '07-2b 검색 결과', linked: '07-2 책 연결',
    desc: '07-3 설명 · 공개 설정', done: '07-4 완료'
  };

  function screen(key, img) {
    const el = document.createElement('div');
    el.className = 'screen';
    el.dataset.key = key;
    const bg = document.createElement('img');
    bg.className = 'bg'; bg.src = A + img; bg.alt = labels[key];
    el.appendChild(bg);
    stage.insertBefore(el, document.getElementById('toast'));
    enableHints(el);
    screens[key] = el;
    return el;
  }

  let current = null;
  function go(key) {
    if (current) screens[current].classList.remove('active');
    if (current === 'feed' && key !== 'feed') screens.feed.querySelectorAll('video').forEach((v) => v.pause());
    screens[key].classList.add('active');
    current = key;
    document.getElementById('stepLabel').textContent = labels[key];
    if (onEnter[key]) onEnter[key]();
    history.replaceState(null, '', '#' + key);
  }
  const onEnter = {};

  // 06 북스냅 피드
  const feed = screen('feed', 's06_booksnap.webp');

  // 북스냅 세로 스크롤 — 휠 · 위/아래 버튼 · 방향키 · 스와이프로 다음 숏폼
  const SHORTS = ['s06_booksnap.webp', 's06_short2.webp', 's06_short3.webp'];
  const PR = [742, 226, 436, 774], GAP = 28;
  const sides = SHORTS.map((src, i) => {
    const im = document.createElement('img');
    im.className = 'short-side' + (i === 0 ? ' on' : '');
    im.src = src; im.alt = '';
    feed.appendChild(im);
    return im;
  });
  const win = document.createElement('div');
  win.className = 'short-window';
  Object.assign(win.style, { left: PR[0] + 'px', top: PR[1] + 'px', width: PR[2] + 'px', height: PR[3] + 'px' });
  const strip = document.createElement('div');
  strip.className = 'short-strip';
  win.appendChild(strip);
  feed.appendChild(win);
  let feedVideo;
  SHORTS.forEach((src, i) => {
    const item = document.createElement('div');
    item.className = 'short-item';
    item.style.top = i * (PR[3] + GAP) + 'px';
    if (i === 0) feedVideo = videoPlayer(item, [0, 0, PR[2], PR[3]], 'feed');
    else item.style.backgroundImage = `url(${src})`;
    strip.appendChild(item);
  });
  const dots = document.createElement('div');
  dots.className = 'short-dots';
  SHORTS.forEach(() => dots.appendChild(document.createElement('i')));
  feed.appendChild(dots);

  let idx = 0, lock = false;
  function show(n) {
    n = Math.max(0, Math.min(SHORTS.length - 1, n));
    if (n === idx) { toast(n === 0 ? '첫 번째 북스냅이에요' : '마지막 북스냅이에요'); return; }
    idx = n; lock = true; setTimeout(() => (lock = false), 650);
    strip.style.transform = `translateY(${-idx * (PR[3] + GAP)}px)`;
    sides.forEach((im, i) => im.classList.toggle('on', i === idx));
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === idx));
    if (idx === 0) feedVideo.play(); else feedVideo.pause();
  }
  [...dots.children][0].classList.add('on');
  feed.addEventListener('wheel', (e) => {
    if (current !== 'feed') return;
    e.preventDefault();
    if (lock || Math.abs(e.deltaY) < 8) return;
    show(idx + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (current !== 'feed') return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); show(idx + 1); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); show(idx - 1); }
  });
  let ty = null;
  feed.addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true });
  feed.addEventListener('touchend', (e) => {
    if (ty === null) return;
    const dy = ty - e.changedTouches[0].clientY; ty = null;
    if (Math.abs(dy) > 40) show(idx + (dy > 0 ? 1 : -1));
  });
  hotspot(feed, [1816, 549, 56, 56], () => show(idx - 1), '이전 북스냅');
  hotspot(feed, [1816, 621, 56, 56], () => show(idx + 1), '다음 북스냅');
  hotspot(feed, [1504, 165, 176, 48], () => go('upload'), '북스냅 올리기');
  onEnter.feed = () => { if (idx === 0) feedVideo.play(); };

  // 07-1 영상 올리기
  const upload = screen('upload', 's071_upload.webp');
  hotspot(upload, [329, 732, 160, 56], () => go('dialog'), '파일 선택');
  hotspot(upload, [240, 353, 338, 360], () => go('dialog'), '영상 끌어다 놓기');

  // 07-1a 파일 선택 다이얼로그
  const dialog = screen('dialog', 's071a_dialog.webp');
  const dlgSel = overlay(dialog, A + 'ov_dialog_sel.webp', 552, 168, 816, 711, true);
  let picked = false;
  onEnter.dialog = () => { picked = false; dlgSel.classList.add('hidden'); openBtn.style.cursor = 'default'; };
  hotspot(dialog, [632, 325, 656, 90], () => {
    picked = !picked;
    dlgSel.classList.toggle('hidden', !picked);
    openBtn.style.cursor = picked ? 'pointer' : 'default';
  }, '태풍의이름을잊은것처럼_한장면.mp4');
  hotspot(dialog, [996, 733, 140, 48], () => go('upload'), '취소');
  const openBtn = hotspot(dialog, [1148, 733, 140, 48], () => {
    if (picked) go('search'); else toast('올릴 영상을 먼저 선택해 주세요');
  }, '열기');

  // 07-2a 책 검색 (실제로 입력 가능)
  const search = screen('search', 's072a_search.webp');
  const input = document.createElement('input');
  input.className = 'live-input';
  input.placeholder = '책 제목, 저자, ISBN으로 검색해 주세요';
  Object.assign(input.style, { left: '726px', top: '548px', width: '890px', height: '42px' });
  search.appendChild(input);
  let typingTimer, autoTyping = false;
  function toResults() { clearTimeout(typingTimer); setTimeout(() => go('results'), 250); }
  input.addEventListener('input', () => {
    if (autoTyping) return;
    clearTimeout(typingTimer);
    if (input.value.trim().length >= 2) typingTimer = setTimeout(toResults, 900);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.value.trim()) toResults(); });
  input.addEventListener('click', () => {
    if (input.value) return;
    // 클릭만 하면 시연용으로 자동 입력
    autoTyping = true;
    const word = '태풍의 이름'; let i = 0;
    const t = setInterval(() => {
      input.value = word.slice(0, ++i);
      if (i >= word.length) { clearInterval(t); autoTyping = false; toResults(); }
    }, 140);
  });
  onEnter.search = () => { input.value = ''; setTimeout(() => input.focus(), 350); };
  hotspot(search, [1188, 1005, 160, 56], () => go('dialog'), '이전');

  // 07-2b 검색 결과
  const results = screen('results', 's072b_results.webp');
  hotspot(results, [674, 621, 958, 76], () => go('linked'), '태풍의 이름을 잊은 것처럼 선택');
  hotspot(results, [674, 541, 958, 56], () => go('search'), '다시 검색');
  hotspot(results, [1188, 1005, 160, 56], () => go('dialog'), '이전');

  // 07-2 책 연결 완료
  const linked = screen('linked', 's072_linked.webp');
  hotspot(linked, [674, 621, 958, 76], () => go('results'), '선택 해제');
  hotspot(linked, [674, 541, 958, 56], () => go('search'), '다시 검색');
  hotspot(linked, [1188, 1005, 160, 56], () => go('dialog'), '이전');
  hotspot(linked, [1360, 1005, 320, 56], () => go('desc'), '다음 — 설명 쓰기');

  // 07-3 설명 · 공개 설정
  const desc = screen('desc', 's073_desc.webp');
  const prev = { 1: overlay(desc, A + 'ov_prev1.webp', 240, 353, 338, 600, true), 4: overlay(desc, A + 'ov_prev4.webp', 240, 353, 338, 600, true) };
  const scenes = {
    1: overlay(desc, A + 'ov_scene1.png', 674, 679, 289, 84, true),
    2: overlay(desc, A + 'ov_scene2.png', 674, 679, 289, 84, true),
    4: overlay(desc, A + 'ov_scene4.png', 674, 679, 289, 84, true)
  };
  const pubs = {
    all: overlay(desc, A + 'ov_pub_all.png', 674, 818, 958, 48, true),
    follow: overlay(desc, A + 'ov_pub_follow.png', 674, 818, 958, 48, true),
    me: overlay(desc, A + 'ov_pub_me.png', 674, 818, 958, 48, true)
  };
  const chkOff = overlay(desc, A + 'ov_chk_off.png', 674, 886, 377, 27, true);
  let state = { scene: 2, pub: 'all', chk: true };
  function renderDesc() {
    Object.entries(scenes).forEach(([k, el]) => el.classList.toggle('hidden', Number(k) !== state.scene));
    Object.entries(prev).forEach(([k, el]) => el.classList.toggle('hidden', Number(k) !== state.scene));
    Object.entries(pubs).forEach(([k, el]) => el.classList.toggle('hidden', k !== state.pub));
    chkOff.classList.toggle('hidden', state.chk);
  }
  hotspot(desc, [674, 679, 48, 84], () => { state.scene = 1; renderDesc(); }, '대표 장면 1');
  hotspot(desc, [730, 679, 48, 84], () => { state.scene = 2; renderDesc(); }, '대표 장면 2');
  hotspot(desc, [786, 679, 48, 84], () => { state.scene = 4; renderDesc(); }, '대표 장면 3');
  hotspot(desc, [851, 679, 112, 84], () => toast('직접 올리기는 시연에서 생략했어요'), '직접 올리기');
  hotspot(desc, [674, 818, 312, 48], () => { state.pub = 'all'; renderDesc(); }, '전체 공개');
  hotspot(desc, [995, 818, 314, 48], () => { state.pub = 'follow'; renderDesc(); }, '팔로워만');
  hotspot(desc, [1317, 818, 315, 48], () => { state.pub = 'me'; renderDesc(); }, '나만 보기');
  hotspot(desc, [674, 886, 377, 27], () => { state.chk = !state.chk; renderDesc(); }, '구매 링크 함께 보여주기');
  hotspot(desc, [1016, 1005, 160, 56], () => go('linked'), '이전');
  hotspot(desc, [1188, 1005, 160, 56], () => toast('임시 저장했어요'), '임시 저장');
  hotspot(desc, [1360, 1005, 320, 56], () => go('done'), '북스냅 게시하기');
  onEnter.desc = renderDesc;

  // 07-4 완료
  const done = screen('done', 's074_done.webp');
  hotspot(done, [976, 1005, 180, 56], () => { state = { scene: 2, pub: 'all', chk: true }; go('upload'); }, '하나 더 올리기');
  hotspot(done, [1168, 1005, 180, 56], () => go('feed'), '내 북스냅 보기');
  hotspot(done, [1360, 1005, 320, 56], () => go('feed'), '북스냅 피드로 가기');

  document.getElementById('restart').addEventListener('click', () => { state = { scene: 2, pub: 'all', chk: true }; go('feed'); });
  preload(['s06_short2.webp', 's06_short3.webp', 's071_upload.webp', 's071a_dialog.webp', 'ov_dialog_sel.webp', 's072a_search.webp', 's072b_results.webp', 's072_linked.webp', 's073_desc.webp', 's074_done.webp', 'ov_prev1.webp', 'ov_prev4.webp'].map((f) => A + f));

  const start = location.hash.slice(1);
  go(screens[start] ? start : 'feed');
})();
