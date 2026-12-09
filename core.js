// 공통: 무대 스케일, 화면 전환, 핫스팟, 토스트
(function () {
  const stage = document.getElementById('stage');
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${s})`;
    stage.style.left = (window.innerWidth - 1920 * s) / 2 + 'px';
    stage.style.top = (window.innerHeight - 1080 * s) / 2 + 'px';
  }
  window.addEventListener('resize', fit);
  fit();

  // 핫스팟 생성: [x, y, w, h] (1920×1080 디자인 좌표)
  window.hotspot = function (parent, rect, onClick, label) {
    const b = document.createElement('button');
    b.className = 'hs';
    b.type = 'button';
    b.setAttribute('aria-label', label || '');
    const [x, y, w, h] = rect;
    Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    b.addEventListener('click', (e) => { e.stopPropagation(); onClick(e); });
    parent.appendChild(b);
    return b;
  };

  // 오버레이 이미지 생성
  window.overlay = function (parent, src, x, y, w, h, hidden) {
    const i = document.createElement('img');
    i.className = 'ov' + (hidden ? ' hidden' : '');
    i.src = src; i.alt = '';
    Object.assign(i.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    parent.appendChild(i);
    return i;
  };

  // 핫스팟이 아닌 곳을 누르면 클릭 가능한 영역을 잠깐 보여줌 (Figma 프로토타입과 동일)
  window.enableHints = function (el) {
    el.addEventListener('click', (e) => {
      if (e.target.closest('.hs, input')) return;
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    });
  };

  let tt;
  window.toast = function (msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1600);
  };

  // 이미지 미리 불러오기
  window.preload = function (list) { list.forEach((s) => { const i = new Image(); i.src = s; }); };
})();

// 영상 플레이어: 디자인 속 영상 자리에 실제 영상(trailer.mp4)을 얹음
// mode 'feed' = 세로 꽉 채움·음소거 자동재생(북스냅), 'wide' = 가로 자리에 세로 영상 + 흐린 배경, 눌러서 재생
(function () {
  window.videoPlayer = function (parent, rect, mode) {
    const [x, y, w, h] = rect;
    const box = document.createElement('div');
    box.className = 'vp vp-' + mode;
    Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    if (mode === 'wide') {
      const blur = document.createElement('div'); blur.className = 'vp-blur'; box.appendChild(blur);
    }
    const v = document.createElement('video');
    v.src = 'trailer.mp4'; v.poster = 'trailer_poster.jpg';
    v.playsInline = true; v.loop = true; v.preload = 'metadata';
    v.muted = mode === 'feed';
    v.setAttribute('playsinline', '');
    box.appendChild(v);
    const bar = document.createElement('div'); bar.className = 'vp-bar';
    const fill = document.createElement('i'); bar.appendChild(fill); box.appendChild(bar);
    const big = document.createElement('button'); big.type = 'button'; big.className = 'vp-play'; big.setAttribute('aria-label', '재생');
    box.appendChild(big);
    const snd = document.createElement('button'); snd.type = 'button'; snd.className = 'vp-sound';
    box.appendChild(snd);
    const sync = () => {
      box.classList.toggle('paused', v.paused);
      snd.textContent = v.muted ? '🔇' : '🔊';
      snd.setAttribute('aria-label', v.muted ? '소리 켜기' : '소리 끄기');
    };
    v.addEventListener('timeupdate', () => { if (v.duration) fill.style.width = (v.currentTime / v.duration * 100) + '%'; });
    ['play', 'pause', 'volumechange'].forEach((e) => v.addEventListener(e, sync));
    const toggle = (e) => { e.stopPropagation(); if (v.paused) v.play().catch(() => {}); else v.pause(); };
    v.addEventListener('click', toggle);
    big.addEventListener('click', toggle);
    snd.addEventListener('click', (e) => { e.stopPropagation(); v.muted = !v.muted; if (v.paused) v.play().catch(() => {}); });
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      const r = bar.getBoundingClientRect();
      if (v.duration) v.currentTime = (e.clientX - r.left) / r.width * v.duration;
    });
    parent.appendChild(box);
    sync();
    return {
      el: box, video: v,
      play() { v.play().catch(() => {}); },
      pause() { v.pause(); }
    };
  };
})();
