// 상세 스크롤 프로토타입 — Figma 「상세 스크롤 플로우 1」 재현
(function () {
  const A = '';
  const detail = document.getElementById('detail');
  const cart = document.getElementById('cart');
  const main = document.getElementById('main');
  const mainScroller = document.getElementById('mainScroller');
  const mainPage = document.getElementById('mainPage');
  const scroller = document.getElementById('scroller');
  const page = document.getElementById('page');
  const pageImg = document.getElementById('pageImg');
  const label = document.getElementById('stepLabel');
  let open = false; // 책 소개 펼침 여부
  const EXTRA = 225; // 펼쳤을 때 늘어나는 높이

  // 섹션 위치 (페이지 좌표)
  const sec = () => ({ shorts: 1346, intro: 2326, toc: 2326, author: 2769 + (open ? EXTRA : 0), review: 3085 + (open ? EXTRA : 0) });
  const tabX = [240, 528, 816, 1104, 1392];
  const tabKeys = ['shorts', 'intro', 'toc', 'author', 'review'];
  function scrollToSec(k) { scroller.scrollTo({ top: Math.max(0, sec()[k] - 200), behavior: 'smooth' }); }

  // 00 메인 → MD 추천 도서 『가호』 카드를 눌러 상세로 진입
  function show(el, text) {
    [main, detail, cart].forEach((x) => x.classList.toggle('active', x === el));
    label.textContent = text;
  }
  function toDetail() {
    if (open) toggle.click();
    scroller.scrollTop = 0; detail.classList.remove('stuck');
    show(detail, '04 통합 상품 상세 · 스크롤');
  }
  function toMain() { shortsVideo.pause(); show(main, '00 메인'); }
  const pick = hotspot(mainPage, [240, 1377, 336, 563], toDetail, '가호 — 상세 보기');
  pick.classList.add('pick');
  hotspot(page, [240, 62, 150, 60], toMain, '알라딘 로고 · 메인으로');
  enableHints(main);

  // 도서 숏폼 자리에 우리 팀 북트레일러 영상
  const shortsVideo = videoPlayer(page, [240, 1430, 1440, 618], 'wide');

  // 페이지 안 핫스팟 (스크롤과 함께 움직임)
  hotspot(page, [731, 1072, 330, 64], toCart, '장바구니 담기');
  hotspot(page, [1073, 1072, 607, 64], toCart, '바로구매');
  tabKeys.forEach((k, i) => hotspot(page, [tabX[i], 1256, 288, 58], () => scrollToSec(k), '탭'));
  const toggle = hotspot(page, [240, 2468, 1440, 48], () => {
    const y = scroller.scrollTop;
    open = !open;
    pageImg.src = A + (open ? 'd_page_open.webp' : 'd_page.webp');
    toggle.style.top = (open ? 2693 : 2468) + 'px';
    scroller.scrollTop = y;
  }, '책 소개 펼치기 / 접기');

  // 고정 헤더 · 하단 구매 바 (가격 영역을 지나면 나타남)
  const header = document.getElementById('stickyHeader');
  const bar = document.getElementById('stickyBar');
  tabKeys.forEach((k, i) => hotspot(header, [tabX[i], 150, 288, 58], () => scrollToSec(k), '탭'));
  hotspot(bar, [1176, 35, 160, 56], toCart, '장바구니');
  hotspot(bar, [1360, 35, 320, 56], toCart, '바로구매');
  scroller.addEventListener('scroll', () => detail.classList.toggle('stuck', scroller.scrollTop > 1140), { passive: true });

  enableHints(detail);
  enableHints(cart);

  // 08 장바구니
  let lastScroll = 0;
  function toCart() {
    lastScroll = scroller.scrollTop;
    shortsVideo.pause();
    detail.classList.remove('active'); cart.classList.add('active');
    label.textContent = '08 장바구니';
  }
  hotspot(cart, [1289, 725, 362, 60], () => {
    cart.classList.remove('active'); detail.classList.add('active');
    label.textContent = '04 통합 상품 상세 · 스크롤';
    scroller.scrollTop = lastScroll;
  }, '계속 쇼핑하기');
  hotspot(cart, [1289, 645, 362, 60], () => toast('주문/결제는 시연 범위 밖이에요'), '주문하기');

  document.getElementById('restart').addEventListener('click', () => {
    if (open) toggle.click();
    scroller.scrollTop = 0; mainScroller.scrollTop = 0;
    toMain();
  });
  preload([A + 'd_page.webp', A + 'd_page_open.webp', A + 'd_cart.webp']);
})();
