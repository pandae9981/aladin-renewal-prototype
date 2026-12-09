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
