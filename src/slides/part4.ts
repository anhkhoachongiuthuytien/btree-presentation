import type { SlideDef, TreeSceneSpec } from '../types';
import { texInline, texBlock } from '../math';
import { renderTreeScene, cancelTreeAnimations } from '../svg/treeRenderer';
import { soundFx } from '../soundEffects';

// ============================================================================
// SLIDE 17 — Chiều cao h đến từ đâu? (Bố cục Canva chuẩn: 2 cây tổng quát theo M, h)
// ============================================================================
function renderS17Block3D(cx: number, cy: number, w: number, h: number, label: string, active: boolean): string {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const b = 6;
  const stroke = active ? '#004AAD' : '#64748B';
  const topFill = active ? '#5284FF' : '#CBD5E1';
  const sideFill = active ? '#1D4ED8' : '#94A3B8';
  const faceFill = '#FFFFFF';
  const textFill = active ? '#0F1D3A' : '#64748B';
  return `
    <g>
      <polygon points="${x},${y} ${x + b},${y - b} ${x + w + b},${y - b} ${x + w},${y}" fill="${topFill}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round" />
      <polygon points="${x + w},${y} ${x + w + b},${y - b} ${x + w + b},${y + h - b} ${x + w},${y + h}" fill="${sideFill}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round" />
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${faceFill}" stroke="${stroke}" stroke-width="1.8" />
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="${textFill}" font-size="14" font-weight="700" font-family="'IBM Plex Mono', monospace">${label}</text>
    </g>
  `;
}

function buildS17CanvaSvg(side: 'max' | 'min', active: boolean, animate: boolean, isFocused: boolean): string {
  const ink = active ? '#0F1D3A' : '#64748B';
  const accent = active ? '#004AAD' : '#94A3B8';
  const op = active ? 1 : 0.36;
  const isMax = side === 'max';
  const tierCls = (i: number) => (animate ? `class="s17-tier is-anim" style="--tier:${i}"` : 'class="s17-tier"');
  const rulerCls = animate ? 'class="s17-draw-line is-anim" style="--dl:0.12s"' : '';
  const brClsL = animate ? 'class="s17-draw-line is-anim" style="--dl:0.18s"' : '';
  const brClsR = animate ? 'class="s17-draw-line is-anim" style="--dl:0.24s"' : '';
  const countCls = (i: number) => (animate ? `class="s17-count-pill is-anim" style="--tier:${i}"` : 'class="s17-count-pill"');

  const rootLabel = isMax ? 'M − 1 khóa' : '1 khóa';
  const nodeLabel = isMax ? 'M − 1' : '⌈M/2⌉ − 1';
  const nodeW = isMax ? 86 : 96;
  const rootW = isMax ? 116 : 94;
  const branchText = isMax ? 'M nhánh' : '2 nhánh';

  const count1 = isMax ? 'M' : '2';
  const countI = isMax ? 'Mⁱ' : '2⌈M/2⌉ⁱ⁻¹';
  const countH = isMax ? 'Mʰ' : '2⌈M/2⌉ʰ⁻¹';

  const leftX = 188;
  const rightX = 368;
  const midX = 278;
  const y0 = 56;
  const y1 = 128;
  const yi = 216;
  const yh = 304;
  const countX = 486;

  const leftPathId = `s17-pl-${side}`;
  const rightPathId = `s17-pr-${side}`;

  return `
  <svg class="s17-canva-svg${isFocused ? ' is-focused-svg' : ''}" viewBox="0 0 568 352" role="img" aria-label="${isMax ? 'Cây lấp đầy tối đa' : 'Cây lấp đầy tối thiểu'}">
    <defs>
      <marker id="s17-arr-${side}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${ink}" />
      </marker>
      <path id="${leftPathId}" d="M ${midX - 8} ${y0 + 15} L ${leftX + 4} ${y1 - 22}" />
      <path id="${rightPathId}" d="M ${midX + 8} ${y0 + 15} L ${rightX - 4} ${y1 - 22}" />
      <path id="s17-ruler-p-${side}" d="M 22 ${y0 + 8} L 22 ${yh - 8}" />
    </defs>

    <g opacity="${op}">
      <!-- Header -->
      <text x="${midX}" y="18" text-anchor="middle" fill="${ink}" font-size="16" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">${isMax ? 'LẤP ĐẦY TỐI ĐA' : 'LẤP ĐẦY TỐI THIỂU'}</text>
      <text x="${midX}" y="34" text-anchor="middle" fill="#1E3A8A" font-size="12" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">${isMax ? 'Mỗi node trong có M con.' : 'Gốc có 2 con; mỗi node trong khác có ⌈M/2⌉ con.'}</text>
      <text x="${countX}" y="32" text-anchor="middle" fill="${ink}" font-size="13" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">SỐ NODE</text>

      <!-- Left vertical height ruler h (with live descending depth pulse) -->
      <g>
        <line ${rulerCls} pathLength="1" x1="22" y1="${y0 + 4}" x2="22" y2="${yh - 4}" stroke="${ink}" stroke-width="1.9" marker-start="url(#s17-arr-${side})" marker-end="url(#s17-arr-${side})" />
        ${active ? `
          <circle r="3.4" fill="#FEF08A" stroke="#004AAD" stroke-width="1.4" class="s17-pulse-dot">
            <animateMotion dur="2.8s" repeatCount="indefinite"><mpath href="#s17-ruler-p-${side}"/></animateMotion>
          </circle>
        ` : ''}
        <text x="34" y="185" fill="${ink}" font-size="16" font-weight="700" font-style="italic" font-family="Georgia, serif">h</text>
      </g>

      <!-- Tier 0: Root -->
      <g ${tierCls(0)}>
        <text x="82" y="${y0 - 4}" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="12.5" font-weight="700" fill="${ink}">Gốc</text>
        <text x="82" y="${y0 + 11}" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="12.5" font-weight="700" fill="${ink}">Tầng 0</text>
        ${renderS17Block3D(midX, y0, rootW, 28, rootLabel, active)}
        <g ${countCls(0)}>
          <rect class="${active ? 's17-cnt-glow' : ''}" style="--ci:0" x="${countX - 28}" y="${y0 - 15}" width="56" height="28" rx="4" fill="${active ? 'rgba(255,255,255,0.88)' : 'transparent'}" stroke="${active ? '#93C5FD' : 'none'}" stroke-width="1.2" />
          <text x="${countX}" y="${y0 + 6}" text-anchor="middle" fill="${ink}" font-family="'IBM Plex Mono', monospace" font-weight="700" font-size="19">1</text>
        </g>
      </g>

      <!-- Tier 1 -->
      <g ${tierCls(1)}>
        <line ${brClsL} pathLength="1" x1="${midX - 8}" y1="${y0 + 15}" x2="${leftX + 4}" y2="${y1 - 22}" stroke="${accent}" stroke-width="2" marker-end="url(#s17-arr-${side})" />
        <line ${brClsR} pathLength="1" x1="${midX + 8}" y1="${y0 + 15}" x2="${rightX - 4}" y2="${y1 - 22}" stroke="${accent}" stroke-width="2" marker-end="url(#s17-arr-${side})" />
        ${active ? `
          <circle r="3.4" fill="#5284FF" class="s17-pulse-dot">
            <animateMotion dur="2.1s" repeatCount="indefinite"><mpath href="#${leftPathId}"/></animateMotion>
          </circle>
          <circle r="3.4" fill="#5284FF" class="s17-pulse-dot">
            <animateMotion dur="2.1s" begin="-0.35s" repeatCount="indefinite"><mpath href="#${rightPathId}"/></animateMotion>
          </circle>
        ` : ''}
        <text x="${midX}" y="${y0 + 44}" text-anchor="middle" fill="${accent}" font-size="12" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">${branchText}</text>
        <text x="82" y="${y1 + 5}" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="12.5" font-weight="700" fill="${ink}">Tầng 1</text>
        ${renderS17Block3D(leftX, y1, nodeW, 28, nodeLabel, active)}
        ${renderS17Block3D(rightX, y1, nodeW, 28, nodeLabel, active)}
        ${isMax ? `<text x="${midX}" y="${y1 + 6}" fill="${ink}" font-size="22" font-weight="800" text-anchor="middle">⋯</text>` : ''}
        <g ${countCls(1)}>
          <rect class="${active ? 's17-cnt-glow' : ''}" style="--ci:1" x="${countX - 28}" y="${y1 - 15}" width="56" height="28" rx="4" fill="${active ? 'rgba(255,255,255,0.88)' : 'transparent'}" stroke="${active ? '#93C5FD' : 'none'}" stroke-width="1.2" />
          <text x="${countX}" y="${y1 + 6}" text-anchor="middle" fill="${ink}" font-family="'IBM Plex Mono', monospace" font-weight="700" font-size="19">${count1}</text>
        </g>
      </g>

      <!-- Tier i -->
      <g ${tierCls(2)}>
        <g fill="${ink}" font-size="22" font-weight="800" text-anchor="middle" class="${active ? 's17-dots-pulse' : ''}">
          <text x="${leftX}" y="179">⋮</text>
          <text x="${rightX}" y="179">⋮</text>
          <text x="${midX}" y="${yi + 6}">⋯</text>
        </g>
        <text x="82" y="${yi + 5}" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="12.5" font-weight="700" fill="${ink}">Tầng i</text>
        ${renderS17Block3D(leftX, yi, nodeW, 28, nodeLabel, active)}
        ${renderS17Block3D(rightX, yi, nodeW, 28, nodeLabel, active)}
        <g ${countCls(2)}>
          <rect class="${active ? 's17-cnt-glow' : ''}" style="--ci:2" x="${countX - 56}" y="${yi - 16}" width="112" height="28" rx="4" fill="${active ? 'rgba(255,255,255,0.88)' : 'transparent'}" stroke="${active ? '#93C5FD' : 'none'}" stroke-width="1.2" />
          <text x="${countX}" y="${yi + 4}" text-anchor="middle" fill="${ink}" font-family="'IBM Plex Mono', monospace" font-weight="700" font-size="${isMax ? 19 : 16.5}">${countI}</text>
          <text x="${countX}" y="${yi + 20}" text-anchor="middle" fill="#1E3A8A" font-family="'IBM Plex Mono', monospace" font-weight="600" font-size="11">1 ≤ i ≤ h</text>
        </g>
      </g>

      <!-- Tier h (leaves) -->
      <g ${tierCls(3)}>
        <g fill="${ink}" font-size="22" font-weight="800" text-anchor="middle" class="${active ? 's17-dots-pulse' : ''}">
          <text x="${leftX}" y="267">⋮</text>
          <text x="${rightX}" y="267">⋮</text>
          <text x="${midX}" y="${yh + 6}">⋯</text>
        </g>
        <text x="82" y="${yh - 1}" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="12.5" font-weight="700" fill="${ink}">Tầng h</text>
        <text x="82" y="${yh + 14}" text-anchor="middle" font-family="'Be Vietnam Pro', sans-serif" font-size="12.5" font-weight="600" fill="${ink}">(lá)</text>
        ${renderS17Block3D(leftX, yh, nodeW, 28, nodeLabel, active)}
        ${renderS17Block3D(rightX, yh, nodeW, 28, nodeLabel, active)}
        <g ${countCls(3)}>
          <rect class="${active ? 's17-cnt-glow' : ''}" style="--ci:3" x="${countX - 56}" y="${yh - 15}" width="112" height="28" rx="4" fill="${active ? 'rgba(255,255,255,0.95)' : 'transparent'}" stroke="${active ? '#004AAD' : 'none'}" stroke-width="1.5" />
          <text x="${countX}" y="${yh + 6}" text-anchor="middle" fill="${active ? '#004AAD' : ink}" font-family="'IBM Plex Mono', monospace" font-weight="800" font-size="${isMax ? 19 : 16.5}">${countH}</text>
        </g>
        <text x="${midX}" y="338" text-anchor="middle" fill="#1E3A8A" font-size="12" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">Số trên mặt node = số khóa trong node</text>
      </g>
    </g>
  </svg>
  `;
}

const slide17: SlideDef = {
  number: 18,
  title: 'Chiều cao h đến từ đâu?',
  chapter: '4. Độ phức tạp thời gian và không gian',
  chapterStart: 18,
  theme: 'blue',
  stepCount: 3,
  leadIn: '“Cả hai hình đều có ba tầng. Chỉ thay mức độ lấp đầy, số khóa mà cây có thể giữ đã khác nhau thế nào?”',
  fullScript:
    'Sau khi có cài đặt Python, mình muốn biết cây cao đến đâu. Gọi h là số cạnh từ gốc đến lá (gốc ở mức 0). Khi lấp đầy tối đa, tầng i có M^i nút, mỗi nút chứa M − 1 khóa; cộng từ tầng 0 đến h được N_max = (M − 1)(1 + M + … + M^h) = M^(h+1) − 1. Khi lấp đầy tối thiểu, đặt t = ⌈M/2⌉: gốc có 1 khóa và nếu h > 0 có 2 con; tầng i ≥ 1 có ít nhất 2t^(i−1) nút, mỗi nút ít nhất t − 1 khóa; cộng lại được N_min = 2t^h − 1. Do đó log_M(N + 1) − 1 ≤ h ≤ log_t((N + 1)/2), suy ra h = O(log_M N). Với bậc lớn, số tầng tăng rất chậm.',
  fullView: {
    summary: 'Chứng minh cận dưới và cận trên của chiều cao B-tree không rỗng bằng hai sơ đồ Lấp đầy tối đa / Lấp đầy tối thiểu: h = O(log_M N).',
    sections: [
      {
        heading: 'Ký hiệu chuẩn',
        bodyHtml:
          '<p>' + texInline('N') + ': số khóa trong cây (không rỗng); ' + texInline('M') + ': số con tối đa; ' + texInline('h') + ': số cạnh từ gốc (mức 0) đến lá; ' + texInline('t = \\lceil M/2 \\rceil') + '.</p>',
      },
      {
        heading: 'Ví dụ số học với M = 4, h = 2 (3 tầng)',
        bodyHtml:
          '<p>Với ' + texInline('M = 4, t = 2, h = 2') + ': cây chứa tối thiểu ' + texInline('N_{\\min} = 2 \\cdot 2^2 - 1 = 7') + ' khóa và tối đa ' + texInline('N_{\\max} = 4^3 - 1 = 63') + ' khóa!</p>',
      },
    ],
    formulas: [
      { label: 'Lấp đầy tối đa', tex: 'N_{\\max} = (M-1)\\sum_{i=0}^{h} M^i = M^{h+1} - 1' },
      { label: 'Lấp đầy tối thiểu', tex: 'N_{\\min} = 1 + 2(t-1)\\sum_{i=1}^{h} t^{i-1} = 2t^h - 1, \\quad t = \\lceil M/2 \\rceil' },
      { label: 'Cận chiều cao h', tex: '\\log_M(N+1) - 1 \\le h \\le \\log_t\\!\\left(\\frac{N+1}{2}\\right) \\implies h = O(\\log_M N)' },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame s17-frame">
        <header class="s17-header">
          <div>
            <h1 class="slide-title"><span>Chiều cao</span> của B-tree</h1>
          </div>
          <div class="s17-header-right">
            <div class="s17-numeric-pop" data-role="numeric" hidden>
              <strong>M = 4, h = 2 (3 tầng):</strong> từ <strong>7</strong> đến <strong>63</strong> khóa
            </div>
            <button type="button" class="inline-action-btn" data-role="num-btn" aria-pressed="false">Ví dụ M = 4, h = 2</button>
          </div>
        </header>

        <div class="s17-canva-grid">
          <div class="s17-col" data-panel="max">
            <div class="s17-svg-wrap" data-role="tree-max"></div>
            <div class="s17-formula-pill" data-role="sum-max">
              ${texBlock('N_{\\max} = (M - 1)(1 + M + \\cdots + M^h) = M^{h+1} - 1')}
            </div>
          </div>

          <div class="s17-col" data-panel="min">
            <div class="s17-svg-wrap" data-role="tree-min"></div>
            <div class="s17-formula-pill" data-role="sum-min">
              ${texBlock('N \\ge 1 + 2(t - 1)\\big(1 + t + \\cdots + t^{h-1}\\big) = 2t^h - 1 \\;\\;(t = \\lceil M/2 \\rceil)')}
            </div>
          </div>
        </div>

        <div class="s17-footer-row" data-role="bound">
          <div class="s17-ineq">
            ${texBlock('\\log_M(N + 1) - 1 \\;\\le\\; h \\;\\le\\; \\log_t\\!\\left((N + 1)/2\\right)')}
          </div>
          <div class="s17-big-pill">h = O(log<sub>M</sub> N)</div>
        </div>
      </div>
    `;

    const numBtn = ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="num-btn"]')!;
    const numBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="numeric"]')!;

    numBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = numBox.hidden;
      numBox.hidden = !open;
      numBtn.setAttribute('aria-pressed', String(open));
      numBtn.classList.toggle('inline-action-btn--primary', open);
    });
  },
  renderStep(step, prev, ctx) {
    const pMax = ctx.slideEl.querySelector<HTMLElement>('[data-panel="max"]')!;
    const pMin = ctx.slideEl.querySelector<HTMLElement>('[data-panel="min"]')!;
    const tMax = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree-max"]')!;
    const tMin = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree-min"]')!;
    const sumMax = ctx.slideEl.querySelector<HTMLElement>('[data-role="sum-max"]')!;
    const sumMin = ctx.slideEl.querySelector<HTMLElement>('[data-role="sum-min"]')!;
    const bound = ctx.slideEl.querySelector<HTMLElement>('[data-role="bound"]')!;
    const rm = ctx.getReducedMotion();
    const prevStep = prev ?? -1;

    const animMax = !rm && step >= 1 && prevStep < 1;
    const animMin = !rm && step >= 2 && prevStep < 2;
    tMax.innerHTML = buildS17CanvaSvg('max', step >= 1, animMax, step === 1);
    tMin.innerHTML = buildS17CanvaSvg('min', step >= 2, animMin, step === 2);

    sumMax.classList.toggle('is-dim', step < 1);
    sumMax.classList.toggle('is-focus-pill', step === 1);
    sumMin.classList.toggle('is-dim', step < 2);
    sumMin.classList.toggle('is-focus-pill', step === 2);
    pMax.classList.toggle('is-lit-col', step === 1);
    pMin.classList.toggle('is-lit-col', step === 2);
    bound.classList.toggle('is-revealed', step >= 3);
  },
};

// ============================================================================
// SLIDE 19 — Chi phí thời gian của ba thao tác (Bảng gọn + Mô phỏng chạy thật Thuận lợi vs Xấu nhất)
// ============================================================================
interface S18SinglePhase {
  label: string;
  scene: TreeSceneSpec;
}

interface S18CompareSpec {
  opName: string;
  bestTitle: string;
  bestCost: string;
  worstTitle: string;
  worstCost: string;
  bestPhases: S18SinglePhase[];
  worstPhases: S18SinglePhase[];
}

function buildS18Compare(opIdx: number): S18CompareSpec {
  if (opIdx === 2) {
    // INSERT (M = 3: 1..2 khóa/nút, tràn ở 3 khóa)
    // Best: 3 bước (Search + ô 35 bên ngoài -> cho vào lá -> hợp lệ)
    // Worst: 5 bước (Search + ô 24 bên ngoài -> cho vào làm tràn lá -> tràn cha -> tràn gốc -> tách gốc h=3 hợp lệ)
    return {
      opName: 'Insert',
      bestTitle: 'Thuận lợi · Chèn cuối lá còn chỗ (M = 3)',
      bestCost: 'O(log N)',
      worstTitle: 'Xấu nhất · Split dây chuyền lên gốc (M = 3)',
      worstCost: 'O(M(h + 1))',
      bestPhases: [
        {
          label: '1/3 · Search tìm lá [25 | _] · khóa 35 chờ chèn',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'ib-r', x: 260, y: 26, cellW: 42, cellH: 25, state: 'active', keys: [{ id: 'ib-40', label: '40', tone: 'active' }] },
              { id: 'ib-i0', x: 145, y: 84, cellW: 38, cellH: 24, state: 'active', keys: [{ id: 'ib-20', label: '20', tone: 'active' }] },
              { id: 'ib-i1', x: 385, y: 84, cellW: 38, cellH: 24, state: 'muted', keys: [{ id: 'ib-70', label: '70', tone: 'muted' }] },
              { id: 'ib-l0', x: 68, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-10', label: '10', tone: 'muted' }] },
              { id: 'ib-l1', x: 205, y: 142, capacity: 2, cellW: 38, cellH: 24, state: 'active', keys: [{ id: 'ib-25', label: '25' }] },
              { id: 'ib-l2', x: 342, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-55', label: '55', tone: 'muted' }] },
              { id: 'ib-l3', x: 446, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-80', label: '80', tone: 'muted' }] },
              { id: 'ib-ext', x: 224, y: 194, cellW: 38, cellH: 23, state: 'highlight-box', tag: 'Khóa mới 35 → vào ô trống', tagPos: 'right', tagTone: 'warn', keys: [{ id: 'ib-35', label: '35', tone: 'active' }] },
            ],
            edges: [
              { id: 'ibe0', fromNode: 'ib-r', portIndex: 0, toNode: 'ib-i0', state: 'active', arrow: true },
              { id: 'ibe1', fromNode: 'ib-r', portIndex: 1, toNode: 'ib-i1', state: 'muted' },
              { id: 'ibe2', fromNode: 'ib-i0', portIndex: 0, toNode: 'ib-l0', state: 'muted' },
              { id: 'ibe3', fromNode: 'ib-i0', portIndex: 1, toNode: 'ib-l1', state: 'active', arrow: true },
              { id: 'ibe4', fromNode: 'ib-i1', portIndex: 0, toNode: 'ib-l2', state: 'muted' },
              { id: 'ibe5', fromNode: 'ib-i1', portIndex: 1, toNode: 'ib-l3', state: 'muted' },
            ],
            transfers: [
              { id: 'ib-in', fromX: 224, fromY: 180, toX: 224, toY: 156, ctrlX: 224, ctrlY: 168, tone: 'warn' },
            ],
          },
        },
        {
          label: '2/3 · Đưa 35 vào ô trống cuối lá (0 dịch mảng)',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'ib-r', x: 260, y: 26, cellW: 42, cellH: 25, keys: [{ id: 'ib-40', label: '40' }] },
              { id: 'ib-i0', x: 145, y: 84, cellW: 38, cellH: 24, keys: [{ id: 'ib-20', label: '20' }] },
              { id: 'ib-i1', x: 385, y: 84, cellW: 38, cellH: 24, state: 'muted', keys: [{ id: 'ib-70', label: '70', tone: 'muted' }] },
              { id: 'ib-l0', x: 68, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-10', label: '10', tone: 'muted' }] },
              { id: 'ib-l1', x: 205, y: 142, capacity: 2, cellW: 38, cellH: 24, state: 'active', tag: 'Đã chèn 35 vào cuối lá', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'ib-25', label: '25' }, { id: 'ib-35', label: '35', tone: 'active' }] },
              { id: 'ib-l2', x: 342, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-55', label: '55', tone: 'muted' }] },
              { id: 'ib-l3', x: 446, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'ibe0', fromNode: 'ib-r', portIndex: 0, toNode: 'ib-i0' },
              { id: 'ibe1', fromNode: 'ib-r', portIndex: 1, toNode: 'ib-i1', state: 'muted' },
              { id: 'ibe2', fromNode: 'ib-i0', portIndex: 0, toNode: 'ib-l0', state: 'muted' },
              { id: 'ibe3', fromNode: 'ib-i0', portIndex: 1, toNode: 'ib-l1', state: 'active' },
              { id: 'ibe4', fromNode: 'ib-i1', portIndex: 0, toNode: 'ib-l2', state: 'muted' },
              { id: 'ibe5', fromNode: 'ib-i1', portIndex: 1, toNode: 'ib-l3', state: 'muted' },
            ],
          },
        },
        {
          label: '3/3 · Cây hợp lệ ngay · 0 split · O(log N)',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'ib-r', x: 260, y: 26, cellW: 42, cellH: 25, keys: [{ id: 'ib-40', label: '40' }] },
              { id: 'ib-i0', x: 145, y: 84, cellW: 38, cellH: 24, keys: [{ id: 'ib-20', label: '20' }] },
              { id: 'ib-i1', x: 385, y: 84, cellW: 38, cellH: 24, state: 'muted', keys: [{ id: 'ib-70', label: '70', tone: 'muted' }] },
              { id: 'ib-l0', x: 68, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-10', label: '10', tone: 'muted' }] },
              { id: 'ib-l1', x: 205, y: 142, capacity: 2, cellW: 38, cellH: 24, state: 'success', tag: '0 dịch mảng · 0 split · Hợp lệ', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'ib-25', label: '25' }, { id: 'ib-35', label: '35', tone: 'success' }] },
              { id: 'ib-l2', x: 342, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-55', label: '55', tone: 'muted' }] },
              { id: 'ib-l3', x: 446, y: 142, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'ib-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'ibe0', fromNode: 'ib-r', portIndex: 0, toNode: 'ib-i0' },
              { id: 'ibe1', fromNode: 'ib-r', portIndex: 1, toNode: 'ib-i1', state: 'muted' },
              { id: 'ibe2', fromNode: 'ib-i0', portIndex: 0, toNode: 'ib-l0', state: 'muted' },
              { id: 'ibe3', fromNode: 'ib-i0', portIndex: 1, toNode: 'ib-l1', state: 'active' },
              { id: 'ibe4', fromNode: 'ib-i1', portIndex: 0, toNode: 'ib-l2', state: 'muted' },
              { id: 'ibe5', fromNode: 'ib-i1', portIndex: 1, toNode: 'ib-l3', state: 'muted' },
            ],
          },
        },
      ],
      worstPhases: [
        {
          label: '1/5 · Search tìm lá [20|22] · khóa 24 chờ chèn',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'iw-r', x: 280, y: 26, cellW: 38, cellH: 25, state: 'active', keys: [{ id: 'iw-30', label: '30', tone: 'active' }, { id: 'iw-60', label: '60' }] },
              { id: 'iw-i0', x: 132, y: 84, cellW: 36, cellH: 24, state: 'active', keys: [{ id: 'iw-15', label: '15' }, { id: 'iw-25', label: '25', tone: 'active' }] },
              { id: 'iw-i1', x: 318, y: 84, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'iw-45', label: '45', tone: 'muted' }] },
              { id: 'iw-i2', x: 448, y: 84, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'iw-75', label: '75', tone: 'muted' }] },
              { id: 'iw-l0', x: 36, y: 144, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-10', label: '10', tone: 'muted' }] },
              { id: 'iw-l1', x: 134, y: 144, cellW: 34, cellH: 23, state: 'active', keys: [{ id: 'iw-20', label: '20' }, { id: 'iw-22', label: '22', tone: 'active' }] },
              { id: 'iw-l2', x: 232, y: 144, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-28', label: '28', tone: 'muted' }] },
              { id: 'iw-l3', x: 290, y: 144, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-40', label: '40', tone: 'muted' }] },
              { id: 'iw-l4', x: 346, y: 144, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-50', label: '50', tone: 'muted' }] },
              { id: 'iw-l5', x: 420, y: 144, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-70', label: '70', tone: 'muted' }] },
              { id: 'iw-l6', x: 478, y: 144, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-80', label: '80', tone: 'muted' }] },
              { id: 'iw-ext', x: 134, y: 194, cellW: 36, cellH: 22, state: 'highlight-box', tag: 'Chèn 24 → lá đã đầy!', tagPos: 'right', tagTone: 'error', keys: [{ id: 'iw-24', label: '24', tone: 'active' }] },
            ],
            edges: [
              { id: 'iwe-r0', fromNode: 'iw-r', portIndex: 0, toNode: 'iw-i0', state: 'active', arrow: true },
              { id: 'iwe-r1', fromNode: 'iw-r', portIndex: 1, toNode: 'iw-i1', state: 'muted' },
              { id: 'iwe-r2', fromNode: 'iw-r', portIndex: 2, toNode: 'iw-i2', state: 'muted' },
              { id: 'iwe-00', fromNode: 'iw-i0', portIndex: 0, toNode: 'iw-l0', state: 'muted' },
              { id: 'iwe-01', fromNode: 'iw-i0', portIndex: 1, toNode: 'iw-l1', state: 'active', arrow: true },
              { id: 'iwe-02', fromNode: 'iw-i0', portIndex: 2, toNode: 'iw-l2', state: 'muted' },
              { id: 'iwe-10', fromNode: 'iw-i1', portIndex: 0, toNode: 'iw-l3', state: 'muted' },
              { id: 'iwe-11', fromNode: 'iw-i1', portIndex: 1, toNode: 'iw-l4', state: 'muted' },
              { id: 'iwe-20', fromNode: 'iw-i2', portIndex: 0, toNode: 'iw-l5', state: 'muted' },
              { id: 'iwe-21', fromNode: 'iw-i2', portIndex: 1, toNode: 'iw-l6', state: 'muted' },
            ],
            transfers: [
              { id: 'iw-in', fromX: 134, fromY: 181, toX: 134, toY: 158, ctrlX: 134, ctrlY: 170, tone: 'error' },
            ],
          },
        },
        {
          label: '2/5 · Đưa 24 vào lá → Lá [20|22|24] tràn (> 2 khóa)!',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'iw-r', x: 280, y: 30, cellW: 38, cellH: 26, keys: [{ id: 'iw-30', label: '30' }, { id: 'iw-60', label: '60' }] },
              { id: 'iw-i0', x: 132, y: 92, cellW: 36, cellH: 24, keys: [{ id: 'iw-15', label: '15' }, { id: 'iw-25', label: '25' }] },
              { id: 'iw-i1', x: 318, y: 92, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'iw-45', label: '45', tone: 'muted' }] },
              { id: 'iw-i2', x: 448, y: 92, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'iw-75', label: '75', tone: 'muted' }] },
              { id: 'iw-l0', x: 36, y: 158, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-10', label: '10', tone: 'muted' }] },
              { id: 'iw-l1', x: 134, y: 158, cellW: 32, cellH: 24, state: 'overflow', tag: 'Tràn lá · đẩy 22 ↑', tagPos: 'bottom', tagTone: 'error', keys: [{ id: 'iw-20', label: '20' }, { id: 'iw-22', label: '22', tone: 'active' }, { id: 'iw-24', label: '24', tone: 'active' }] },
              { id: 'iw-l2', x: 232, y: 158, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-28', label: '28', tone: 'muted' }] },
              { id: 'iw-l3', x: 290, y: 158, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-40', label: '40', tone: 'muted' }] },
              { id: 'iw-l4', x: 346, y: 158, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-50', label: '50', tone: 'muted' }] },
              { id: 'iw-l5', x: 420, y: 158, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-70', label: '70', tone: 'muted' }] },
              { id: 'iw-l6', x: 478, y: 158, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'iwe-r0', fromNode: 'iw-r', portIndex: 0, toNode: 'iw-i0', state: 'active' },
              { id: 'iwe-r1', fromNode: 'iw-r', portIndex: 1, toNode: 'iw-i1', state: 'muted' },
              { id: 'iwe-r2', fromNode: 'iw-r', portIndex: 2, toNode: 'iw-i2', state: 'muted' },
              { id: 'iwe-00', fromNode: 'iw-i0', portIndex: 0, toNode: 'iw-l0', state: 'muted' },
              { id: 'iwe-01', fromNode: 'iw-i0', portIndex: 1, toNode: 'iw-l1', state: 'error' },
              { id: 'iwe-02', fromNode: 'iw-i0', portIndex: 2, toNode: 'iw-l2', state: 'muted' },
              { id: 'iwe-10', fromNode: 'iw-i1', portIndex: 0, toNode: 'iw-l3', state: 'muted' },
              { id: 'iwe-11', fromNode: 'iw-i1', portIndex: 1, toNode: 'iw-l4', state: 'muted' },
              { id: 'iwe-20', fromNode: 'iw-i2', portIndex: 0, toNode: 'iw-l5', state: 'muted' },
              { id: 'iwe-21', fromNode: 'iw-i2', portIndex: 1, toNode: 'iw-l6', state: 'muted' },
            ],
          },
        },
        {
          label: '3/5 · Tách lá, đẩy 22 ↑ → Cha [15|22|25] tràn!',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'iw-r', x: 280, y: 30, cellW: 38, cellH: 26, keys: [{ id: 'iw-30', label: '30' }, { id: 'iw-60', label: '60' }] },
              { id: 'iw-i0', x: 132, y: 92, cellW: 34, cellH: 24, state: 'overflow', tag: 'Tràn mức 1 · đẩy 22 ↑', tagPos: 'top', tagTone: 'error', keys: [{ id: 'iw-15', label: '15' }, { id: 'iw-22', label: '22', tone: 'active' }, { id: 'iw-25', label: '25' }] },
              { id: 'iw-i1', x: 356, y: 92, cellW: 32, cellH: 24, state: 'muted', keys: [{ id: 'iw-45', label: '45', tone: 'muted' }] },
              { id: 'iw-i2', x: 458, y: 92, cellW: 32, cellH: 24, state: 'muted', keys: [{ id: 'iw-75', label: '75', tone: 'muted' }] },
              { id: 'iw-l0', x: 36, y: 162, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-10', label: '10', tone: 'muted' }] },
              { id: 'iw-l1a', x: 100, y: 162, cellW: 30, cellH: 22, state: 'success', keys: [{ id: 'iw-20', label: '20' }] },
              { id: 'iw-l1b', x: 164, y: 162, cellW: 30, cellH: 22, state: 'success', keys: [{ id: 'iw-24', label: '24' }] },
              { id: 'iw-l2', x: 228, y: 162, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-28', label: '28', tone: 'muted' }] },
              { id: 'iw-l3', x: 328, y: 162, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-40', label: '40', tone: 'muted' }] },
              { id: 'iw-l4', x: 382, y: 162, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-50', label: '50', tone: 'muted' }] },
              { id: 'iw-l5', x: 434, y: 162, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-70', label: '70', tone: 'muted' }] },
              { id: 'iw-l6', x: 486, y: 162, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'iwe-r0', fromNode: 'iw-r', portIndex: 0, toNode: 'iw-i0', state: 'error' },
              { id: 'iwe-r1', fromNode: 'iw-r', portIndex: 1, toNode: 'iw-i1', state: 'muted' },
              { id: 'iwe-r2', fromNode: 'iw-r', portIndex: 2, toNode: 'iw-i2', state: 'muted' },
              { id: 'iwe-00', fromNode: 'iw-i0', portIndex: 0, toNode: 'iw-l0', state: 'muted' },
              { id: 'iwe-01a', fromNode: 'iw-i0', portIndex: 1, toNode: 'iw-l1a', state: 'active' },
              { id: 'iwe-01b', fromNode: 'iw-i0', portIndex: 2, toNode: 'iw-l1b', state: 'active' },
              { id: 'iwe-02', fromNode: 'iw-i0', portIndex: 3, toNode: 'iw-l2', state: 'muted' },
              { id: 'iwe-10', fromNode: 'iw-i1', portIndex: 0, toNode: 'iw-l3', state: 'muted' },
              { id: 'iwe-11', fromNode: 'iw-i1', portIndex: 1, toNode: 'iw-l4', state: 'muted' },
              { id: 'iwe-20', fromNode: 'iw-i2', portIndex: 0, toNode: 'iw-l5', state: 'muted' },
              { id: 'iwe-21', fromNode: 'iw-i2', portIndex: 1, toNode: 'iw-l6', state: 'muted' },
            ],
          },
        },
        {
          label: '4/5 · Tách Cha, đẩy 22 ↑ → Gốc [22|30|60] tràn!',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'iw-r', x: 256, y: 30, cellW: 36, cellH: 25, state: 'overflow', tag: 'Gốc tràn · đẩy 30 ↑', tagPos: 'right', tagTone: 'error', keys: [{ id: 'iw-22', label: '22', tone: 'active' }, { id: 'iw-30', label: '30', tone: 'active' }, { id: 'iw-60', label: '60' }] },
              { id: 'iw-i0a', x: 66, y: 98, cellW: 34, cellH: 23, state: 'success', keys: [{ id: 'iw-15', label: '15' }] },
              { id: 'iw-i0b', x: 194, y: 98, cellW: 34, cellH: 23, state: 'success', keys: [{ id: 'iw-25', label: '25' }] },
              { id: 'iw-i1', x: 326, y: 98, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'iw-45', label: '45', tone: 'muted' }] },
              { id: 'iw-i2', x: 454, y: 98, cellW: 34, cellH: 23, state: 'muted', keys: [{ id: 'iw-75', label: '75', tone: 'muted' }] },
              { id: 'iw-l0', x: 34, y: 164, cellW: 30, cellH: 22, keys: [{ id: 'iw-10', label: '10' }] },
              { id: 'iw-l1a', x: 98, y: 164, cellW: 30, cellH: 22, keys: [{ id: 'iw-20', label: '20' }] },
              { id: 'iw-l1b', x: 162, y: 164, cellW: 30, cellH: 22, keys: [{ id: 'iw-24', label: '24' }] },
              { id: 'iw-l2', x: 226, y: 164, cellW: 30, cellH: 22, keys: [{ id: 'iw-28', label: '28' }] },
              { id: 'iw-l3', x: 294, y: 164, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-40', label: '40', tone: 'muted' }] },
              { id: 'iw-l4', x: 358, y: 164, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-50', label: '50', tone: 'muted' }] },
              { id: 'iw-l5', x: 422, y: 164, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-70', label: '70', tone: 'muted' }] },
              { id: 'iw-l6', x: 486, y: 164, cellW: 30, cellH: 22, state: 'muted', keys: [{ id: 'iw-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'iwe-r0a', fromNode: 'iw-r', portIndex: 0, toNode: 'iw-i0a', state: 'error' },
              { id: 'iwe-r0b', fromNode: 'iw-r', portIndex: 1, toNode: 'iw-i0b', state: 'error' },
              { id: 'iwe-r1', fromNode: 'iw-r', portIndex: 2, toNode: 'iw-i1', state: 'muted' },
              { id: 'iwe-r2', fromNode: 'iw-r', portIndex: 3, toNode: 'iw-i2', state: 'muted' },
              { id: 'iwe-00', fromNode: 'iw-i0a', portIndex: 0, toNode: 'iw-l0' },
              { id: 'iwe-01a', fromNode: 'iw-i0a', portIndex: 1, toNode: 'iw-l1a' },
              { id: 'iwe-01b', fromNode: 'iw-i0b', portIndex: 0, toNode: 'iw-l1b' },
              { id: 'iwe-02', fromNode: 'iw-i0b', portIndex: 1, toNode: 'iw-l2' },
              { id: 'iwe-10', fromNode: 'iw-i1', portIndex: 0, toNode: 'iw-l3', state: 'muted' },
              { id: 'iwe-11', fromNode: 'iw-i1', portIndex: 1, toNode: 'iw-l4', state: 'muted' },
              { id: 'iwe-20', fromNode: 'iw-i2', portIndex: 0, toNode: 'iw-l5', state: 'muted' },
              { id: 'iwe-21', fromNode: 'iw-i2', portIndex: 1, toNode: 'iw-l6', state: 'muted' },
            ],
          },
        },
        {
          label: '5/5 · Tách Gốc → Gốc mới [30] · Cây hợp lệ (h + 1)',
          scene: {
            viewBox: [0, 0, 520, 212],
            nodes: [
              { id: 'iw-root-new', x: 260, y: 22, cellW: 40, cellH: 24, state: 'success', tag: 'Gốc mới · h = 3', tagPos: 'right', tagTone: 'success', keys: [{ id: 'iw-30', label: '30', tone: 'success' }] },
              { id: 'iw-rL', x: 130, y: 74, cellW: 38, cellH: 23, state: 'success', keys: [{ id: 'iw-22', label: '22', tone: 'success' }] },
              { id: 'iw-rR', x: 390, y: 74, cellW: 38, cellH: 23, state: 'success', keys: [{ id: 'iw-60', label: '60', tone: 'success' }] },
              { id: 'iw-i0a', x: 66, y: 128, cellW: 34, cellH: 22, keys: [{ id: 'iw-15', label: '15' }] },
              { id: 'iw-i0b', x: 194, y: 128, cellW: 34, cellH: 22, keys: [{ id: 'iw-25', label: '25' }] },
              { id: 'iw-i1', x: 326, y: 128, cellW: 34, cellH: 22, keys: [{ id: 'iw-45', label: '45' }] },
              { id: 'iw-i2', x: 454, y: 128, cellW: 34, cellH: 22, keys: [{ id: 'iw-75', label: '75' }] },
              { id: 'iw-l0', x: 34, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-10', label: '10' }] },
              { id: 'iw-l1a', x: 98, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-20', label: '20' }] },
              { id: 'iw-l1b', x: 162, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-24', label: '24' }] },
              { id: 'iw-l2', x: 226, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-28', label: '28' }] },
              { id: 'iw-l3', x: 294, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-40', label: '40' }] },
              { id: 'iw-l4', x: 358, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-50', label: '50' }] },
              { id: 'iw-l5', x: 422, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-70', label: '70' }] },
              { id: 'iw-l6', x: 486, y: 182, cellW: 30, cellH: 21, keys: [{ id: 'iw-80', label: '80' }] },
            ],
            edges: [
              { id: 'iwe-nr0', fromNode: 'iw-root-new', portIndex: 0, toNode: 'iw-rL', state: 'active' },
              { id: 'iwe-nr1', fromNode: 'iw-root-new', portIndex: 1, toNode: 'iw-rR', state: 'active' },
              { id: 'iwe-r0a', fromNode: 'iw-rL', portIndex: 0, toNode: 'iw-i0a' },
              { id: 'iwe-r0b', fromNode: 'iw-rL', portIndex: 1, toNode: 'iw-i0b' },
              { id: 'iwe-r1', fromNode: 'iw-rR', portIndex: 0, toNode: 'iw-i1' },
              { id: 'iwe-r2', fromNode: 'iw-rR', portIndex: 1, toNode: 'iw-i2' },
              { id: 'iwe-00', fromNode: 'iw-i0a', portIndex: 0, toNode: 'iw-l0' },
              { id: 'iwe-01a', fromNode: 'iw-i0a', portIndex: 1, toNode: 'iw-l1a' },
              { id: 'iwe-01b', fromNode: 'iw-i0b', portIndex: 0, toNode: 'iw-l1b' },
              { id: 'iwe-02', fromNode: 'iw-i0b', portIndex: 1, toNode: 'iw-l2' },
              { id: 'iwe-10', fromNode: 'iw-i1', portIndex: 0, toNode: 'iw-l3' },
              { id: 'iwe-11', fromNode: 'iw-i1', portIndex: 1, toNode: 'iw-l4' },
              { id: 'iwe-20', fromNode: 'iw-i2', portIndex: 0, toNode: 'iw-l5' },
              { id: 'iwe-21', fromNode: 'iw-i2', portIndex: 1, toNode: 'iw-l6' },
            ],
          },
        },
      ],
    };
  }

  if (opIdx === 3) {
    // DELETE (M = 3: 1..2 khóa/nút, thiếu khóa ở 0 khóa)
    // Best: 3 bước (Search 30 -> xóa 30 cuối lá -> cây hợp lệ)
    // Worst: 5 bước (Search 40 + tiền nhiệm 30 -> đổi 30 lên tạo LÁ RỖNG ∅ -> gộp tạo CHA RỖNG ∅ -> gộp tạo GỐC RỖNG ∅ -> hạ tầng h=1 hợp lệ)
    return {
      opName: 'Delete',
      bestTitle: 'Thuận lợi · Xóa cuối lá còn đủ khóa (M = 3)',
      bestCost: 'O(log N)',
      worstTitle: 'Xấu nhất · Tiền nhiệm + Merge lan lên gốc (M = 3)',
      worstCost: 'O(M(h + 1))',
      bestPhases: [
        {
          label: '1/3 · Search khóa 30 từ gốc xuống lá [25|30]',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'db-r', x: 260, y: 32, cellW: 44, cellH: 26, state: 'active', keys: [{ id: 'db-40', label: '40', tone: 'active' }] },
              { id: 'db-i0', x: 145, y: 92, cellW: 40, cellH: 25, state: 'active', keys: [{ id: 'db-20', label: '20', tone: 'active' }] },
              { id: 'db-i1', x: 375, y: 92, cellW: 40, cellH: 25, state: 'muted', keys: [{ id: 'db-70', label: '70', tone: 'muted' }] },
              { id: 'db-l0', x: 74, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-10', label: '10', tone: 'muted' }] },
              { id: 'db-l1', x: 205, y: 152, cellW: 40, cellH: 25, state: 'active', tag: 'Tìm thấy 30 ở cuối lá', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'db-25', label: '25' }, { id: 'db-30', label: '30', tone: 'error' }] },
              { id: 'db-l2', x: 325, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-55', label: '55', tone: 'muted' }] },
              { id: 'db-l3', x: 435, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'dbe0', fromNode: 'db-r', portIndex: 0, toNode: 'db-i0', state: 'active', arrow: true },
              { id: 'dbe1', fromNode: 'db-r', portIndex: 1, toNode: 'db-i1', state: 'muted' },
              { id: 'dbe2', fromNode: 'db-i0', portIndex: 0, toNode: 'db-l0', state: 'muted' },
              { id: 'dbe3', fromNode: 'db-i0', portIndex: 1, toNode: 'db-l1', state: 'active', arrow: true },
              { id: 'dbe4', fromNode: 'db-i1', portIndex: 0, toNode: 'db-l2', state: 'muted' },
              { id: 'dbe5', fromNode: 'db-i1', portIndex: 1, toNode: 'db-l3', state: 'muted' },
            ],
          },
        },
        {
          label: '2/3 · Xóa 30 cuối lá (0 dịch mảng)',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'db-r', x: 260, y: 32, cellW: 44, cellH: 26, keys: [{ id: 'db-40', label: '40' }] },
              { id: 'db-i0', x: 145, y: 92, cellW: 40, cellH: 25, keys: [{ id: 'db-20', label: '20' }] },
              { id: 'db-i1', x: 375, y: 92, cellW: 40, cellH: 25, state: 'muted', keys: [{ id: 'db-70', label: '70', tone: 'muted' }] },
              { id: 'db-l0', x: 74, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-10', label: '10', tone: 'muted' }] },
              { id: 'db-l1', x: 205, y: 152, cellW: 42, cellH: 25, state: 'active', tag: 'Đã xóa 30 · còn [25] ≥ min', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'db-25', label: '25', tone: 'active' }] },
              { id: 'db-l2', x: 325, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-55', label: '55', tone: 'muted' }] },
              { id: 'db-l3', x: 435, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'dbe0', fromNode: 'db-r', portIndex: 0, toNode: 'db-i0' },
              { id: 'dbe1', fromNode: 'db-r', portIndex: 1, toNode: 'db-i1', state: 'muted' },
              { id: 'dbe2', fromNode: 'db-i0', portIndex: 0, toNode: 'db-l0', state: 'muted' },
              { id: 'dbe3', fromNode: 'db-i0', portIndex: 1, toNode: 'db-l1', state: 'active' },
              { id: 'dbe4', fromNode: 'db-i1', portIndex: 0, toNode: 'db-l2', state: 'muted' },
              { id: 'dbe5', fromNode: 'db-i1', portIndex: 1, toNode: 'db-l3', state: 'muted' },
            ],
          },
        },
        {
          label: '3/3 · Cây hợp lệ ngay · 0 mượn/gộp · O(log N)',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'db-r', x: 260, y: 32, cellW: 44, cellH: 26, keys: [{ id: 'db-40', label: '40' }] },
              { id: 'db-i0', x: 145, y: 92, cellW: 40, cellH: 25, keys: [{ id: 'db-20', label: '20' }] },
              { id: 'db-i1', x: 375, y: 92, cellW: 40, cellH: 25, state: 'muted', keys: [{ id: 'db-70', label: '70', tone: 'muted' }] },
              { id: 'db-l0', x: 74, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-10', label: '10', tone: 'muted' }] },
              { id: 'db-l1', x: 205, y: 152, cellW: 42, cellH: 25, state: 'success', tag: 'Còn [25] ≥ min · 0 mượn/gộp', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'db-25', label: '25', tone: 'success' }] },
              { id: 'db-l2', x: 325, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-55', label: '55', tone: 'muted' }] },
              { id: 'db-l3', x: 435, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'db-80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'dbe0', fromNode: 'db-r', portIndex: 0, toNode: 'db-i0' },
              { id: 'dbe1', fromNode: 'db-r', portIndex: 1, toNode: 'db-i1', state: 'muted' },
              { id: 'dbe2', fromNode: 'db-i0', portIndex: 0, toNode: 'db-l0', state: 'muted' },
              { id: 'dbe3', fromNode: 'db-i0', portIndex: 1, toNode: 'db-l1', state: 'active' },
              { id: 'dbe4', fromNode: 'db-i1', portIndex: 0, toNode: 'db-l2', state: 'muted' },
              { id: 'dbe5', fromNode: 'db-i1', portIndex: 1, toNode: 'db-l3', state: 'muted' },
            ],
          },
        },
      ],
      worstPhases: [
        {
          label: '1/5 · Search 40 ở gốc → tìm tiền nhiệm 30 ở lá',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'dw-r', x: 260, y: 32, cellW: 44, cellH: 26, state: 'active', tag: 'Xóa 40 ở gốc', tagPos: 'right', tagTone: 'warn', keys: [{ id: 'dw-40', label: '40', tone: 'error' }] },
              { id: 'dw-i0', x: 145, y: 92, cellW: 40, cellH: 25, state: 'active', keys: [{ id: 'dw-20', label: '20' }] },
              { id: 'dw-i1', x: 375, y: 92, cellW: 40, cellH: 25, state: 'muted', keys: [{ id: 'dw-70', label: '70', tone: 'muted' }] },
              { id: 'dw-l0', x: 74, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'dw-10', label: '10', tone: 'muted' }] },
              { id: 'dw-l1', x: 205, y: 152, cellW: 40, cellH: 25, state: 'active', tag: 'Tiền nhiệm = 30', tagPos: 'bottom', tagTone: 'warn', keys: [{ id: 'dw-30', label: '30', tone: 'active' }] },
              { id: 'dw-l2', x: 325, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'dw-55', label: '55', tone: 'muted' }] },
              { id: 'dw-l3', x: 435, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'dw-85', label: '85', tone: 'muted' }] },
            ],
            edges: [
              { id: 'dwe0', fromNode: 'dw-r', portIndex: 0, toNode: 'dw-i0', state: 'active', arrow: true },
              { id: 'dwe1', fromNode: 'dw-r', portIndex: 1, toNode: 'dw-i1', state: 'muted' },
              { id: 'dwe2', fromNode: 'dw-i0', portIndex: 0, toNode: 'dw-l0', state: 'muted' },
              { id: 'dwe3', fromNode: 'dw-i0', portIndex: 1, toNode: 'dw-l1', state: 'active', arrow: true },
              { id: 'dwe4', fromNode: 'dw-i1', portIndex: 0, toNode: 'dw-l2', state: 'muted' },
              { id: 'dwe5', fromNode: 'dw-i1', portIndex: 1, toNode: 'dw-l3', state: 'muted' },
            ],
          },
        },
        {
          label: '2/5 · Đổi 30 ↑ gốc, xóa ở lá → Nút lá RỖNG ∅!',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'dw-r', x: 260, y: 32, cellW: 44, cellH: 26, state: 'active', tag: 'Gốc nhận 30', tagPos: 'right', tagTone: 'warn', keys: [{ id: 'dw-30', label: '30', tone: 'active' }] },
              { id: 'dw-i0', x: 145, y: 92, cellW: 40, cellH: 25, state: 'active', keys: [{ id: 'dw-20', label: '20', tone: 'active' }] },
              { id: 'dw-i1', x: 375, y: 92, cellW: 40, cellH: 25, state: 'muted', keys: [{ id: 'dw-70', label: '70', tone: 'muted' }] },
              { id: 'dw-l0', x: 74, y: 152, cellW: 36, cellH: 24, keys: [{ id: 'dw-10', label: '10' }] },
              { id: 'dw-l1', x: 205, y: 152, cellW: 42, cellH: 25, state: 'underflow', tag: 'Lá rỗng (0 khóa)!', tagPos: 'bottom', tagTone: 'error', keys: [] },
              { id: 'dw-l2', x: 325, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'dw-55', label: '55', tone: 'muted' }] },
              { id: 'dw-l3', x: 435, y: 152, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'dw-85', label: '85', tone: 'muted' }] },
            ],
            edges: [
              { id: 'dwe0', fromNode: 'dw-r', portIndex: 0, toNode: 'dw-i0', state: 'active' },
              { id: 'dwe1', fromNode: 'dw-r', portIndex: 1, toNode: 'dw-i1', state: 'muted' },
              { id: 'dwe2', fromNode: 'dw-i0', portIndex: 0, toNode: 'dw-l0' },
              { id: 'dwe3', fromNode: 'dw-i0', portIndex: 1, toNode: 'dw-l1', state: 'error' },
              { id: 'dwe4', fromNode: 'dw-i1', portIndex: 0, toNode: 'dw-l2', state: 'muted' },
              { id: 'dwe5', fromNode: 'dw-i1', portIndex: 1, toNode: 'dw-l3', state: 'muted' },
            ],
            transfers: [
              { id: 'dw-pr', fromX: 222, fromY: 138, toX: 256, toY: 46, ctrlX: 282, ctrlY: 94, label: '30 ↑', tone: 'warn' },
            ],
          },
        },
        {
          label: '3/5 · Gộp lá rỗng + [10] + 20 ↓ → Nút Cha RỖNG ∅!',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'dw-r', x: 260, y: 32, cellW: 44, cellH: 26, state: 'active', keys: [{ id: 'dw-30', label: '30', tone: 'active' }] },
              { id: 'dw-i0', x: 145, y: 94, cellW: 44, cellH: 25, state: 'underflow', tag: 'Cha rỗng (0 khóa)!', tagPos: 'right', tagTone: 'error', keys: [] },
              { id: 'dw-i1', x: 385, y: 94, cellW: 40, cellH: 25, state: 'muted', keys: [{ id: 'dw-70', label: '70', tone: 'muted' }] },
              { id: 'dw-l0', x: 145, y: 154, cellW: 40, cellH: 25, state: 'active', tag: 'Gộp [10|20] O(M)', tagPos: 'bottom', tagTone: 'error', keys: [{ id: 'dw-10', label: '10' }, { id: 'dw-20', label: '20', tone: 'active' }] },
              { id: 'dw-l2', x: 330, y: 154, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'dw-55', label: '55', tone: 'muted' }] },
              { id: 'dw-l3', x: 440, y: 154, cellW: 36, cellH: 24, state: 'muted', keys: [{ id: 'dw-85', label: '85', tone: 'muted' }] },
            ],
            edges: [
              { id: 'dwe0', fromNode: 'dw-r', portIndex: 0, toNode: 'dw-i0', state: 'error' },
              { id: 'dwe1', fromNode: 'dw-r', portIndex: 1, toNode: 'dw-i1', state: 'muted' },
              { id: 'dwe2', fromNode: 'dw-i0', portIndex: 0, toNode: 'dw-l0', state: 'error' },
              { id: 'dwe4', fromNode: 'dw-i1', portIndex: 0, toNode: 'dw-l2', state: 'muted' },
              { id: 'dwe5', fromNode: 'dw-i1', portIndex: 1, toNode: 'dw-l3', state: 'muted' },
            ],
          },
        },
        {
          label: '4/5 · Gộp Cha rỗng + [70] + 30 ↓ → Gốc RỖNG ∅!',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'dw-r', x: 260, y: 30, cellW: 44, cellH: 25, state: 'overflow', tag: 'Gốc rỗng → hạ tầng!', tagPos: 'right', tagTone: 'error', keys: [] },
              { id: 'dw-i1', x: 260, y: 94, cellW: 44, cellH: 26, state: 'overflow', tag: 'Gộp [30|70] · 3 con', tagPos: 'right', tagTone: 'error', keys: [{ id: 'dw-30', label: '30', tone: 'active' }, { id: 'dw-70', label: '70', tone: 'active' }] },
              { id: 'dw-l0', x: 118, y: 158, cellW: 40, cellH: 25, keys: [{ id: 'dw-10', label: '10' }, { id: 'dw-20', label: '20' }] },
              { id: 'dw-l2', x: 260, y: 158, cellW: 38, cellH: 25, keys: [{ id: 'dw-55', label: '55' }] },
              { id: 'dw-l3', x: 392, y: 158, cellW: 38, cellH: 25, keys: [{ id: 'dw-85', label: '85' }] },
            ],
            edges: [
              { id: 'dwe1', fromNode: 'dw-r', portIndex: 0, toNode: 'dw-i1', state: 'error' },
              { id: 'dwe2', fromNode: 'dw-i1', portIndex: 0, toNode: 'dw-l0', state: 'active' },
              { id: 'dwe4', fromNode: 'dw-i1', portIndex: 1, toNode: 'dw-l2', state: 'active' },
              { id: 'dwe5', fromNode: 'dw-i1', portIndex: 2, toNode: 'dw-l3', state: 'active' },
            ],
          },
        },
        {
          label: '5/5 · Xóa gốc rỗng → Cây hợp lệ (h − 1)',
          scene: {
            viewBox: [0, 0, 520, 206],
            nodes: [
              { id: 'dw-i1', x: 240, y: 54, cellW: 46, cellH: 28, state: 'success', tag: 'Gốc mới · h = 1 (3 con)', tagPos: 'right', tagTone: 'success', keys: [{ id: 'dw-30', label: '30', tone: 'success' }, { id: 'dw-70', label: '70', tone: 'success' }] },
              { id: 'dw-l0', x: 112, y: 140, cellW: 42, cellH: 26, state: 'success', keys: [{ id: 'dw-10', label: '10' }, { id: 'dw-20', label: '20' }] },
              { id: 'dw-l2', x: 240, y: 140, cellW: 40, cellH: 26, state: 'success', keys: [{ id: 'dw-55', label: '55' }] },
              { id: 'dw-l3', x: 368, y: 140, cellW: 40, cellH: 26, state: 'success', keys: [{ id: 'dw-85', label: '85' }] },
            ],
            edges: [
              { id: 'dwe2', fromNode: 'dw-i1', portIndex: 0, toNode: 'dw-l0', state: 'active' },
              { id: 'dwe4', fromNode: 'dw-i1', portIndex: 1, toNode: 'dw-l2', state: 'active' },
              { id: 'dwe5', fromNode: 'dw-i1', portIndex: 2, toNode: 'dw-l3', state: 'active' },
            ],
          },
        },
      ],
    };
  }

  // SEARCH (M = 3, cùng cây hợp lệ 7 nút, h = 2)
  // Best: 2 bước (1/2 -> 2/2, dừng ngay tại gốc) · Worst: 3 bước (1/3 -> 3/3, đi trọn xuống lá)
  return {
    opName: 'Search',
    bestTitle: 'Thuận lợi · Gặp ngay tại gốc (M = 3)',
    bestCost: 'O(1)',
    worstTitle: 'Xấu nhất · Đi trọn h + 1 mức xuống lá (M = 3)',
    worstCost: 'O(log N)',
    bestPhases: [
      {
        label: '1/2 · So sánh k = 40 tại gốc',
        scene: {
          viewBox: [0, 0, 520, 206],
          nodes: [
            { id: 'sb-r', x: 260, y: 34, cellW: 46, cellH: 28, state: 'active', tag: 'Xét k = 40', tagPos: 'right', tagTone: 'cobalt', keys: [{ id: 'sb-40', label: '40', tone: 'active' }] },
            { id: 'sb-i0', x: 145, y: 94, cellW: 38, cellH: 25, state: 'muted', keys: [{ id: 'sb-20', label: '20', tone: 'muted' }] },
            { id: 'sb-i1', x: 375, y: 94, cellW: 38, cellH: 25, state: 'muted', keys: [{ id: 'sb-70', label: '70', tone: 'muted' }] },
            { id: 'sb-l0', x: 74, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-10', label: '10', tone: 'muted' }] },
            { id: 'sb-l1', x: 195, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-25', label: '25', tone: 'muted' }, { id: 'sb-30', label: '30', tone: 'muted' }] },
            { id: 'sb-l2', x: 325, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-55', label: '55', tone: 'muted' }] },
            { id: 'sb-l3', x: 440, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-80', label: '80', tone: 'muted' }, { id: 'sb-90', label: '90', tone: 'muted' }] },
          ],
          edges: [
            { id: 'sbe0', fromNode: 'sb-r', portIndex: 0, toNode: 'sb-i0', state: 'muted' },
            { id: 'sbe1', fromNode: 'sb-r', portIndex: 1, toNode: 'sb-i1', state: 'muted' },
            { id: 'sbe2', fromNode: 'sb-i0', portIndex: 0, toNode: 'sb-l0', state: 'muted' },
            { id: 'sbe3', fromNode: 'sb-i0', portIndex: 1, toNode: 'sb-l1', state: 'muted' },
            { id: 'sbe4', fromNode: 'sb-i1', portIndex: 0, toNode: 'sb-l2', state: 'muted' },
            { id: 'sbe5', fromNode: 'sb-i1', portIndex: 1, toNode: 'sb-l3', state: 'muted' },
          ],
        },
      },
      {
        label: '2/2 · Khớp ngay 40 tại gốc → Dừng O(1)!',
        scene: {
          viewBox: [0, 0, 520, 206],
          nodes: [
            { id: 'sb-r', x: 260, y: 34, cellW: 46, cellH: 28, state: 'success', tag: 'Trả (root, 0) · Dừng ngay!', tagPos: 'right', tagTone: 'success', keys: [{ id: 'sb-40', label: '40', tone: 'success' }] },
            { id: 'sb-i0', x: 145, y: 94, cellW: 38, cellH: 25, state: 'muted', keys: [{ id: 'sb-20', label: '20', tone: 'muted' }] },
            { id: 'sb-i1', x: 375, y: 94, cellW: 38, cellH: 25, state: 'muted', keys: [{ id: 'sb-70', label: '70', tone: 'muted' }] },
            { id: 'sb-l0', x: 74, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-10', label: '10', tone: 'muted' }] },
            { id: 'sb-l1', x: 195, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-25', label: '25', tone: 'muted' }, { id: 'sb-30', label: '30', tone: 'muted' }] },
            { id: 'sb-l2', x: 325, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-55', label: '55', tone: 'muted' }] },
            { id: 'sb-l3', x: 440, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sb-80', label: '80', tone: 'muted' }, { id: 'sb-90', label: '90', tone: 'muted' }] },
          ],
          edges: [
            { id: 'sbe0', fromNode: 'sb-r', portIndex: 0, toNode: 'sb-i0', state: 'muted' },
            { id: 'sbe1', fromNode: 'sb-r', portIndex: 1, toNode: 'sb-i1', state: 'muted' },
            { id: 'sbe2', fromNode: 'sb-i0', portIndex: 0, toNode: 'sb-l0', state: 'muted' },
            { id: 'sbe3', fromNode: 'sb-i0', portIndex: 1, toNode: 'sb-l1', state: 'muted' },
            { id: 'sbe4', fromNode: 'sb-i1', portIndex: 0, toNode: 'sb-l2', state: 'muted' },
            { id: 'sbe5', fromNode: 'sb-i1', portIndex: 1, toNode: 'sb-l3', state: 'muted' },
          ],
        },
      },
    ],
    worstPhases: [
      {
        label: '1/3 · Mức 0: 30 < 40 → rẽ trái',
        scene: {
          viewBox: [0, 0, 520, 206],
          nodes: [
            { id: 'sw-r', x: 260, y: 34, cellW: 44, cellH: 26, state: 'active', tag: 'Mức 0 · bisect', tagPos: 'right', tagTone: 'cobalt', keys: [{ id: 'sw-40', label: '40', tone: 'active' }] },
            { id: 'sw-i0', x: 145, y: 94, cellW: 38, cellH: 25, keys: [{ id: 'sw-20', label: '20' }] },
            { id: 'sw-i1', x: 375, y: 94, cellW: 38, cellH: 25, state: 'muted', keys: [{ id: 'sw-70', label: '70', tone: 'muted' }] },
            { id: 'sw-l0', x: 74, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-10', label: '10', tone: 'muted' }] },
            { id: 'sw-l1', x: 195, y: 154, cellW: 36, cellH: 25, keys: [{ id: 'sw-25', label: '25' }, { id: 'sw-30', label: '30' }] },
            { id: 'sw-l2', x: 325, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-55', label: '55', tone: 'muted' }] },
            { id: 'sw-l3', x: 440, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-80', label: '80', tone: 'muted' }, { id: 'sw-90', label: '90', tone: 'muted' }] },
          ],
          edges: [
            { id: 'swe0', fromNode: 'sw-r', portIndex: 0, toNode: 'sw-i0', state: 'active', arrow: true },
            { id: 'swe1', fromNode: 'sw-r', portIndex: 1, toNode: 'sw-i1', state: 'muted' },
            { id: 'swe2', fromNode: 'sw-i0', portIndex: 0, toNode: 'sw-l0', state: 'muted' },
            { id: 'swe3', fromNode: 'sw-i0', portIndex: 1, toNode: 'sw-l1' },
            { id: 'swe4', fromNode: 'sw-i1', portIndex: 0, toNode: 'sw-l2', state: 'muted' },
            { id: 'swe5', fromNode: 'sw-i1', portIndex: 1, toNode: 'sw-l3', state: 'muted' },
          ],
        },
      },
      {
        label: '2/3 · Mức 1: 30 > 20 → rẽ phải xuống lá',
        scene: {
          viewBox: [0, 0, 520, 206],
          nodes: [
            { id: 'sw-r', x: 260, y: 34, cellW: 44, cellH: 26, state: 'active', keys: [{ id: 'sw-40', label: '40' }] },
            { id: 'sw-i0', x: 145, y: 94, cellW: 38, cellH: 25, state: 'active', tag: 'Mức 1 · bisect', tagPos: 'left', tagTone: 'cobalt', keys: [{ id: 'sw-20', label: '20', tone: 'active' }] },
            { id: 'sw-i1', x: 375, y: 94, cellW: 38, cellH: 25, state: 'muted', keys: [{ id: 'sw-70', label: '70', tone: 'muted' }] },
            { id: 'sw-l0', x: 74, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-10', label: '10', tone: 'muted' }] },
            { id: 'sw-l1', x: 195, y: 154, cellW: 36, cellH: 25, state: 'active', keys: [{ id: 'sw-25', label: '25' }, { id: 'sw-30', label: '30', tone: 'active' }] },
            { id: 'sw-l2', x: 325, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-55', label: '55', tone: 'muted' }] },
            { id: 'sw-l3', x: 440, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-80', label: '80', tone: 'muted' }, { id: 'sw-90', label: '90', tone: 'muted' }] },
          ],
          edges: [
            { id: 'swe0', fromNode: 'sw-r', portIndex: 0, toNode: 'sw-i0', state: 'active', arrow: true },
            { id: 'swe1', fromNode: 'sw-r', portIndex: 1, toNode: 'sw-i1', state: 'muted' },
            { id: 'swe2', fromNode: 'sw-i0', portIndex: 0, toNode: 'sw-l0', state: 'muted' },
            { id: 'swe3', fromNode: 'sw-i0', portIndex: 1, toNode: 'sw-l1', state: 'active', arrow: true },
            { id: 'swe4', fromNode: 'sw-i1', portIndex: 0, toNode: 'sw-l2', state: 'muted' },
            { id: 'swe5', fromNode: 'sw-i1', portIndex: 1, toNode: 'sw-l3', state: 'muted' },
          ],
        },
      },
      {
        label: '3/3 · Mức 2 (lá): Thấy 30 · O(log N)',
        scene: {
          viewBox: [0, 0, 520, 206],
          nodes: [
            { id: 'sw-r', x: 260, y: 34, cellW: 44, cellH: 26, state: 'active', keys: [{ id: 'sw-40', label: '40' }] },
            { id: 'sw-i0', x: 145, y: 94, cellW: 38, cellH: 25, state: 'active', keys: [{ id: 'sw-20', label: '20' }] },
            { id: 'sw-i1', x: 375, y: 94, cellW: 38, cellH: 25, state: 'muted', keys: [{ id: 'sw-70', label: '70', tone: 'muted' }] },
            { id: 'sw-l0', x: 74, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-10', label: '10', tone: 'muted' }] },
            { id: 'sw-l1', x: 195, y: 154, cellW: 36, cellH: 25, state: 'success', tag: 'Mức h · (h+1) log M', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'sw-25', label: '25' }, { id: 'sw-30', label: '30', tone: 'success' }] },
            { id: 'sw-l2', x: 325, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-55', label: '55', tone: 'muted' }] },
            { id: 'sw-l3', x: 440, y: 154, cellW: 34, cellH: 24, state: 'muted', keys: [{ id: 'sw-80', label: '80', tone: 'muted' }, { id: 'sw-90', label: '90', tone: 'muted' }] },
          ],
          edges: [
            { id: 'swe0', fromNode: 'sw-r', portIndex: 0, toNode: 'sw-i0', state: 'active', arrow: true },
            { id: 'swe1', fromNode: 'sw-r', portIndex: 1, toNode: 'sw-i1', state: 'muted' },
            { id: 'swe2', fromNode: 'sw-i0', portIndex: 0, toNode: 'sw-l0', state: 'muted' },
            { id: 'swe3', fromNode: 'sw-i0', portIndex: 1, toNode: 'sw-l1', state: 'active', arrow: true },
            { id: 'swe4', fromNode: 'sw-i1', portIndex: 0, toNode: 'sw-l2', state: 'muted' },
            { id: 'swe5', fromNode: 'sw-i1', portIndex: 1, toNode: 'sw-l3', state: 'muted' },
          ],
        },
      },
    ],
  };
}

const s18LoopTimers = new WeakMap<HTMLElement, number>();
const s18SumTimers = new WeakMap<HTMLElement, number[]>();

function stopS18Loop(slideEl: HTMLElement): void {
  const tid = s18LoopTimers.get(slideEl);
  if (tid !== undefined) {
    window.clearTimeout(tid);
    s18LoopTimers.delete(slideEl);
  }
  const sumIds = s18SumTimers.get(slideEl);
  if (sumIds) {
    sumIds.forEach((id) => window.clearTimeout(id));
    s18SumTimers.delete(slideEl);
  }
}

const slide18: SlideDef = {
  number: 19,
  title: 'Chi phí thời gian của ba thao tác',
  chapter: '4. Độ phức tạp thời gian và không gian',
  theme: 'white',
  stepCount: 4,
  leadIn: '“Tìm vị trí bằng bisect rất nhanh. Mở một ô trống ở giữa danh sách Python vẫn có thể phải dịch cả phần đuôi.”',
  fullScript:
    'Với search, mỗi mức ta chỉ đi một nhánh và dùng bisect tốn O(log M) trong nút; qua h + 1 mức, tổng chi phí là O(log N) với N đủ lớn theo cận chiều cao và sức chứa thực; gặp ở gốc có O(1) khóa thì tốt nhất O(1). Với insert và delete, tình huống thuận lợi tìm đường O(log N) rồi thêm/xóa cuối lá không phải dịch đuôi nên vẫn O(log N). Trong trường hợp xấu nhất, tách hoặc gộp có thể lan tới gốc; mỗi mức sửa tốn O(M) do dịch, cắt hay nối danh sách khóa và con, tổng O(M(h + 1)). Tìm tiền nhiệm đi tiếp xuống lá nên phần tìm đường vẫn O(log N).',
  fullView: {
    summary: 'Bảng chi phí thời gian của Search, Insert, Delete kèm mô phỏng chạy từng pha cho trường hợp Thuận lợi và Xấu nhất.',
    sections: [
      {
        heading: 'Bảng tổng hợp (giả sử so sánh khóa tốn O(1))',
        bodyHtml:
          '<ul>' +
          '<li><strong>Search:</strong> đi tối đa ' + texInline('h+1') + ' nút × bisect ' + texInline('O(\\log M)') + ' = ' + texInline('O(\\log N)') + '; tốt nhất ' + texInline('O(1)') + ' tại gốc có ' + texInline('O(1)') + ' khóa.</li>' +
          '<li><strong>Insert:</strong> tìm đường + kiểm tra trùng ' + texInline('O(\\log N)') + '; dịch/tách nút ' + texInline('O(M)') + ' mỗi mức sửa; thuận lợi cuối lá ' + texInline('O(\\log N)') + '; xấu nhất lan lên gốc ' + texInline('O(M(h+1))') + '.</li>' +
          '<li><strong>Delete:</strong> tìm khóa / tiền nhiệm ' + texInline('O(\\log N)') + '; dịch/mượn/gộp ' + texInline('O(M)') + ' mỗi mức sửa; thuận lợi cuối lá đủ khóa ' + texInline('O(\\log N)') + '; xấu nhất ' + texInline('O(M(h+1))') + '.</li>' +
          '</ul>',
      },
      {
        heading: 'Độ phức tạp trung bình (có điều kiện — xem chi tiết Trang 24)',
        bodyHtml:
          '<p>Tìm thành công (phân bố đều 1/N): ' + texInline('\\Theta(\\log N)') + '. Chèn/xóa (nếu xác suất sửa sâu giảm theo cấp số nhân): ' + texInline('O(\\log N + M)') + '.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame s18-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title"><span>Độ phức tạp thời gian</span> các thao tác</h1>
          </div>
          <div class="s18-op-tabs" data-role="op-tabs">
            <button type="button" class="s18-tab is-on" data-op="1">Search</button>
            <button type="button" class="s18-tab" data-op="2">Insert</button>
            <button type="button" class="s18-tab" data-op="3">Delete</button>
            <button type="button" class="s18-tab s18-tab--sum" data-op="4">Tổng kết</button>
            <button type="button" class="s18-replay-btn" data-role="s18-replay" title="Chạy lại minh họa">↺ Chạy lại</button>
          </div>
        </header>

        <table class="complexity-table">
          <thead>
            <tr>
              <th>Thao tác</th>
              <th>Tìm đường</th>
              <th>Xử lý 1 nút</th>
              <th data-col="best">Thuận lợi</th>
              <th data-col="worst">Xấu nhất</th>
            </tr>
          </thead>
          <tbody>
            <tr data-row="1" class="s18-click-row">
              <td><strong>Search</strong></td>
              <td>tối đa ${texInline('h+1')} nút · bisect ${texInline('O(\\log M)')}</td>
              <td>${texInline('O(\\log M)')}</td>
              <td data-col="best"><strong>${texInline('O(1)')}</strong> <small>gặp ở gốc</small></td>
              <td data-col="worst"><strong>${texInline('O(\\log N)')}</strong></td>
            </tr>
            <tr data-row="2" class="s18-click-row">
              <td><strong>Insert</strong></td>
              <td>${texInline('O(\\log N)')} <small>gồm kiểm tra trùng</small></td>
              <td>${texInline('O(M)')} <small>dịch / tách list</small></td>
              <td data-col="best"><strong>${texInline('O(\\log N)')}</strong> <small>cuối lá còn chỗ</small></td>
              <td data-col="worst"><strong>${texInline('O(M(h+1))')}</strong> <small>split lan tới gốc</small></td>
            </tr>
            <tr data-row="3" class="s18-click-row">
              <td><strong>Delete</strong></td>
              <td>${texInline('O(\\log N)')} <small>kể cả tiền nhiệm</small></td>
              <td>${texInline('O(M)')} <small>dịch / mượn / gộp</small></td>
              <td data-col="best"><strong>${texInline('O(\\log N)')}</strong> <small>cuối lá đủ khóa</small></td>
              <td data-col="worst"><strong>${texInline('O(M(h+1))')}</strong> <small>merge lan tới gốc</small></td>
            </tr>
          </tbody>
        </table>

        <div class="s18-compare-grid">
          <div class="canva-card s18-case-card s18-case-card--best">
            <div class="s18-case-head">
              <div class="s18-case-meta">
                <span class="s18-case-title" data-role="best-title"></span>
                <span class="s18-phase-pill" data-role="best-phase"></span>
              </div>
              <span class="s18-cost-pill s18-cost-pill--best" data-role="best-cost"></span>
            </div>
            <div class="s18-phase-track"><div class="s18-phase-fill s18-phase-fill--best" data-role="best-bar"></div></div>
            <div class="s18-op-tree" data-role="best-tree"></div>
          </div>

          <div class="canva-card s18-case-card s18-case-card--worst">
            <div class="s18-case-head">
              <div class="s18-case-meta">
                <span class="s18-case-title" data-role="worst-title"></span>
                <span class="s18-phase-pill s18-phase-pill--err" data-role="worst-phase"></span>
              </div>
              <span class="s18-cost-pill s18-cost-pill--worst" data-role="worst-cost"></span>
            </div>
            <div class="s18-phase-track"><div class="s18-phase-fill s18-phase-fill--worst" data-role="worst-bar"></div></div>
            <div class="s18-op-tree" data-role="worst-tree"></div>
          </div>
        </div>

        <div class="s18-foot-bar">
          <span class="s18-foot-note">Giả thiết nền: so sánh khóa ${texInline('O(1)')}, ${texInline('h = O(\\log_M N)')} ⇒ ${texInline('(h+1)\\log M = O(\\log N)')}.</span>
          <button type="button" class="s18-avg-btn" data-role="goto-19">Xem chứng minh trung bình · Trang 24 →</button>
        </div>
      </div>
    `;

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="goto-19"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.goToSlide(24);
    });

    const selectOp = (opIdx: number) => {
      startS18CompareLoop(ctx.slideEl, opIdx, ctx.getReducedMotion());
    };

    ctx.slideEl.querySelectorAll<HTMLElement>('.s18-click-row').forEach((tr) => {
      tr.addEventListener('click', (e) => {
        e.stopPropagation();
        selectOp(Number(tr.dataset.row));
      });
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.s18-tab').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectOp(Number(btn.dataset.op));
      });
    });

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="s18-replay"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const curOp = Number(ctx.slideEl.dataset.activeOp || '1');
      selectOp(curOp);
    });
  },
  renderStep(step, prev, ctx) {
    const rows = ctx.slideEl.querySelectorAll<HTMLElement>('.complexity-table tbody tr');
    const worstCells = ctx.slideEl.querySelectorAll<HTMLElement>('[data-col="worst"]');
    const bestCells = ctx.slideEl.querySelectorAll<HTMLElement>('[data-col="best"]');
    const goto19 = ctx.slideEl.querySelector<HTMLElement>('[data-role="goto-19"]')!;

    rows.forEach((tr) => {
      const r = Number(tr.dataset.row);
      tr.classList.toggle('is-hidden-row', step > 0 && step < r);
      tr.classList.toggle('is-active-row', step === r);
    });
    worstCells.forEach((c) => c.classList.toggle('is-worst-hl', step >= 4));
    bestCells.forEach((c) => c.classList.toggle('is-best-hl', step >= 4));
    goto19.classList.toggle('is-lit', step >= 4);

    const activeOp = step === 2 ? 2 : step === 3 ? 3 : step >= 4 ? 4 : 1;
    // Avoid restarting Search (0 -> 1) when already showing Search
    if (prev === 0 && step === 1 && ctx.slideEl.dataset.activeOp === '1') {
      return;
    }
    startS18CompareLoop(ctx.slideEl, activeOp, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    stopS18Loop(slideEl);
    slideEl.querySelectorAll<HTMLElement>('.s18-op-tree').forEach((t) => cancelTreeAnimations(t));
  },
};

function renderS18SummaryShowdown(
  slideEl: HTMLElement,
  scaleIdx: number,
  reducedMotion: boolean,
  orderIdx = 1,
): void {
  // Cancel any prior summary race/micro-sim timers cleanly
  const prevTimers = s18SumTimers.get(slideEl);
  if (prevTimers) {
    prevTimers.forEach((id) => window.clearTimeout(id));
  }
  const timers: number[] = [];
  s18SumTimers.set(slideEl, timers);
  const schedule = (fn: () => void, ms: number) => {
    timers.push(window.setTimeout(fn, ms));
  };

  const scales = [
    { label: '10⁴', fullLabel: '10⁴ (10 nghìn)', bst: 14, btByOrder: [5, 3, 2] },
    { label: '10⁶', fullLabel: '10⁶ (1 triệu)', bst: 20, btByOrder: [7, 4, 3] },
    { label: '10⁹', fullLabel: '10⁹ (1 tỷ)', bst: 30, btByOrder: [10, 5, 4] },
  ];
  const orders = [
    { m: 10, bisect: 4, maxShift: 9 },
    { m: 100, bisect: 7, maxShift: 99 },
    { m: 1000, bisect: 10, maxShift: 999 },
  ];
  const sIdx = Math.max(0, Math.min(2, scaleIdx));
  const oIdx = Math.max(0, Math.min(2, orderIdx));
  const sc = scales[sIdx];
  const ord = orders[oIdx];
  const btSteps = sc.btByOrder[oIdx];
  const bstSteps = sc.bst;
  const ratio = (bstSteps / btSteps).toFixed(1);
  const savedIo = bstSteps - btSteps;
  const btMs = (btSteps * 0.1).toFixed(1);
  const bstMs = (bstSteps * 0.1).toFixed(1);

  slideEl.dataset.sumScale = String(sIdx);
  slideEl.dataset.sumOrder = String(oIdx);

  slideEl.querySelector<HTMLElement>('[data-role="best-title"]')!.textContent = `Đường đua truy vấn trực tiếp (M = ${ord.m})`;
  slideEl.querySelector<HTMLElement>('[data-role="best-phase"]')!.textContent = `N = ${sc.fullLabel} · B-tree chỉ ${btSteps} tầng`;
  slideEl.querySelector<HTMLElement>('[data-role="best-cost"]')!.textContent = `Nhanh hơn ${ratio}×`;

  const worstPhaseEl = slideEl.querySelector<HTMLElement>('[data-role="worst-phase"]')!;
  slideEl.querySelector<HTMLElement>('[data-role="worst-title"]')!.textContent = 'Mô phỏng sống 1 nút · RAM vs Đĩa';
  worstPhaseEl.textContent = `M = ${ord.m}: bisect ${ord.bisect} bước vs dịch tới ${ord.maxShift} ô`;
  worstPhaseEl.classList.remove('is-done-ok');
  slideEl.querySelector<HTMLElement>('[data-role="worst-cost"]')!.textContent = 'O(M(h + 1))';

  const bestBar = slideEl.querySelector<HTMLElement>('[data-role="best-bar"]');
  const worstBar = slideEl.querySelector<HTMLElement>('[data-role="worst-bar"]');
  if (bestBar) bestBar.style.width = '100%';
  if (worstBar) {
    worstBar.style.width = '100%';
    worstBar.classList.remove('is-done-ok');
  }

  const bestTree = slideEl.querySelector<HTMLElement>('[data-role="best-tree"]')!;
  const worstTree = slideEl.querySelector<HTMLElement>('[data-role="worst-tree"]')!;
  cancelTreeAnimations(bestTree);
  cancelTreeAnimations(worstTree);

  const btHopsHtml = Array.from({ length: btSteps }, (_, i) => {
    const lbl = i === 0 ? 'Gốc' : i === btSteps - 1 ? 'Lá' : `T${i + 1}`;
    return `<span class="s18-hop s18-hop--bt" data-bt-hop="${i}">${lbl}</span>`;
  }).join('');

  const bstHopsHtml = Array.from({ length: bstSteps }, (_, i) =>
    `<i class="s18-bst-pip" data-bst-hop="${i}" title="Nút BST #${i + 1}"></i>`,
  ).join('');

  bestTree.innerHTML = `
    <div class="s18-sum-panel s18-sum-panel--lab">
      <div class="s18-ctrl-bar">
        <div class="s18-ctrl-grp">
          <span>N:</span>
          ${scales.map((s, i) => `<button type="button" class="s18-scale-btn${i === sIdx ? ' is-on' : ''}" data-s18-scale="${i}">${s.label}</button>`).join('')}
        </div>
        <div class="s18-ctrl-grp">
          <span>M:</span>
          ${orders.map((o, i) => `<button type="button" class="s18-scale-btn s18-scale-btn--m${i === oIdx ? ' is-on' : ''}" data-s18-order="${i}">${o.m}</button>`).join('')}
        </div>
        <button type="button" class="s18-race-go" data-s18-go>▶ Đua lại</button>
      </div>

      <div class="s18-live-lanes">
        <div class="s18-lane">
          <div class="s18-lane-head">
            <span><strong>Gốc</strong> <code>O(1)</code></span>
            <span class="s18-lane-stat is-ok" data-lane-stat="root">${reducedMotion ? '1 nút · 0.1 ms' : '0/1'}</span>
          </div>
          <div class="s18-lane-track s18-lane-track--root">
            <span class="s18-hop s18-hop--ok" data-root-hop="0">Gốc</span>
            <span class="s18-finish-tag is-ok" data-finish="root">⚡ Tức thì</span>
          </div>
        </div>

        <div class="s18-lane">
          <div class="s18-lane-head">
            <span><strong>B-tree (M = ${ord.m})</strong> <code>O(log_M N)</code></span>
            <span class="s18-lane-stat is-bt" data-lane-stat="bt">${reducedMotion ? `${btSteps}/${btSteps} tầng · ${btMs} ms` : `0/${btSteps} tầng`}</span>
          </div>
          <div class="s18-lane-track s18-lane-track--bt">
            ${btHopsHtml}
            <span class="s18-finish-tag is-bt" data-finish="bt">★ Về đích #1 · ${btMs} ms</span>
          </div>
        </div>

        <div class="s18-lane">
          <div class="s18-lane-head">
            <span><strong>BST cân bằng</strong> <code>O(log₂ N)</code></span>
            <span class="s18-lane-stat is-bst" data-lane-stat="bst">${reducedMotion ? `${bstSteps}/${bstSteps} nút · ${bstMs} ms` : `0/${bstSteps} nút`}</span>
          </div>
          <div class="s18-lane-track s18-lane-track--bst">
            ${bstHopsHtml}
          </div>
        </div>
      </div>

      <div class="s18-telemetry-strip">
        <div class="s18-tel-chip is-ok"><strong>${ratio}×</strong><span>ít tầng hơn BST</span></div>
        <div class="s18-tel-chip is-bt"><strong>−${savedIo} I/O</strong><span>đọc đĩa tiết kiệm</span></div>
        <div class="s18-tel-chip is-warn"><strong>${btMs} ms</strong><span>vs ${bstMs} ms (SSD)</span></div>
      </div>
    </div>
  `;

  const simKeys = [4, 11, 18, 25, 32, 41, 50, 58, 66, 74, 83, 95];
  const shiftInit = [4, 11, 18, 25, 32, 41, 50, 58, 66, 74, 83];

  worstTree.innerHTML = `
    <div class="s18-sum-panel s18-sum-panel--lab">
      <div class="s18-cost-split">
        <div class="s18-sim-card">
          <div class="s18-cost-meta">
            <strong>1. Search · <code>bisect_left(32)</code></strong>
            <span class="s18-sim-tag is-bt" data-sim-bisect-lbl>khoảng [0..11]</span>
          </div>
          <div class="s18-key-strip" data-sim-bisect>
            ${simKeys.map((v, i) => `<span class="s18-kcell" data-bi="${i}">${v}</span>`).join('')}
          </div>
        </div>

        <div class="s18-sim-card s18-sim-card--warn">
          <div class="s18-cost-meta">
            <strong>2. Insert <code>29</code> · dịch mảng <code>O(M)</code></strong>
            <span class="s18-sim-tag is-warn" data-sim-shift-lbl>mở khe vị trí 4</span>
          </div>
          <div class="s18-key-strip" data-sim-shift>
            ${shiftInit.map((v, i) => `<span class="s18-kcell is-warm" data-si="${i}">${v}</span>`).join('')}
            <span class="s18-kcell is-slot-empty" data-si="11">_</span>
          </div>
        </div>

        <div class="s18-sim-card s18-sim-card--io">
          <div class="s18-cost-meta">
            <strong>3. Thực tế phần cứng · RAM vs Đọc 1 trang đĩa</strong>
            <code>M = ${ord.m}</code>
          </div>
          <div class="s18-lat-bars">
            <div class="s18-lat-row">
              <span>RAM · dịch ${ord.maxShift} ô</span>
              <div class="s18-lat-track"><div class="s18-lat-fill is-ram" data-lat="ram"></div></div>
              <b>~${ord.m === 10 ? 18 : ord.m === 100 ? 120 : 950} ns</b>
            </div>
            <div class="s18-lat-row">
              <span>SSD · đọc 1 trang</span>
              <div class="s18-lat-track"><div class="s18-lat-fill is-ssd" data-lat="ssd"></div></div>
              <b>100.000 ns (830×)</b>
            </div>
            <div class="s18-lat-row">
              <span>HDD · đọc 1 trang</span>
              <div class="s18-lat-track"><div class="s18-lat-fill is-hdd" data-lat="hdd"></div></div>
              <b>5.000.000 ns (40k×)</b>
            </div>
          </div>
        </div>
      </div>

      <div class="s18-sum-foot s18-sum-foot--warn"><strong>Chốt:</strong> <code>O(M)</code> trong RAM gần như <strong>bằng 0</strong> so với đọc đĩa → chọn <code>M</code> lớn để ép <code>h</code> nhỏ nhất!</div>
    </div>
  `;

  // Wire controls
  bestTree.querySelectorAll<HTMLButtonElement>('[data-s18-scale]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.s18Scale);
      soundFx.playOrderDial(3 + idx);
      renderS18SummaryShowdown(slideEl, idx, reducedMotion, oIdx);
    });
  });

  bestTree.querySelectorAll<HTMLButtonElement>('[data-s18-order]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextO = Number(btn.dataset.s18Order);
      soundFx.playOrderDial(5 + nextO);
      renderS18SummaryShowdown(slideEl, sIdx, reducedMotion, nextO);
    });
  });

  bestTree.querySelector<HTMLButtonElement>('[data-s18-go]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    soundFx.playOrderDial(4);
    renderS18SummaryShowdown(slideEl, sIdx, reducedMotion, oIdx);
  });

  // Animate Left Race + Right Micro-Simulator
  const rootHop = bestTree.querySelector<HTMLElement>('[data-root-hop="0"]');
  const rootFinish = bestTree.querySelector<HTMLElement>('[data-finish="root"]');
  const btFinish = bestTree.querySelector<HTMLElement>('[data-finish="bt"]');
  const rootStat = bestTree.querySelector<HTMLElement>('[data-lane-stat="root"]');
  const btStat = bestTree.querySelector<HTMLElement>('[data-lane-stat="bt"]');
  const bstStat = bestTree.querySelector<HTMLElement>('[data-lane-stat="bst"]');
  const btNodes = bestTree.querySelectorAll<HTMLElement>('[data-bt-hop]');
  const bstPips = bestTree.querySelectorAll<HTMLElement>('[data-bst-hop]');

  const bisectCells = worstTree.querySelectorAll<HTMLElement>('[data-bi]');
  const bisectLbl = worstTree.querySelector<HTMLElement>('[data-sim-bisect-lbl]');
  const shiftStrip = worstTree.querySelector<HTMLElement>('[data-sim-shift]');
  const shiftLbl = worstTree.querySelector<HTMLElement>('[data-sim-shift-lbl]');
  const latRam = worstTree.querySelector<HTMLElement>('[data-lat="ram"]');
  const latSsd = worstTree.querySelector<HTMLElement>('[data-lat="ssd"]');
  const latHdd = worstTree.querySelector<HTMLElement>('[data-lat="hdd"]');

  const paintFinalState = () => {
    rootHop?.classList.add('is-done');
    rootFinish?.classList.add('is-shown');
    if (rootStat) rootStat.textContent = '1/1 · 0.1 ms';
    btNodes.forEach((n) => n.classList.add('is-done'));
    btFinish?.classList.add('is-shown');
    if (btStat) btStat.textContent = `${btSteps}/${btSteps} tầng · ${btMs} ms`;
    bstPips.forEach((p) => p.classList.add('is-done'));
    if (bstStat) bstStat.textContent = `${bstSteps}/${bstSteps} nút · ${bstMs} ms`;

    bisectCells.forEach((c, i) => {
      c.classList.toggle('is-dim', i !== 4);
      c.classList.toggle('is-hit', i === 4);
    });
    if (bisectLbl) bisectLbl.textContent = '✓ thấy 32 sau 4 bước (0 dịch mảng)';

    if (shiftStrip) {
      const shifted = [4, 11, 18, 25, 29, 32, 41, 50, 58, 66, 74, 83];
      shiftStrip.innerHTML = shifted
        .map((v, i) => `<span class="s18-kcell ${i === 4 ? 'is-inserted' : i > 4 ? 'is-shifted' : 'is-warm'}">${v}</span>`)
        .join('');
    }
    if (shiftLbl) shiftLbl.textContent = '✓ đã dịch 7 ô sang phải → chèn 29';
    if (latRam) latRam.style.width = '3%';
    if (latSsd) latSsd.style.width = '38%';
    if (latHdd) latHdd.style.width = '100%';
  };

  if (reducedMotion) {
    paintFinalState();
    return;
  }

  // Left Race: hop-by-hop clock (115ms per hop)
  const hopMs = 115;
  schedule(() => {
    rootHop?.classList.add('is-done');
    rootFinish?.classList.add('is-shown');
    if (rootStat) rootStat.textContent = '1/1 · 0.1 ms';
  }, 120);

  for (let i = 0; i < btSteps; i++) {
    schedule(() => {
      if (i > 0) btNodes[i - 1]?.classList.replace('is-now', 'is-done');
      btNodes[i]?.classList.add('is-now');
      if (btStat) btStat.textContent = `${i + 1}/${btSteps} tầng · ${((i + 1) * 0.1).toFixed(1)} ms`;
      if (i === btSteps - 1) {
        schedule(() => {
          btNodes[i]?.classList.replace('is-now', 'is-done');
          btFinish?.classList.add('is-shown');
          soundFx.playSparkleChime();
        }, 90);
      }
    }, 160 + i * hopMs);
  }

  for (let i = 0; i < bstSteps; i++) {
    schedule(() => {
      if (i > 0) bstPips[i - 1]?.classList.replace('is-now', 'is-done');
      bstPips[i]?.classList.add('is-now');
      if (bstStat) bstStat.textContent = `${i + 1}/${bstSteps} nút · ${((i + 1) * 0.1).toFixed(1)} ms`;
      if (i === bstSteps - 1) {
        schedule(() => bstPips[i]?.classList.replace('is-now', 'is-done'), 90);
      }
    }, 160 + i * hopMs);
  }

  // Right Panel Stage 1: Binary search halving animation for 32 (index 4)
  const bisectSteps: Array<{ lo: number; hi: number; mid: number; text: string; hit?: boolean }> = [
    { lo: 0, hi: 11, mid: 5, text: 'Bước 1: mid = 5 (41 > 32) → bỏ nửa phải' },
    { lo: 0, hi: 4, mid: 2, text: 'Bước 2: mid = 2 (18 < 32) → bỏ nửa trái' },
    { lo: 3, hi: 4, mid: 3, text: 'Bước 3: mid = 3 (25 < 32) → sang phải' },
    { lo: 4, hi: 4, mid: 4, text: '✓ Bước 4: khớp 32 · 0 lần dịch mảng!', hit: true },
  ];
  bisectSteps.forEach((st, idx) => {
    schedule(() => {
      bisectCells.forEach((c, ci) => {
        c.classList.toggle('is-dim', ci < st.lo || ci > st.hi);
        c.classList.toggle('is-mid', !st.hit && ci === st.mid);
        c.classList.toggle('is-hit', Boolean(st.hit && ci === st.mid));
      });
      if (bisectLbl) bisectLbl.textContent = st.text;
    }, 220 + idx * 420);
  });

  // Right Panel Stage 2: Domino array shift right for inserting 29 at index 4
  schedule(() => {
    const arr: Array<number | null> = [4, 11, 18, 25, 32, 41, 50, 58, 66, 74, 83, null];
    const renderShift = (movingIdx: number, inserted = false) => {
      if (!shiftStrip) return;
      shiftStrip.innerHTML = arr
        .map((v, i) => {
          if (v === null) return `<span class="s18-kcell is-slot-empty">_</span>`;
          const cls = inserted && i === 4
            ? 'is-inserted'
            : i === movingIdx
              ? 'is-shifting-now'
              : i > 4 && arr[4] === null && i > movingIdx
                ? 'is-shifted'
                : inserted && i > 4
                  ? 'is-shifted'
                  : 'is-warm';
          return `<span class="s18-kcell ${cls}">${v}</span>`;
        })
        .join('');
    };

    for (let k = 10; k >= 4; k--) {
      const stepIdx = 10 - k;
      schedule(() => {
        arr[k + 1] = arr[k];
        arr[k] = null;
        renderShift(k + 1);
        if (shiftLbl) shiftLbl.textContent = `đẩy ${arr[k + 1]} sang phải (${stepIdx + 1}/7 ô)...`;
      }, stepIdx * 135);
    }

    schedule(() => {
      arr[4] = 29;
      renderShift(-1, true);
      if (shiftLbl) shiftLbl.textContent = '✓ đã dịch 7 ô sang phải → chèn 29!';
    }, 7 * 135 + 140);
  }, 650);

  // Right Panel Stage 3: Hardware latency bar reveal
  schedule(() => {
    if (latRam) latRam.style.width = '3%';
    if (latSsd) latSsd.style.width = '38%';
    if (latHdd) latHdd.style.width = '100%';
  }, 380);
}

function startS18CompareLoop(slideEl: HTMLElement, opIdx: number, reducedMotion: boolean): void {
  stopS18Loop(slideEl);
  slideEl.dataset.activeOp = String(opIdx);

  slideEl.querySelectorAll<HTMLElement>('.s18-tab').forEach((btn) => {
    btn.classList.toggle('is-on', Number(btn.dataset.op) === opIdx);
  });

  if (opIdx === 4) {
    slideEl.querySelectorAll<HTMLElement>('.complexity-table tbody tr').forEach((tr) => {
      tr.classList.remove('is-active-row');
    });
    const curS = Number(slideEl.dataset.sumScale ?? '2');
    const curO = Number(slideEl.dataset.sumOrder ?? '1');
    renderS18SummaryShowdown(slideEl, curS, reducedMotion, curO);
    return;
  }

  const spec = buildS18Compare(opIdx);
  slideEl.querySelector<HTMLElement>('[data-role="best-title"]')!.textContent = spec.bestTitle;
  slideEl.querySelector<HTMLElement>('[data-role="best-cost"]')!.textContent = spec.bestCost;
  slideEl.querySelector<HTMLElement>('[data-role="worst-title"]')!.textContent = spec.worstTitle;
  slideEl.querySelector<HTMLElement>('[data-role="worst-cost"]')!.textContent = spec.worstCost;

  slideEl.querySelectorAll<HTMLElement>('.complexity-table tbody tr').forEach((tr) => {
    tr.classList.toggle('is-active-row', Number(tr.dataset.row) === opIdx);
  });

  const bestPhaseEl = slideEl.querySelector<HTMLElement>('[data-role="best-phase"]')!;
  const worstPhaseEl = slideEl.querySelector<HTMLElement>('[data-role="worst-phase"]')!;
  const bestBar = slideEl.querySelector<HTMLElement>('[data-role="best-bar"]');
  const worstBar = slideEl.querySelector<HTMLElement>('[data-role="worst-bar"]');
  const bestTree = slideEl.querySelector<HTMLElement>('[data-role="best-tree"]')!;
  const worstTree = slideEl.querySelector<HTMLElement>('[data-role="worst-tree"]')!;

  const bestLast = spec.bestPhases.length - 1;
  const worstLast = spec.worstPhases.length - 1;
  const maxLast = Math.max(bestLast, worstLast);

  const renderBest = (idx: number) => {
    const f = spec.bestPhases[idx];
    bestPhaseEl.textContent = f.label;
    if (bestBar) bestBar.style.width = `${(((idx + 1) / spec.bestPhases.length) * 100).toFixed(1)}%`;
    renderTreeScene(bestTree, f.scene, { reducedMotion, durationMs: 420 });
  };
  const renderWorst = (idx: number) => {
    const f = spec.worstPhases[idx];
    worstPhaseEl.textContent = f.label;
    worstPhaseEl.classList.toggle('is-done-ok', idx === worstLast);
    if (worstBar) {
      worstBar.style.width = `${(((idx + 1) / spec.worstPhases.length) * 100).toFixed(1)}%`;
      worstBar.classList.toggle('is-done-ok', idx === worstLast);
    }
    renderTreeScene(worstTree, f.scene, { reducedMotion, durationMs: 420 });
  };

  if (reducedMotion) {
    renderBest(bestLast);
    renderWorst(worstLast);
    return;
  }

  let tick = 0;
  renderBest(0);
  renderWorst(0);
  const scheduleNext = () => {
    if (tick >= maxLast) {
      stopS18Loop(slideEl);
      return;
    }
    const sec = slideEl.closest('section.slide-section');
    if (sec && !sec.classList.contains('present') && !sec.classList.contains('is-entering-slide')) {
      stopS18Loop(slideEl);
      return;
    }
    s18LoopTimers.set(
      slideEl,
      window.setTimeout(() => {
        const s = slideEl.closest('section.slide-section');
        if (s && !s.classList.contains('present') && !s.classList.contains('is-entering-slide')) {
          stopS18Loop(slideEl);
          return;
        }
        tick += 1;
        if (tick <= bestLast) renderBest(tick);
        if (tick <= worstLast) renderWorst(tick);
        if (s && s.classList.contains('present')) {
          if (opIdx === 1) {
            if (tick < worstLast) soundFx.playBisectProbe(tick);
            else soundFx.playSuccess();
          } else if (opIdx === 2) {
            if (tick === 1) soundFx.playSlotShiftSlide();
            else if (tick < worstLast) soundFx.playCascadeSplit(Math.min(2, tick - 1));
            else soundFx.playCascadeSplit(3);
          } else if (opIdx === 3) {
            if (tick === 1) soundFx.playDeletePop();
            else if (tick < worstLast) soundFx.playMergeFold();
            else soundFx.playRootCollapse();
          }
        }
        scheduleNext();
      }, 1350),
    );
  };
  scheduleNext();
}

// ============================================================================
// SLIDE 20 — Chi phí trung bình và chứng minh chi tiết từng bước (3D Isometric)
// ============================================================================
function s19Cube3D(
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    face: string;
    top: string;
    side: string;
    stroke: string;
    text: string;
    textFill?: string;
    fontSize?: number;
    fontFamily?: string;
    extraClass?: string;
    extraStyle?: string;
  },
): string {
  const d = 5;
  const cls = opts.extraClass ? ` class="${opts.extraClass}"` : '';
  const st = opts.extraStyle ? ` style="${opts.extraStyle}"` : '';
  const ff = opts.fontFamily ?? `'IBM Plex Mono', monospace`;
  const fs = opts.fontSize ?? 13;
  const tf = opts.textFill ?? '#0f1d3a';
  return `
    <g${cls}${st}>
      <polygon points="${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}" fill="${opts.top}" stroke="${opts.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}" fill="${opts.side}" stroke="${opts.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${opts.face}" stroke="${opts.stroke}" stroke-width="1.6"/>
      <text x="${x + w / 2}" y="${y + h / 2 + 4.5}" text-anchor="middle" fill="${tf}" font-family="${ff}" font-size="${fs}" font-weight="800">${opts.text}</text>
    </g>
  `;
}

function buildS19DecisionSvg(active: boolean): string {
  const stroke = active ? '#004aad' : '#94a3b8';
  const topBlue = active ? '#5284ff' : '#cbd5e1';
  const sideBlue = active ? '#1d4ed8' : '#94a3b8';
  const okStroke = active ? '#15803d' : '#94a3b8';
  const topOk = active ? '#4ade80' : '#cbd5e1';
  const sideOk = active ? '#16a34a' : '#94a3b8';
  const topGold = active ? '#fde047' : '#cbd5e1';
  const sideGold = active ? '#eab308' : '#94a3b8';
  const hiFill = active ? '#fef08a' : '#f1f5f9';
  const okFill = active ? '#dcfce7' : '#f1f5f9';
  const leafFill = active ? '#eff6ff' : '#f8fafc';
  const ink = active ? '#0f1d3a' : '#64748b';
  const lblFill = active ? '#004aad' : '#94a3b8';

  return `
  <svg class="s19-proof-svg" viewBox="0 0 540 206" role="img" aria-label="Cây quyết định tam phân 3D chứng minh độ sâu trung bình">
    <defs>
      <marker id="s19-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${stroke}"/>
      </marker>
      <marker id="s19-arr-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${okStroke}"/>
      </marker>
      <path id="s19-dec-route" d="M 218 33 L 102 96 L 102 158"/>
      <path id="s19-dec-route2" d="M 218 33 L 334 96 L 334 158"/>
    </defs>

    <!-- Subtle depth gridlines -->
    <line x1="12" y1="33" x2="432" y2="33" stroke="rgba(59,130,246,0.16)" stroke-dasharray="4 4"/>
    <line x1="12" y1="96" x2="432" y2="96" stroke="rgba(59,130,246,0.16)" stroke-dasharray="4 4"/>
    <line x1="12" y1="158" x2="432" y2="158" stroke="rgba(59,130,246,0.16)" stroke-dasharray="4 4"/>

    <!-- Right-side pulsing level counts -->
    <g font-family="'IBM Plex Mono', monospace" font-size="11.2" font-weight="800" fill="${lblFill}">
      <text class="${active ? 's19-tier-pulse' : ''}" style="--ti:0" x="438" y="37">Mức 0: 1 nút</text>
      <text class="${active ? 's19-tier-pulse' : ''}" style="--ti:1" x="438" y="100">Mức 1: ≤ 3 nút</text>
      <text class="${active ? 's19-tier-pulse' : ''}" style="--ti:2" x="438" y="162">Mức d: ≤ 3ᵈ</text>
    </g>

    <!-- Level 0 -> Level 1 edges -->
    <line x1="190" y1="48" x2="110" y2="79" stroke="${stroke}" stroke-width="2.1" marker-end="url(#s19-arr)"/>
    <line x1="218" y1="48" x2="218" y2="79" stroke="${okStroke}" stroke-width="2.1" marker-end="url(#s19-arr-ok)"/>
    <line x1="246" y1="48" x2="326" y2="79" stroke="${stroke}" stroke-width="2.1" marker-end="url(#s19-arr)"/>

    <!-- Rounded cobalt / emerald operator badges -->
    <g font-family="'IBM Plex Mono', monospace" font-size="11.5" font-weight="800" text-anchor="middle">
      <rect x="128" y="51" width="26" height="18" rx="9" fill="${active ? '#3b82f6' : '#cbd5e1'}"/>
      <text x="141" y="64" fill="#ffffff">&lt;</text>
      <rect x="205" y="53" width="26" height="18" rx="9" fill="${active ? '#16a34a' : '#cbd5e1'}"/>
      <text x="218" y="66" fill="#ffffff">=</text>
      <rect x="282" y="51" width="26" height="18" rx="9" fill="${active ? '#3b82f6' : '#cbd5e1'}"/>
      <text x="295" y="64" fill="#ffffff">&gt;</text>
    </g>

    <!-- Level 1 -> Level d edges -->
    <g stroke="${stroke}" stroke-width="1.6" opacity="0.78">
      <line x1="84" y1="111" x2="44" y2="144"/>
      <line x1="102" y1="111" x2="102" y2="144"/>
      <line x1="120" y1="111" x2="160" y2="144"/>
      <line x1="316" y1="111" x2="276" y2="144"/>
      <line x1="334" y1="111" x2="334" y2="144"/>
      <line x1="352" y1="111" x2="392" y2="144"/>
    </g>

    <!-- 3D Extruded Nodes -->
    ${s19Cube3D(172, 18, 92, 30, { face: hiFill, top: topGold, side: sideGold, stroke: active ? '#b45309' : stroke, text: 'k ? x₀', textFill: ink, fontSize: 14 })}
    ${s19Cube3D(61, 82, 82, 28, { face: '#ffffff', top: topBlue, side: sideBlue, stroke, text: 'k ? x₁', textFill: ink, fontSize: 13 })}
    ${s19Cube3D(180, 82, 76, 28, { face: okFill, top: topOk, side: sideOk, stroke: okStroke, text: 'Tìm thấy', textFill: '#14532d', fontSize: 12.5, fontFamily: `'Be Vietnam Pro', sans-serif`, extraClass: active ? 's19-ok-pulse' : '' })}
    ${s19Cube3D(293, 82, 82, 28, { face: '#ffffff', top: topBlue, side: sideBlue, stroke, text: 'k ? x₂', textFill: ink, fontSize: 13 })}

    ${[
      { x: 44, ok: false },
      { x: 102, ok: true },
      { x: 160, ok: false },
      { x: 276, ok: false },
      { x: 334, ok: true },
      { x: 392, ok: false },
    ]
      .map((lf) =>
        s19Cube3D(lf.x - 23, 146, 46, 24, {
          face: lf.ok ? okFill : leafFill,
          top: lf.ok ? topOk : topBlue,
          side: lf.ok ? sideOk : sideBlue,
          stroke: lf.ok ? okStroke : stroke,
          text: '1/N',
          textFill: lf.ok ? '#14532d' : ink,
          fontSize: 11.5,
        }),
      )
      .join('')}

    <!-- Clean footer caption inside SVG -->
    <text x="218" y="195" text-anchor="middle" fill="${lblFill}" font-family="'Be Vietnam Pro', sans-serif" font-size="11.5" font-weight="800">Cây quyết định tam phân · độ sâu trung bình ≥ log₃ N</text>

    ${active ? `
      <circle r="4.8" fill="#FEF08A" stroke="#004AAD" stroke-width="1.6" class="s17-pulse-dot">
        <animateMotion dur="2.5s" repeatCount="indefinite"><mpath href="#s19-dec-route"/></animateMotion>
      </circle>
      <circle r="4.4" fill="#38BDF8" stroke="#004AAD" stroke-width="1.5" class="s17-pulse-dot">
        <animateMotion dur="2.5s" begin="-1.25s" repeatCount="indefinite"><mpath href="#s19-dec-route2"/></animateMotion>
      </circle>
    ` : ''}
  </svg>`;
}

function buildS19AlignedClimbSvg(assumptionOn: boolean, revealed: boolean): string {
  const worst = revealed && !assumptionOn;
  const stroke = worst ? '#dc2626' : '#004aad';
  const topBlue = worst ? '#f87171' : '#5284ff';
  const sideBlue = worst ? '#b91c1c' : '#1d4ed8';
  const ink = worst ? '#991b1b' : '#0f1d3a';

  const ladder = [
    { y: 26, name: 'Gốc', pill: worst ? 'O(M)' : 'j=3: Pr ≤ p²', face: worst ? '#fee2e2' : '#eef5ff', top: worst ? '#f87171' : '#93c5fd', side: sideBlue, pillBg: worst ? '#fee2e2' : '#eef5ff', pillStroke: worst ? '#dc2626' : '#3b82f6', pillTxt: worst ? '#991b1b' : '#1d4ed8', ni: 2 },
    { y: 88, name: 'Cha', pill: worst ? 'O(M)' : 'j=2: Pr ≤ p', face: worst ? '#fee2e2' : '#dbeafe', top: topBlue, side: sideBlue, pillBg: worst ? '#fee2e2' : '#3b82f6', pillStroke: worst ? '#dc2626' : '#1d4ed8', pillTxt: worst ? '#991b1b' : '#ffffff', ni: 1 },
    { y: 150, name: 'Lá', pill: worst ? 'O(M)' : 'j=1: Pr ≤ 1', face: worst ? '#fee2e2' : '#fef08a', top: worst ? '#f87171' : '#fde047', side: worst ? '#b91c1c' : '#eab308', pillBg: worst ? '#dc2626' : '#fef08a', pillStroke: worst ? '#991b1b' : '#ca8a04', pillTxt: worst ? '#ffffff' : '#78350f', ni: 0 },
  ];

  const bars = [
    { x: 278, h: worst ? 116 : 118, topLbl: 'j=1', valLbl: worst ? 'O(M)' : '1', grad: worst ? 's19-g-red' : 's19-g-1', bi: 0 },
    { x: 340, h: worst ? 116 : 78, topLbl: 'j=2', valLbl: worst ? 'O(M)' : 'p', grad: worst ? 's19-g-red' : 's19-g-2', bi: 1 },
    { x: 402, h: worst ? 116 : 46, topLbl: 'j=3', valLbl: worst ? 'O(M)' : 'p²', grad: worst ? 's19-g-red' : 's19-g-3', bi: 2 },
    { x: 464, h: worst ? 116 : 24, topLbl: 'j=h+1', valLbl: worst ? 'O(M)' : 'pʰ', grad: worst ? 's19-g-red' : 's19-g-4', bi: 3 },
  ];

  return `
  <svg class="s19-proof-svg" viewBox="0 0 540 206" role="img" aria-label="Sơ đồ leo mức sửa R và biểu đồ cột xác suất đuôi">
    <defs>
      <marker id="s19-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${stroke}"/>
      </marker>
      <path id="s19-climb-path" d="M 28 176 L 28 24"/>
      <linearGradient id="s19-g-1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#003580"/></linearGradient>
      <linearGradient id="s19-g-2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient>
      <linearGradient id="s19-g-3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#2563eb"/></linearGradient>
      <linearGradient id="s19-g-4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient>
      <linearGradient id="s19-g-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f87171"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
    </defs>

    <!-- Two clean architectural inner sub-panels -->
    <rect x="6" y="6" width="238" height="194" rx="4" fill="#f5f9ff" stroke="rgba(59,130,246,0.28)" stroke-width="1.2"/>
    <rect x="254" y="6" width="280" height="194" rx="4" fill="#f5f9ff" stroke="rgba(59,130,246,0.28)" stroke-width="1.2"/>

    <!-- LEFT SUB-PANEL: 3D Ladder + Ascending R↑ Signal -->
    <path class="${revealed ? 's21-ref-flow' : ''}" d="M 28 176 L 28 24" stroke="${stroke}" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#s19-up)"/>
    ${revealed ? `
      <circle r="4.6" fill="${worst ? '#FCA5A5' : '#FEF08A'}" stroke="${stroke}" stroke-width="1.6" class="s17-pulse-dot">
        <animateMotion dur="${worst ? '1.25s' : '2.3s'}" repeatCount="indefinite"><mpath href="#s19-climb-path"/></animateMotion>
      </circle>
    ` : ''}
    <rect x="11" y="90" width="34" height="22" rx="11" fill="${worst ? '#dc2626' : '#004aad'}"/>
    <text x="28" y="105" text-anchor="middle" fill="#ffffff" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="800">R↑</text>

    <line x1="94" y1="54" x2="94" y2="83" stroke="${stroke}" stroke-width="2" stroke-dasharray="${worst ? 'none' : '4 3'}"/>
    <line x1="94" y1="116" x2="94" y2="145" stroke="${stroke}" stroke-width="2"/>

    ${ladder
      .map(
        (r) => `
      ${s19Cube3D(64, r.y, 60, 28, {
        face: r.face,
        top: r.top,
        side: r.side,
        stroke,
        text: r.name,
        textFill: ink,
        fontSize: 13,
        fontFamily: `'Be Vietnam Pro', sans-serif`,
        extraClass: revealed ? (worst ? 's19-alarm-node' : 's19-node-step') : '',
        extraStyle: `--ni:${r.ni}`,
      })}
      <rect x="138" y="${r.y + 3}" width="96" height="22" rx="11" fill="${r.pillBg}" stroke="${r.pillStroke}" stroke-width="1.2"/>
      <text x="186" y="${r.y + 18}" text-anchor="middle" fill="${r.pillTxt}" font-family="'IBM Plex Mono', monospace" font-size="10.8" font-weight="800">${r.pill}</text>
    `,
      )
      .join('')}

    <!-- RIGHT SUB-PANEL: Animated Vertical Probability Column Chart -->
    <text x="394" y="25" text-anchor="middle" fill="${worst ? '#b91c1c' : '#004aad'}" font-family="'Be Vietnam Pro', sans-serif" font-size="11.5" font-weight="800">${worst ? 'Không có cận p → mọi tầng đều O(M)!' : 'Xác suất đuôi Pr(R ≥ j) giảm dần'}</text>

    <!-- Chart gridlines & baseline -->
    <line x1="268" y1="54" x2="522" y2="54" stroke="rgba(59,130,246,0.16)" stroke-dasharray="3 3"/>
    <line x1="268" y1="114" x2="522" y2="114" stroke="rgba(59,130,246,0.16)" stroke-dasharray="3 3"/>
    <line x1="266" y1="172" x2="524" y2="172" stroke="${stroke}" stroke-width="1.8"/>

    ${bars
      .map((b) => {
        const yTop = 172 - b.h;
        return `
        <g>
          <rect class="s19-vbar${revealed ? ' is-grow' : ''}" style="--bi:${b.bi}" x="${b.x}" y="${yTop}" width="44" height="${b.h}" rx="3" fill="url(#${b.grad})"/>
          <text x="${b.x + 22}" y="${yTop - 5}" text-anchor="middle" fill="${worst ? '#991b1b' : '#004aad'}" font-family="'IBM Plex Mono', monospace" font-size="10.8" font-weight="800">${b.topLbl}</text>
          <text x="${b.x + 22}" y="189" text-anchor="middle" fill="${ink}" font-family="'IBM Plex Mono', monospace" font-size="12" font-weight="800">${b.valLbl}</text>
        </g>`;
      })
      .join('')}
  </svg>`;
}

const slide19: SlideDef = {
  number: 20,
  title: 'Chi phí trung bình và giả thiết',
  chapter: '4. Độ phức tạp thời gian và không gian',
  theme: 'blue',
  stepCount: 3,
  leadIn: '“Ai có thể chỉ ra dòng nào cho phép mình thay E[R] bằng một hằng số?”',
  fullScript:
    'Phân tích trung bình luôn phải nêu rõ phân bố truy vấn và giả thiết về số mức sửa cây. Với tìm kiếm thành công, giả sử N khóa có xác suất được tìm bằng nhau là 1/N; mỗi phép so sánh có tối đa 3 kết quả (<, =, >), nên cây quyết định tam phân cho số phép so sánh kỳ vọng E[C] ≥ log₃ N = Ω(log N). Ghép với cận trên O(log N), ta có E[T_tìm kiếm] = Θ(log N). Với chèn và xóa, gọi R là số mức phải tách, mượn hoặc gộp leo từ lá lên gốc (0 ≤ R ≤ h + 1). Ta có E[T] = O(log N + M(1 + E[R])). Chỉ khi có giả thiết Pr(R ≥ j) ≤ p^(j−1) với hằng số 0 ≤ p < 1 độc lập N, M thì tổng xác suất đuôi E[R] ≤ 1/(1 − p) = O(1), suy ra O(log N + M). Nếu chưa biết phân bố, dùng cận xấu nhất O(M(h + 1)).',
  fullView: {
    summary: 'Chứng minh chi tiết từng bước cho kỳ vọng Search (cây quyết định tam phân → Θ(log N)) và Insert/Delete (tổng xác suất đuôi E[R] → O(log N + M) có điều kiện).',
    sections: [
      {
        heading: '1. Tìm kiếm thành công',
        bodyHtml:
          '<p>Phân bố đều 1/N trên N khóa; mỗi phép so sánh có tối đa 3 kết quả (&lt;, =, &gt;). Cây quyết định tam phân có tối đa ' + texInline('3^d') + ' nút ở độ sâu ' + texInline('d') + ' ⇒ ' +
          texInline('E[C] \\ge \\log_3 N = \\Omega(\\log N)') +
          ', kết hợp cận trên ' + texInline('O(\\log N)') + ' cho ' + texInline('E[T_{\\text{tìm kiếm}}] = \\Theta(\\log N)') + '.</p>',
      },
      {
        heading: '2. Chèn và xóa (kết luận có điều kiện)',
        bodyHtml:
          '<p>Với ' + texInline('R \\in [0, h+1]') + ' là số mức sửa cây: ' + texInline('E[T] = O(\\log N + M(1 + E[R]))') + '.</p>' +
          '<p>Nếu ' + texInline('\\Pr(R \\ge j) \\le p^{j-1}') + ' với ' + texInline('0 \\le p < 1') + ' độc lập ' + texInline('N, M') + ' thì ' +
          texInline('E[R] = \\sum_{j=1}^{h+1} \\Pr(R \\ge j) \\le \\frac{1}{1-p} = O(1)') + ' ⇒ ' + texInline('O(\\log N + M)') + '. Chưa biết phân bố thì dùng cận xấu nhất ' + texInline('O(M(h+1))') + '.</p>',
      },
    ],
    formulas: [
      { label: 'Tìm kiếm kỳ vọng', tex: 'E[C] \\ge \\log_3 N \\implies E[T_{\\text{search}}] = \\Theta(\\log N)' },
      { label: 'Chèn / Xóa kỳ vọng', tex: 'E[R] = \\sum_{j=1}^{h+1} \\Pr(R \\ge j) \\le \\frac{1}{1-p} = O(1) \\implies E[T] = O(\\log N + M)' },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title"><em class="hl-cobalt">B-tree:</em> <span>độ phức tạp</span> trung bình</h1>
            <p class="slide-lead">Phải nêu rõ phân bố truy vấn và giả thiết về số mức sửa cây khi chứng minh kỳ vọng.</p>
          </div>
          <label class="toggle-pill" data-role="toggle-wrap">
            <input type="checkbox" data-role="assump-toggle" checked />
            <span>Giả thiết ${texInline('\\Pr(R \\ge j) \\le p^{j-1}')}</span>
          </label>
        </header>

        <div class="s19-cols">
          <article class="canva-card s19-card" data-card="search">
            <h3>1. Tìm kiếm thành công (Cây quyết định 3 nhánh)</h3>
            <div class="s19-svg-stage" data-role="tree-dec"></div>
            <div class="s19-proof-steps" data-role="s19-m1">
              <div class="proof-row"><span class="proof-tag">B1</span><div>Mỗi phép so sánh rẽ tối đa <strong>3 hướng</strong> (<code>&lt;</code>, <code>=</code>, <code>&gt;</code>) ⇒ mức ${texInline('d')} có tối đa ${texInline('3^d')} kết quả.</div></div>
              <div class="proof-row"><span class="proof-tag">B2</span><div>Với ${texInline('N')} khóa đồng xác suất ${texInline('1/N')}: kỳ vọng số phép so sánh ${texInline('E[C] \\ge \\log_3 N = \\Omega(\\log N)')}.</div></div>
              <div class="s19-res-badge"><strong>B3 · Kết luận:</strong> Ghép cận trên ${texInline('O(\\log N)')} ⇒ <strong>${texInline('E[T_{\\text{tìm kiếm}}] = \\Theta(\\log N)')}</strong></div>
            </div>
          </article>

          <article class="canva-card s19-card" data-card="update">
            <h3>2. Chèn và xóa — Số mức leo sửa ${texInline('R')}</h3>
            <div class="s19-svg-stage" data-role="tree-climb"></div>
            <div class="s19-proof-steps" data-role="s19-m2">
              <div class="proof-row"><span class="proof-tag">B1</span><div>Gọi ${texInline('R \\in [0, h+1]')} là số mức sửa (${texInline('O(M)')}/mức) ⇒ ${texInline('E[T] = O(\\log N + M(1 + E[R]))')}.</div></div>
              <div class="s19-tail" data-role="s19-tail">
                <div class="proof-row" data-role="tail-b2"></div>
                <div data-role="tail-formula"></div>
              </div>
            </div>
          </article>
        </div>

        <div class="s19-bottom-strip" data-role="bottom">
          ${texInline('O(\\log N + M)')} là <strong>kết luận có điều kiện</strong>; khi chưa biết phân bố thì dùng cận xấu nhất <strong>${texInline('O(M(h + 1))')}</strong>.
        </div>
      </div>
    `;

    const toggleWrap = ctx.slideEl.querySelector<HTMLElement>('[data-role="toggle-wrap"]')!;
    const checkbox = ctx.slideEl.querySelector<HTMLInputElement>('[data-role="assump-toggle"]')!;
    toggleWrap.addEventListener('click', (e) => e.stopPropagation());
    checkbox.addEventListener('change', () => {
      updateS19Tail(ctx.slideEl, checkbox.checked, true);
    });
  },
  renderStep(step, _prev, ctx) {
    const cSearch = ctx.slideEl.querySelector<HTMLElement>('[data-card="search"]')!;
    const cUpdate = ctx.slideEl.querySelector<HTMLElement>('[data-card="update"]')!;
    const m1 = ctx.slideEl.querySelector<HTMLElement>('[data-role="s19-m1"]')!;
    const m2 = ctx.slideEl.querySelector<HTMLElement>('[data-role="s19-m2"]')!;
    const tail = ctx.slideEl.querySelector<HTMLElement>('[data-role="s19-tail"]')!;
    const tDec = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree-dec"]')!;
    const checkbox = ctx.slideEl.querySelector<HTMLInputElement>('[data-role="assump-toggle"]')!;

    m1.classList.toggle('is-dim', step < 1);
    cSearch.classList.toggle('is-active-card', step === 1);
    m2.classList.toggle('is-dim', step < 2);
    cUpdate.classList.toggle('is-active-card', step >= 2);
    tail.classList.toggle('is-dim', step < 3);

    tDec.innerHTML = buildS19DecisionSvg(step >= 1);

    if (step >= 3) {
      checkbox.checked = true;
      updateS19Tail(ctx.slideEl, true, true);
    } else {
      updateS19Tail(ctx.slideEl, checkbox.checked, false);
    }
  },
};

function updateS19Tail(slideEl: HTMLElement, assumptionOn: boolean, revealed: boolean): void {
  const b2 = slideEl.querySelector<HTMLElement>('[data-role="tail-b2"]')!;
  const formula = slideEl.querySelector<HTMLElement>('[data-role="tail-formula"]')!;
  const tClimb = slideEl.querySelector<HTMLElement>('[data-role="tree-climb"]')!;
  tClimb.innerHTML = buildS19AlignedClimbSvg(assumptionOn, revealed);

  if (assumptionOn) {
    b2.innerHTML = `<span class="proof-tag">B2</span><div>Từ ${texInline('\\Pr(R \\ge j) \\le p^{j-1}')} (${texInline('0 \\le p < 1')}): ${texInline('E[R] = \\sum_{j=1}^{h+1} \\Pr(R \\ge j) \\le \\frac{1}{1-p} = O(1)')}.</div>`;
    formula.innerHTML = `<div class="s19-res-badge is-ok"><strong>B3 · Kết luận:</strong> Thay ${texInline('E[R] = O(1)')} ⇒ <strong>${texInline('E[T_{\\text{chèn}}],\\; E[T_{\\text{xóa}}] = O(\\log N + M)')}</strong></div>`;
  } else {
    b2.innerHTML = `<span class="proof-tag proof-tag--warn">B2</span><div><em>Tắt giả thiết đuôi (${texInline('p')}):</em> không có cận hằng cho ${texInline('E[R]')}, phép sửa có thể leo trọn ${texInline('h + 1')} tầng!</div>`;
    formula.innerHTML = `<div class="s19-res-badge is-warn"><strong>B3 · Cận an toàn:</strong> Quay về cận xấu nhất <strong>${texInline('O(M(h + 1))')}</strong></div>`;
  }
}

// ============================================================================
// SLIDE 20 — Tìm 65: RAM và I/O đếm hai việc khác nhau
// ============================================================================
const slide20: SlideDef = {
  number: 21,
  title: 'Tìm 65: RAM và I/O đếm hai việc khác nhau',
  chapter: '4. Độ phức tạp thời gian và không gian',
  theme: 'white',
  stepCount: 3,
  leadIn: '“Một lần đọc mang về cả nút. Các so sánh tiếp theo trong nút diễn ra ở RAM, vì thế hai đồng hồ không tăng cùng nhịp.”',
  fullScript:
    'Vì sao chi phí sửa một nút tăng theo M mà ta vẫn quan tâm đến bậc lớn? Trong RAM, tìm bằng bisect mất O(log M) mỗi nút, còn dịch mảng khi chèn/xóa tốn O(M) mỗi mức (xấu nhất O(M(h+1))). Trong mô hình bộ nhớ ngoài, mỗi nút vừa một trang đĩa. Tìm 65 ở cây h = 2 đi qua 3 nút [80] → [40|70] → [50|65]; khi chưa có trang trong cache, chỉ cần 3 lần đọc trang. Tổng quát, tìm/chèn/xóa có chi phí I/O là O(h + 1), vì mỗi mức chỉ động chạm số trang hằng số. Bậc M lớn giúp giảm số tầng h phải đọc đĩa.',
  fullView: {
    summary: 'Phân tách rõ hai thước đo chi phí: số lần đọc/ghi trang đĩa I/O (O(h + 1)) và xử lý mảng trong RAM (bisect O(log M), dịch mảng O(M)).',
    sections: [
      {
        heading: 'Chi phí I/O trên bộ nhớ ngoài',
        bodyHtml:
          '<p>Mỗi nút vừa 1 trang đĩa. Tìm khóa <code>65</code> trên cây <code>h = 2</code> đi qua <code>[80] → [40|70] → [50|65]</code> tốn <strong>3 trang đọc</strong> (chưa có cache). Tổng quát: ' + texInline('O(h + 1)') + ' I/O.</p>',
      },
      {
        heading: 'Chi phí xử lý trong RAM',
        bodyHtml:
          '<ul>' +
          '<li>Tìm trong nút bằng <code>bisect</code>: ' + texInline('O(\\log M)') + ' mỗi nút × ' + texInline('(h+1)') + ' mức = ' + texInline('O(\\log N)') + '.</li>' +
          '<li>Chèn/xóa trên mảng phải dịch phần tử phía sau (vd chèn 25 vào <code>[10, 20, 30, 40]</code> dịch 30, 40): ' + texInline('O(M)') + ' mỗi mức, lan đến gốc ' + texInline('O(M(h+1))') + '.</li>' +
          '</ul>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title"><span>B-tree:</span> chi phí phát sinh ở đâu?</h1>
            <p class="slide-lead">Một đường đi qua h + 1 node; chi phí xử lý bên trong node vẫn phụ thuộc M.</p>
          </div>
          <div class="dual-meters">
            <div class="meter-box meter-io" data-role="io-meter"><span>I/O (Trang đĩa)</span><strong>0 trang</strong></div>
            <div class="meter-box meter-ram" data-role="ram-meter"><span>RAM (Trong nút)</span><strong>Chờ xét</strong></div>
          </div>
        </header>

        <div class="s20-grid">
          <div class="s20-left">
            <div class="s20-subhead">Tìm kiếm <code>65</code> (chỉ đi 1 nhánh mỗi mức · ${texInline('h = 2')})</div>
            <div class="s20-tree" data-role="tree"></div>
          </div>

          <div class="s20-right">
            <div class="canva-card s20-box s20-box--bisect" data-box="bisect">
              <h3>RAM · Tìm trong nút bằng <code>bisect</code></h3>
              <div class="arr-meta"><span>Tìm <strong>65</strong> trong mảng đã sắp xếp</span><span class="arr-tag">O(log M)</span></div>
              <div class="arr-row arr-row--bisect">
                <span class="bs-cell" style="--bsi:0">10</span>
                <span class="bs-cell" style="--bsi:1">20</span>
                <span class="bs-cell" style="--bsi:2">30</span>
                <span class="bs-cell is-mid" style="--bsi:3">40</span>
                <span class="bs-cell is-hi" style="--bsi:4">50</span>
                <span class="bs-cell is-target" style="--bsi:5">65</span>
                <span class="bs-cell is-hi" style="--bsi:6">70</span>
              </div>
              <p>${texInline('O(\\log M)')} mỗi nút × ${texInline('(h+1)')} mức ⇒ <strong>${texInline('O((h+1)\\log M) = O(\\log N)')}</strong></p>
            </div>

            <div class="canva-card s20-box s20-box--shift" data-box="shift">
              <h3>RAM · Chèn / xóa phải dịch đuôi mảng</h3>
              <div class="arr-meta"><span>Chèn <strong>25</strong> giữa nút → đẩy <code>30, 40</code> sang phải</span><span class="arr-tag arr-tag--dark">O(M)</span></div>
              <div class="arr-row arr-row--shift" data-role="shift-arr">
                <span>10</span><span>20</span><span class="is-ins">25 ↓</span><span class="is-moved">30 →</span><span class="is-moved">40 →</span>
              </div>
              <p>${texInline('O(M)')} mỗi mức; sửa lan đến gốc: <strong>${texInline('O(M(h+1))')}</strong></p>
            </div>
          </div>
        </div>

        <div class="s20-conclusion">
          <strong>Mỗi nút vừa 1 trang đĩa ⇒ tìm kiếm / chèn / xóa tốn ${texInline('O(h + 1)')} I/O</strong>
          <span>${texInline('N')}: số khóa · ${texInline('M')}: số con tối đa · ${texInline('h')}: số cạnh gốc→lá (so sánh &amp; kích thước khóa ${texInline('O(1)')}).</span>
        </div>
      </div>
    `;
  },
  renderStep(step, _prev, ctx) {
    const treeBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
    const ioMeter = ctx.slideEl.querySelector<HTMLElement>('[data-role="io-meter"] strong')!;
    const ramMeter = ctx.slideEl.querySelector<HTMLElement>('[data-role="ram-meter"] strong')!;
    const boxBisect = ctx.slideEl.querySelector<HTMLElement>('[data-box="bisect"]')!;
    const boxShift = ctx.slideEl.querySelector<HTMLElement>('[data-box="shift"]')!;

    boxBisect.classList.toggle('is-dim', step < 2);
    boxBisect.classList.toggle('is-active-card', step === 2);
    boxShift.classList.toggle('is-dim', step < 3);
    boxShift.classList.toggle('is-active-card', step === 3);

    ioMeter.textContent = step === 0 ? '0 trang' : '3 trang (h + 1)';
    ramMeter.textContent =
      step === 0 ? '0 phép' : step === 1 ? 'Đọc 3 trang xong' : step === 2 ? 'bisect O(log M)' : 'dịch mảng O(M)';
    if (!ctx.getReducedMotion()) {
      const mIo = ctx.slideEl.querySelector<HTMLElement>('[data-role="io-meter"]')!;
      const mRam = ctx.slideEl.querySelector<HTMLElement>('[data-role="ram-meter"]')!;
      if (step === 1) { mIo.classList.remove('step-flash'); void mIo.offsetWidth; mIo.classList.add('step-flash'); }
      if (step >= 2) { mRam.classList.remove('step-flash'); void mRam.offsetWidth; mRam.classList.add('step-flash'); }
    }

    const lit = step >= 1;
    const scene: TreeSceneSpec = {
      viewBox: [0, 0, 620, 310],
      nodes: [
        { id: 'r20', x: 310, y: 42, cellW: 52, cellH: 36, state: lit ? 'active' : 'normal', tag: lit ? 'Trang #1' : undefined, tagPos: 'right', tagTone: 'cobalt', keys: [{ id: 'v80', label: '80', tone: lit ? 'active' : 'default' }] },
        {
          id: 'i20-0',
          x: 168,
          y: 138,
          cellW: 48,
          cellH: 36,
          state: step === 2 ? 'highlight-box' : lit ? 'active' : 'normal',
          tag: step === 2 ? 'RAM: bisect O(log M) →' : lit ? 'Trang #2' : undefined,
          tagPos: step === 2 ? 'right' : 'left',
          tagTone: step === 2 ? 'warn' : 'cobalt',
          keys: [{ id: 'v40', label: '40' }, { id: 'v70', label: '70', tone: lit ? 'active' : 'default' }],
        },
        { id: 'i20-1', x: 468, y: 138, cellW: 52, cellH: 36, state: lit ? 'muted' : 'normal', keys: [{ id: 'v100', label: '100', tone: lit ? 'muted' : 'default' }, { id: 'v120', label: '120', tone: lit ? 'muted' : 'default' }] },
        { id: 'l20-0', x: 54, y: 248, cellW: 40, cellH: 34, state: lit ? 'muted' : 'normal', keys: [{ id: 'v10', label: '10', tone: lit ? 'muted' : 'default' }, { id: 'v20', label: '20', tone: lit ? 'muted' : 'default' }] },
        {
          id: 'l20-1',
          x: 164,
          y: 248,
          cellW: 42,
          cellH: 36,
          state: step === 3 ? 'highlight-box' : lit ? 'success' : 'normal',
          tag: step === 3 ? 'RAM: dịch mảng O(M) →' : lit ? 'Trang #3 · Thấy 65' : undefined,
          tagPos: 'bottom',
          tagTone: step === 3 ? 'warn' : 'success',
          keys: [{ id: 'v50', label: '50' }, { id: 'v65', label: '65', tone: lit ? 'success' : 'default' }],
        },
        { id: 'l20-2', x: 274, y: 248, cellW: 40, cellH: 34, state: lit ? 'muted' : 'normal', keys: [{ id: 'v75', label: '75', tone: lit ? 'muted' : 'default' }, { id: 'v78', label: '78', tone: lit ? 'muted' : 'default' }] },
        { id: 'l20-3', x: 376, y: 248, cellW: 40, cellH: 34, state: lit ? 'muted' : 'normal', keys: [{ id: 'v85', label: '85', tone: lit ? 'muted' : 'default' }, { id: 'v90', label: '90', tone: lit ? 'muted' : 'default' }] },
        { id: 'l20-4', x: 478, y: 248, cellW: 42, cellH: 34, state: lit ? 'muted' : 'normal', keys: [{ id: 'v110', label: '110', tone: lit ? 'muted' : 'default' }, { id: 'v115', label: '115', tone: lit ? 'muted' : 'default' }] },
        { id: 'l20-5', x: 576, y: 248, cellW: 42, cellH: 34, state: lit ? 'muted' : 'normal', keys: [{ id: 'v130', label: '130', tone: lit ? 'muted' : 'default' }, { id: 'v140', label: '140', tone: lit ? 'muted' : 'default' }] },
      ],
      edges: [
        { id: 'e20-r0', fromNode: 'r20', portIndex: 0, toNode: 'i20-0', state: lit ? 'active' : 'normal', arrow: lit },
        { id: 'e20-r1', fromNode: 'r20', portIndex: 1, toNode: 'i20-1', state: lit ? 'muted' : 'normal' },
        { id: 'e20-00', fromNode: 'i20-0', portIndex: 0, toNode: 'l20-0', state: lit ? 'muted' : 'normal' },
        { id: 'e20-01', fromNode: 'i20-0', portIndex: 1, toNode: 'l20-1', state: lit ? 'active' : 'normal', arrow: lit },
        { id: 'e20-02', fromNode: 'i20-0', portIndex: 2, toNode: 'l20-2', state: lit ? 'muted' : 'normal' },
        { id: 'e20-10', fromNode: 'i20-1', portIndex: 0, toNode: 'l20-3', state: lit ? 'muted' : 'normal' },
        { id: 'e20-11', fromNode: 'i20-1', portIndex: 1, toNode: 'l20-4', state: lit ? 'muted' : 'normal' },
        { id: 'e20-12', fromNode: 'i20-1', portIndex: 2, toNode: 'l20-5', state: lit ? 'muted' : 'normal' },
      ],
    };

    renderTreeScene(treeBox, scene, { reducedMotion: ctx.getReducedMotion() });
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

// ============================================================================
// SLIDE 22 — Độ phức tạp không gian (Mô phỏng bộ nhớ sống động 3 vùng)
// ============================================================================
function buildS21StoreSvg(active: boolean, animate: boolean): string {
  const op = active ? 1 : 0.42;
  const stroke = active ? '#004AAD' : '#64748B';
  const topF = active ? '#5284FF' : '#CBD5E1';
  const sideF = active ? '#1D4ED8' : '#94A3B8';
  const stg = (i: number) => (animate ? `class="s21-stagger is-anim" style="--st:${i}"` : '');
  return `
  <svg class="s21-canva-svg" viewBox="0 0 460 178" role="img" aria-label="Bộ nhớ lưu cây B-tree">
    <defs>
      <marker id="s21-a1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#0F1D3A"/>
      </marker>
      <path id="s21-ptr0" d="M 178 58 L 72 112"/>
      <path id="s21-ptr1" d="M 219 58 L 219 112"/>
      <path id="s21-ptr2" d="M 260 58 L 366 112"/>
    </defs>
    <g opacity="${op}">
      <!-- Live count chips -->
      ${active ? `
      <g>
        <rect x="308" y="14" width="136" height="22" rx="3" fill="#0F1D3A"/>
        <text x="376" y="29" text-anchor="middle" fill="#FEF08A" font-size="11" font-weight="800" font-family="'IBM Plex Mono', monospace">N=8 khóa · K=4 nút</text>
        <rect x="308" y="42" width="136" height="20" rx="3" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
        <text x="376" y="56" text-anchor="middle" fill="#004AAD" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">K−1 = 3 tham chiếu</text>
      </g>` : ''}

      <g ${stg(0)}>
        <text x="108" y="34" text-anchor="end" fill="#0F1D3A" font-size="12" font-weight="700" font-family="'IBM Plex Mono', monospace">keys</text>
        <line x1="114" y1="30" x2="152" y2="30" stroke="#0F1D3A" stroke-width="1.5" marker-end="url(#s21-a1)"/>
        <text x="108" y="60" text-anchor="end" fill="#0F1D3A" font-size="12" font-weight="700" font-family="'IBM Plex Mono', monospace">children</text>
        <line x1="114" y1="56" x2="152" y2="56" stroke="#0F1D3A" stroke-width="1.5" marker-end="url(#s21-a1)"/>

        <!-- Root 3D node with keys + children ports -->
        <polygon points="158,14 166,7 288,7 280,14" fill="${topF}" stroke="${stroke}" stroke-width="1.4"/>
        <polygon points="280,14 288,7 288,61 280,68" fill="${sideF}" stroke="${stroke}" stroke-width="1.4"/>
        <rect class="${active ? 's21-mem-cell' : ''}" style="--mc:0" x="158" y="14" width="61" height="27" fill="#FFFFFF" stroke="${stroke}" stroke-width="1.8"/>
        <rect class="${active ? 's21-mem-cell' : ''}" style="--mc:1" x="219" y="14" width="61" height="27" fill="#FFFFFF" stroke="${stroke}" stroke-width="1.8"/>
        <text x="188" y="33" text-anchor="middle" fill="#0F1D3A" font-size="15" font-weight="800" font-family="'IBM Plex Mono', monospace">20</text>
        <text x="250" y="33" text-anchor="middle" fill="#0F1D3A" font-size="15" font-weight="800" font-family="'IBM Plex Mono', monospace">40</text>

        <rect x="158" y="41" width="122" height="27" fill="#EEF7FF" stroke="${stroke}" stroke-width="1.8"/>
        <line x1="199" y1="41" x2="199" y2="68" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="239" y1="41" x2="239" y2="68" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="178" cy="54" r="3.5" fill="#0F1D3A"/>
        <circle cx="219" cy="54" r="3.5" fill="#0F1D3A"/>
        <circle cx="260" cy="54" r="3.5" fill="#0F1D3A"/>
      </g>

      <!-- 3 Child pointer edges + living pointer signal beads -->
      <line class="${animate ? 's21-edge-draw is-anim' : ''}" style="--ed:0.1s" pathLength="1" x1="178" y1="58" x2="72" y2="112" stroke="#0F1D3A" stroke-width="1.8" marker-end="url(#s21-a1)"/>
      <line class="${animate ? 's21-edge-draw is-anim' : ''}" style="--ed:0.22s" pathLength="1" x1="219" y1="58" x2="219" y2="112" stroke="#0F1D3A" stroke-width="1.8" marker-end="url(#s21-a1)"/>
      <line class="${animate ? 's21-edge-draw is-anim' : ''}" style="--ed:0.34s" pathLength="1" x1="260" y1="58" x2="366" y2="112" stroke="#0F1D3A" stroke-width="1.8" marker-end="url(#s21-a1)"/>
      ${active ? `
        <circle r="3.6" fill="#38BDF8" stroke="#004AAD" stroke-width="1.2" class="s21-search-bead"><animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#s21-ptr0"/></animateMotion></circle>
        <circle r="3.6" fill="#38BDF8" stroke="#004AAD" stroke-width="1.2" class="s21-search-bead"><animateMotion dur="2.2s" begin="-0.45s" repeatCount="indefinite"><mpath href="#s21-ptr1"/></animateMotion></circle>
        <circle r="3.6" fill="#38BDF8" stroke="#004AAD" stroke-width="1.2" class="s21-search-bead"><animateMotion dur="2.2s" begin="-0.9s" repeatCount="indefinite"><mpath href="#s21-ptr2"/></animateMotion></circle>
      ` : ''}

      <!-- 3 Leaves with sequential memory pulse -->
      ${[
        { cx: 72, a: '5', b: '10', c0: 2, c1: 3 },
        { cx: 219, a: '25', b: '30', c0: 4, c1: 5 },
        { cx: 366, a: '50', b: '60', c0: 6, c1: 7 },
      ]
        .map(
          (lf, i) => `
          <g ${stg(i + 1)}>
            <polygon points="${lf.cx - 52},118 ${lf.cx - 46},112 ${lf.cx + 58},112 ${lf.cx + 52},118" fill="${topF}" stroke="${stroke}" stroke-width="1.3"/>
            <polygon points="${lf.cx + 52},118 ${lf.cx + 58},112 ${lf.cx + 58},142 ${lf.cx + 52},148" fill="${sideF}" stroke="${stroke}" stroke-width="1.3"/>
            <rect class="${active ? 's21-mem-cell' : ''}" style="--mc:${lf.c0}" x="${lf.cx - 52}" y="118" width="52" height="30" fill="#FFFFFF" stroke="${stroke}" stroke-width="1.7"/>
            <rect class="${active ? 's21-mem-cell' : ''}" style="--mc:${lf.c1}" x="${lf.cx}" y="118" width="52" height="30" fill="#FFFFFF" stroke="${stroke}" stroke-width="1.7"/>
            <text x="${lf.cx - 26}" y="138" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${lf.a}</text>
            <text x="${lf.cx + 26}" y="138" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${lf.b}</text>
            <text x="${lf.cx}" y="166" text-anchor="middle" fill="#1E3A8A" font-size="11.5" font-weight="600" font-family="'IBM Plex Mono', monospace">children = []</text>
          </g>`,
        )
        .join('')}
    </g>
  </svg>`;
}

function buildS21SearchStackSvg(active: boolean, animate: boolean): string {
  const op = active ? 1 : 0.35;
  const hi = '#004AAD';
  const cobalt = '#5284FF';
  const dimStroke = '#60A5FA';
  const stg = (i: number) => (animate ? `class="s21-stagger is-anim" style="--st:${i}"` : '');
  const flowCls = active ? 'class="s21-ref-flow"' : '';
  return `
  <svg class="s21-canva-svg" viewBox="0 0 650 206" role="img" aria-label="Bộ nhớ phụ khi tìm kiếm đệ quy">
    <defs>
      <marker id="s21-ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#004AAD"/>
      </marker>
      <marker id="s21-ad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#60A5FA"/>
      </marker>
      <path id="s21-search-route" d="M 191 40 L 285 114 L 245 178" />
    </defs>
    <g opacity="${op}">
      <line x1="168" y1="54" x2="108" y2="96" stroke="${dimStroke}" stroke-width="1.8" marker-end="url(#s21-ad)"/>
      <line class="${animate ? 's21-edge-draw is-anim' : ''}" style="--ed:0.08s" pathLength="1" x1="214" y1="54" x2="278" y2="94" stroke="${hi}" stroke-width="3.2" marker-end="url(#s21-ab)"/>
      <line x1="86" y1="128" x2="54" y2="162" stroke="${dimStroke}" stroke-width="1.6" marker-end="url(#s21-ad)"/>
      <line x1="118" y1="128" x2="148" y2="162" stroke="${dimStroke}" stroke-width="1.6" marker-end="url(#s21-ad)"/>
      <line class="${animate ? 's21-edge-draw is-anim' : ''}" style="--ed:0.24s" pathLength="1" x1="274" y1="128" x2="250" y2="160" stroke="${hi}" stroke-width="3.2" marker-end="url(#s21-ab)"/>
      <line x1="312" y1="128" x2="344" y2="162" stroke="${dimStroke}" stroke-width="1.6" marker-end="url(#s21-ad)"/>

      <!-- Root [40] -->
      <polygon points="154,24 162,17 236,17 228,24" fill="${cobalt}" stroke="${hi}" stroke-width="1.4"/>
      <polygon points="228,24 236,17 236,49 228,56" fill="#2563EB" stroke="${hi}" stroke-width="1.4"/>
      <rect x="154" y="24" width="74" height="32" fill="#FFFFFF" stroke="${hi}" stroke-width="1.8"/>
      <text x="191" y="45" text-anchor="middle" fill="#0F1D3A" font-size="16" font-weight="800" font-family="'IBM Plex Mono', monospace">40</text>

      <!-- Internal [20] -->
      <polygon points="62,98 68,92 140,92 134,98" fill="#BFDBFE" stroke="${dimStroke}" stroke-width="1.3"/>
      <polygon points="134,98 140,92 140,122 134,128" fill="#93C5FD" stroke="${dimStroke}" stroke-width="1.3"/>
      <rect x="62" y="98" width="72" height="30" fill="#EEF7FF" stroke="${dimStroke}" stroke-width="1.6"/>
      <text x="98" y="118" text-anchor="middle" fill="#0F1D3A" font-size="15" font-weight="700" font-family="'IBM Plex Mono', monospace">20</text>

      <!-- Internal [60] -->
      <polygon points="248,98 256,91 330,91 322,98" fill="${cobalt}" stroke="${hi}" stroke-width="1.5"/>
      <polygon points="322,98 330,91 330,123 322,130" fill="#1D4ED8" stroke="${hi}" stroke-width="1.5"/>
      <rect x="248" y="98" width="74" height="32" fill="#FFFFFF" stroke="${hi}" stroke-width="2.2"/>
      <text x="285" y="119" text-anchor="middle" fill="#0F1D3A" font-size="16" font-weight="800" font-family="'IBM Plex Mono', monospace">60</text>

      <!-- 4 Leaves -->
      <rect x="14" y="164" width="74" height="28" fill="#EEF7FF" stroke="${dimStroke}" stroke-width="1.5"/>
      <text x="51" y="183" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="700" font-family="'IBM Plex Mono', monospace">5 | 10</text>

      <rect x="106" y="164" width="78" height="28" fill="#EEF7FF" stroke="${dimStroke}" stroke-width="1.5"/>
      <text x="145" y="183" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="700" font-family="'IBM Plex Mono', monospace">25 | 30</text>

      <polygon points="204,164 211,158 293,158 286,164" fill="#4ADE80" stroke="#16A34A" stroke-width="1.5"/>
      <polygon points="286,164 293,158 293,186 286,192" fill="#16A34A" stroke="#16A34A" stroke-width="1.5"/>
      <rect x="204" y="164" width="82" height="28" fill="#FFFFFF" stroke="#16A34A" stroke-width="2.4"/>
      <text x="245" y="183" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">45 | <tspan fill="#15803D">50</tspan></text>

      <rect x="308" y="164" width="78" height="28" fill="#EEF7FF" stroke="${dimStroke}" stroke-width="1.5"/>
      <text x="347" y="183" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="700" font-family="'IBM Plex Mono', monospace">65 | 70</text>

      <!-- Call Stack Container -->
      <text x="536" y="16" text-anchor="middle" fill="#0F1D3A" font-size="13" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">Call Stack · h + 1 = 3 khung</text>
      <rect x="434" y="24" width="204" height="158" rx="4" fill="rgba(255,255,255,0.68)" stroke="#004AAD" stroke-width="1.8"/>
      <text x="534" y="200" text-anchor="middle" fill="#0F1D3A" font-size="11" font-weight="700" font-family="'IBM Plex Mono', monospace">3 × O(1) con trỏ · không copy cây</text>

      <!-- 3 Stacked Call Frames with synchronized live push pulse -->
      ${[
        { y: 38, txt: '3. search([45, 50])', ord: 2 },
        { y: 88, txt: '2. search([60])', ord: 1 },
        { y: 138, txt: '1. search(root)', ord: 0 },
      ]
        .map(
          (f) => `
          <g ${stg(f.ord)}>
            <polygon points="448,${f.y} 454,${f.y - 5} 628,${f.y - 5} 622,${f.y}" fill="${cobalt}" stroke="${hi}" stroke-width="1.2"/>
            <polygon points="622,${f.y} 628,${f.y - 5} 628,${f.y + 27} 622,${f.y + 32}" fill="#2563EB" stroke="${hi}" stroke-width="1.2"/>
            <rect class="${active ? 's21-stack-pulse' : ''}" style="--sp:${f.ord}" x="448" y="${f.y}" width="174" height="32" fill="#FFFFFF" stroke="${hi}" stroke-width="1.6"/>
            <text x="535" y="${f.y + 21}" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${f.txt}</text>
          </g>`,
        )
        .join('')}

      <!-- Animated pointer links: stack frame -> node in tree -->
      <path ${flowCls} d="M 444 154 L 404 154 L 404 38 L 238 38" fill="none" stroke="${hi}" stroke-width="1.7" marker-end="url(#s21-ab)"/>
      <path ${flowCls} d="M 444 104 L 332 104" fill="none" stroke="${hi}" stroke-width="1.7" marker-end="url(#s21-ab)"/>
      <path ${flowCls} d="M 444 54 L 408 54 L 408 146 L 296 146 L 288 156" fill="none" stroke="#16A34A" stroke-width="1.8" marker-end="url(#s21-ab)"/>
      ${active ? `
      <circle r="5" fill="#FEF08A" stroke="#004AAD" stroke-width="1.8" class="s21-search-bead">
        <animateMotion dur="2.7s" repeatCount="indefinite"><mpath href="#s21-search-route"/></animateMotion>
      </circle>` : ''}
    </g>
  </svg>`;
}

function buildS21TempBufSvg(active: boolean, animate: boolean): string {
  const op = active ? 1 : 0.35;
  const hi = '#004AAD';
  const cobalt = '#5284FF';
  const stg = (i: number) => (animate ? `class="s21-stagger is-anim" style="--st:${i}"` : '');
  return `
  <svg class="s21-canva-svg" viewBox="0 0 470 218" role="img" aria-label="Bộ nhớ phụ khi chèn và xóa">
    <defs>
      <marker id="s21-ac" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#004AAD"/>
      </marker>
    </defs>
    <g opacity="${op}">
      <!-- Left: Recursion Stack O(h+1) -->
      <g ${stg(0)}>
        <text x="80" y="18" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">Ngăn xếp đệ quy</text>
        ${[30, 56, 102]
          .map(
            (y, idx) => `
            <g>
              <polygon points="18,${y} 23,${y - 4} 145,${y - 4} 140,${y}" fill="${cobalt}" stroke="${hi}" stroke-width="1.1"/>
              <polygon points="140,${y} 145,${y - 4} 145,${y + 18} 140,${y + 22}" fill="#2563EB" stroke="${hi}" stroke-width="1.1"/>
              <rect class="${active ? 's21-unwind-box' : ''}" style="--uw:${2 - idx}" x="18" y="${y}" width="122" height="22" fill="#FFFFFF" stroke="${hi}" stroke-width="1.5"/>
              <text x="79" y="${y + 15}" text-anchor="middle" fill="#0F1D3A" font-size="12" font-weight="700" font-family="'IBM Plex Mono', monospace">node, key, i</text>
            </g>`,
          )
          .join('')}
        <text x="79" y="95" text-anchor="middle" fill="#0F1D3A" font-size="18" font-weight="800">⋮</text>
        <text x="79" y="144" text-anchor="middle" fill="#004AAD" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">O(h + 1)</text>
      </g>

      <text ${stg(1)} x="176" y="88" text-anchor="middle" fill="#0F1D3A" font-size="28" font-weight="800">+</text>

      <!-- Right: Reusable O(M) temp buffer -->
      <g ${stg(1)}>
        <text x="348" y="18" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">Vùng tạm tái sử dụng từng mức</text>
        ${active ? `
          <rect x="262" y="24" width="174" height="16" rx="2" fill="#FEF08A" stroke="#CA8A04" stroke-width="1"/>
          <text x="349" y="35.5" text-anchor="middle" fill="#854D0E" font-size="9.5" font-weight="800" font-family="'IBM Plex Mono', monospace">TÁI SỬ DỤNG · KHÔNG NHÂN h</text>
        ` : ''}
        <text x="242" y="68" text-anchor="end" fill="#0F1D3A" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">keys</text>
        <text x="242" y="108" text-anchor="end" fill="#0F1D3A" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">children</text>

        ${[
          { y: 50, vals: ['k₀', 'k₁', '⋯', 'kₜ'] },
          { y: 90, vals: ['c₀', 'c₁', '⋯', 'cₜ'] },
        ]
          .map(
            (row, rIdx) => `
            <g>
              <polygon points="250,${row.y} 256,${row.y - 5} 454,${row.y - 5} 448,${row.y}" fill="${cobalt}" stroke="${hi}" stroke-width="1.2"/>
              <polygon points="448,${row.y} 454,${row.y - 5} 454,${row.y + 21} 448,${row.y + 26}" fill="#2563EB" stroke="${hi}" stroke-width="1.2"/>
              ${[0, 1, 2, 3]
                .map(
                  (ci) => `
                <rect class="${active ? 's21-buf-cell' : ''}" style="--bc:${ci + rIdx}" x="${250 + ci * 49.5}" y="${row.y}" width="49.5" height="26" fill="#FFFFFF" stroke="${hi}" stroke-width="1.4"/>
                <text x="${275 + ci * 49.5}" y="${row.y + 18}" text-anchor="middle" fill="#0F1D3A" font-size="13" font-weight="700" font-family="'IBM Plex Mono', monospace">${row.vals[ci]}</text>
              `,
                )
                .join('')}
            </g>`,
          )
          .join('')}
        <text x="348" y="144" text-anchor="middle" fill="#004AAD" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">O(M) (giải phóng sau mỗi mức)</text>
      </g>

      <!-- Bottom live unwind flow -->
      <g ${stg(2)}>
        <rect class="${active ? 's21-unwind-box' : ''}" style="--uw:0" x="42" y="164" width="84" height="26" rx="3" fill="#FFFFFF" stroke="${hi}" stroke-width="1.8"/>
        <text x="84" y="182" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">Mức h (lá)</text>
        <line x1="126" y1="177" x2="152" y2="177" stroke="${hi}" stroke-width="1.8" marker-end="url(#s21-ac)"/>
      </g>

      <g ${stg(3)}>
        <rect class="${active ? 's21-unwind-box' : ''}" style="--uw:1" x="158" y="164" width="96" height="26" rx="3" fill="#EEF7FF" stroke="${cobalt}" stroke-width="1.6"/>
        <text x="206" y="182" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">Mức h − 1</text>
        <line x1="254" y1="177" x2="278" y2="177" stroke="${hi}" stroke-width="1.8" marker-end="url(#s21-ac)"/>
      </g>

      <g ${stg(4)}>
        <text x="296" y="182" text-anchor="middle" fill="#0F1D3A" font-size="18" font-weight="800">⋯</text>
        <line x1="312" y1="177" x2="336" y2="177" stroke="${hi}" stroke-width="1.8" marker-end="url(#s21-ac)"/>
        <rect class="${active ? 's21-unwind-box' : ''}" style="--uw:2" x="342" y="164" width="86" height="26" rx="3" fill="#EEF7FF" stroke="${cobalt}" stroke-width="1.6"/>
        <text x="385" y="182" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">Mức 0 (gốc)</text>
      </g>

      <text x="235" y="212" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">Mỗi mức quay lui dùng xong giải phóng ngay → chỉ cần O(M).</text>
    </g>
  </svg>`;
}

const slide21: SlideDef = {
  number: 22,
  title: 'Bộ nhớ lưu cây và bộ nhớ phụ',
  chapter: '4. Độ phức tạp thời gian và không gian',
  theme: 'blue',
  stepCount: 3,
  leadIn: '“Một khung gọi trỏ đến cây con đã có sẵn. Nó không chứa bản sao của toàn bộ cây con đó.”',
  fullScript:
    'Ta tách riêng phần bộ nhớ lưu cây và bộ nhớ phụ khi chạy thao tác. Lưu cây gồm N khóa trong K nút; mỗi nút có ít nhất 1 khóa (cây không rỗng) nên K ≤ N, cùng K − 1 tham chiếu con và O(K) bộ nhớ quản lý — tổng Θ(N). Với tìm kiếm đệ quy, mỗi mức chỉ đi xuống một nút con, xếp tối đa h + 1 khung gọi, mỗi khung chỉ giữ tham chiếu và vài biến cục bộ O(1), tổng phụ O(h + 1). Với chèn và xóa, ngoài ngăn xếp O(h + 1), khi quay lui tách hoặc gộp từng mức cần thêm vùng danh sách tạm O(M) được giải phóng sau mỗi mức — tổng bộ nhớ phụ là O(h + M + 1).',
  fullView: {
    summary: 'Phân tách bộ nhớ lưu cây Θ(N) và bộ nhớ phụ: Search O(h + 1), Insert/Delete O(h + M + 1) kèm mô phỏng chuyển động con trỏ, ngăn xếp và vùng tạm tái sử dụng.',
    sections: [
      {
        heading: 'Bốn kết luận không gian',
        bodyHtml:
          '<ul>' +
          '<li><strong>Lưu cây — ' + texInline('\\Theta(N)') + ':</strong> ' + texInline('N') + ' khóa lưu 1 lần; ' + texInline('K') + ' nút cần ' + texInline('K-1') + ' tham chiếu con và ' + texInline('O(K)') + ' quản lý; vì ' + texInline('K \\le N') + ' nên tổng ' + texInline('\\Theta(N)') + '.</li>' +
          '<li><strong>Tìm kiếm đệ quy — ' + texInline('O(h + 1)') + ':</strong> tối đa ' + texInline('h+1') + ' khung gọi ' + texInline('O(1)') + ' (chỉ giữ tham chiếu, không sao chép cây con).</li>' +
          '<li><strong>Chèn — ' + texInline('O(h + M + 1)') + ':</strong> ngăn xếp ' + texInline('O(h+1)') + ' + vùng tạm ' + texInline('O(M)') + ' khi tách nút.</li>' +
          '<li><strong>Xóa — ' + texInline('O(h + M + 1)') + ':</strong> ngăn xếp ' + texInline('O(h+1)') + ' + vùng tạm ' + texInline('O(M)') + ' khi ghép danh sách.</li>' +
          '</ul>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame s21-canva-frame">
        <header class="s21-canva-head s21-head-split">
          <h1 class="s21-canva-title">Độ phức tạp <span>không gian</span></h1>
          <div class="s21-mem-meter" data-role="mem-meter">
            <span class="mm-seg mm-tree" data-seg="1">Lưu cây · Θ(N)</span>
            <span class="mm-seg mm-stack" data-seg="2">Stack · O(h+1)</span>
            <span class="mm-seg mm-buf" data-seg="3">Vùng tạm · O(M)</span>
          </div>
        </header>

        <div class="s21-canva-grid">
          <div class="s21-panel" data-zone="tree">
            <div class="s21-panel__head"><span>1. Bộ nhớ lưu cây</span><strong>Θ(N)</strong></div>
            <div class="s21-svg-box" data-role="tree-store"></div>
            <div class="s21-block-cap">N khóa, K − 1 tham chiếu con, K ≤ N ⇒ <strong>Θ(N)</strong></div>
          </div>

          <div class="s21-panel" data-zone="stack">
            <div class="s21-panel__head"><span>2. Bộ nhớ phụ khi tìm kiếm đệ quy</span><strong>O(h + 1)</strong></div>
            <div class="s21-svg-box s21-svg-box--tall" data-role="tree-stack"></div>
            <div class="s21-block-cap">Tối đa h + 1 khung gọi, mỗi khung chỉ giữ tham chiếu O(1), không sao chép cây con.</div>
          </div>

          <div class="s21-panel" data-zone="temp">
            <div class="s21-panel__head"><span>3. Bộ nhớ phụ khi chèn và xóa</span><strong>O(h + M + 1)</strong></div>
            <div class="s21-svg-box" data-role="tree-temp"></div>
          </div>

          <div class="s21-summary-card" data-role="summary-card">
            <div class="s21-sum-head">TỔNG KẾT ĐỘ PHỨC TẠP KHÔNG GIAN</div>
            <div class="s21-sum-rows">
              <div class="s21-sum-row" data-sum="1">
                <span class="s21-sum-badge">Θ(N)</span>
                <div><strong>Lưu cây:</strong> N khóa lưu 1 lần; K node cần K − 1 tham chiếu con và O(K) quản lý (vì K ≤ N).</div>
              </div>
              <div class="s21-sum-row" data-sum="2">
                <span class="s21-sum-badge">O(h + 1)</span>
                <div><strong>Tìm kiếm đệ quy:</strong> Mỗi mức đi xuống 1 nút con → tối đa h + 1 khung gọi O(1) trên Call Stack.</div>
              </div>
              <div class="s21-sum-row" data-sum="3">
                <span class="s21-sum-badge s21-sum-badge--gold">O(h + M + 1)</span>
                <div><strong>Chèn &amp; Xóa:</strong> Ngăn xếp O(h + 1) cộng vùng tạm O(M) khi tách/ghép, giải phóng và tái sử dụng sau từng mức.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },
  renderStep(step, prev, ctx) {
    const tStore = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree-store"]')!;
    const tStack = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree-stack"]')!;
    const tTemp = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree-temp"]')!;
    const zTree = ctx.slideEl.querySelector<HTMLElement>('[data-zone="tree"]')!;
    const zStack = ctx.slideEl.querySelector<HTMLElement>('[data-zone="stack"]')!;
    const zTemp = ctx.slideEl.querySelector<HTMLElement>('[data-zone="temp"]')!;
    const lines = ctx.slideEl.querySelectorAll<HTMLElement>('[data-sum]');
    const segs = ctx.slideEl.querySelectorAll<HTMLElement>('[data-seg]');
    const rm = ctx.getReducedMotion();
    const canAnim = !rm && prev !== null;
    const prevStep = prev ?? 99;

    tStore.innerHTML = buildS21StoreSvg(step >= 1, canAnim && step >= 1 && prevStep < 1);
    tStack.innerHTML = buildS21SearchStackSvg(step >= 2, canAnim && step >= 2 && prevStep < 2);
    tTemp.innerHTML = buildS21TempBufSvg(step >= 3, canAnim && step >= 3 && prevStep < 3);

    zTree.classList.toggle('is-dim-block', step === 0);
    zStack.classList.toggle('is-dim-block', step < 2);
    zTemp.classList.toggle('is-dim-block', step < 3);

    lines.forEach((p) => {
      const n = Number(p.dataset.sum);
      p.classList.toggle('is-dim-line', step < n);
      p.classList.toggle('is-hl-line', step === n);
    });

    segs.forEach((s) => {
      const n = Number(s.dataset.seg);
      s.classList.toggle('is-on', step >= n);
      s.classList.toggle('is-cur', step === n);
    });
  },
};

export const PART4_SLIDES: SlideDef[] = [slide17, slide18, slide19, slide20, slide21];
