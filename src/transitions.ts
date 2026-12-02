import type { TransitionKind, TransitionSpec } from './types';

export const TRANSITION_DURATIONS: Record<TransitionKind, number> = {
  'open-chapter': 420,
  'iris-bloom': 390,
  'cube-turn': 400,
  'split-curtain': 380,
  'vertical-lift': 350,
  'diagonal-wipe': 370,
  'page-peel': 370,
  'connect-shape': 330,
  'swap-example': 320,
};

const KIND_LABELS: Record<TransitionKind, string> = {
  'open-chapter': 'Mở chương',
  'iris-bloom': 'Mở rộng',
  'cube-turn': 'Xoay 3D',
  'split-curtain': 'Tách đôi',
  'vertical-lift': 'Nâng tầng',
  'diagonal-wipe': 'Quét chéo',
  'page-peel': 'Lật trang',
  'connect-shape': 'Nối ý',
  'swap-example': 'Đổi ví dụ',
};

export const TRANSITIONS: TransitionSpec[] = [
  { from: 1, to: 2, kind: 'open-chapter', label: 'Mở Mục lục', description: 'Khối máy tính dịch trái vào vùng minh họa; mặt máy chủ ở mục lục hiện cùng kích thước.' },
  { from: 2, to: 3, kind: 'open-chapter', label: 'Phần 1 · Bài toán & cơ sở lý thuyết', description: 'Mở trang bìa Phần 1 giới thiệu lộ trình lý thuyết.' },
  { from: 3, to: 4, kind: 'iris-bloom', label: 'Đặt bài toán bộ nhớ ngoài', description: 'Đi vào bốn cột bài toán, đầu vào, đầu ra và mục tiêu.' },
  { from: 4, to: 5, kind: 'cube-turn', label: 'Bậc M → Nút M nhánh', description: 'Chuyển từ tham số M sang cấu trúc nút M-way Search Tree.' },
  { from: 5, to: 6, kind: 'vertical-lift', label: 'M-way → B-tree cân bằng', description: 'Bổ sung ràng buộc lấp đầy và cân bằng lá lên M-way Search Tree.' },
  { from: 6, to: 7, kind: 'open-chapter', label: 'Phần 2 · Các phép toán trong B-tree', description: 'Mở trang bìa Phần 2: Search, Insert và Delete.' },
  { from: 7, to: 8, kind: 'iris-bloom', label: 'Bắt đầu với Search(k)', description: 'Trực quan hóa quá trình tìm khóa 17 bằng bisect.' },
  { from: 8, to: 9, kind: 'page-peel', label: 'Search(k) → Insert(k)', description: 'Chuyển từ tìm kiếm sang chèn khóa và tách nút.' },
  { from: 9, to: 10, kind: 'split-curtain', label: 'M = 4 · Split dây chuyền', description: 'Mở rộng tách lá thành tách dây chuyền lên gốc.' },
  { from: 10, to: 11, kind: 'swap-example', label: 'Chèn → Xóa ở lá & nút trong', description: 'Chuyển sang minh họa xóa ở lá và xóa nút trong bằng Predecessor.' },
  { from: 11, to: 12, kind: 'cube-turn', label: 'Xóa cơ bản → Borrow & Merge', description: 'Xử lý thiếu khóa bằng mượn qua cha hoặc gộp nút.' },
  { from: 12, to: 13, kind: 'split-curtain', label: 'Gộp nút → Trace Delete(k)', description: 'Theo dõi gộp dây chuyền và thu gọn gốc.' },
  { from: 13, to: 14, kind: 'diagonal-wipe', label: 'Tổng kết → Cây quyết định xóa', description: 'Hệ thống hóa toàn bộ các trường hợp xóa thành một lưu đồ duy nhất.' },
  { from: 14, to: 15, kind: 'open-chapter', label: 'Phần 3 · Cài đặt Python', description: 'Mở trang bìa Phần 3: Hiện thực mã nguồn & chạy thử.' },
  { from: 15, to: 16, kind: 'cube-turn', label: 'Cấu trúc BTreeNode & search', description: 'Chuyển sang cài đặt hai lớp BTreeNode, BTree và search.' },
  { from: 16, to: 17, kind: 'vertical-lift', label: 'Search → Insert & Split', description: 'Cài đặt insert(key) và _insert(node, key).' },
  { from: 17, to: 18, kind: 'diagonal-wipe', label: 'Insert → Delete & Predecessor', description: 'Cài đặt delete(key) và _delete(node, key).' },
  { from: 18, to: 19, kind: 'page-peel', label: 'Mở _fix_underflow(parent, i)', description: 'Ba nhánh mượn trái, mượn phải và gộp nút.' },
  { from: 19, to: 20, kind: 'iris-bloom', label: 'Chạy thử B-tree bằng Python', description: 'Gõ mã Python trực tiếp, xem stdout và cây B-tree biến đổi theo từng lệnh.' },
  { from: 20, to: 21, kind: 'open-chapter', label: 'Phần 4 · Độ phức tạp của B-tree', description: 'Mở trang bìa Phần 4: Phân tích thời gian & không gian.' },
  { from: 21, to: 22, kind: 'cube-turn', label: 'Chứng minh chiều cao h', description: 'Chứng minh cận chiều cao h = O(log_M N).' },
  { from: 22, to: 23, kind: 'vertical-lift', label: 'Chiều cao h → Chi phí 3 thao tác', description: 'Tổng hợp độ phức tạp thời gian Search, Insert, Delete.' },
  { from: 23, to: 24, kind: 'diagonal-wipe', label: 'Thời gian → Độ phức tạp trung bình', description: 'Cây quyết định 3 nhánh và giả thiết đuôi cho R.' },
  { from: 24, to: 25, kind: 'swap-example', label: 'Lý thuyết → RAM & I/O thực tế', description: 'Tách riêng số lần đọc trang đĩa và xử lý trong RAM.' },
  { from: 25, to: 26, kind: 'vertical-lift', label: 'Trang đĩa → Độ phức tạp không gian', description: 'Lưu cây Θ(N), ngăn xếp đệ quy và vùng tạm O(M).' },
  { from: 26, to: 27, kind: 'open-chapter', label: 'Phần 5 · Các biến thể & ứng dụng', description: 'Mở trang bìa Phần 5: B+, B*, InnoDB & XFS.' },
  { from: 27, to: 28, kind: 'iris-bloom', label: 'B+ Tree & duyệt khoảng', description: 'Mở phần biến thể với B+ Tree và duyệt khoảng.' },
  { from: 28, to: 29, kind: 'swap-example', label: 'B+ duyệt khoảng → Copy-up 25', description: 'Giải thích vì sao khóa 25 xuất hiện hai lần.' },
  { from: 29, to: 30, kind: 'connect-shape', label: 'B+ Tree → B* Tree phân phối lại', description: 'Tận dụng ô trống ở anh em trước khi tách.' },
  { from: 30, to: 31, kind: 'split-curtain', label: 'Phân phối lại → Tách 2 thành 3', description: 'Gom 14 khóa chia đều 3 nút đạt 2/3 dung lượng.' },
  { from: 31, to: 32, kind: 'diagonal-wipe', label: 'Biến thể → Ứng dụng cơ bản', description: 'InnoDB, HFS+ và Berkeley DB.' },
  { from: 32, to: 33, kind: 'page-peel', label: 'Hệ thống tệp → Bài toán XFS', description: 'Bài toán tìm 10 block trống liền nhau.' },
  { from: 33, to: 34, kind: 'cube-turn', label: '6 vùng trống → cntbt & bnobt', description: 'Hai cây B+ song song theo độ dài và địa chỉ.' },
  { from: 34, to: 35, kind: 'iris-bloom', label: '(400, 12) → Cấp phát rồi thu hồi', description: 'Theo dõi trọn vòng đời cấp 10 block và gộp vùng trống.' },
  { from: 35, to: 36, kind: 'page-peel', label: 'XFS tại chỗ → Bài toán sao kê CoW', description: 'Đặt bài toán ví điện tử 100 triệu tài khoản: vừa chốt sao kê 00:00 vừa nhận 50.000 GD/giây.' },
  { from: 36, to: 37, kind: 'cube-turn', label: 'Bài toán CoW → Path Copying & Song song', description: 'Không ghi đè lá cũ: chỉ sao chép h + 1 nút, chia sẻ > 99,999% cây và chạy 2 luồng MVCC không khóa.' },
  { from: 37, to: 38, kind: 'diagonal-wipe', label: 'Path Copying → Atomic Switch & Đánh đổi', description: 'Lật con trỏ gốc 2 pha chống mất điện, đánh đổi Wandering Tree và tổng kết Phần 5.' },
  { from: 38, to: 39, kind: 'open-chapter', label: 'Tổng kết → Video B-tree Lời Cảm Ơn', description: 'Cây B-tree bậc 4 duyệt trung thứ tự 15 khóa để hiện ra lời cảm ơn kết thúc bài trình bày.' },
];

const TRANSITION_MAP = new Map<string, TransitionSpec>(
  TRANSITIONS.map((t) => [`${t.from}->${t.to}`, t]),
);

const CHAPTER_DIVIDER_SLIDES = new Set([3, 7, 15, 21, 27]);

let activeAnims: Animation[] = [];
let activeLeavingEl: HTMLElement | null = null;
let activeEnteringEl: HTMLElement | null = null;
let enterClassTimer: number | null = null;

function resetStageInlineStyles(el: HTMLElement): void {
  const st = el.querySelector<HTMLElement>('.slide-stage');
  if (!st) return;
  st.style.transform = '';
  st.style.transformOrigin = '';
  st.style.opacity = '';
  st.style.filter = '';
  st.style.clipPath = '';
}

function cleanupSlideClasses(): void {
  if (activeLeavingEl) {
    activeLeavingEl.classList.remove('is-leaving-slide');
    resetStageInlineStyles(activeLeavingEl);
    activeLeavingEl = null;
  }
  if (activeEnteringEl) {
    activeEnteringEl.classList.remove('is-entering-slide');
    resetStageInlineStyles(activeEnteringEl);
    activeEnteringEl = null;
  }
}

export function triggerSlideEntrance(slideEl: HTMLElement | null, reducedMotion: boolean): void {
  if (!slideEl) return;
  if (enterClassTimer !== null) {
    window.clearTimeout(enterClassTimer);
    enterClassTimer = null;
  }
  slideEl.classList.remove('slide-entering');
  if (reducedMotion) return;
  // Force reflow so staggered CSS entrance animations always replay cleanly
  void slideEl.offsetWidth;
  slideEl.classList.add('slide-entering');
  enterClassTimer = window.setTimeout(() => {
    slideEl.classList.remove('slide-entering');
    enterClassTimer = null;
  }, 460);
}

export function cancelSlideTransition(overlay: HTMLElement): void {
  for (const anim of activeAnims) {
    try {
      anim.cancel();
    } catch {
      // ignore
    }
  }
  activeAnims = [];
  cleanupSlideClasses();
  overlay.innerHTML = '';
  overlay.classList.remove('is-active');
}

function pickFallbackKind(fromSlide: number, toSlide: number): TransitionKind {
  if (CHAPTER_DIVIDER_SLIDES.has(toSlide)) return 'open-chapter';
  const distance = Math.abs(toSlide - fromSlide);
  if (distance >= 5) return 'iris-bloom';
  if (distance >= 2) return 'cube-turn';
  return 'connect-shape';
}

export function playSlideTransition(
  overlay: HTMLElement,
  prevSlideEl: HTMLElement | null,
  nextSlideEl: HTMLElement | null,
  fromSlide: number,
  toSlide: number,
  reducedMotion: boolean,
): void {
  cancelSlideTransition(overlay);
  if (fromSlide === toSlide) return;

  const isForward = toSlide > fromSlide;
  const dir = isForward ? 1 : -1;
  const spec = isForward
    ? TRANSITION_MAP.get(`${fromSlide}->${toSlide}`)
    : TRANSITION_MAP.get(`${toSlide}->${fromSlide}`);

  const kind: TransitionKind = spec ? spec.kind : pickFallbackKind(fromSlide, toSlide);
  const duration = reducedMotion ? 110 : TRANSITION_DURATIONS[kind];
  const easeOut = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const easeInOut = 'cubic-bezier(0.32, 0.72, 0, 1)';
  const easeCrisp = 'cubic-bezier(0.16, 1, 0.3, 1)';

  const prevStage = prevSlideEl?.querySelector<HTMLElement>('.slide-stage') ?? null;
  const nextStage = nextSlideEl?.querySelector<HTMLElement>('.slide-stage') ?? null;

  if (prevSlideEl && nextSlideEl && prevSlideEl !== nextSlideEl) {
    prevSlideEl.classList.add('is-leaving-slide');
    nextSlideEl.classList.add('is-entering-slide');
    activeLeavingEl = prevSlideEl;
    activeEnteringEl = nextSlideEl;
  }

  overlay.classList.add('is-active');

  if (reducedMotion) {
    if (prevStage && nextStage) {
      const aOut = prevStage.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: 'ease-out', fill: 'forwards' });
      const aIn = nextStage.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'ease-out', fill: 'forwards' });
      activeAnims.push(aOut, aIn);
      aIn.onfinish = () => cancelSlideTransition(overlay);
    } else {
      cancelSlideTransition(overlay);
    }
    return;
  }

  // 1. Physical slide-to-slide choreography (9 distinct B-tree cinema transitions)
  let mainAnim: Animation | null = null;

  if (prevStage && nextStage) {
    if (kind === 'open-chapter') {
      // 1) Blueprint Shutter Wipe + 3D Depth Recede + Glowing Drafting Scanline (pure GPU transform/clipPath)
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'perspective(1200px) translateX(0px) scale(1) rotateY(0deg)' },
          { opacity: 0.14, transform: `perspective(1200px) translateX(${-dir * 68}px) scale(0.93) rotateY(${-dir * 4.5}deg)` },
        ],
        { duration: Math.round(duration * 0.9), easing: easeInOut, fill: 'forwards' },
      );

      const startClip = isForward ? 'inset(0 0 0 100% round 14px)' : 'inset(0 100% 0 0 round 14px)';
      const endClip = 'inset(0 0 0 0 round 14px)';
      const inAnim = nextStage.animate(
        [
          { opacity: 0.72, clipPath: startClip, transform: `translateX(${dir * 40}px) scale(0.98)` },
          { opacity: 1, clipPath: endClip, transform: 'translateX(0px) scale(1)' },
        ],
        { duration, easing: easeInOut, fill: 'forwards' },
      );

      const scanline = document.createElement('div');
      scanline.className = 'tr-scanline';
      overlay.appendChild(scanline);
      const scanAnim = scanline.animate(
        [
          { opacity: 0, transform: `translateX(${isForward ? '100vw' : '-10vw'})` },
          { opacity: 0.96, offset: 0.12 },
          { opacity: 0.85, offset: 0.82 },
          { opacity: 0, transform: `translateX(${isForward ? '-10vw' : '100vw'})` },
        ],
        { duration: Math.round(duration * 0.95), easing: easeInOut, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim, scanAnim);
      mainAnim = inAnim;
    } else if (kind === 'iris-bloom') {
      // 2) Circular Aperture Iris Bloom + Expanding Cobalt Halo Ring
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0.22, transform: `scale(${isForward ? 0.94 : 1.05})` },
        ],
        { duration: Math.round(duration * 0.86), easing: easeInOut, fill: 'forwards' },
      );

      const inAnim = nextStage.animate(
        [
          { opacity: 0.65, clipPath: 'circle(5% at 50% 50%)', transform: `scale(${isForward ? 1.04 : 0.96})` },
          { opacity: 1, clipPath: 'circle(85% at 50% 50%)', transform: 'scale(1)' },
        ],
        { duration, easing: easeCrisp, fill: 'forwards' },
      );

      const ring = document.createElement('div');
      ring.className = 'tr-iris-ring';
      overlay.appendChild(ring);
      const ringAnim = ring.animate(
        [
          { opacity: 0.85, transform: 'translate(-50%, -50%) scale(0.08)' },
          { opacity: 0.65, offset: 0.45 },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(2.35)' },
        ],
        { duration: Math.round(duration * 0.96), easing: easeOut, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim, ringAnim);
      mainAnim = inAnim;
    } else if (kind === 'cube-turn') {
      // 3) 3D Architectural Cube Pivot (hinged perspective rotation)
      prevStage.style.transformOrigin = isForward ? 'left center' : 'right center';
      nextStage.style.transformOrigin = isForward ? 'right center' : 'left center';

      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'perspective(1500px) translateX(0px) rotateY(0deg) scale(1)' },
          { opacity: 0.08, transform: `perspective(1500px) translateX(${-dir * 150}px) rotateY(${-dir * 24}deg) scale(0.92)` },
        ],
        { duration: Math.round(duration * 0.9), easing: easeInOut, fill: 'forwards' },
      );

      const inAnim = nextStage.animate(
        [
          { opacity: 0.25, transform: `perspective(1500px) translateX(${dir * 175}px) rotateY(${dir * 26}deg) scale(0.93)` },
          { opacity: 1, transform: 'perspective(1500px) translateX(0px) rotateY(0deg) scale(1)' },
        ],
        { duration, easing: easeCrisp, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim);
      mainAnim = inAnim;
    } else if (kind === 'split-curtain') {
      // 4) B-tree Center Split Curtain + Dual Outward Split Beams
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0.16, transform: 'scale(0.945)' },
        ],
        { duration: Math.round(duration * 0.85), easing: easeInOut, fill: 'forwards' },
      );

      const inAnim = nextStage.animate(
        [
          { opacity: 0.78, clipPath: 'inset(0 50% 0 50% round 10px)', transform: 'scale(0.98)' },
          { opacity: 1, clipPath: 'inset(0 0% 0 0% round 10px)', transform: 'scale(1)' },
        ],
        { duration, easing: easeCrisp, fill: 'forwards' },
      );

      const beamL = document.createElement('div');
      beamL.className = 'tr-split-beam';
      const beamR = document.createElement('div');
      beamR.className = 'tr-split-beam';
      overlay.appendChild(beamL);
      overlay.appendChild(beamR);

      const animL = beamL.animate(
        [
          { opacity: 0.95, transform: 'translateX(50vw)' },
          { opacity: 0.82, offset: 0.65 },
          { opacity: 0, transform: 'translateX(-2vw)' },
        ],
        { duration: Math.round(duration * 0.94), easing: easeCrisp, fill: 'forwards' },
      );
      const animR = beamR.animate(
        [
          { opacity: 0.95, transform: 'translateX(50vw)' },
          { opacity: 0.82, offset: 0.65 },
          { opacity: 0, transform: 'translateX(102vw)' },
        ],
        { duration: Math.round(duration * 0.94), easing: easeCrisp, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim, animL, animR);
      mainAnim = inAnim;
    } else if (kind === 'vertical-lift') {
      // 5) Elevator Tier Lift
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'perspective(1300px) translateY(0px) scale(1) rotateX(0deg)' },
          { opacity: 0, transform: `perspective(1300px) translateY(${-dir * 86}px) scale(0.95) rotateX(${dir * 4}deg)` },
        ],
        { duration: Math.round(duration * 0.85), easing: easeOut, fill: 'forwards' },
      );

      const inAnim = nextStage.animate(
        [
          { opacity: 0, transform: `perspective(1300px) translateY(${dir * 92}px) scale(0.96) rotateX(${-dir * 4}deg)` },
          { opacity: 1, transform: 'perspective(1300px) translateY(0px) scale(1) rotateX(0deg)' },
        ],
        { duration, easing: easeCrisp, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim);
      mainAnim = inAnim;
    } else if (kind === 'diagonal-wipe') {
      // 6) Architectural Diagonal Polygon Sweep + Slanted Glint
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'scale(1) translate(0px, 0px)' },
          { opacity: 0.18, transform: `scale(0.95) translate(${-dir * 38}px, ${-dir * 14}px)` },
        ],
        { duration: Math.round(duration * 0.86), easing: easeInOut, fill: 'forwards' },
      );

      const startPoly = isForward
        ? 'polygon(115% 0%, 115% 0%, 100% 100%, 100% 100%)'
        : 'polygon(0% 0%, 0% 0%, -15% 100%, -15% 100%)';
      const endPoly = 'polygon(-18% 0%, 118% 0%, 118% 100%, -18% 100%)';
      const inAnim = nextStage.animate(
        [
          { opacity: 0.78, clipPath: startPoly, transform: `translate(${dir * 30}px, ${dir * 12}px) scale(0.985)` },
          { opacity: 1, clipPath: endPoly, transform: 'translate(0px, 0px) scale(1)' },
        ],
        { duration, easing: easeInOut, fill: 'forwards' },
      );

      const glint = document.createElement('div');
      glint.className = 'tr-diag-glint';
      overlay.appendChild(glint);
      const glintAnim = glint.animate(
        [
          { opacity: 0, transform: `translateX(${isForward ? '110vw' : '-20vw'}) skewX(-16deg)` },
          { opacity: 0.85, offset: 0.18 },
          { opacity: 0.75, offset: 0.82 },
          { opacity: 0, transform: `translateX(${isForward ? '-20vw' : '110vw'}) skewX(-16deg)` },
        ],
        { duration: Math.round(duration * 0.94), easing: easeInOut, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim, glintAnim);
      mainAnim = inAnim;
    } else if (kind === 'page-peel') {
      // 7) Crisp Editorial Deck Push + Moving Shadow Spine
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'translateX(0px) scale(1)' },
          { opacity: 0.2, transform: `translateX(${-dir * 48}px) scale(0.93)` },
        ],
        { duration: Math.round(duration * 0.92), easing: easeInOut, fill: 'forwards' },
      );

      const inAnim = nextStage.animate(
        [
          { opacity: 0.88, transform: `translateX(${dir * 100}%) scale(0.99)` },
          { opacity: 1, transform: 'translateX(0%) scale(1)' },
        ],
        { duration, easing: easeCrisp, fill: 'forwards' },
      );

      const spine = document.createElement('div');
      spine.className = 'tr-peel-spine';
      overlay.appendChild(spine);
      const spineAnim = spine.animate(
        [
          { opacity: 0.85, transform: `translateX(${isForward ? '100vw' : '-6vw'})` },
          { opacity: 0.75, offset: 0.72 },
          { opacity: 0, transform: `translateX(${isForward ? '-4vw' : '104vw'})` },
        ],
        { duration, easing: easeCrisp, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim, spineAnim);
      mainAnim = inAnim;
    } else if (kind === 'connect-shape') {
      // 8) 3D Perspective Card Glide
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'perspective(1300px) translateX(0px) scale(1) rotateY(0deg)' },
          { opacity: 0, transform: `perspective(1300px) translateX(${-dir * 120}px) scale(0.95) rotateY(${-dir * 3}deg)` },
        ],
        { duration: Math.round(duration * 0.85), easing: easeOut, fill: 'forwards' },
      );

      const inAnim = nextStage.animate(
        [
          { opacity: 0, transform: `perspective(1300px) translateX(${dir * 112}px) scale(0.965) rotateY(${dir * 2.5}deg)` },
          { opacity: 1, transform: 'perspective(1300px) translateX(0px) scale(1) rotateY(0deg)' },
        ],
        { duration, easing: easeOut, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim);
      mainAnim = inAnim;
    } else {
      // 9) swap-example: Crisp Optical Zoom Cross-Focus
      const outAnim = prevStage.animate(
        [
          { opacity: 1, transform: 'scale(1) translateY(0px)' },
          { opacity: 0, transform: `scale(${isForward ? 1.038 : 0.962}) translateY(${-dir * 12}px)` },
        ],
        { duration: Math.round(duration * 0.8), easing: easeOut, fill: 'forwards' },
      );

      const inAnim = nextStage.animate(
        [
          { opacity: 0, transform: `scale(${isForward ? 0.955 : 1.04}) translateY(${dir * 14}px)` },
          { opacity: 1, transform: 'scale(1) translateY(0px)' },
        ],
        { duration, easing: easeOut, fill: 'forwards' },
      );

      activeAnims.push(outAnim, inAnim);
      mainAnim = inAnim;
    }
  }

  // 2. Crisp contextual transition pill at top (for adjacent mapped transitions)
  if (spec) {
    const badge = document.createElement('div');
    badge.className = `tr-pill tr-pill--${kind}`;
    const kindLabel = KIND_LABELS[kind];
    badge.innerHTML = `<span class="tr-pill__kind">${kindLabel}</span><span class="tr-pill__txt">${isForward ? '' : '↺ '}${spec.label}</span>`;
    overlay.appendChild(badge);

    const badgeAnim = badge.animate(
      [
        { opacity: 0, transform: `translate(-50%, ${dir * 8}px) scale(0.94)` },
        { opacity: 0.96, transform: 'translate(-50%, 0px) scale(1)', offset: 0.16 },
        { opacity: 0.96, transform: 'translate(-50%, 0px) scale(1)', offset: 0.74 },
        { opacity: 0, transform: `translate(-50%, ${-dir * 6}px) scale(0.96)` },
      ],
      { duration: Math.max(duration + 100, 460), easing: easeOut, fill: 'forwards' },
    );
    activeAnims.push(badgeAnim);

    const finishWatcher = mainAnim ?? badgeAnim;
    if (mainAnim) {
      mainAnim.onfinish = () => cleanupSlideClasses();
    }
    badgeAnim.onfinish = () => cancelSlideTransition(overlay);
    if (!mainAnim) {
      finishWatcher.onfinish = () => cancelSlideTransition(overlay);
    }
  } else if (mainAnim) {
    mainAnim.onfinish = () => cancelSlideTransition(overlay);
  } else {
    cancelSlideTransition(overlay);
  }
}
