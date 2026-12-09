// 내 책 팔기 프로토타입 — Figma 「내 책 팔기 프로토타입」 재현
// 01-1 책 검색 → 01-1a 연관 검색어 → 01-2 매입가 조회 결과(등급 선택 · 담기 · 장바구니) → 01-4 판매 신청 창
(function () {
  const $ = (id) => document.getElementById(id);
  const label = $('stepLabel');
  const scr = { s1: $('s1'), s1a: $('s1a'), s2: $('s2') };
  const names = { s1: '01-1 내 책 팔기 · 책 검색', s1a: '01-1a 연관 검색어', s2: '01-2 매입가 조회 결과' };
  Object.values(scr).forEach(enableHints);

  function go(k) {
    Object.entries(scr).forEach(([key, el]) => el.classList.toggle('active', key === k));
    label.textContent = names[k];
    if (k === 's2') {
      const sc = $('sc2');
      sc.scrollTop = 0;
      // Figma: 0.3초 후 「검색 결과 · 매입가」로 스크롤
      setTimeout(() => sc.scrollTo({ top: 981 - 120, behavior: 'smooth' }), 300);
    } else {
      scr[k].querySelector('.vscroll').scrollTop = 0;
    }
  }

  // 01-1 책 검색
  hotspot($('p1'), [320, 650, 600, 64], () => go('s1a'), '검색창');
  // 01-1a 연관 검색어
  hotspot($('p1a'), [320, 650, 440, 64], () => go('s1'), '검색창');
  hotspot($('p1a'), [764, 659, 146, 47], () => go('s2'), '매입가 조회');
  [0, 1, 2, 3].forEach((i) => hotspot($('p1a'), [321, 763 + i * 43, 598, 43], () => go('s2'), '연관 검색어'));

  // 01-2 매입가 조회 결과
  const p2 = $('p2');
  hotspot(p2, [320, 650, 440, 64], () => go('s1a'), '검색창');
  hotspot(p2, [764, 659, 146, 47], () => go('s2'), '매입가 조회');

  const ROW = [240, 1181, 920, 197];
  const rowImg = overlay(p2, 'sell_row_none.webp', ...ROW, false);
  const cartBox = document.createElement('div');
  cartBox.className = 'sell-cart';
  Object.assign(cartBox.style, { left: '1224px', top: '1130px', width: '456px', height: '566px' });
  const cartImg = document.createElement('img');
  cartImg.src = 'sell_cart_empty.webp'; cartImg.alt = '장바구니'; cartImg.style.width = '456px';
  cartBox.appendChild(cartImg);
  p2.appendChild(cartBox);
  const toastImg = overlay(p2, 'sell_toast_top.png', 1324, 1075, 356, 41, true);
  toastImg.classList.add('sell-toast');

  const G = { top: '최상', sang: '상', jung: '중' };
  let sel = null, inCart = null;
  function render() {
    rowImg.src = inCart ? `sell_row_${inCart}_in.webp` : sel ? `sell_row_${sel}_sel.webp` : 'sell_row_none.webp';
    cartImg.src = inCart ? `sell_cart_${inCart}.webp` : 'sell_cart_empty.webp';
    cartImg.style.height = inCart ? '560px' : '566px';
    addBtn.style.cursor = sel && !inCart ? 'pointer' : 'default';
    applyBtn.style.display = inCart ? '' : 'none';
  }
  const cellX = { top: 538, sang: 692, jung: 846 };
  Object.keys(cellX).forEach((g) => hotspot(p2, [cellX[g], 1288, 154, 56], () => {
    if (inCart) { toast('이미 장바구니에 담았어요'); return; }
    sel = g; render();
  }, '매입가 ' + G[g]));
  const addBtn = hotspot(p2, [1028, 1288, 132, 58], () => {
    if (inCart) { toast('이미 장바구니에 담았어요'); return; }
    if (!sel) { toast('등급을 먼저 선택해 주세요'); return; }
    inCart = sel; sel = null; render();
    // 담김 토스트
    const w = inCart === 'top' ? 356 : 343;
    Object.assign(toastImg.style, { left: (1680 - w) + 'px', width: w + 'px' });
    toastImg.src = `sell_toast_${inCart}.png`;
    toastImg.classList.remove('hidden', 'fade'); void toastImg.offsetWidth;
    toastImg.classList.add('show');
    clearTimeout(toastImg._t);
    toastImg._t = setTimeout(() => toastImg.classList.add('fade'), 2200);
  }, '장바구니 담기');
  const applyBtn = hotspot(p2, [1258, 1601, 389, 56], () => openModal(), '판매 신청하기');
  hotspot(p2, [1258, 1601, 389, 56], () => { if (!inCart) toast('매입가를 조회한 책을 먼저 담아 주세요'); }, '판매 신청하기 (비활성)')
    .style.zIndex = 0;
  applyBtn.style.zIndex = 1;

  // 01-4 판매 신청 창 (오버레이)
  const modal = $('modal'), box = $('modalBox');
  function openModal() {
    $('modalImg').src = `sell_modal_${inCart}.webp`;
    modal.classList.add('open');
    label.textContent = '01-4 판매 신청 · 회수지 주소 입력 · ' + G[inCart];
  }
  function closeModal() { modal.classList.remove('open'); label.textContent = names.s2; }
  modal.querySelector('.backdrop').addEventListener('click', closeModal);
  // 판매 신청 창 좌표 = 화면 좌표 − (600, 107)
  hotspot(box, [1244 - 600, 143 - 107, 36, 36], closeModal, '닫기');
  hotspot(box, [640 - 600, 880 - 107, 180, 58], closeModal, '취소');
  hotspot(box, [832 - 600, 880 - 107, 448, 58], () => toast('정산 방법 선택은 시연 범위 밖이에요'), '다음 · 정산 방법 선택');
  hotspot(box, [850 - 600, 480 - 107, 132, 52], () => toast('주소 검색은 시연 범위 밖이에요'), '주소 검색');
  enableHints(box);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  $('restart').addEventListener('click', () => { sel = null; inCart = null; render(); closeModal(); go('s1'); });
  render();
  preload(['sell_01a.webp', 'sell_02.webp', 'sell_row_top_sel.webp', 'sell_row_sang_sel.webp', 'sell_row_jung_sel.webp',
    'sell_row_top_in.webp', 'sell_row_sang_in.webp', 'sell_row_jung_in.webp', 'sell_cart_top.webp', 'sell_cart_sang.webp',
    'sell_cart_jung.webp', 'sell_modal_top.webp', 'sell_modal_sang.webp', 'sell_modal_jung.webp']);
})();
