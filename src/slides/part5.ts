import type { SlideDef, TreeSceneSpec } from '../types';
import { renderTreeScene, cancelTreeAnimations } from '../svg/treeRenderer';
import { xfsBlockRowHtml } from '../svg/illustrations';
import { soundFx } from '../soundEffects';
import { mountThankYouCanvas, type ThankYouController } from './thankYouVideo';

const XFS_REFS = [
  { label: 'Linux Kernel · XFS Filesystem Structure (PDF)', url: 'https://www.kernel.org/pub/linux/utils/fs/xfs/docs/xfs_filesystem_structure.pdf' },
  { label: 'Oracle Linux Blog · Extent Allocation in XFS', url: 'https://blogs.oracle.com/linux/extent-allocation-in-xfs' },
];

// ============================================================================
// SLIDE 22 — B+ tree và truy vấn khoảng [22, 66]
// ============================================================================
const BPLUS_RECORDS: Record<number, { name: string; leafId: string }> = {
  11: { name: 'Bảo', leafId: 'bp-l0' },
  22: { name: 'An', leafId: 'bp-l1' },
  33: { name: 'Chi', leafId: 'bp-l2' },
  44: { name: 'Lan', leafId: 'bp-l2' },
  55: { name: 'Duy', leafId: 'bp-l3' },
  66: { name: 'Hà', leafId: 'bp-l4' },
  77: { name: 'Mai', leafId: 'bp-l5' },
};

const slide22: SlideDef = {
  number: 23,
  title: 'B+ tree và truy vấn khoảng [22, 66]',
  chapter: '5. Các biến thể và ứng dụng',
  theme: 'white',
  stepCount: 3,
  leadIn: '“Đường dọc đưa mình đến điểm bắt đầu. Từ đó, mình còn cần gốc bao nhiêu lần để đọc hết khoảng này?”',
  fullScript:
    'Trong thực tế, B-tree thường được nâng cấp thành hai biến thể mạnh mẽ hơn, đầu tiên là B+ Tree. B+ Tree đẩy toàn bộ dữ liệu bản ghi xuống nằm ở các nút lá và nối các lá thành danh sách liên kết tuần tự; còn các nút trong chỉ lưu khóa phân cách để dẫn đường. Với truy vấn khoảng đóng [22, 66]: ta đi từ gốc [55] qua nút trong [22 | 33] xuống lá chứa 22 đúng một lần (gặp 22 ở nút trong vẫn phải đi tiếp xuống lá để lấy bản ghi), rồi trượt ngang theo liên kết lá lấy 22–An, 33–Chi, 44–Lan, 55–Duy, 66–Hà và dừng trước 77–Mai mà không cần quay ngược lên gốc. Rất lý tưởng cho lọc khoảng giá và tra cứu theo thời gian.',
  fullView: {
    summary: 'Cấu trúc B+ Tree (nút trong dẫn đường, lá giữ bản ghi và nối liên kết ngang) và minh họa truy vấn khoảng [22, 66].',
    sections: [
      {
        heading: 'Hai đặc điểm cốt lõi của B+ Tree',
        bodyHtml:
          '<ul>' +
          '<li><strong>Truy xuất bản ghi:</strong> Đi từ gốc xuống lá theo khóa phân cách; khóa ở nút trong chỉ dẫn đường, chưa phải bản ghi cần lấy.</li>' +
          '<li><strong>Duyệt theo khoảng:</strong> Tìm lá chứa khóa đầu tiên (22), rồi đi theo liên kết ngang giữa các lá qua biên cây con đến hết khoảng (66) mà không phải quay lại gốc.</li>' +
          '</ul>',
      },
      {
        heading: 'Dữ liệu mẫu tại lá',
        bodyHtml: '<p><code>11–Bảo · 22–An · 33–Chi · 44–Lan · 55–Duy · 66–Hà · 77–Mai</code>. Một số khóa (22, 33, 55, 66, 77) xuất hiện ở cả nút trong và lá.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><span>B+</span> Tree</h1>
          <p class="slide-lead">Dữ liệu ở lá. Node trong giữ khóa phân cách để dẫn đường.</p>
        </header>

        <div class="s22-grid">
          <div class="s22-left">
            <div class="s22-tree" data-role="tree"></div>
            <div class="s22-result-strip" data-role="results">
              <span class="res-label">Kết quả khoảng [22, 66]:</span>
              ${[22, 33, 44, 55, 66]
                .map(
                  (k) =>
                    `<button type="button" class="rec-pill" data-rec-key="${k}"><strong>${k}</strong> – ${BPLUS_RECORDS[k].name}</button>`,
                )
                .join('')}
            </div>
          </div>

          <aside class="s22-right">
            <div class="canva-card">
              <h3>Truy xuất bản ghi</h3>
              <p>Đi từ gốc xuống lá theo khóa phân cách. Khóa ở nút trong <strong>chỉ dẫn đường</strong>, chưa phải bản ghi.</p>
            </div>
            <div class="canva-card">
              <h3>Duyệt theo khoảng</h3>
              <p>Tìm lá đầu tiên rồi đi theo <strong>liên kết ngang giữa các lá</strong>; đi qua biên hai cây con mà không quay về gốc.</p>
            </div>
            <div class="s22-compare-box" data-role="s22-cmp">
              <div class="s22-cmp-row"><span>B-tree gốc</span><strong class="cmp-bad">Quay lên cha 5 lần</strong></div>
              <div class="s22-cmp-row"><span>B+ Tree</span><strong class="cmp-ok">1 xuống + 3 ngang</strong></div>
            </div>
            <div class="s22-legend">
              <span class="lg-chip lg-guide">■ Khóa dẫn đường</span>
              <span class="lg-chip lg-rec">■ Bản ghi ở lá</span>
            </div>
          </aside>
        </div>

        <div class="s22-footer">
          Phù hợp với <strong>lọc khoảng giá</strong> và <strong>tra cứu theo thời gian</strong>. Một số khóa xuất hiện ở cả nút trong và lá (nhấn vào bản ghi kết quả để rọi lá tương ứng).
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-rec-key]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = Number(btn.dataset.recKey);
        ctx.slideEl.querySelectorAll('.rec-pill').forEach((p) => p.classList.toggle('is-selected', p === btn));
        renderSlide22Tree(ctx.slideEl, 3, key, ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, _prev, ctx) {
    const resStrip = ctx.slideEl.querySelector<HTMLElement>('[data-role="results"]')!;
    const cmpBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="s22-cmp"]')!;
    resStrip.classList.toggle('is-revealed', step >= 2);
    cmpBox.classList.toggle('is-lit', step >= 2);
    ctx.slideEl.querySelectorAll<HTMLElement>('.rec-pill').forEach((p) => p.classList.remove('is-selected'));
    renderSlide22Tree(ctx.slideEl, step, null, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

function renderSlide22Tree(slideEl: HTMLElement, step: number, focusKey: number | null, reducedMotion: boolean): void {
  const treeBox = slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
  const inRange = (k: number) => step >= 2 && k >= 22 && k <= 66;
  const leafTone = (k: number) => {
    if (focusKey === k) return 'active';
    if (inRange(k)) return 'success';
    if (step === 1 && k === 22) return 'active';
    if (step === 3 && k === 77) return 'error';
    return 'record';
  };

  const scene: TreeSceneSpec = {
    viewBox: [0, 0, 820, 325],
    nodes: [
      {
        id: 'bp-r',
        x: 410,
        y: 44,
        cellW: 58,
        cellH: 38,
        state: step === 1 ? 'active' : 'normal',
        keys: [{ id: 'g55', label: '55', tone: 'guide' }],
      },
      {
        id: 'bp-i0',
        x: 225,
        y: 136,
        cellW: 54,
        cellH: 38,
        state: step === 1 ? 'active' : 'normal',
        tag: step === 1 ? 'Gặp 22 ở nút trong → đi tiếp tới bản ghi!' : undefined,
        tagPos: 'left',
        tagTone: 'cobalt',
        keys: [
          { id: 'g22', label: '22', tone: step === 1 ? 'active' : 'guide' },
          { id: 'g33', label: '33', tone: 'guide' },
        ],
      },
      {
        id: 'bp-i1',
        x: 615,
        y: 136,
        cellW: 54,
        cellH: 38,
        keys: [
          { id: 'g66', label: '66', tone: 'guide' },
          { id: 'g77', label: '77', tone: 'guide' },
        ],
      },
      {
        id: 'bp-l0',
        x: 66,
        y: 248,
        cellW: 66,
        cellH: 48,
        state: step >= 2 ? 'muted' : 'normal',
        keys: [{ id: 'r11', label: '11', sublabel: 'Bảo', tone: step >= 2 ? 'muted' : 'record' }],
      },
      {
        id: 'bp-l1',
        x: 184,
        y: 248,
        cellW: 66,
        cellH: 48,
        state: focusKey === 22 ? 'active' : step >= 1 ? 'success' : 'normal',
        keys: [{ id: 'r22', label: '22', sublabel: 'An', tone: leafTone(22) }],
      },
      {
        id: 'bp-l2',
        x: 344,
        y: 248,
        cellW: 66,
        cellH: 48,
        state: focusKey === 33 || focusKey === 44 ? 'active' : step >= 2 ? 'success' : 'normal',
        tag: step === 2 ? '33 → 44 cùng lá' : undefined,
        tagPos: 'bottom',
        tagTone: 'success',
        keys: [
          { id: 'r33', label: '33', sublabel: 'Chi', tone: leafTone(33) },
          { id: 'r44', label: '44', sublabel: 'Lan', tone: leafTone(44) },
        ],
      },
      {
        id: 'bp-l3',
        x: 500,
        y: 248,
        cellW: 66,
        cellH: 48,
        state: focusKey === 55 ? 'active' : step >= 2 ? 'success' : 'normal',
        tag: step >= 2 ? 'Qua biên cây con!' : undefined,
        tagPos: 'bottom',
        tagTone: 'cobalt',
        keys: [{ id: 'r55', label: '55', sublabel: 'Duy', tone: leafTone(55) }],
      },
      {
        id: 'bp-l4',
        x: 622,
        y: 248,
        cellW: 66,
        cellH: 48,
        state: focusKey === 66 ? 'active' : step >= 2 ? 'success' : 'normal',
        keys: [{ id: 'r66', label: '66', sublabel: 'Hà', tone: leafTone(66) }],
      },
      {
        id: 'bp-l5',
        x: 744,
        y: 248,
        cellW: 66,
        cellH: 48,
        state: step === 3 ? 'underflow' : 'normal',
        tag: step === 3 ? 'Dừng (< 77)' : undefined,
        tagPos: 'bottom',
        tagTone: 'error',
        keys: [{ id: 'r77', label: '77', sublabel: 'Mai', tone: leafTone(77) }],
      },
    ],
    edges: [
      { id: 'bpe0', fromNode: 'bp-r', portIndex: 0, toNode: 'bp-i0', state: step >= 1 ? 'active' : 'normal', arrow: step >= 1 },
      { id: 'bpe1', fromNode: 'bp-r', portIndex: 1, toNode: 'bp-i1', state: step >= 1 ? 'muted' : 'normal' },
      { id: 'bpe2', fromNode: 'bp-i0', portIndex: 0, toNode: 'bp-l0', state: step >= 1 ? 'muted' : 'normal' },
      { id: 'bpe3', fromNode: 'bp-i0', portIndex: 1, toNode: 'bp-l1', state: step >= 1 ? 'active' : 'normal', arrow: step >= 1 },
      { id: 'bpe4', fromNode: 'bp-i0', portIndex: 2, toNode: 'bp-l2' },
      { id: 'bpe5', fromNode: 'bp-i1', portIndex: 0, toNode: 'bp-l3' },
      { id: 'bpe6', fromNode: 'bp-i1', portIndex: 1, toNode: 'bp-l4' },
      { id: 'bpe7', fromNode: 'bp-i1', portIndex: 2, toNode: 'bp-l5' },
    ],
    leafLinks: [
      { id: 'll0', fromNode: 'bp-l0', toNode: 'bp-l1', active: false },
      { id: 'll1', fromNode: 'bp-l1', toNode: 'bp-l2', active: step >= 2 },
      { id: 'll2', fromNode: 'bp-l2', toNode: 'bp-l3', active: step >= 2 },
      { id: 'll3', fromNode: 'bp-l3', toNode: 'bp-l4', active: step >= 2 },
      { id: 'll4', fromNode: 'bp-l4', toNode: 'bp-l5', active: false },
    ],
  };

  renderTreeScene(treeBox, scene, { reducedMotion });
}

// ============================================================================
// SLIDE 23 — Vì sao 25 xuất hiện hai lần? (B+ Copy-up)
// ============================================================================
const slide23: SlideDef = {
  number: 24,
  title: 'Vì sao 25 xuất hiện hai lần?',
  chapter: '5. Các biến thể và ứng dụng',
  theme: 'blue',
  stepCount: 3,
  leadIn: '“Hãy theo dõi thẻ dữ liệu trong lúc tách. Khóa xuất hiện hai lần, nhưng có bao nhiêu bản ghi 25?”',
  fullScript:
    'Slide này giải thích cơ chế copy-up khi tách lá của B+ Tree. Với ví dụ M = 4 (tối đa 4 con/nút trong, sức chứa 3 mục/lá): gốc [40], hai lá [10 | 20 | 30] → [40 | 50 | 60]. Khi chèn thêm 25 kèm thẻ bản ghi vào lá trái, lá tràn thành [10 | 20 | 25 | 30]. Ta tách lá thành [10 | 20] và [25 | 30], nối lại liên kết ngang ba lá — thẻ bản ghi 25 đi cùng 25 sang lá mới. Khác với B-tree đẩy hẳn khóa lên cha, ở B+ Tree ta chỉ sao chép (copy-up) giá trị khóa 25 lên nút cha [25 | 40] để dẫn đường, còn bản ghi 25 duy nhất vẫn giữ nguyên ở lá.',
  fullView: {
    summary: 'Giải thích cơ chế Copy-up khi tách lá trên B+ Tree (chèn 25 vào cây M = 4, sức chứa lá = 3).',
    sections: [
      {
        heading: 'Phân biệt hai lần xuất hiện của khóa 25',
        bodyHtml:
          '<ul>' +
          '<li><strong>25 ở nút cha <code>[25 | 40]</code>:</strong> chỉ là bản sao giá trị khóa để dẫn đường sang nhánh giữa.</li>' +
          '<li><strong>25 ở nút lá <code>[25 | 30]</code>:</strong> gắn với <strong>bản ghi 25 duy nhất</strong>.</li>' +
          '</ul>' +
          '<p><em>Lưu ý:</em> Tách lá dùng <strong>copy-up</strong>; đừng nhầm với đẩy hẳn khóa giữa (push-up) khi tách nút trong.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><em class="hl-cobalt">B+ Tree:</em> <span>vì sao khóa 25</span> xuất hiện hai lần?</h1>
          <p class="slide-lead">Tách lá: sao chép khóa phân cách lên cha, bản ghi vẫn được giữ ở lá.</p>
        </header>

        <div class="s23-grid">
          <div class="s23-stage" data-role="tree"></div>
          <aside class="s23-side">
            <div class="canva-card s23-role-box" data-role="role-box">
              <h3>Kiểm tra hai ô <code>25</code></h3>
              <p>Ở nhịp cuối, <strong>nhấn trực tiếp vào ô 25 ở cha hoặc 25 ở lá</strong> để xem chức năng riêng của từng ô.</p>
              <div class="role-badge-out" data-role="role-out">Số bản ghi 25 trong toàn cây: <strong>đúng 1 bản ghi</strong></div>
            </div>
            <div class="canva-card">
              <h3>Tóm tắt TRƯỚC → SAU</h3>
              <ul class="compact-list">
                <li><strong>TRƯỚC:</strong> lá trái đầy <code>[10, 20, 30]</code> (3/3).</li>
                <li>Thêm <code>25</code> → tràn <code>[10, 20, 25, 30]</code>.</li>
                <li><strong>SAU:</strong> tách <code>[10, 20] → [25, 30] → [40, 50, 60]</code>; sao chép khóa <code>25</code> lên cha <code>[25 | 40]</code>.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    `;

    ctx.slideEl.addEventListener('click', (ev) => {
      const target = (ev.target as HTMLElement).closest<HTMLElement>('[data-role25]');
      if (!target) return;
      ev.stopPropagation();
      const out = ctx.slideEl.querySelector<HTMLElement>('[data-role="role-out"]')!;
      if (target.dataset.role25 === 'guide') {
        out.innerHTML = '<strong>25 ở nút cha:</strong> Khóa dẫn đường (chỉ điều hướng sang nhánh <code>≥ 25</code>). Không chứa bản ghi!';
      } else {
        out.innerHTML = '<strong>25 ở nút lá:</strong> Gắn trực tiếp với <strong>bản ghi 25 duy nhất</strong> trong toàn cây!';
      }
    });
  },
  renderStep(step, _prev, ctx) {
    const treeBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;

    const scene: TreeSceneSpec =
      step === 0
        ? {
            viewBox: [0, 0, 740, 315],
            nodes: [
              {
                id: 'cu-in25',
                x: 234,
                y: 80,
                cellW: 62,
                cellH: 46,
                state: 'active',
                tag: 'Chèn 25 + bản ghi',
                tagPos: 'left',
                tagTone: 'warn',
                keys: [{ id: 'cu-25-leaf', label: '25', sublabel: 'bản ghi', tone: 'active' }],
              },
              { id: 'cu-r', x: 430, y: 58, cellW: 62, cellH: 42, keys: [{ id: 'cu-40g', label: '40', tone: 'guide' }] },
              {
                id: 'cu-l0',
                x: 205,
                y: 214,
                cellW: 58,
                cellH: 46,
                tag: 'TRƯỚC: lá trái đã đầy (3/3)',
                tagPos: 'bottom',
                tagTone: 'warn',
                keys: [
                  { id: 'cu-10', label: '10', tone: 'record' },
                  { id: 'cu-20', label: '20', tone: 'record' },
                  { id: 'cu-30', label: '30', tone: 'record' },
                ],
              },
              {
                id: 'cu-l2',
                x: 545,
                y: 214,
                cellW: 58,
                cellH: 46,
                recordNote: 'bản ghi 40, 50, 60',
                keys: [
                  { id: 'cu-40l', label: '40', tone: 'record' },
                  { id: 'cu-50', label: '50', tone: 'record' },
                  { id: 'cu-60', label: '60', tone: 'record' },
                ],
              },
            ],
            edges: [
              { id: 'cue0', fromNode: 'cu-r', portIndex: 0, toNode: 'cu-l0' },
              { id: 'cue1', fromNode: 'cu-r', portIndex: 1, toNode: 'cu-l2' },
            ],
            leafLinks: [{ id: 'cull0', fromNode: 'cu-l0', toNode: 'cu-l2', active: false }],
            transfers: [
              { id: 'tr-cu-in25', fromX: 234, fromY: 106, toX: 234, toY: 182, ctrlX: 234, ctrlY: 144, label: 'vào 20 | 30', tone: 'warn' },
            ],
            overlaySvg: `
              <line x1="234" y1="191" x2="234" y2="237" stroke="#D97706" stroke-width="3.2" stroke-dasharray="5 3" />
              <circle cx="234" cy="191" r="4" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4" />
            `,
          }
        : step === 1
          ? {
              viewBox: [0, 0, 740, 315],
              nodes: [
                { id: 'cu-r', x: 370, y: 58, cellW: 62, cellH: 42, keys: [{ id: 'cu-40g', label: '40', tone: 'guide' }] },
                {
                  id: 'cu-l0',
                  x: 215,
                  y: 204,
                  cellW: 58,
                  cellH: 48,
                  state: 'overflow',
                  tag: 'Lá tràn: 4 > 3 mục!',
                  tagTone: 'error',
                  recordNote: 'bản ghi 10, 20, 25, 30',
                  keys: [
                    { id: 'cu-10', label: '10', tone: 'record' },
                    { id: 'cu-20', label: '20', tone: 'record' },
                    { id: 'cu-25-leaf', label: '25', sublabel: 'bản ghi', tone: 'active' },
                    { id: 'cu-30', label: '30', tone: 'record' },
                  ],
                },
                {
                  id: 'cu-l2',
                  x: 565,
                  y: 204,
                  cellW: 56,
                  cellH: 46,
                  recordNote: 'bản ghi 40, 50, 60',
                  keys: [
                    { id: 'cu-40l', label: '40', tone: 'record' },
                    { id: 'cu-50', label: '50', tone: 'record' },
                    { id: 'cu-60', label: '60', tone: 'record' },
                  ],
                },
              ],
              edges: [
                { id: 'cue0', fromNode: 'cu-r', portIndex: 0, toNode: 'cu-l0', state: 'error' },
                { id: 'cue1', fromNode: 'cu-r', portIndex: 1, toNode: 'cu-l2' },
              ],
              leafLinks: [{ id: 'cull0', fromNode: 'cu-l0', toNode: 'cu-l2', active: false }],
            }
          : step === 2
            ? {
                viewBox: [0, 0, 740, 315],
                nodes: [
                  { id: 'cu-r', x: 370, y: 58, cellW: 62, cellH: 42, keys: [{ id: 'cu-40g', label: '40', tone: 'guide' }] },
                  {
                    id: 'cu-l0',
                    x: 130,
                    y: 208,
                    cellW: 56,
                    cellH: 48,
                    recordNote: 'bản ghi 10, 20',
                    keys: [
                      { id: 'cu-10', label: '10', tone: 'record' },
                      { id: 'cu-20', label: '20', tone: 'record' },
                    ],
                  },
                  {
                    id: 'cu-l1',
                    x: 345,
                    y: 208,
                    cellW: 62,
                    cellH: 48,
                    state: 'active',
                    tag: 'Bản ghi 25 ở nguyên lá mới',
                    tagTone: 'success',
                    recordNote: 'bản ghi 25, 30',
                    keys: [
                      { id: 'cu-25-leaf', label: '25', sublabel: 'bản ghi', tone: 'success' },
                      { id: 'cu-30', label: '30', tone: 'record' },
                    ],
                  },
                  {
                    id: 'cu-l2',
                    x: 585,
                    y: 208,
                    cellW: 56,
                    cellH: 46,
                    recordNote: 'bản ghi 40, 50, 60',
                    keys: [
                      { id: 'cu-40l', label: '40', tone: 'record' },
                      { id: 'cu-50', label: '50', tone: 'record' },
                      { id: 'cu-60', label: '60', tone: 'record' },
                    ],
                  },
                ],
                edges: [
                  { id: 'cue0', fromNode: 'cu-r', portIndex: 0, toNode: 'cu-l0' },
                  { id: 'cue1', fromNode: 'cu-r', portIndex: 1, toNode: 'cu-l2' },
                ],
                leafLinks: [
                  { id: 'cull0', fromNode: 'cu-l0', toNode: 'cu-l1', active: true },
                  { id: 'cull1', fromNode: 'cu-l1', toNode: 'cu-l2', active: true },
                ],
                transfers: [
                  { id: 'tr-cu', fromX: 315, fromY: 178, toX: 340, toY: 82, ctrlX: 290, ctrlY: 122, label: 'Copy-up 25 ↑', tone: 'cobalt' },
                ],
              }
            : {
                viewBox: [0, 0, 740, 315],
                nodes: [
                  {
                    id: 'cu-r',
                    x: 370,
                    y: 58,
                    cellW: 68,
                    cellH: 46,
                    state: 'success',
                    tag: 'SAU: 25 ở cha chỉ dẫn đường (nhấn để kiểm tra)',
                    tagTone: 'cobalt',
                    keys: [
                      { id: 'cu-25-guide', label: '25', sublabel: 'dẫn đường', tone: 'guide', clickable: true, dataAttr: 'data-role25="guide"' },
                      { id: 'cu-40g', label: '40', sublabel: 'dẫn đường', tone: 'guide' },
                    ],
                  },
                  {
                    id: 'cu-l0',
                    x: 128,
                    y: 210,
                    cellW: 56,
                    cellH: 48,
                    recordNote: 'bản ghi 10, 20',
                    keys: [
                      { id: 'cu-10', label: '10', tone: 'record' },
                      { id: 'cu-20', label: '20', tone: 'record' },
                    ],
                  },
                  {
                    id: 'cu-l1',
                    x: 345,
                    y: 210,
                    cellW: 64,
                    cellH: 48,
                    state: 'success',
                    recordNote: 'bản ghi 25, 30',
                    keys: [
                      { id: 'cu-25-leaf', label: '25', sublabel: 'bản ghi', tone: 'success', clickable: true, dataAttr: 'data-role25="leaf"' },
                      { id: 'cu-30', label: '30', tone: 'record' },
                    ],
                  },
                  {
                    id: 'cu-l2',
                    x: 585,
                    y: 210,
                    cellW: 56,
                    cellH: 48,
                    recordNote: 'bản ghi 40, 50, 60',
                    keys: [
                      { id: 'cu-40l', label: '40', tone: 'record' },
                      { id: 'cu-50', label: '50', tone: 'record' },
                      { id: 'cu-60', label: '60', tone: 'record' },
                    ],
                  },
                ],
                edges: [
                  { id: 'cue0', fromNode: 'cu-r', portIndex: 0, toNode: 'cu-l0' },
                  { id: 'cue-mid', fromNode: 'cu-r', portIndex: 1, toNode: 'cu-l1', state: 'active', arrow: true },
                  { id: 'cue1', fromNode: 'cu-r', portIndex: 2, toNode: 'cu-l2' },
                ],
                leafLinks: [
                  { id: 'cull0', fromNode: 'cu-l0', toNode: 'cu-l1', active: true },
                  { id: 'cull1', fromNode: 'cu-l1', toNode: 'cu-l2', active: true },
                ],
                baselineY: { y: 274, x1: 50, x2: 690, label: 'Các lá vẫn cùng độ sâu · Chỉ có 1 bản ghi 25' },
              };

    renderTreeScene(treeBox, scene, { reducedMotion: ctx.getReducedMotion(), durationMs: 520 });
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

// ============================================================================
// SLIDE 24 — B* tree phân phối lại trước khi tách
// ============================================================================
const slide24: SlideDef = {
  number: 25,
  title: 'B* tree phân phối lại trước khi tách',
  chapter: '5. Các biến thể và ứng dụng',
  theme: 'white',
  stepCount: 3,
  leadIn: '“Trước khi xin thêm một trang, hãy nhìn hai ô bên phải. Ta dùng được chỗ đó nếu đổi khóa nào ở cha?”',
  fullScript:
    'Biến thể cải tiến thứ hai là B* Tree, tập trung nâng mức lấp đầy tối thiểu từ khoảng 1/2 lên khoảng 2/3 (tùy quy ước làm tròn và ngoại lệ ở gốc) để tiết kiệm trang đĩa. Khi một nút bị tràn, thay vì tách ngay, B* Tree kiểm tra anh em liền kề cùng cha: với M = 7 (6 ô/nút), nút trái [10|20|30|40|50|60] đầy 6 khóa, nút phải [80|90|100|110] còn 2 ô trống. Chèn 35 làm trái tràn → ta phân phối lại qua cha [70]: đẩy 60 lên cha, kéo 70 xuống đầu nút phải. Kết quả [10|20|30|35|40|50] ← [60] → [70|80|90|100|110] mà chưa cần tạo thêm nút mới.',
  fullView: {
    summary: 'Cơ chế phân phối lại qua nút cha của B* Tree (M = 7, 6 khóa/nút) khi chèn 35 mà anh em phải còn 2 ô trống.',
    sections: [
      {
        heading: 'Nguyên tắc phân phối lại',
        bodyHtml:
          '<ul>' +
          '<li>Khi nút tràn mà anh em liền kề cùng cha còn chỗ → chuyển khóa biên lên cha và hạ khóa phân cách xuống anh em.</li>' +
          '<li>Mức lấp đầy tối thiểu khoảng <strong>2/3</strong> (có làm tròn và ngoại lệ ở gốc).</li>' +
          '<li>Ví dụ chèn <code>35</code>: đưa <code>60 ↑</code> cha, <code>70 ↓</code> nút phải → số nút giữ nguyên là 3 (không phải cấp thêm trang mới).</li>' +
          '</ul>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><span>B* Tree:</span> phân phối lại trước khi tách</h1>
          <p class="slide-lead">B* Tree tăng mức lấp đầy node bằng cách tận dụng chỗ trống ở anh em.</p>
        </header>

        <div class="s24-grid">
          <aside class="s24-left">
            <div class="canva-card">
              <h3>Khi nút bị tràn</h3>
              <ul class="compact-list">
                <li>Nếu <strong>anh em liền kề cùng cha còn chỗ</strong>, phân phối lại khóa qua nút cha.</li>
                <li>Khóa phân cách ở cha thay đổi để giữ đúng các khoảng tìm kiếm.</li>
                <li>Mức lấp đầy tối thiểu khoảng <strong>2/3</strong> (tùy làm tròn &amp; ngoại lệ ở gốc).</li>
              </ul>
            </div>
            <div class="canva-card s24-stat" data-role="stat">
              <strong>Ví dụ chèn 35:</strong> Nút trái 6/6 khóa, nút phải 4/6 (còn 2 ô trống).
            </div>
            <div class="s24-meters" data-role="s24-meters">
              <div class="s24-meter">
                <div class="s24-meter__head"><span>Nút trái</span><strong data-role="m-left">6 / 6 (100%)</strong></div>
                <div class="s24-meter__track"><div class="s24-meter__fill" data-role="f-left" style="width:100%"></div></div>
              </div>
              <div class="s24-meter">
                <div class="s24-meter__head"><span>Nút phải</span><strong data-role="m-right">4 / 6 (66.7%)</strong></div>
                <div class="s24-meter__track"><div class="s24-meter__fill is-ok" data-role="f-right" style="width:66.7%"></div></div>
              </div>
              <div class="s24-page-pill" data-role="m-pages">Số trang đĩa: <strong>3 trang (không cấp thêm)</strong></div>
            </div>
          </aside>

          <div class="s24-right">
            <div class="s24-tree" data-role="tree"></div>
          </div>
        </div>
      </div>
    `;
  },
  renderStep(step, _prev, ctx) {
    const treeBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
    const stat = ctx.slideEl.querySelector<HTMLElement>('[data-role="stat"]')!;

    const scene: TreeSceneSpec =
      step === 0
        ? {
            viewBox: [0, 0, 780, 340],
            nodes: [
              {
                id: 'bs-in35',
                x: 190,
                y: 74,
                cellW: 58,
                cellH: 42,
                state: 'active',
                tag: 'Chèn 35 (30 < 35 < 40)',
                tagPos: 'top',
                tagTone: 'warn',
                keys: [{ id: 'bs-35', label: '35', tone: 'active' }],
              },
              { id: 'bs-p', x: 390, y: 66, cellW: 64, cellH: 44, tag: 'Cha [70]', keys: [{ id: 'bs-70', label: '70' }] },
              {
                id: 'bs-l',
                x: 190,
                y: 222,
                capacity: 6,
                cellW: 52,
                cellH: 44,
                tag: 'Trái: 6 / 6 (Đầy)',
                tagPos: 'bottom',
                tagTone: 'warn',
                keys: [10, 20, 30, 40, 50, 60].map((v) => ({ id: `bs-${v}`, label: String(v) })),
              },
              {
                id: 'bs-r',
                x: 590,
                y: 222,
                capacity: 6,
                cellW: 52,
                cellH: 44,
                tag: 'Phải: 4 / 6 (Còn 2 ô trống!)',
                tagPos: 'bottom',
                tagTone: 'success',
                keys: [80, 90, 100, 110].map((v) => ({ id: `bs-${v}`, label: String(v) })),
              },
            ],
            edges: [
              { id: 'bse0', fromNode: 'bs-p', portIndex: 0, toNode: 'bs-l' },
              { id: 'bse1', fromNode: 'bs-p', portIndex: 1, toNode: 'bs-r' },
            ],
            transfers: [
              { id: 'tr-bs-in35', fromX: 190, fromY: 98, toX: 190, toY: 190, ctrlX: 190, ctrlY: 144, label: 'vào 30 | 40', tone: 'warn' },
            ],
            overlaySvg: `
              <line x1="190" y1="200" x2="190" y2="244" stroke="#D97706" stroke-width="3.2" stroke-dasharray="5 3" />
              <circle cx="190" cy="200" r="4" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4" />
            `,
          }
        : step === 1
          ? {
              viewBox: [0, 0, 780, 340],
              nodes: [
                { id: 'bs-p', x: 390, y: 66, cellW: 64, cellH: 44, keys: [{ id: 'bs-70', label: '70', tone: 'active' }] },
                {
                  id: 'bs-l',
                  x: 196,
                  y: 222,
                  cellW: 48,
                  cellH: 44,
                  state: 'overflow',
                  tag: 'Tràn tạm: 7 > 6 khóa',
                  tagPos: 'bottom',
                  tagTone: 'error',
                  keys: [
                    { id: 'bs-10', label: '10' },
                    { id: 'bs-20', label: '20' },
                    { id: 'bs-30', label: '30' },
                    { id: 'bs-35', label: '35', tone: 'active' },
                    { id: 'bs-40', label: '40' },
                    { id: 'bs-50', label: '50' },
                    { id: 'bs-60', label: '60', tone: 'error', badge: '↑' },
                  ],
                },
                {
                  id: 'bs-r',
                  x: 590,
                  y: 222,
                  capacity: 6,
                  cellW: 52,
                  cellH: 44,
                  state: 'highlight-box',
                  tag: 'Anh em phải còn 2 ô trống',
                  tagPos: 'bottom',
                  tagTone: 'success',
                  keys: [80, 90, 100, 110].map((v) => ({ id: `bs-${v}`, label: String(v) })),
                },
              ],
              edges: [
                { id: 'bse0', fromNode: 'bs-p', portIndex: 0, toNode: 'bs-l', state: 'error' },
                { id: 'bse1', fromNode: 'bs-p', portIndex: 1, toNode: 'bs-r', state: 'active' },
              ],
            }
          : step === 2
            ? {
                viewBox: [0, 0, 780, 340],
                nodes: [
                  { id: 'bs-p', x: 390, y: 66, cellW: 64, cellH: 44, state: 'active', tag: 'Đổi phân cách 70 → 60', tagTone: 'cobalt', keys: [{ id: 'bs-70', label: '70', tone: 'active' }] },
                  {
                    id: 'bs-l',
                    x: 196,
                    y: 222,
                    cellW: 48,
                    cellH: 44,
                    state: 'overflow',
                    keys: [
                      { id: 'bs-10', label: '10' },
                      { id: 'bs-20', label: '20' },
                      { id: 'bs-30', label: '30' },
                      { id: 'bs-35', label: '35', tone: 'active' },
                      { id: 'bs-40', label: '40' },
                      { id: 'bs-50', label: '50' },
                      { id: 'bs-60', label: '60', tone: 'active' },
                    ],
                  },
                  {
                    id: 'bs-r',
                    x: 590,
                    y: 222,
                    capacity: 6,
                    cellW: 52,
                    cellH: 44,
                    state: 'active',
                    keys: [80, 90, 100, 110].map((v) => ({ id: `bs-${v}`, label: String(v) })),
                  },
                ],
                edges: [
                  { id: 'bse0', fromNode: 'bs-p', portIndex: 0, toNode: 'bs-l' },
                  { id: 'bse1', fromNode: 'bs-p', portIndex: 1, toNode: 'bs-r' },
                ],
                transfers: [
                  { id: 'tr-60up', fromX: 344, fromY: 194, toX: 368, toY: 94, ctrlX: 320, ctrlY: 132, label: '60 ↑ cha', tone: 'success' },
                  { id: 'tr-70dn', fromX: 416, fromY: 88, toX: 454, toY: 194, ctrlX: 486, ctrlY: 122, label: '70 ↓ phải', tone: 'warn' },
                ],
              }
            : {
                viewBox: [0, 0, 780, 340],
                nodes: [
                  { id: 'bs-p', x: 390, y: 66, cellW: 64, cellH: 44, state: 'success', tag: 'Phân cách mới: 60', tagTone: 'success', keys: [{ id: 'bs-60', label: '60', tone: 'success' }] },
                  {
                    id: 'bs-l',
                    x: 190,
                    y: 222,
                    capacity: 6,
                    cellW: 52,
                    cellH: 44,
                    state: 'success',
                    tag: 'Trái: 6 / 6 khóa',
                    tagPos: 'bottom',
                    tagTone: 'success',
                    keys: [
                      { id: 'bs-10', label: '10' },
                      { id: 'bs-20', label: '20' },
                      { id: 'bs-30', label: '30' },
                      { id: 'bs-35', label: '35', tone: 'success' },
                      { id: 'bs-40', label: '40' },
                      { id: 'bs-50', label: '50' },
                    ],
                  },
                  {
                    id: 'bs-r',
                    x: 590,
                    y: 222,
                    capacity: 6,
                    cellW: 52,
                    cellH: 44,
                    state: 'success',
                    tag: 'Phải: 5 / 6 khóa (vẫn 2 nút con!)',
                    tagPos: 'bottom',
                    tagTone: 'success',
                    keys: [
                      { id: 'bs-70', label: '70', tone: 'success' },
                      { id: 'bs-80', label: '80' },
                      { id: 'bs-90', label: '90' },
                      { id: 'bs-100', label: '100' },
                      { id: 'bs-110', label: '110' },
                    ],
                  },
                ],
                edges: [
                  { id: 'bse0', fromNode: 'bs-p', portIndex: 0, toNode: 'bs-l', state: 'active', arrow: true },
                  { id: 'bse1', fromNode: 'bs-p', portIndex: 1, toNode: 'bs-r', state: 'active', arrow: true },
                ],
              };

    renderTreeScene(treeBox, scene, { reducedMotion: ctx.getReducedMotion(), durationMs: 520 });

    const stats = [
      '<strong>M = 7 (6 ô/nút):</strong> Trái 6/6, Phải 4/6 (còn 2 ô trống). Chuẩn bị chèn <code>35</code>.',
      'Chèn <code>35</code> làm trái tràn (7 &gt; 6). Kiểm tra anh em phải thấy còn <strong>2 ô trống</strong>!',
      'Phân phối đồng bộ qua cha: đưa <strong>60 ↑</strong> thay cho 70 ở cha, kéo <strong>70 ↓</strong> sang đầu nút phải.',
      '<strong>Kết quả:</strong> Số nút giữ nguyên (không cấp trang mới). Trái 6/6, Phải 5/6, mọi khoảng tìm kiếm đều đúng.',
    ];
    stat.innerHTML = stats[step];

    const mLeft = ctx.slideEl.querySelector<HTMLElement>('[data-role="m-left"]');
    const mRight = ctx.slideEl.querySelector<HTMLElement>('[data-role="m-right"]');
    const fLeft = ctx.slideEl.querySelector<HTMLElement>('[data-role="f-left"]');
    const fRight = ctx.slideEl.querySelector<HTMLElement>('[data-role="f-right"]');
    if (mLeft && mRight && fLeft && fRight) {
      const isOver = step === 1 || step === 2;
      const isDone = step === 3;
      mLeft.textContent = isOver ? '7 / 6 (TRÀN!)' : '6 / 6 (100%)';
      fLeft.style.width = '100%';
      fLeft.classList.toggle('is-err', isOver);
      mRight.textContent = isDone ? '5 / 6 (83.3%)' : '4 / 6 (66.7%)';
      fRight.style.width = isDone ? '83.3%' : '66.7%';
    }
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

// ============================================================================
// SLIDE 25 — B* tree tách hai nút thành ba
// ============================================================================
const ALL_14_KEYS = [10, 20, 30, 35, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130];

const slide25: SlideDef = {
  number: 26,
  title: 'B* tree tách hai nút thành ba',
  chapter: '5. Các biến thể và ứng dụng',
  theme: 'blue',
  stepCount: 3,
  leadIn: '“14 khóa đi đâu hết? Hai khóa ở cha, ba nhóm bốn khóa ở dưới. Cây dùng trang đầy hơn nhưng một lần cập nhật phải xét cả anh em.”',
  fullScript:
    'Nếu cả nút bị tràn lẫn anh em bên cạnh đều đã đầy 6/6 khóa thì B* Tree mới thực hiện tách 2 nút thành 3 nút. Với tình huống thay thế: vẫn chèn 35 và cha [70], nhưng anh em phải nay đã đầy [80, 90, 100, 110, 120, 130]. Cây gom toàn bộ 6 + 6 + 1 (khóa cha 70) + 1 (khóa mới 35) = 14 khóa theo thứ tự tăng dần; đưa hai khóa phân cách 40 và 90 lên nút cha [40 | 90], rồi chia đều 12 khóa còn lại vào 3 nút con: [10|20|30|35], [50|60|70|80], [100|110|120|130]. Mỗi nút mới đạt 4/6 = 2/3 dung lượng — giảm số trang đĩa nhưng tăng chi phí chạm nút anh em khi cập nhật.',
  fullView: {
    summary: 'Phép tách 2 nút thành 3 nút trên B* Tree (M = 7, 14 khóa → 2 khóa cha + 3 × 4 khóa con = 2/3 dung lượng).',
    sections: [
      {
        heading: 'Kiểm đếm đủ 14 khóa',
        bodyHtml:
          '<p><code>10, 20, 30, 35, [40], 50, 60, 70, 80, [90], 100, 110, 120, 130</code></p>' +
          '<ul>' +
          '<li>2 khóa phân cách lên cha: <code>[40 | 90]</code> (nếu cha tràn thì tiếp tục xử lý tầng trên).</li>' +
          '<li>3 nút con mới: <code>[10|20|30|35]</code>, <code>[50|60|70|80]</code>, <code>[100|110|120|130]</code> → mỗi nút <strong>4/6 = 2/3 dung lượng</strong>.</li>' +
          '</ul>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><em class="hl-cobalt">B* Tree:</em> <span>tách 2 node</span> thành 3</h1>
          <p class="slide-lead">Khi cả node tràn và anh em đều hết chỗ, cây phân chia khóa cho 3 node.</p>
        </header>

        <div class="s25-top">
          <div class="s25-tree" data-role="tree"></div>
          <aside class="s25-side">
            <div class="canva-card">
              <h3>Gom 14 khóa → Chia 3 nút</h3>
              <ol class="compact-list">
                <li>Cả hai nút con đều đầy 6/6 → không còn ô trống.</li>
                <li>Gom <strong>6 + 6 + khóa cha 70 + khóa mới 35 = 14 khóa</strong> tăng dần.</li>
                <li>Đưa <strong>40</strong> và <strong>90</strong> lên cha; chia 12 khóa còn lại thành 3 nhóm 4 khóa.</li>
                <li>Nếu cha tràn, tiếp tục xử lý ở tầng trên.</li>
              </ol>
            </div>
            <div class="canva-card s25-ratio" data-role="ratio">
              <div class="ratio-big">4 / 6 = 66.7% <small>(so với 50% ở B-tree)</small></div>
              <p>Nút đầy hơn giúp giảm số trang lưu trữ; đổi lại mỗi lần cập nhật có thể phải chỉnh cả nút anh em.</p>
            </div>
          </aside>
        </div>

        <div class="s25-strip-box" data-role="strip14" hidden>
          <span class="strip14-label">Dải 14 khóa (cắt tại 40 &amp; 90):</span>
          <div class="strip14-cells">
            ${ALL_14_KEYS.map(
              (k, i) => `<span class="s14-cell${k === 40 || k === 90 ? ' is-cut' : k === 35 || k === 70 ? ' is-in' : ''}" style="--ci:${i}">${k}</span>`,
            ).join('')}
          </div>
        </div>

        <div class="s25-bridge" data-role="s25-bridge">
          <span><strong>B-tree:</strong> lấp đầy ≥50%</span>
          <span><strong>B+ Tree:</strong> dữ liệu ở lá + liên kết ngang (mạnh truy vấn khoảng)</span>
          <span><strong>B* Tree:</strong> lấp đầy ≥66.7% (giảm trang đĩa)</span>
        </div>
      </div>
    `;
  },
  renderStep(step, _prev, ctx) {
    const treeBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
    const strip14 = ctx.slideEl.querySelector<HTMLElement>('[data-role="strip14"]')!;
    const ratio = ctx.slideEl.querySelector<HTMLElement>('[data-role="ratio"]')!;
    const bridge = ctx.slideEl.querySelector<HTMLElement>('[data-role="s25-bridge"]')!;

    strip14.hidden = step === 0 || step === 3;
    bridge.hidden = !strip14.hidden;
    ratio.classList.toggle('is-active-card', step === 3);

    const scene: TreeSceneSpec =
      step === 0
        ? {
            viewBox: [0, 0, 820, 310],
            nodes: [
              {
                id: 'x35-in',
                x: 205,
                y: 66,
                cellW: 54,
                cellH: 40,
                state: 'active',
                tag: 'Chèn 35',
                tagPos: 'top',
                tagTone: 'warn',
                keys: [{ id: 'x35', label: '35', tone: 'active' }],
              },
              { id: 'b25p', x: 410, y: 58, cellW: 60, cellH: 42, keys: [{ id: 'x70', label: '70' }] },
              {
                id: 'b25l',
                x: 205,
                y: 205,
                capacity: 6,
                cellW: 52,
                cellH: 42,
                tag: 'Trái đầy: 6 / 6',
                tagPos: 'bottom',
                tagTone: 'error',
                keys: [10, 20, 30, 40, 50, 60].map((v) => ({ id: `x${v}`, label: String(v) })),
              },
              {
                id: 'b25r',
                x: 615,
                y: 205,
                capacity: 6,
                cellW: 52,
                cellH: 42,
                tag: 'Phải cũng đầy: 6 / 6 (thêm 120, 130)',
                tagPos: 'bottom',
                tagTone: 'error',
                keys: [80, 90, 100, 110, 120, 130].map((v) => ({ id: `x${v}`, label: String(v), tone: v >= 120 ? 'active' : 'default' })),
              },
            ],
            edges: [
              { id: 'e25-0', fromNode: 'b25p', portIndex: 0, toNode: 'b25l' },
              { id: 'e25-1', fromNode: 'b25p', portIndex: 1, toNode: 'b25r' },
            ],
            transfers: [
              { id: 'tr-x35', fromX: 205, fromY: 88, toX: 205, toY: 176, ctrlX: 205, ctrlY: 132, label: 'vào 30 | 40', tone: 'warn' },
            ],
            overlaySvg: `
              <line x1="205" y1="184" x2="205" y2="226" stroke="#D97706" stroke-width="3.2" stroke-dasharray="5 3" />
              <circle cx="205" cy="184" r="4" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4" />
            `,
          }
        : step === 1
          ? {
              viewBox: [0, 0, 820, 310],
              nodes: [
                { id: 'b25p', x: 410, y: 56, cellW: 60, cellH: 42, state: 'highlight-box', keys: [{ id: 'x70', label: '70', tone: 'active' }] },
                {
                  id: 'b25l',
                  x: 205,
                  y: 200,
                  cellW: 46,
                  cellH: 40,
                  state: 'overflow',
                  tag: 'Tràn (7 > 6)',
                  tagPos: 'bottom',
                  tagTone: 'error',
                  keys: [10, 20, 30, 35, 40, 50, 60].map((v) => ({ id: `x${v}`, label: String(v), tone: v === 35 || v === 40 ? 'active' : 'default' })),
                },
                {
                  id: 'b25r',
                  x: 615,
                  y: 200,
                  capacity: 6,
                  cellW: 50,
                  cellH: 40,
                  state: 'overflow',
                  tag: 'Hết chỗ (0 ô trống)!',
                  tagPos: 'bottom',
                  tagTone: 'error',
                  keys: [80, 90, 100, 110, 120, 130].map((v) => ({ id: `x${v}`, label: String(v), tone: v === 90 ? 'active' : 'default' })),
                },
              ],
              edges: [
                { id: 'e25-0', fromNode: 'b25p', portIndex: 0, toNode: 'b25l', state: 'error' },
                { id: 'e25-1', fromNode: 'b25p', portIndex: 1, toNode: 'b25r', state: 'error' },
              ],
            }
          : {
              viewBox: [0, 0, 820, 310],
              nodes: [
                {
                  id: 'b25p',
                  x: 410,
                  y: 58,
                  cellW: 62,
                  cellH: 44,
                  state: 'success',
                  tag: '2 khóa phân cách lên cha: [40 | 90]',
                  tagTone: 'success',
                  keys: [
                    { id: 'x40', label: '40', tone: 'success' },
                    { id: 'x90', label: '90', tone: 'success' },
                  ],
                },
                {
                  id: 'b25c0',
                  x: 138,
                  y: 214,
                  capacity: 6,
                  cellW: 40,
                  cellH: 40,
                  state: 'success',
                  tag: '4 / 6 = 2/3',
                  tagPos: 'bottom',
                  tagTone: 'cobalt',
                  keys: [10, 20, 30, 35].map((v) => ({ id: `x${v}`, label: String(v), tone: v === 35 ? 'success' : 'default' })),
                },
                {
                  id: 'b25c1',
                  x: 410,
                  y: 214,
                  capacity: 6,
                  cellW: 40,
                  cellH: 40,
                  state: 'success',
                  tag: '4 / 6 = 2/3',
                  tagPos: 'bottom',
                  tagTone: 'cobalt',
                  keys: [50, 60, 70, 80].map((v) => ({ id: `x${v}`, label: String(v), tone: v === 70 ? 'success' : 'default' })),
                },
                {
                  id: 'b25c2',
                  x: 682,
                  y: 214,
                  capacity: 6,
                  cellW: 40,
                  cellH: 40,
                  state: 'success',
                  tag: '4 / 6 = 2/3',
                  tagPos: 'bottom',
                  tagTone: 'cobalt',
                  keys: [100, 110, 120, 130].map((v) => ({ id: `x${v}`, label: String(v) })),
                },
              ],
              edges:
                step === 3
                  ? [
                      { id: 'e25-n0', fromNode: 'b25p', portIndex: 0, toNode: 'b25c0', state: 'active', arrow: true },
                      { id: 'e25-n1', fromNode: 'b25p', portIndex: 1, toNode: 'b25c1', state: 'active', arrow: true },
                      { id: 'e25-n2', fromNode: 'b25p', portIndex: 2, toNode: 'b25c2', state: 'active', arrow: true },
                    ]
                  : [],
            };

    renderTreeScene(treeBox, scene, { reducedMotion: ctx.getReducedMotion(), durationMs: 560 });
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

// ============================================================================
// SLIDE 26 — Ba ứng dụng của các khóa có thứ tự (Bố cục Canva 3 thẻ chuẩn)
// ============================================================================
function s26InnoDbSvg(active: boolean): string {
  const hi = active ? '#2563EB' : '#64748B';
  const fillHi = active ? '#93C5FD' : '#E2E8F0';
  return `
  <svg class="s26-illus" viewBox="0 0 320 140" role="img" aria-label="MySQL InnoDB B+ Tree index">
    <defs>
      <marker id="a26-db" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${hi}"/>
      </marker>
      <path id="s26-db-route" d="M 100 44 L 100 104 L 214 104" />
    </defs>
    <!-- Root [20 | 40] -->
    <polygon points="62,24 68,18 144,18 138,24" fill="#CBD5E1" stroke="#0F1D3A" stroke-width="1.3"/>
    <polygon points="138,24 144,18 144,44 138,50" fill="#94A3B8" stroke="#0F1D3A" stroke-width="1.3"/>
    <rect x="62" y="24" width="76" height="26" fill="#EEF7FF" stroke="#0F1D3A" stroke-width="1.8"/>
    <line x1="100" y1="24" x2="100" y2="50" stroke="#0F1D3A" stroke-width="1.4"/>
    <text x="81" y="42" text-anchor="middle" fill="#0F1D3A" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">20</text>
    <text x="119" y="42" text-anchor="middle" fill="#0F1D3A" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">40</text>

    <!-- Arrows -->
    <line x1="74" y1="50" x2="40" y2="82" stroke="#0F1D3A" stroke-width="1.6" marker-end="url(#a26-db)"/>
    <line x1="100" y1="50" x2="100" y2="82" stroke="${hi}" stroke-width="2.4" marker-end="url(#a26-db)"/>
    <line x1="126" y1="50" x2="160" y2="82" stroke="#0F1D3A" stroke-width="1.6" marker-end="url(#a26-db)"/>

    <!-- 3 Leaf Page Blocks -->
    ${[18, 78, 138]
      .map(
        (x, i) => `
      <g>
        <rect x="${x}" y="86" width="44" height="34" rx="2" fill="${i === 1 ? fillHi : '#EEF7FF'}" stroke="${i === 1 ? hi : '#0F1D3A'}" stroke-width="${i === 1 ? 2.2 : 1.5}"/>
        <line x1="${x + 5}" y1="96" x2="${x + 39}" y2="96" stroke="${i === 1 ? hi : '#64748B'}" stroke-width="3"/>
        <line x1="${x + 5}" y1="104" x2="${x + 39}" y2="104" stroke="${i === 1 ? '#1D4ED8' : '#94A3B8'}" stroke-width="4"/>
        <line x1="${x + 5}" y1="112" x2="${x + 39}" y2="112" stroke="${i === 1 ? hi : '#94A3B8'}" stroke-width="3"/>
      </g>`,
      )
      .join('')}

    <!-- Horizontal scan arrow into Data Table Page -->
    <line class="${active ? 's26-flow' : ''}" x1="122" y1="104" x2="210" y2="104" stroke="${hi}" stroke-width="2.4" marker-end="url(#a26-db)"/>
    <rect x="216" y="74" width="88" height="50" rx="5" fill="#EEF7FF" stroke="#0F1D3A" stroke-width="1.8"/>
    <line x1="216" y1="88" x2="304" y2="88" stroke="#0F1D3A" stroke-width="1.4"/>
    <line x1="260" y1="74" x2="260" y2="124" stroke="#0F1D3A" stroke-width="1.4"/>
    <rect class="${active ? 's26-cell-pulse' : ''}" x="220" y="96" width="36" height="12" rx="2" fill="${active ? '#3B82F6' : '#94A3B8'}"/>
    <rect class="${active ? 's26-cell-pulse' : ''}" style="animation-delay:0.25s" x="264" y="96" width="36" height="12" rx="2" fill="${active ? '#3B82F6' : '#94A3B8'}"/>
    ${active ? `
    <circle r="4.2" fill="#FEF08A" stroke="#1D4ED8" stroke-width="1.8" class="s26-bead">
      <animateMotion dur="2.1s" repeatCount="indefinite"><mpath href="#s26-db-route"/></animateMotion>
    </circle>` : ''}
  </svg>`;
}

function s26HfsSvg(active: boolean): string {
  const hi = active ? '#2563EB' : '#64748B';
  return `
  <svg class="s26-illus" viewBox="0 0 320 140" role="img" aria-label="HFS+ Catalog B-tree">
    <defs>
      <marker id="a26-fs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${hi}"/>
      </marker>
      <path id="s26-fs-arc" d="M 155 78 Q 186 64 218 76" />
    </defs>
    <!-- Finder Window -->
    <rect x="14" y="20" width="166" height="98" rx="6" fill="#FFFFFF" stroke="#0F1D3A" stroke-width="1.8"/>
    <rect x="14" y="20" width="166" height="18" rx="5" fill="#DCEBFF" stroke="#0F1D3A" stroke-width="1.5"/>
    <circle cx="26" cy="29" r="3" fill="#64748B"/><circle cx="36" cy="29" r="3" fill="#64748B"/><circle cx="46" cy="29" r="3" fill="#64748B"/>
    <line x1="72" y1="38" x2="72" y2="118" stroke="#0F1D3A" stroke-width="1.3"/>
    <!-- Left directory tree -->
    <rect x="24" y="48" width="16" height="11" rx="2" fill="#93C5FD" stroke="#0F1D3A" stroke-width="1.2"/>
    <path d="M 32 59 L 32 100 M 32 72 L 42 72 M 32 94 L 42 94" stroke="#0F1D3A" stroke-width="1.2" fill="none"/>
    <rect x="42" y="66" width="16" height="11" rx="2" fill="#CBD5E1" stroke="#0F1D3A" stroke-width="1.2"/>
    <rect x="42" y="88" width="16" height="11" rx="2" fill="#CBD5E1" stroke="#0F1D3A" stroke-width="1.2"/>
    <!-- Right file entries -->
    <rect x="82" y="48" width="12" height="14" rx="1" fill="#EEF7FF" stroke="#0F1D3A" stroke-width="1.2"/>
    <line x1="100" y1="55" x2="152" y2="55" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
    <rect class="${active ? 's26-row-glow' : ''}" x="78" y="69" width="94" height="22" rx="4" fill="${active ? '#DBEAFE' : '#F1F5F9'}" stroke="${hi}" stroke-width="1.5"/>
    <rect x="82" y="73" width="12" height="14" rx="1" fill="#FFFFFF" stroke="${hi}" stroke-width="1.3"/>
    <line x1="100" y1="80" x2="136" y2="80" stroke="${hi}" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="82" y="96" width="12" height="14" rx="1" fill="#EEF7FF" stroke="#0F1D3A" stroke-width="1.2"/>
    <line x1="100" y1="103" x2="146" y2="103" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>

    <!-- Magnifier + Arrow to Disk Catalog Grid -->
    <g class="${active ? 's26-mag-bob' : ''}">
      <circle cx="144" cy="80" r="9" fill="#FFFFFF" stroke="${hi}" stroke-width="2.2"/>
      <line x1="150" y1="86" x2="158" y2="94" stroke="${hi}" stroke-width="2.8" stroke-linecap="round"/>
    </g>
    <path class="${active ? 's26-flow' : ''}" d="M 155 78 Q 186 64 218 76" fill="none" stroke="${hi}" stroke-width="2.2" marker-end="url(#a26-fs)"/>
    ${active ? `
    <circle r="3.8" fill="#FEF08A" stroke="#1D4ED8" stroke-width="1.6" class="s26-bead">
      <animateMotion dur="1.9s" repeatCount="indefinite"><mpath href="#s26-fs-arc"/></animateMotion>
    </circle>` : ''}

    <!-- Disk / Catalog Block -->
    <g transform="translate(216, 22)">
      <path d="M 18 4 L 78 4 L 88 86 Q 88 96 76 96 L 12 96 Q 2 96 4 84 Z" fill="#EEF7FF" stroke="#0F1D3A" stroke-width="1.8"/>
      <rect x="20" y="18" width="54" height="54" rx="4" fill="#DCEBFF" stroke="#0F1D3A" stroke-width="1.4"/>
      <rect class="${active ? 's26-cell-pulse' : ''}" x="38" y="36" width="18" height="16" rx="2" fill="${active ? '#3B82F6' : '#94A3B8'}"/>
      <line x1="20" y1="36" x2="74" y2="36" stroke="#0F1D3A" stroke-width="1.1"/>
      <line x1="20" y1="52" x2="74" y2="52" stroke="#0F1D3A" stroke-width="1.1"/>
      <line x1="38" y1="18" x2="38" y2="72" stroke="#0F1D3A" stroke-width="1.1"/>
      <line x1="56" y1="18" x2="56" y2="72" stroke="#0F1D3A" stroke-width="1.1"/>
      <rect x="14" y="80" width="62" height="8" rx="3" fill="#93C5FD" stroke="#0F1D3A" stroke-width="1.2"/>
    </g>
  </svg>`;
}

function s26BdbSvg(active: boolean): string {
  const hi = active ? '#2563EB' : '#64748B';
  return `
  <svg class="s26-illus" viewBox="0 0 320 140" role="img" aria-label="Berkeley DB Key-Value Btree">
    <defs>
      <marker id="a26-kv" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${hi}"/>
      </marker>
    </defs>
    <!-- Magnifier on left (glides gently across ordered keys when active) -->
    <g class="${active ? 's26-kv-scan' : ''}">
      <circle cx="52" cy="64" r="16" fill="#DCEBFF" stroke="#0F1D3A" stroke-width="2.4"/>
      <circle cx="52" cy="64" r="10" fill="#FFFFFF" stroke="${hi}" stroke-width="1.4"/>
      <line x1="40" y1="76" x2="26" y2="92" stroke="#0F1D3A" stroke-width="5" stroke-linecap="round"/>
      <line x1="68" y1="66" x2="92" y2="68" stroke="${hi}" stroke-width="2" marker-end="url(#a26-kv)"/>
    </g>

    <!-- Ordered Keys 101, 102, 103 -> Value Bars (sequential sweep) -->
    ${[
      { y: 26, k: '101', lit: false, i: 0 },
      { y: 60, k: '102', lit: true, i: 1 },
      { y: 94, k: '103', lit: false, i: 2 },
    ]
      .map(
        (r) => `
      <g class="${active ? 's26-kv-row' : ''}" style="--kvi:${r.i}">
        <rect x="96" y="${r.y}" width="44" height="24" rx="3" fill="${r.lit && active ? '#DBEAFE' : '#FFFFFF'}" stroke="${r.lit && active ? hi : '#0F1D3A'}" stroke-width="${r.lit && active ? 2.2 : 1.6}"/>
        <text x="118" y="${r.y + 16}" text-anchor="middle" fill="#0F1D3A" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">${r.k}</text>
        <line class="${active ? 's26-flow' : ''}" x1="140" y1="${r.y + 12}" x2="178" y2="${r.y + 12}" stroke="${r.lit ? hi : '#0F1D3A'}" stroke-width="2" marker-end="url(#a26-kv)"/>
        <rect x="184" y="${r.y - 2}" width="108" height="28" rx="4" fill="${r.lit && active ? '#DCEBFF' : '#EEF7FF'}" stroke="${r.lit && active ? hi : '#0F1D3A'}" stroke-width="1.7"/>
        <line x1="194" y1="${r.y + 8}" x2="280" y2="${r.y + 8}" stroke="${r.lit && active ? hi : '#0F1D3A'}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="194" y1="${r.y + 17}" x2="262" y2="${r.y + 17}" stroke="#64748B" stroke-width="2.5" stroke-linecap="round"/>
      </g>`,
      )
      .join('')}
  </svg>`;
}

const s26SpotlightTimers = new WeakMap<HTMLElement, number[]>();

function stopS26Timers(slideEl: HTMLElement): void {
  const tids = s26SpotlightTimers.get(slideEl);
  if (tids) {
    tids.forEach((id) => window.clearTimeout(id));
    s26SpotlightTimers.delete(slideEl);
  }
}

interface S26AppDetail {
  id: number;
  num: string;
  theme: 'innodb' | 'hfs' | 'bdb';
  title: string;
  subtitle: string;
  tag: string;
  query: string;
  specs: Array<{ k: string; big: string; v: string }>;
  phases: Array<{ step: string; detail: string }>;
  versus: { bad: string; good: string };
  takeaway: string;
}

const S26_DETAILS: Record<number, S26AppDetail> = {
  1: {
    id: 1,
    num: '01',
    theme: 'innodb',
    title: 'Cơ sở dữ liệu · MySQL InnoDB',
    subtitle: 'Clustered B+ Tree Index · Trang 16 KB · Fanout ~1.200 khóa/nút',
    tag: 'CLUSTERED B+ TREE',
    query: 'SELECT * FROM orders WHERE id BETWEEN 20 AND 40;',
    specs: [
      { k: 'Kích thước trang', big: '16 KB', v: '~1.200 khóa/nút' },
      { k: 'Độ sâu 10⁷ dòng', big: '3–4 tầng', v: '~0,3 ms trên SSD' },
      { k: 'Nhanh hơn Full Scan', big: '2.066×', v: '4 vs 62.500 trang' },
      { k: 'Cấu trúc lá', big: 'Clustered', v: 'Giữ trọn dữ liệu dòng' },
    ],
    phases: [
      { step: '1. Tra Root Page #01 trong Buffer Pool', detail: 'Bisect 20 < 45 ngay trên RAM → rẽ nhánh trái không tốn disk seek.' },
      { step: '2. Hạ Internal #04 → chạm Leaf #13', detail: 'Định tuyến 3 bước chạm đúng trang lá chứa bản ghi id = 20.' },
      { step: '3. Trượt con trỏ ngang (next_page →)', detail: 'Đọc liền 20 → 25 → 30 sang Leaf #14 (35 → 40); dữ liệu dòng nằm sẵn ở lá!' },
      { step: '4. Chạm tường id = 48 > 40 → Dừng tức thì!', detail: 'Bỏ qua 99,99% bảng còn lại — triệt tiêu hoàn toàn Full Table Scan.' },
    ],
    versus: {
      bad: 'Hash Index / Full Scan: Bó tay với BETWEEN & ORDER BY; quét 10⁷ dòng phải đọc ~62.500 trang (~620 ms).',
      good: 'InnoDB B+ Tree: Chỉ đọc 4 trang (~0,3 ms), vừa lọc khoảng vừa trả sẵn kết quả tăng dần.',
    },
    takeaway: 'Toàn bộ bản ghi thực nằm ngay ở lá liên kết đôi (Clustered Index) — lọc khoảng chỉ cần lướt ngang lá mà không nhảy sang bảng phụ.',
  },
  2: {
    id: 2,
    num: '02',
    theme: 'hfs',
    title: 'Hệ thống tệp · Apple HFS+',
    subtitle: 'Catalog B-tree (Node 4–8 KB) kết hợp Extents Overflow B-tree',
    tag: 'CATALOG B-TREE',
    query: 'open("/docs/report.pdf") → KEY(parentID=42, "report.pdf")',
    specs: [
      { k: 'Khóa chỉ mục kép', big: '(CNID, tên)', v: 'Gom tệp cùng thư mục' },
      { k: 'Thư mục 50.000 tệp', big: '3 node', v: 'vs ~25.000 mục tuyến tính' },
      { k: 'Kích thước Node', big: '4–8 KB', v: 'Khớp chuẩn block đĩa' },
      { k: 'Cây song hành', big: 'Extents B+', v: 'Khi phân mảnh > 8 mảnh' },
    ],
    phases: [
      { step: '1. Chuẩn hóa đường dẫn thành khóa kép', detail: 'Tách "/docs/report.pdf" thành khóa có thứ tự (parentID=42, "report.pdf").' },
      { step: '2. Định tuyến trên Catalog Root', detail: 'So sánh thứ tự từ điển ở Root Node → lao thẳng xuống lá thư mục CNID = 42.' },
      { step: '3. Đọc Catalog Record & danh sách Extent', detail: 'Nhận ngay metadata CNID=918 (48 KB) và 2 cụm extent [(400,8), (620,4)].' },
      { step: '4. Kích hoạt đầu đọc tới Sector vật lý', detail: 'Đọc thẳng 12 block đĩa; nếu tệp vỡ > 8 mảnh thì tra tiếp Extents Overflow B-tree.' },
    ],
    versus: {
      bad: 'Danh bạ tuyến tính (FAT cũ): Thư mục 50.000 tệp phải quét trung bình ~25.000 mục để tìm 1 tệp.',
      good: 'HFS+ Catalog B-tree: Tệp cùng thư mục nằm kề nhau theo khóa kép → tìm 1 tệp O(log N) & ls /docs cực nhanh.',
    },
    takeaway: 'Khóa kép (parentID, filename) biến cả phép mở tệp đơn lẻ lẫn liệt kê toàn thư mục thành thao tác có thứ tự tối ưu I/O.',
  },
  3: {
    id: 3,
    num: '03',
    theme: 'bdb',
    title: 'Kho khóa–giá trị · Berkeley DB',
    subtitle: 'Động cơ B-tree / B+ nhúng trực tiếp trong tiến trình ứng dụng',
    tag: 'EMBEDDED B-TREE',
    query: 'cursor.set_range(101) → cursor.next() // 101..103',
    specs: [
      { k: 'Độ trễ truy xuất', big: '~8 µs', v: '0 TCP hop · 0 JSON parse' },
      { k: 'Thông lượng RAM', big: '1,2M ops/s', v: 'Nhúng thẳng vào App' },
      { k: 'Quét khoảng Cursor', big: 'O(log N + k)', v: 'Point · Prefix · Range' },
      { k: 'Độ tin cậy ACID', big: 'WAL + Lock', v: 'Đa luồng an toàn tuyệt đối' },
    ],
    phases: [
      { step: '1. Gọi trực tiếp trong RAM tiến trình', detail: 'Không qua socket mạng hay SQL parser — app gọi thẳng B-tree API vào Page Cache.' },
      { step: '2. Định vị cursor.set_range(101)', detail: 'Nhảy từ Root [100 | 200] xuống đúng Leaf Page #07 tại khóa đầu tiên ≥ 101.' },
      { step: '3. Trượt con trỏ Laser 101 → 102 → 103', detail: 'Mỗi lệnh cursor.next() chỉ nhích 1 ô kề trong RAM — chi phí O(1) mỗi bản ghi.' },
      { step: '4. Đẩy luồng kết quả đúng thứ tự', detail: 'Xuất ngay [(101,"An"), (102,"Bình"), (103,"Chi")] không cần sort; WAL bảo vệ ACID.' },
    ],
    versus: {
      bad: 'Hash Key–Value Store: Chỉ tra được 1 khóa đơn get(101); bó tay với range scan (101..103) hay prefix search.',
      good: 'Berkeley DB B-tree: Một cấu trúc duy nhất cân trọn Point Lookup, Prefix Search lẫn Range Cursor siêu tốc.',
    },
    takeaway: 'Berkeley DB chứng minh B-tree còn là động cơ lưu trữ nhúng tốc độ micro-giây nằm sâu trong OS, trình duyệt và hạ tầng mạng.',
  },
};

function buildS26DeepSvg(id: number, phase: number, reducedMotion: boolean): string {
  const anim = !reducedMotion;

  if (id === 1) {
    // 01 · MySQL InnoDB — Crisp Light Architectural Clustered B+ Tree Diagram
    const p0 = phase >= 0;
    const p1 = phase >= 1;
    const p2 = phase >= 2;
    const p3 = phase >= 3;
    const pagesRead = p3 ? 4 : p2 ? 4 : p1 ? 3 : 1;
    const rowsHit = p2 ? 5 : p1 ? 1 : 0;
    const latency = p3 ? '0.30 ms' : p2 ? '0.26 ms' : p1 ? '0.18 ms' : '0.05 ms';
    const scanBarW = p3 ? 492 : p2 ? 355 : p1 ? 195 : 70;

    return `
    <svg class="s26-sp-svg" viewBox="0 0 700 478" role="img" aria-label="Mô phỏng kiến trúc MySQL InnoDB Clustered B+ Tree">
      <defs>
        <marker id="sp1-ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#1D4ED8"/>
        </marker>
        <marker id="sp1-ag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#16A34A"/>
        </marker>
        <path id="sp1-p-ri" d="M 284 138 C 254 156 226 168 202 184"/>
        <path id="sp1-p-il" d="M 200 236 C 228 252 254 264 274 278"/>
        <path id="sp1-p-ll" d="M 398 332 L 452 332"/>
      </defs>

      <!-- Crisp Light Architectural Drafting Paper + Subtle Blueprint Grid -->
      <rect x="0" y="0" width="700" height="478" rx="10" fill="#F8FBFF"/>
      <g opacity="0.55" stroke="#E2ECF9" stroke-width="0.9">
        ${Array.from({ length: 14 }, (_, i) => `<line x1="${(i + 1) * 50}" y1="0" x2="${(i + 1) * 50}" y2="478"/>`).join('')}
        ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${(i + 1) * 50}" x2="700" y2="${(i + 1) * 50}"/>`).join('')}
      </g>

      <!-- Top SQL Query Bar + Live Telemetry Strip (Crisp Light) -->
      <rect x="14" y="12" width="672" height="58" rx="8" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.5"/>
      <rect x="24" y="21" width="132" height="22" rx="4" fill="#004AAD"/>
      <circle cx="36" cy="32" r="3.4" fill="#4ADE80" class="${anim ? 's26-pulse' : ''}"/>
      <text x="95" y="36" text-anchor="middle" fill="#FFFFFF" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">INNODB BUFFER</text>
      <text x="168" y="36" fill="#0F1D3A" font-size="12" font-weight="700" font-family="'IBM Plex Mono', monospace">
        <tspan fill="#7C3AED" font-weight="800">SELECT</tspan> * <tspan fill="#7C3AED" font-weight="800">FROM</tspan> orders <tspan fill="#7C3AED" font-weight="800">WHERE</tspan> id <tspan fill="#004AAD" font-weight="800">BETWEEN 20 AND 40</tspan>;
      </text>
      <line x1="24" y1="48" x2="676" y2="48" stroke="#E2E8F0" stroke-width="1"/>
      <text x="26" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">PAGES READ: <tspan fill="#15803D" font-weight="800">${pagesRead} / 62,500</tspan></text>
      <text x="215" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">ROWS MATCHED: <tspan fill="#004AAD" font-weight="800">${rowsHit}</tspan></text>
      <text x="362" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">LATENCY: <tspan fill="#1D4ED8" font-weight="800">${latency}</tspan></text>
      <text x="515" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">MODE: <tspan fill="${p3 ? '#15803D' : '#B45309'}" font-weight="800">${p3 ? 'RANGE DONE ✓' : p2 ? 'LEAF SCAN →' : p1 ? 'SEEK LEAF' : 'ROOT BISECT'}</tspan></text>

      <!-- Level 0: 3D Extruded Light Root Page #01 -->
      <g>
        <polygon points="240,86 248,79 464,79 456,86" fill="${p0 ? '#DBEAFE' : '#E2E8F0'}" stroke="${p0 ? '#1D4ED8' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="456,86 464,79 464,131 456,138" fill="${p0 ? '#60A5FA' : '#CBD5E1'}" stroke="${p0 ? '#1D4ED8' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
        <rect x="240" y="86" width="216" height="52" rx="4" fill="#FFFFFF" stroke="${p0 ? '#004AAD' : '#94A3B8'}" stroke-width="${p0 ? 2.1 : 1.4}"/>
        <text x="348" y="104" text-anchor="middle" fill="#004AAD" font-size="9.8" font-weight="800" font-family="'IBM Plex Mono', monospace">ROOT PAGE #01 · 16 KB (RAM)</text>
        <text x="348" y="126" text-anchor="middle" fill="#0F1D3A" font-size="16" font-weight="800" font-family="'IBM Plex Mono', monospace">45   <tspan fill="#93C5FD">|</tspan>   80</text>
        ${p0 ? `
          <rect x="478" y="96" width="166" height="28" rx="14" fill="#FFFBEB" stroke="#F59E0B" stroke-width="1.4"/>
          <text x="561" y="114" text-anchor="middle" fill="#92400E" font-size="10.8" font-weight="800" font-family="'IBM Plex Mono', monospace">bisect: 20 &lt; 45 → trái</text>
        ` : ''}
      </g>

      <!-- Crisp Curved Edges Root -> Internal -->
      <path d="M 284 138 C 254 156 226 168 202 184" fill="none" stroke="${p1 ? '#1D4ED8' : '#CBD5E1'}" stroke-width="${p1 ? 2.8 : 1.5}" class="${p1 && anim ? 's26-sp-flow' : ''}" marker-end="url(#sp1-ab)"/>
      <path d="M 412 138 C 460 156 502 168 530 184" fill="none" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="4 4"/>
      ${p1 && anim ? `<circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.15s" repeatCount="indefinite"><mpath href="#sp1-p-ri"/></animateMotion></circle>` : ''}

      <!-- Level 1: 3D Extruded Light Internal #04 (Active) & #05 (Skipped) -->
      <g>
        <polygon points="90,188 97,182 311,182 304,188" fill="${p1 ? '#DBEAFE' : '#E2E8F0'}" stroke="${p1 ? '#1D4ED8' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="304,188 311,182 311,230 304,236" fill="${p1 ? '#60A5FA' : '#CBD5E1'}" stroke="${p1 ? '#1D4ED8' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
        <rect x="90" y="188" width="214" height="48" rx="4" fill="${p1 ? '#EFF6FF' : '#FFFFFF'}" stroke="${p1 ? '#004AAD' : '#94A3B8'}" stroke-width="${p1 ? 2.1 : 1.4}"/>
        <text x="197" y="206" text-anchor="middle" fill="#004AAD" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">INTERNAL PAGE #04</text>
        <text x="197" y="226" text-anchor="middle" fill="#0F1D3A" font-size="15.5" font-weight="800" font-family="'IBM Plex Mono', monospace">20   <tspan fill="#93C5FD">|</tspan>   35</text>
      </g>
      <g opacity="0.58">
        <rect x="454" y="188" width="184" height="48" rx="5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="546" y="206" text-anchor="middle" fill="#64748B" font-size="9.6" font-weight="700" font-family="'IBM Plex Mono', monospace">INTERNAL #05 · BỎ QUA</text>
        <text x="546" y="226" text-anchor="middle" fill="#94A3B8" font-size="14" font-weight="700" font-family="'IBM Plex Mono', monospace">55 | 70 | 92</text>
      </g>

      <!-- Edges Internal #04 -> Leaves -->
      <path d="M 122 236 L 78 278" fill="none" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="4 4"/>
      <path d="M 200 236 C 228 252 254 264 274 278" fill="none" stroke="${p1 ? '#16A34A' : '#CBD5E1'}" stroke-width="${p1 ? 2.8 : 1.5}" class="${p1 && anim ? 's26-sp-flow' : ''}" marker-end="url(#sp1-ag)"/>
      <path d="M 272 236 L 520 278" fill="none" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="4 4"/>
      ${p1 && anim ? `<circle r="4.5" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.15s" begin="-0.35s" repeatCount="indefinite"><mpath href="#sp1-p-il"/></animateMotion></circle>` : ''}

      <!-- Level 2: Clustered Leaf Pages (Crisp Light) -->
      <g opacity="0.58">
        <rect x="14" y="280" width="134" height="104" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="81" y="298" text-anchor="middle" fill="#64748B" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">LEAF #12 · BỎ QUA</text>
        <rect x="24" y="309" width="114" height="24" rx="4" fill="#FFFFFF" stroke="#E2E8F0"/>
        <text x="81" y="325" text-anchor="middle" fill="#94A3B8" font-size="10.2" font-weight="700" font-family="'IBM Plex Mono', monospace">10 · Lan · 150k</text>
        <rect x="24" y="340" width="114" height="24" rx="4" fill="#FFFFFF" stroke="#E2E8F0"/>
        <text x="81" y="356" text-anchor="middle" fill="#94A3B8" font-size="10.2" font-weight="700" font-family="'IBM Plex Mono', monospace">15 · Nam · 220k</text>
      </g>

      <!-- Leaf #13 (HIT!) -->
      <g>
        <rect x="166" y="280" width="230" height="104" rx="6" fill="${p1 ? '#F0FDF4' : '#FFFFFF'}" stroke="${p1 ? '#16A34A' : '#CBD5E1'}" stroke-width="${p1 ? 2.2 : 1.4}"/>
        <text x="281" y="298" text-anchor="middle" fill="${p1 ? '#15803D' : '#64748B'}" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">LEAF #13 · CLUSTERED ROWS ✓</text>
        <rect x="176" y="307" width="210" height="21" rx="4" fill="${p1 ? '#16A34A' : '#F1F5F9'}"/>
        <text x="281" y="321" text-anchor="middle" fill="${p1 ? '#FFFFFF' : '#475569'}" font-size="10.6" font-weight="800" font-family="'IBM Plex Mono', monospace">✓ id=20 | An   | 420.000đ</text>
        <rect x="176" y="332" width="210" height="21" rx="4" fill="${p2 ? '#16A34A' : '#FFFFFF'}" stroke="${p2 ? '#15803D' : '#CBD5E1'}" stroke-width="1"/>
        <text x="281" y="346" text-anchor="middle" fill="${p2 ? '#FFFFFF' : '#334155'}" font-size="10.6" font-weight="800" font-family="'IBM Plex Mono', monospace">${p2 ? '✓' : '·'} id=25 | Bình | 180.000đ</text>
        <rect x="176" y="357" width="210" height="21" rx="4" fill="${p2 ? '#16A34A' : '#FFFFFF'}" stroke="${p2 ? '#15803D' : '#CBD5E1'}" stroke-width="1"/>
        <text x="281" y="371" text-anchor="middle" fill="${p2 ? '#FFFFFF' : '#334155'}" font-size="10.6" font-weight="800" font-family="'IBM Plex Mono', monospace">${p2 ? '✓' : '·'} id=30 | Chi  | 650.000đ</text>
      </g>

      <!-- Horizontal Leaf Pointer -->
      <path d="M 398 332 L 452 332" fill="none" stroke="${p2 ? '#16A34A' : '#CBD5E1'}" stroke-width="${p2 ? 3.2 : 1.8}" class="${p2 && anim ? 's26-sp-flow' : ''}" marker-end="url(#sp1-ag)"/>
      <text x="424" y="320" text-anchor="middle" fill="${p2 ? '#15803D' : '#64748B'}" font-size="9.5" font-weight="800" font-family="'IBM Plex Mono', monospace">next</text>
      ${p2 && anim ? `<circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="0.9s" repeatCount="indefinite"><mpath href="#sp1-p-ll"/></animateMotion></circle>` : ''}

      <!-- Leaf #14 (Range Scan & Stop Wall) -->
      <g>
        <rect x="456" y="280" width="230" height="104" rx="6" fill="${p2 ? '#F0FDF4' : '#FFFFFF'}" stroke="${p3 ? '#DC2626' : p2 ? '#16A34A' : '#CBD5E1'}" stroke-width="${p2 ? 2.2 : 1.4}"/>
        <text x="571" y="298" text-anchor="middle" fill="${p3 ? '#B91C1C' : p2 ? '#15803D' : '#64748B'}" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">LEAF #14 · QUÉT NGANG &amp; DỪNG</text>
        <rect x="466" y="307" width="210" height="21" rx="4" fill="${p2 ? '#16A34A' : '#FFFFFF'}" stroke="${p2 ? '#15803D' : '#CBD5E1'}" stroke-width="1"/>
        <text x="571" y="321" text-anchor="middle" fill="${p2 ? '#FFFFFF' : '#334155'}" font-size="10.6" font-weight="800" font-family="'IBM Plex Mono', monospace">${p2 ? '✓' : '·'} id=35 | Dũng | 310.000đ</text>
        <rect x="466" y="332" width="210" height="21" rx="4" fill="${p2 ? '#16A34A' : '#FFFFFF'}" stroke="${p2 ? '#15803D' : '#CBD5E1'}" stroke-width="1"/>
        <text x="571" y="346" text-anchor="middle" fill="${p2 ? '#FFFFFF' : '#334155'}" font-size="10.6" font-weight="800" font-family="'IBM Plex Mono', monospace">${p2 ? '✓' : '·'} id=40 | Em   | 290.000đ</text>
        <rect x="466" y="357" width="210" height="21" rx="4" fill="${p3 ? '#FEE2E2' : '#F8FAFC'}" stroke="${p3 ? '#DC2626' : '#CBD5E1'}" stroke-width="${p3 ? 1.6 : 1}"/>
        <text x="571" y="371" text-anchor="middle" fill="${p3 ? '#B91C1C' : '#64748B'}" font-size="10.4" font-weight="800" font-family="'IBM Plex Mono', monospace">id=48 &gt; 40 → DỪNG NGAY</text>
      </g>

      <!-- Bottom Crisp Light Comparison Bar: B+ Index vs Full Table Scan -->
      <rect x="14" y="400" width="672" height="66" rx="8" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.4"/>
      <text x="28" y="422" fill="#15803D" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">B+ INDEX (10⁷ dòng)</text>
      <rect x="180" y="411" width="492" height="14" rx="7" fill="#E2E8F0"/>
      <rect x="180" y="411" width="18" height="14" rx="7" fill="#16A34A"/>
      <text x="206" y="422" fill="#15803D" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">4 trang · 0,3 ms (nhanh hơn 2.066×)</text>

      <text x="28" y="450" fill="#B91C1C" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">FULL TABLE SCAN</text>
      <rect x="180" y="439" width="492" height="14" rx="7" fill="#E2E8F0"/>
      <rect x="180" y="439" width="${scanBarW}" height="14" rx="7" fill="#EF4444"/>
      <text x="664" y="450" text-anchor="end" fill="${scanBarW > 300 ? '#FFFFFF' : '#991B1B'}" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">62.500 trang · ~620 ms</text>
    </svg>`;
  }

  if (id === 2) {
    // 02 · Apple HFS+ — Crisp Light Architectural VFS -> Catalog B-tree -> 24-Block Physical SSD Matrix
    const p0 = phase >= 0;
    const p1 = phase >= 1;
    const p2 = phase >= 2;
    const p3 = phase >= 3;
    const diskBlocks = [
      398, 399, 400, 401, 402, 403, 404, 405, 406, 407, 408, 409,
      618, 619, 620, 621, 622, 623, 624, 625, 626, 627, 628, 629,
    ];
    const linBarW = p3 ? 474 : p2 ? 340 : p1 ? 190 : 75;

    return `
    <svg class="s26-sp-svg" viewBox="0 0 700 478" role="img" aria-label="Mô phỏng kiến trúc Apple HFS+ Catalog B-tree và SSD Sector Matrix">
      <defs>
        <marker id="sp2-ac" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#4338CA"/>
        </marker>
        <marker id="sp2-ag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#16A34A"/>
        </marker>
        <marker id="sp2-ay" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D97706"/>
        </marker>
        <path id="sp2-p-rl" d="M 382 138 C 398 156 414 166 432 180"/>
        <path id="sp2-p-ld" d="M 412 260 C 356 276 300 284 256 294"/>
      </defs>

      <rect x="0" y="0" width="700" height="478" rx="10" fill="#F8FAFF"/>
      <g opacity="0.55" stroke="#E0E7FF" stroke-width="0.9">
        ${Array.from({ length: 14 }, (_, i) => `<line x1="${(i + 1) * 50}" y1="0" x2="${(i + 1) * 50}" y2="478"/>`).join('')}
        ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${(i + 1) * 50}" x2="700" y2="${(i + 1) * 50}"/>`).join('')}
      </g>

      <!-- Top VFS Path -> Composite Key Bar -->
      <rect x="14" y="12" width="672" height="58" rx="8" fill="#FFFFFF" stroke="#C7D2FE" stroke-width="1.5"/>
      <circle cx="30" cy="32" r="4" fill="#4338CA" class="${anim ? 's26-pulse' : ''}"/>
      <text x="42" y="36" fill="#0F1D3A" font-size="11.5" font-weight="800" font-family="'IBM Plex Mono', monospace">VFS open("/docs/report.pdf")</text>
      <text x="272" y="36" fill="#D97706" font-size="13" font-weight="800">⇒</text>
      <rect x="292" y="20" width="272" height="24" rx="5" fill="${p0 ? '#EEF2FF' : '#F8FAFC'}" stroke="#4338CA" stroke-width="1.4"/>
      <text x="428" y="36" text-anchor="middle" fill="#312E81" font-size="11" font-weight="800" font-family="'IBM Plex Mono', monospace">KEY = (parentID=42, "report.pdf")</text>
      <text x="674" y="36" text-anchor="end" fill="#15803D" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">50.000 tệp</text>

      <line x1="24" y1="48" x2="676" y2="48" stroke="#E2E8F0" stroke-width="1"/>
      <text x="26" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">CATALOG DEPTH: <tspan fill="#4338CA" font-weight="800">3 tầng</tspan></text>
      <text x="195" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">FILE CNID: <tspan fill="#B45309" font-weight="800">${p2 ? '#918 (48 KB)' : 'đang tra...'}</tspan></text>
      <text x="392" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">EXTENTS: <tspan fill="#15803D" font-weight="800">${p3 ? '2 cụm · 12 blocks ✓' : p2 ? '[(400,8),(620,4)]' : '—'}</tspan></text>

      <!-- Catalog B-tree Root Node (Crisp Light 3D Extruded) -->
      <polygon points="128,86 135,79 579,79 572,86" fill="${p1 ? '#E0E7FF' : '#E2E8F0'}" stroke="${p1 ? '#4338CA' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="572,86 579,79 579,131 572,138" fill="${p1 ? '#818CF8' : '#CBD5E1'}" stroke="${p1 ? '#4338CA' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="128" y="86" width="444" height="52" rx="4" fill="#FFFFFF" stroke="${p1 ? '#4338CA' : '#94A3B8'}" stroke-width="${p1 ? 2.1 : 1.4}"/>
      <text x="350" y="104" text-anchor="middle" fill="#4338CA" font-size="9.8" font-weight="800" font-family="'IBM Plex Mono', monospace">CATALOG B-TREE · ROOT NODE (4 KB)</text>
      <text x="350" y="126" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">(12, "bin")   <tspan fill="#A5B4FC">|</tspan>   (42, "notes.txt")   <tspan fill="#A5B4FC">|</tspan>   (78, "var")</text>

      <!-- Edges Root -> Leaves -->
      <path d="M 218 138 L 110 180" fill="none" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="4 4"/>
      <path d="M 382 138 C 398 156 414 166 432 180" fill="none" stroke="${p1 ? '#4338CA' : '#CBD5E1'}" stroke-width="${p1 ? 2.8 : 1.5}" class="${p1 && anim ? 's26-sp-flow' : ''}" marker-end="url(#sp2-ac)"/>
      ${p1 && anim ? `<circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.1s" repeatCount="indefinite"><mpath href="#sp2-p-rl"/></animateMotion></circle>` : ''}

      <!-- Left Skipped Leaf -->
      <g opacity="0.58">
        <rect x="14" y="182" width="184" height="78" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="106" y="200" text-anchor="middle" fill="#64748B" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">LEAF TRÁI · BỎ QUA</text>
        <text x="106" y="224" text-anchor="middle" fill="#94A3B8" font-size="10.8" font-family="'IBM Plex Mono', monospace">(12, "bash")</text>
        <text x="106" y="244" text-anchor="middle" fill="#94A3B8" font-size="10.8" font-family="'IBM Plex Mono', monospace">(42, "agenda.md")</text>
      </g>

      <!-- Matched Catalog Leaf Node (/docs) -->
      <rect x="214" y="182" width="472" height="78" rx="6" fill="${p2 ? '#F0FDF4' : '#FFFFFF'}" stroke="${p2 ? '#16A34A' : '#818CF8'}" stroke-width="${p2 ? 2.2 : 1.5}"/>
      <text x="450" y="200" text-anchor="middle" fill="${p2 ? '#15803D' : '#4338CA'}" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">CATALOG LEAF NODE · THƯ MỤC /docs (CNID = 42 · CÁC TỆP NẰM KỀ NHAU)</text>
      <rect x="226" y="210" width="122" height="40" rx="4" fill="#FFFFFF" stroke="#CBD5E1"/>
      <text x="287" y="227" text-anchor="middle" fill="#475569" font-size="9.8" font-weight="700" font-family="'IBM Plex Mono', monospace">(42,"notes.txt")</text>
      <text x="287" y="242" text-anchor="middle" fill="#94A3B8" font-size="8.8" font-family="'IBM Plex Mono', monospace">CNID=914</text>

      <rect x="356" y="210" width="194" height="40" rx="4" fill="${p2 ? '#16A34A' : '#EEF2FF'}" stroke="${p2 ? '#15803D' : '#4338CA'}" stroke-width="1.8"/>
      <text x="453" y="226" text-anchor="middle" fill="${p2 ? '#FFFFFF' : '#312E81'}" font-size="10.8" font-weight="800" font-family="'IBM Plex Mono', monospace">(42,"report.pdf")</text>
      <text x="453" y="242" text-anchor="middle" fill="${p2 ? '#DCFCE7' : '#4338CA'}" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">ext=[(400,8),(620,4)]</text>

      <rect x="558" y="210" width="116" height="40" rx="4" fill="#FFFFFF" stroke="#CBD5E1"/>
      <text x="616" y="227" text-anchor="middle" fill="#475569" font-size="9.8" font-weight="700" font-family="'IBM Plex Mono', monospace">(42,"slides.key")</text>
      <text x="616" y="242" text-anchor="middle" fill="#94A3B8" font-size="8.8" font-family="'IBM Plex Mono', monospace">CNID=921</text>

      <!-- Pointers to Physical SSD Matrix + Extents Overflow -->
      <path d="M 412 260 C 356 276 300 284 256 294" fill="none" stroke="${p3 ? '#16A34A' : '#CBD5E1'}" stroke-width="${p3 ? 2.8 : 1.5}" class="${p3 && anim ? 's26-sp-flow' : ''}" marker-end="url(#sp2-ag)"/>
      <path d="M 502 260 L 568 294" fill="none" stroke="${p3 ? '#D97706' : '#CBD5E1'}" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#sp2-ay)"/>
      ${p3 && anim ? `<circle r="4.5" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.05s" repeatCount="indefinite"><mpath href="#sp2-p-ld"/></animateMotion></circle>` : ''}

      <!-- CRISP LIGHT 24-SECTOR PHYSICAL SSD MATRIX -->
      <rect x="14" y="296" width="448" height="98" rx="7" fill="#FFFFFF" stroke="${p3 ? '#16A34A' : '#CBD5E1'}" stroke-width="${p3 ? 2 : 1.4}"/>
      <text x="28" y="314" fill="#0F1D3A" font-size="9.8" font-weight="800" font-family="'IBM Plex Mono', monospace">MA TRẬN SECTOR Ổ ĐĨA · <tspan fill="#2563EB">EXTENT #1 (400–407)</tspan> + <tspan fill="#16A34A">EXTENT #2 (620–623)</tspan></text>
      ${diskBlocks
        .map((blk, i) => {
          const col = i % 12;
          const row = Math.floor(i / 12);
          const x = 24 + col * 35.8;
          const y = 324 + row * 31;
          const isExt1 = blk >= 400 && blk <= 407;
          const isExt2 = blk >= 620 && blk <= 623;
          const active = p3 && (isExt1 || isExt2);
          const fill = active ? (isExt1 ? '#2563EB' : '#16A34A') : '#F1F5F9';
          const stroke = active ? (isExt1 ? '#1D4ED8' : '#15803D') : '#CBD5E1';
          const fg = active ? '#FFFFFF' : '#64748B';
          return `<rect x="${x}" y="${y}" width="31" height="25" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 1.5 : 1}" class="${active && anim ? 's26-sector-lit' : ''}" style="--si:${i % 12}"/><text x="${x + 15.5}" y="${y + 16}" text-anchor="middle" fill="${fg}" font-size="9" font-weight="800" font-family="'IBM Plex Mono', monospace">${blk}</text>`;
        })
        .join('')}

      <!-- Extents Overflow B-tree Coprocessor Box (Soft Warm Amber) -->
      <rect x="476" y="296" width="210" height="98" rx="7" fill="${p3 ? '#FFFBEB' : '#FFFFFF'}" stroke="${p3 ? '#D97706' : '#CBD5E1'}" stroke-width="${p3 ? 1.9 : 1.3}"/>
      <text x="581" y="317" text-anchor="middle" fill="#B45309" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">EXTENTS OVERFLOW B+</text>
      <text x="581" y="340" text-anchor="middle" fill="#78350F" font-size="10.8" font-weight="700">Nếu tệp vỡ &gt; 8 mảnh,</text>
      <text x="581" y="358" text-anchor="middle" fill="#78350F" font-size="10.8" font-weight="700">phần mảnh dư tự động</text>
      <text x="581" y="376" text-anchor="middle" fill="#78350F" font-size="10.8" font-weight="700">tra cứu trên cây B-tree thứ 2!</text>

      <!-- Bottom Speed Comparison Bar -->
      <rect x="14" y="408" width="672" height="58" rx="8" fill="#FFFFFF" stroke="#C7D2FE" stroke-width="1.4"/>
      <text x="28" y="429" fill="#4338CA" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">HFS+ CATALOG B-TREE</text>
      <rect x="198" y="418" width="474" height="13" rx="6.5" fill="#E2E8F0"/>
      <rect x="198" y="418" width="16" height="13" rx="6.5" fill="#4338CA"/>
      <text x="224" y="429" fill="#312E81" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">3 lần đọc node (O(log N) trên 50.000 tệp)</text>

      <text x="28" y="454" fill="#B91C1C" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">DUYỆT TUYẾN TÍNH</text>
      <rect x="198" y="443" width="474" height="13" rx="6.5" fill="#E2E8F0"/>
      <rect x="198" y="443" width="${linBarW}" height="13" rx="6.5" fill="#EF4444"/>
      <text x="664" y="454" text-anchor="end" fill="${linBarW > 300 ? '#FFFFFF' : '#991B1B'}" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">~25.000 bước</text>
    </svg>`;
  }

  // 03 · Berkeley DB — Crisp Light Teal Zero-Hop In-Process RAM Engine + Sliding Cursor
  const p0 = phase >= 0;
  const p1 = phase >= 1;
  const p2 = phase >= 2;
  const p3 = phase >= 3;
  const cursorX = p3 ? 470 : p2 ? 344 : 218;
  const streamCount = p3 ? 3 : p2 ? 2 : p1 ? 1 : 0;
  const tcpBarW = p3 ? 474 : p2 ? 330 : p1 ? 185 : 70;

  return `
  <svg class="s26-sp-svg" viewBox="0 0 700 478" role="img" aria-label="Mô phỏng kiến trúc Berkeley DB Embedded B-tree và Cursor">
    <defs>
      <marker id="sp3-at" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#0F766E"/>
      </marker>
      <path id="sp3-p-rl" d="M 350 138 L 350 184"/>
      <path id="sp3-p-out" d="M ${cursorX} 274 L ${cursorX} 330"/>
    </defs>

    <rect x="0" y="0" width="700" height="478" rx="10" fill="#F7FCFB"/>
    <g opacity="0.55" stroke="#CCFBF1" stroke-width="0.9">
      ${Array.from({ length: 14 }, (_, i) => `<line x1="${(i + 1) * 50}" y1="0" x2="${(i + 1) * 50}" y2="478"/>`).join('')}
      ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${(i + 1) * 50}" x2="700" y2="${(i + 1) * 50}"/>`).join('')}
    </g>

    <!-- In-Process Embedded Boundary Bar -->
    <rect x="14" y="12" width="672" height="58" rx="8" fill="#FFFFFF" stroke="#99F6E4" stroke-width="1.5"/>
    <rect x="24" y="20" width="182" height="24" rx="4" fill="#0F766E"/>
    <circle cx="37" cy="32" r="3.4" fill="#4ADE80" class="${anim ? 's26-pulse' : ''}"/>
    <text x="120" y="36" text-anchor="middle" fill="#FFFFFF" font-size="10.4" font-weight="800" font-family="'IBM Plex Mono', monospace">APP PROCESS · 0 TCP HOP</text>
    <text x="218" y="36" fill="#0F1D3A" font-size="11.8" font-weight="700" font-family="'IBM Plex Mono', monospace">
      <tspan fill="#0F766E" font-weight="800">cursor.set_range(101)</tspan> → <tspan fill="#B45309" font-weight="800">cursor.next()</tspan> [101..103]
    </text>

    <line x1="24" y1="48" x2="676" y2="48" stroke="#E2E8F0" stroke-width="1"/>
    <text x="26" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">LATENCY: <tspan fill="#15803D" font-weight="800">~8 µs (RAM)</tspan></text>
    <text x="195" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">NETWORK HOPS: <tspan fill="#0F766E" font-weight="800">0</tspan></text>
    <text x="330" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">STREAMED: <tspan fill="#0F766E" font-weight="800">${streamCount} / 3 KV pairs</tspan></text>
    <text x="515" y="62" fill="#475569" font-size="10" font-weight="700" font-family="'IBM Plex Mono', monospace">ACID: <tspan fill="#15803D" font-weight="800">WAL ACTIVE ●</tspan></text>

    <!-- 3D Light Root Node + WAL Telemetry Card -->
    <polygon points="224,86 232,79 484,79 476,86" fill="${p0 ? '#CCFBF1' : '#E2E8F0'}" stroke="${p0 ? '#0F766E' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
    <polygon points="476,86 484,79 484,131 476,138" fill="${p0 ? '#5EEAD4' : '#CBD5E1'}" stroke="${p0 ? '#0F766E' : '#94A3B8'}" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="224" y="86" width="252" height="52" rx="4" fill="#FFFFFF" stroke="${p0 ? '#0F766E' : '#94A3B8'}" stroke-width="${p0 ? 2.1 : 1.4}"/>
    <text x="350" y="104" text-anchor="middle" fill="#0F766E" font-size="9.8" font-weight="800" font-family="'IBM Plex Mono', monospace">BDB B-TREE ROOT (SHARED PAGE CACHE)</text>
    <text x="350" y="126" text-anchor="middle" fill="#0F1D3A" font-size="16" font-weight="800" font-family="'IBM Plex Mono', monospace">100   <tspan fill="#5EEAD4">|</tspan>   200</text>

    <!-- WAL + Lock Manager Box -->
    <rect x="502" y="88" width="184" height="48" rx="6" fill="#F0FDF4" stroke="#16A34A" stroke-width="1.5"/>
    <circle cx="518" cy="105" r="4" fill="#16A34A" class="${anim ? 's26-pulse' : ''}"/>
    <text x="598" y="108" text-anchor="middle" fill="#15803D" font-size="10" font-weight="800" font-family="'IBM Plex Mono', monospace">WAL + LOCK MGR</text>
    <text x="594" y="125" text-anchor="middle" fill="#166534" font-size="10" font-weight="700">ACID · đa luồng an toàn</text>

    <!-- Edge Root -> Leaf Page #07 -->
    <path d="M 350 138 L 350 184" fill="none" stroke="${p1 ? '#0F766E' : '#CBD5E1'}" stroke-width="${p1 ? 2.8 : 1.5}" class="${p1 && anim ? 's26-sp-flow' : ''}" marker-end="url(#sp3-at)"/>
    ${p1 && anim ? `<circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="0.95s" repeatCount="indefinite"><mpath href="#sp3-p-rl"/></animateMotion></circle>` : ''}

    <!-- Leaf Page #07 Ordered KV Slots -->
    <rect x="20" y="186" width="660" height="106" rx="8" fill="#FFFFFF" stroke="${p1 ? '#0F766E' : '#CBD5E1'}" stroke-width="${p1 ? 2.1 : 1.4}"/>
    <text x="38" y="205" fill="#0F766E" font-size="9.8" font-weight="800" font-family="'IBM Plex Mono', monospace">LEAF PAGE #07 · CÁC CẶP KHÓA–GIÁ TRỊ LIỀN KỀ TRONG RAM (O(1) MỖI BƯỚC CURSOR)</text>

    ${[
      { x: 34, k: '98', v: '"Hà"', hit: false, activeNow: false },
      { x: 160, k: '101', v: '"An"', hit: p1, activeNow: phase === 1 },
      { x: 286, k: '102', v: '"Bình"', hit: p2, activeNow: phase === 2 },
      { x: 412, k: '103', v: '"Chi"', hit: p3, activeNow: phase === 3 },
      { x: 538, k: '108', v: '"Duy"', hit: false, activeNow: false },
    ]
      .map(
        (s) => `
      <rect x="${s.x}" y="216" width="116" height="62" rx="6" fill="${s.hit ? '#DCFCE7' : '#F8FAFC'}" stroke="${s.activeNow ? '#D97706' : s.hit ? '#16A34A' : '#CBD5E1'}" stroke-width="${s.activeNow ? 2.6 : s.hit ? 1.8 : 1.2}" opacity="${!s.hit && p1 ? 0.52 : 1}"/>
      <text x="${s.x + 58}" y="240" text-anchor="middle" fill="${s.hit ? '#15803D' : '#0F766E'}" font-size="14" font-weight="800" font-family="'IBM Plex Mono', monospace">k = ${s.k}</text>
      <text x="${s.x + 58}" y="263" text-anchor="middle" fill="${s.hit ? '#0F1D3A' : '#64748B'}" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${s.v}</text>
    `,
      )
      .join('')}

    <!-- Clean Sliding Amber Cursor Pointer -->
    ${
      p1
        ? `
      <g>
        <line x1="${cursorX}" y1="278" x2="${cursorX}" y2="330" stroke="#D97706" stroke-width="2.2" stroke-dasharray="4 3"/>
        <polygon points="${cursorX},296 ${cursorX - 10},309 ${cursorX + 10},309" fill="#D97706"/>
        <rect x="${cursorX - 50}" y="307" width="100" height="22" rx="11" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6"/>
        <text x="${cursorX}" y="322" text-anchor="middle" fill="#92400E" font-size="10.4" font-weight="800" font-family="'IBM Plex Mono', monospace">CURSOR ▲</text>
      </g>
      ${anim ? `<circle r="4.2" fill="#D97706" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="0.8s" repeatCount="indefinite"><mpath href="#sp3-p-out"/></animateMotion></circle>` : ''}
    `
        : ''
    }

    <!-- Live Streaming Output Bar (Crisp Light Emerald) -->
    <rect x="20" y="338" width="660" height="44" rx="7" fill="#F0FDF4" stroke="#16A34A" stroke-width="1.6"/>
    <rect x="30" y="348" width="98" height="24" rx="4" fill="#16A34A"/>
    <text x="79" y="364" text-anchor="middle" fill="#FFFFFF" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">STREAM OUT</text>
    <text x="142" y="364" fill="#14532D" font-size="11.5" font-weight="700" font-family="'IBM Plex Mono', monospace">
      ${
        p3
          ? '[(101,"An"), (102,"Bình"), (103,"Chi")]   ✓ 3 bản ghi · 0 lần sort!'
          : p2
            ? '[(101,"An"), (102,"Bình"), ...]   → cursor.next() O(1)'
            : p1
              ? '[(101,"An"), ...]   ← seek(101) O(log N)'
              : 'Đang khởi tạo cursor.set_range(101)...'
      }
    </text>

    <!-- Bottom Embedded vs Client-Server Latency Bar -->
    <rect x="14" y="400" width="672" height="66" rx="8" fill="#FFFFFF" stroke="#99F6E4" stroke-width="1.4"/>
    <text x="28" y="422" fill="#0F766E" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">EMBEDDED BDB (RAM)</text>
    <rect x="198" y="411" width="474" height="14" rx="7" fill="#E2E8F0"/>
    <rect x="198" y="411" width="18" height="14" rx="7" fill="#0D9488"/>
    <text x="224" y="422" fill="#0F766E" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">~8 µs · 0 TCP hop · hỗ trợ Range + Prefix Scan</text>

    <text x="28" y="450" fill="#B91C1C" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">CLIENT–SERVER TCP</text>
    <rect x="198" y="439" width="474" height="14" rx="7" fill="#E2E8F0"/>
    <rect x="198" y="439" width="${tcpBarW}" height="14" rx="7" fill="#EF4444"/>
    <text x="664" y="450" text-anchor="end" fill="${tcpBarW > 300 ? '#FFFFFF' : '#991B1B'}" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">~450 µs (56×)</text>
  </svg>`;
}

const slide26: SlideDef = {
  number: 27,
  title: 'Ba ứng dụng của các khóa có thứ tự',
  chapter: '5. Các biến thể và ứng dụng',
  theme: 'white',
  stepCount: 3,
  leadIn: '“Ở cả ba ví dụ, dữ liệu được sắp thứ tự. Ứng dụng quyết định khóa nào giúp trả lời câu hỏi thường gặp.”',
  fullScript:
    'Với ưu thế về I/O và duyệt khoảng, B-tree cùng các biến thể trở thành xương sống của ba nhóm hệ thống lớn: Thứ nhất, Cơ sở dữ liệu như MySQL InnoDB dùng chỉ mục có thứ tự để tìm bản ghi và lọc khoảng thay vì quét toàn bảng. Thứ hai, Hệ thống tệp như HFS+ (Catalog B-tree) hay XFS quản lý thông tin tệp, thư mục và vùng nhớ trống trên đĩa. Thứ ba, Kho khóa–giá trị như Berkeley DB (Btree) duy trì các cặp khóa–giá trị có thứ tự để tìm một khóa và dịch con trỏ đọc tuần tự. Câu hỏi dẫn sang phần XFS: nếu dữ liệu là các vùng trống trên đĩa, ta sẽ sắp xếp khóa theo tiêu chí gì?',
  fullView: {
    summary: 'Ba nhóm ứng dụng thực tế tiêu biểu của B-tree và biến thể: MySQL InnoDB, HFS+ Catalog B-tree, Berkeley DB Btree.',
    sections: [
      {
        heading: 'Ba hệ thống thực tế',
        bodyHtml:
          '<ol>' +
          '<li><strong>01 · Cơ sở dữ liệu (MySQL · InnoDB):</strong> Lập chỉ mục B+ Tree để tìm bản ghi theo khóa và lọc theo khoảng, thay vì quét toàn bộ bảng.</li>' +
          '<li><strong>02 · Hệ thống tệp (HFS+ · Catalog B-tree):</strong> Quản lý thông tin tệp và thư mục; tra cứu tên tệp mà không cần duyệt lần lượt mọi mục.</li>' +
          '<li><strong>03 · Kho khóa–giá trị (Berkeley DB · Btree):</strong> Lưu các cặp khóa–giá trị theo thứ tự; hỗ trợ tìm một khóa và duyệt các khóa liên tiếp.</li>' +
          '</ol>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame s26-canva-frame">
        <header class="s26-canva-head">
          <div class="s26-head-row">
            <div>
              <h1 class="s26-canva-title">Ứng dụng cơ bản của <span>B-tree</span></h1>
              <p class="s26-canva-sub">B-tree và các biến thể giúp tra cứu dữ liệu có thứ tự trên bộ nhớ ngoài.</p>
            </div>
            <span class="s26-click-hint">Nhấn vào từng ô để phóng to tràn sân khấu &amp; chạy mô phỏng 4 pha</span>
          </div>
        </header>

        <div class="s26-canva-cards" data-role="cards-grid">
          <article class="s26-card" data-app="1" tabindex="0">
            <div class="s26-card__band"><span class="s26-num">01</span><h3>Cơ sở dữ liệu</h3><span class="s26-var-tag">B+ Tree</span></div>
            <div class="s26-card__body">
              <div class="s26-card__main">
                <div class="s26-impl">MySQL • InnoDB</div>
                <div class="s26-illus-box" data-role="illus-1"></div>
                <p class="s26-summary-p">Lập chỉ mục để tìm bản ghi theo khóa và lọc theo khoảng, thay vì quét toàn bộ bảng.</p>
                <button type="button" class="s26-qbtn" data-qapp="1">▶ <code>WHERE id BETWEEN 20 AND 40</code></button>
                <div class="s26-qout" data-qout="1">Nhấn để mở sơ đồ kiến trúc đầy đủ ↗</div>
              </div>
            </div>
          </article>

          <article class="s26-card" data-app="2" tabindex="0">
            <div class="s26-card__band"><span class="s26-num">02</span><h3>Hệ thống tệp</h3><span class="s26-var-tag">Catalog B-tree</span></div>
            <div class="s26-card__body">
              <div class="s26-card__main">
                <div class="s26-impl">HFS+ • Catalog B-tree</div>
                <div class="s26-illus-box" data-role="illus-2"></div>
                <p class="s26-summary-p">Quản lý thông tin tệp và thư mục. Tra cứu tên tệp mà không cần duyệt lần lượt mọi mục.</p>
                <button type="button" class="s26-qbtn" data-qapp="2">▶ <code>lookup("/docs/report.pdf")</code></button>
                <div class="s26-qout" data-qout="2">Nhấn để mở sơ đồ kiến trúc đầy đủ ↗</div>
              </div>
            </div>
          </article>

          <article class="s26-card" data-app="3" tabindex="0">
            <div class="s26-card__band"><span class="s26-num">03</span><h3>Kho khóa–giá trị</h3><span class="s26-var-tag">B-tree / B+</span></div>
            <div class="s26-card__body">
              <div class="s26-card__main">
                <div class="s26-impl">Berkeley DB • Btree</div>
                <div class="s26-illus-box" data-role="illus-3"></div>
                <p class="s26-summary-p">Lưu các cặp khóa–giá trị theo thứ tự. Hỗ trợ tìm một khóa và duyệt các khóa liên tiếp.</p>
                <button type="button" class="s26-qbtn" data-qapp="3">▶ <code>cursor.scan(101..103)</code></button>
                <div class="s26-qout" data-qout="3">Nhấn để mở sơ đồ kiến trúc đầy đủ ↗</div>
              </div>
            </div>
          </article>
        </div>

        <div class="s26-canva-footer">
          <strong>Giữ khóa có thứ tự để tra cứu nhanh và đọc dữ liệu theo khoảng.</strong>
          <span class="s26-q" data-role="q-xfs">Câu hỏi mở: Nếu dữ liệu là <em>vùng trống trên đĩa</em>, sắp xếp theo gì?</span>
        </div>

        <!-- Full-Stage Interactive Architecture Spotlight Overlay -->
        <div class="s26-spotlight" data-role="spotlight" hidden>
          <div class="s26-sp-bar">
            <div class="s26-sp-tabs" data-role="sp-tabs">
              <button type="button" class="s26-sp-tab" data-sp-open="1">01 · MySQL InnoDB</button>
              <button type="button" class="s26-sp-tab" data-sp-open="2">02 · Apple HFS+</button>
              <button type="button" class="s26-sp-tab" data-sp-open="3">03 · Berkeley DB</button>
            </div>
            <div class="s26-sp-acts">
              <button type="button" class="s26-mini-btn s26-mini-btn--next" data-sp-next>Bước tiếp →</button>
              <button type="button" class="s26-mini-btn" data-sp-replay>↺ Chạy 4 pha</button>
              <button type="button" class="s26-mini-btn s26-mini-btn--close" data-sp-close>✕ Đóng (Esc)</button>
            </div>
          </div>
          <div class="s26-sp-head">
            <div>
              <h2 class="s26-sp-title" data-role="sp-title"></h2>
              <p class="s26-sp-sub" data-role="sp-sub"></p>
            </div>
            <span class="s26-sp-tag" data-role="sp-tag"></span>
          </div>
          <div class="s26-sp-body">
            <div class="s26-sp-visual">
              <div class="s26-sp-svg-host" data-role="sp-svg"></div>
            </div>
            <div class="s26-sp-info">
              <div class="s26-sp-specs" data-role="sp-specs"></div>
              <div class="s26-sp-timeline" data-role="sp-timeline"></div>
              <div class="s26-sp-vs" data-role="sp-vs"></div>
              <div class="s26-takeaway" data-role="sp-takeaway"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    const spotlight = ctx.slideEl.querySelector<HTMLElement>('[data-role="spotlight"]')!;
    const spTitle = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-title"]')!;
    const spSub = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-sub"]')!;
    const spTag = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-tag"]')!;
    const spSvg = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-svg"]')!;
    const spSpecs = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-specs"]')!;
    const spTimeline = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-timeline"]')!;
    const spVs = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-vs"]')!;
    const spTakeaway = ctx.slideEl.querySelector<HTMLElement>('[data-role="sp-takeaway"]')!;
    const cards = Array.from(ctx.slideEl.querySelectorAll<HTMLElement>('.s26-card'));

    const renderPhase = (id: number, phase: number) => {
      ctx.slideEl.dataset.spPhase = String(phase);
      spSvg.innerHTML = buildS26DeepSvg(id, phase, ctx.getReducedMotion());
      spTimeline.querySelectorAll<HTMLElement>('.s26-trace-step').forEach((el, idx) => {
        el.classList.toggle('is-now', idx === phase);
        el.classList.toggle('is-done', idx < phase);
      });
    };

    const startAutoPhases = (id: number) => {
      stopS26Timers(ctx.slideEl);
      if (ctx.getReducedMotion()) {
        renderPhase(id, 3);
        return;
      }
      const timers: number[] = [];
      s26SpotlightTimers.set(ctx.slideEl, timers);

      if (id === 1) soundFx.playRangeScan(4);
      else if (id === 2) soundFx.playDiskSeek();
      else soundFx.playBisectProbe(1);

      renderPhase(id, 0);
      [1, 2, 3].forEach((ph) => {
        timers.push(
          window.setTimeout(() => {
            renderPhase(id, ph);
            if (ph < 3) soundFx.playStepTick(ph, 3, 'ch5');
            else soundFx.playSuccess();
          }, ph * 880),
        );
      });
    };

    const closeSpotlight = () => {
      stopS26Timers(ctx.slideEl);
      spotlight.hidden = true;
      spotlight.classList.remove('is-open');
      ctx.slideEl.dataset.expandedApp = '';
    };

    const openSpotlight = (id: number) => {
      const d = S26_DETAILS[id];
      if (!d) return;
      ctx.slideEl.dataset.expandedApp = String(id);
      spotlight.dataset.spTheme = d.theme;
      spotlight.hidden = false;
      spotlight.classList.remove('is-open');
      void spotlight.offsetWidth;
      spotlight.classList.add('is-open');

      ctx.slideEl.querySelectorAll<HTMLElement>('[data-sp-open]').forEach((btn) => {
        btn.classList.toggle('is-on', Number(btn.dataset.spOpen) === id);
      });

      spTitle.textContent = `${d.num} · ${d.title}`;
      spSub.textContent = d.subtitle;
      spTag.textContent = d.tag;

      spSpecs.innerHTML = d.specs
        .map(
          (sp, i) =>
            `<div class="s26-spec-chip" style="--si:${i}"><span>${sp.k}</span><strong class="s26-spec-hero">${sp.big}</strong><em>${sp.v}</em></div>`,
        )
        .join('');

      spTimeline.innerHTML = d.phases
        .map(
          (ph, i) => `
        <button type="button" class="s26-trace-step" data-jump-phase="${i}">
          <span class="s26-trace-dot">${i + 1}</span>
          <div>
            <strong>${ph.step}</strong>
            <p>${ph.detail}</p>
          </div>
        </button>`,
        )
        .join('');

      spTimeline.querySelectorAll<HTMLButtonElement>('[data-jump-phase]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          stopS26Timers(ctx.slideEl);
          const ph = Number(btn.dataset.jumpPhase);
          soundFx.playStepTick(ph + 1, 4, 'ch5');
          renderPhase(id, ph);
        });
      });

      spVs.innerHTML = `
        <div class="s26-vs-row is-bad"><span>✕</span><p>${d.versus.bad}</p></div>
        <div class="s26-vs-row is-good"><span>✓</span><p>${d.versus.good}</p></div>
      `;
      spTakeaway.innerHTML = `<strong>Điểm mấu chốt:</strong> ${d.takeaway}`;

      startAutoPhases(id);
    };

    cards.forEach((card) => {
      const id = Number(card.dataset.app);
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        openSpotlight(id);
      });
    });

    spotlight.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-sp-open]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openSpotlight(Number(btn.dataset.spOpen));
      });
    });

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-sp-next]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stopS26Timers(ctx.slideEl);
      const id = Number(ctx.slideEl.dataset.expandedApp || '1');
      const cur = Number(ctx.slideEl.dataset.spPhase || '0');
      const next = (cur + 1) % 4;
      soundFx.playStepTick(next + 1, 4, 'ch5');
      renderPhase(id, next);
    });

    spSvg.addEventListener('click', (e) => {
      e.stopPropagation();
      stopS26Timers(ctx.slideEl);
      const id = Number(ctx.slideEl.dataset.expandedApp || '1');
      const cur = Number(ctx.slideEl.dataset.spPhase || '0');
      const next = (cur + 1) % 4;
      soundFx.playStepTick(next + 1, 4, 'ch5');
      renderPhase(id, next);
    });

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-sp-replay]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = Number(ctx.slideEl.dataset.expandedApp || '1');
      startAutoPhases(id);
    });

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-sp-close]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      soundFx.playOrderDial(2);
      closeSpotlight();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !spotlight.hidden) {
        e.preventDefault();
        e.stopImmediatePropagation();
        soundFx.playOrderDial(2);
        closeSpotlight();
      }
    });
  },
  renderStep(step, _prev, ctx) {
    stopS26Timers(ctx.slideEl);
    const spotlight = ctx.slideEl.querySelector<HTMLElement>('[data-role="spotlight"]');
    if (spotlight) {
      spotlight.hidden = true;
      spotlight.classList.remove('is-open');
    }
    ctx.slideEl.dataset.expandedApp = '';

    const cards = ctx.slideEl.querySelectorAll<HTMLElement>('.s26-card');
    const q = ctx.slideEl.querySelector<HTMLElement>('[data-role="q-xfs"]')!;

    ctx.slideEl.querySelector<HTMLElement>('[data-role="illus-1"]')!.innerHTML = s26InnoDbSvg(step >= 1);
    ctx.slideEl.querySelector<HTMLElement>('[data-role="illus-2"]')!.innerHTML = s26HfsSvg(step >= 2);
    ctx.slideEl.querySelector<HTMLElement>('[data-role="illus-3"]')!.innerHTML = s26BdbSvg(step >= 3);

    cards.forEach((c) => {
      const idx = Number(c.dataset.app);
      c.classList.toggle('is-dim', step < idx);
      c.classList.toggle('is-lit-card', step === idx);
    });
    q.classList.toggle('is-visible', step >= 3);
  },
  cancelAnimations(slideEl) {
    stopS26Timers(slideEl);
    const spotlight = slideEl.querySelector<HTMLElement>('[data-role="spotlight"]');
    if (spotlight) {
      spotlight.hidden = true;
      spotlight.classList.remove('is-open');
    }
    slideEl.dataset.expandedApp = '';
  },
};

// ============================================================================
// SLIDE 27 — XFS cần 10 block liền nhau
// ============================================================================
const XFS_EXTENTS: [number, number][] = [
  [100, 8],
  [200, 20],
  [300, 6],
  [400, 12],
  [500, 4],
  [600, 16],
];

const slide27: SlideDef = {
  number: 28,
  title: 'XFS cần 10 block liền nhau',
  chapter: '5. Các biến thể và ứng dụng · XFS',
  theme: 'xfs-blue',
  stepCount: 3,
  leadIn: '“Ta biết tổng là 66. Con số nào trong sáu bản ghi mới cho biết một yêu cầu dài 10 có được đáp ứng?”',
  fullScript:
    'Xét bài toán thực tế trong hệ thống tệp XFS trên Linux: một tệp cần xin cấp phát thêm 10 block trống liền nhau trong một nhóm cấp phát (Allocation Group — AG). Nếu trên đĩa có 10 block trống nhưng chia cắt thành 6 block và 4 block rời rạc thì dải dài nhất chỉ là 6 — không đủ; hệ thống bắt buộc cần một dải liên tục dài ít nhất 10 block. Ví dụ thực tế đang xét có 66 block trống chia thành 6 vùng (block đầu, độ dài): (100, 8), (200, 20), (300, 6), (400, 12), (500, 4), (600, 16). Ba vùng có độ dài 12, 16, 20 đều đủ chỗ. Làm sao XFS tìm ngay vùng dài ít nhất 10 block mà không phải duyệt tuần tự?',
  fullView: {
    summary: 'Bài toán cấp phát 10 block liên tục trong một Allocation Group (AG) của hệ thống tệp XFS.',
    sections: [
      {
        heading: 'Tổng số block trống ≠ Độ dài liên tục',
        bodyHtml:
          '<p>Hàng A có <code>6 + 4 = 10</code> block trống nhưng bị ngắt bởi 2 block đã dùng → dải liên tục dài nhất chỉ là <strong>6</strong> (không đủ).</p>' +
          '<p>Hàng B có <strong>10 block trống liền nhau</strong> → khung đo 10 ô vừa khít (đủ chỗ).</p>',
      },
      {
        heading: 'Bộ dữ liệu 6 vùng trống (tổng 66 block)',
        bodyHtml:
          '<p>Các cặp <code>(block đầu, độ dài)</code>: <code>(100, 8)</code>, <code>(200, 20)</code>, <code>(300, 6)</code>, <code>(400, 12)</code>, <code>(500, 4)</code>, <code>(600, 16)</code>. Các vùng đáp ứng yêu cầu ≥ 10 là độ dài <strong>12, 16, 20</strong>.</p>',
      },
    ],
    references: XFS_REFS,
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title"><span>Bài toán XFS:</span> Tìm 10 block liền nhau</h1>
            <p class="slide-lead">Tệp cần thêm chỗ. XFS phải tìm một vùng trống đủ dài trong một nhóm cấp phát (AG).</p>
          </div>
          <div class="xfs-legend">
            <span><i class="lg-dot lg-free">○</i> Trống</span>
            <span><i class="lg-dot lg-used">■</i> Đã dùng</span>
            <small>Mỗi ô = 1 block</small>
          </div>
        </header>

        <div class="s27-rows">
          <div class="canva-card s27-row" data-row="a">
            <div class="s27-row__head">
              <strong>Hàng A · 6 + 4 block trống rời rạc</strong>
              <span class="badge-err">Dải dài nhất: 6 · Không đủ!</span>
            </div>
            ${xfsBlockRowHtml(['free', 'free', 'free', 'free', 'free', 'free', 'used', 'used', 'free', 'free', 'free', 'free'], { windowStart: 0, windowLen: 10, windowFit: false })}
          </div>

          <div class="canva-card s27-row" data-row="b">
            <div class="s27-row__head">
              <strong>Hàng B · 10 block trống liền nhau</strong>
              <span class="badge-ok">Dải dài nhất: 10 · Đủ chỗ</span>
            </div>
            ${xfsBlockRowHtml(['used', 'free', 'free', 'free', 'free', 'free', 'free', 'free', 'free', 'free', 'free', 'used'], { windowStart: 1, windowLen: 10, windowFit: true })}
          </div>
        </div>

        <div class="canva-card s27-extents" data-role="extents">
          <div class="s27-ext-head">
            <strong>Ví dụ đang xét: 66 block trống chia thành 6 vùng <code>(block đầu, độ dài)</code></strong>
            <span class="ext-hint">Nhấn vào từng vùng để kiểm tra đủ ≥ 10 block!</span>
          </div>
          <div class="ext-grid">
            ${XFS_EXTENTS.map(
              ([start, len], idx) => `
              <button type="button" class="ext-card" style="--ei:${idx}" data-ext-len="${len}">
                <span class="ext-tuple">(${start}, <strong>${len}</strong>)</span>
                <span class="ext-bar-track" aria-hidden="true">
                  <span class="ext-bar-fill${len >= 10 ? ' is-pass' : ''}" style="width:${Math.round((len / 20) * 100)}%"></span>
                  <span class="ext-bar-thresh" title="Ngưỡng 10 block"></span>
                </span>
                <span class="ext-badge" data-role="eb">${len >= 10 ? '≥ 10 · Nhấn kiểm tra' : '< 10 · Nhấn kiểm tra'}</span>
              </button>
            `,
            ).join('')}
          </div>
        </div>

        <div class="xfs-conclusion-strip">
          <strong>Câu hỏi:</strong> Làm sao tìm ngay một vùng dài ít nhất 10 block mà không duyệt tuần tự?
          <span>Nguồn: Tài liệu XFS · Allocation Groups</span>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.ext-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        const len = Number(card.dataset.extLen);
        const ok = len >= 10;
        card.classList.toggle('is-ok', ok);
        card.classList.toggle('is-no', !ok);
        card.querySelector<HTMLElement>('[data-role="eb"]')!.textContent = ok ? `Đủ chỗ (≥ 10)` : `Chưa đủ (< 10)`;
      });
    });
  },
  renderStep(step, _prev, ctx) {
    const rowA = ctx.slideEl.querySelector<HTMLElement>('[data-row="a"]')!;
    const rowB = ctx.slideEl.querySelector<HTMLElement>('[data-row="b"]')!;
    const ext = ctx.slideEl.querySelector<HTMLElement>('[data-role="extents"]')!;

    rowA.classList.toggle('is-dim', step < 1);
    rowA.classList.toggle('is-active-card', step === 1);
    rowB.classList.toggle('is-dim', step < 2);
    rowB.classList.toggle('is-active-card', step === 2);
    ext.classList.toggle('is-dim', step < 3);
    ext.classList.toggle('is-active-card', step === 3);
  },
};

// ============================================================================
// SLIDE 28 — XFS dùng cntbt và bnobt
// ============================================================================
const slide28: SlideDef = {
  number: 29,
  title: 'XFS dùng cntbt và bnobt',
  chapter: '5. Các biến thể và ứng dụng · XFS',
  theme: 'white',
  stepCount: 4,
  leadIn: '“Vẫn là thông tin về các vùng trống trong cùng AG. Khi xin chỗ mình biết độ dài; khi trả chỗ mình biết địa chỉ. Mỗi câu hỏi cần một thứ tự khóa.”',
  fullScript:
    'XFS duy trì song song hai cây B+ trên cùng tập vùng trống của một Allocation Group: Cây trái cntbt sắp xếp theo (độ dài, block đầu), gốc rút gọn [4 | 8 | 16] là mốc độ dài nhỏ nhất mỗi nhánh. Khi cần 10 block liền nhau (trước khi cấp), vì 8 ≤ 10 < 16 nên đi vào lá giữa [(8, ở 100), (12, ở 400)], bỏ qua 8 và chọn vùng dài 12 ở block 400. (Lưu ý: đây là minh họa tra theo kích thước; bộ cấp phát thực tế còn xét vị trí và căn chỉnh.) Cây phải bnobt sắp xếp theo (block đầu, độ dài), gốc [100 | 300 | 500]. Sau khi đã cấp 400–409 (còn lại (410, dài 2)), khi tệp trả lại 400–409, XFS tra theo địa chỉ 410 (300 ≤ 410 < 500) xuống lá [(300, 6), (410, 2)], phát hiện 410–411 nằm ngay sau 409 để gộp thành vùng lớn duy nhất.',
  fullView: {
    summary: 'Hai cây B+ song song trong mỗi XFS Allocation Group: cntbt (tra theo độ dài) và bnobt (tra theo địa chỉ block đầu).',
    sections: [
      {
        heading: 'cntbt · Tìm vùng đủ dài (Trước khi cấp)',
        bodyHtml:
          '<p>Sắp xếp theo <code>(độ dài, block đầu)</code>. Gốc <code>[4 | 8 | 16]</code> → <code>8 ≤ 10 &lt; 16</code> → lá <code>[(8, 100), (12, 400)]</code> → bỏ qua 8, chọn <strong>(400, 12)</strong>.</p>' +
          '<p><em>Ghi chú kỹ thuật:</em> Đây là minh họa tra theo kích thước; bộ cấp phát XFS thực tế còn xét vị trí gần và căn chỉnh (alignment).</p>',
      },
      {
        heading: 'bnobt · Tìm vùng liền kề (Sau khi cấp, trước khi thu hồi)',
        bodyHtml:
          '<p>Sắp xếp theo <code>(block đầu, độ dài)</code>; vùng (400, 12) đã đổi thành <code>(410, 2)</code>. Khi trả <code>400–409</code>, tra địa chỉ <code>410</code> (<code>300 ≤ 410 &lt; 500</code>) → gặp <code>(410, dài 2)</code> nằm sát sau 409 → gộp!</p>',
      },
    ],
    references: XFS_REFS,
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><span>Giải pháp XFS:</span> Đi từ gốc đến lá</h1>
          <p class="slide-lead">Mỗi AG có hai cây B+. Chọn cây theo thông tin mình biết: độ dài hoặc địa chỉ.</p>
        </header>

        <div class="s28-grid">
          <article class="canva-card s28-panel" data-panel="cntbt">
            <div class="s28-panel__head">
              <button type="button" class="tree-title-btn" data-replay="cntbt"><strong>cntbt</strong> · Tìm vùng đủ dài (theo độ dài)</button>
              <span class="time-stamp">Trước khi cấp</span>
            </div>
            <div class="s28-sub">Cần <strong>10 block</strong> liền nhau → gốc lưu mốc độ dài nhỏ nhất mỗi nhánh</div>
            <div class="s28-tree" data-role="tree-cntbt"></div>
            <div class="s28-foot" data-role="foot-cntbt">Sắp theo <code>(độ dài, block đầu)</code></div>
          </article>

          <article class="canva-card s28-panel" data-panel="bnobt">
            <div class="s28-panel__head">
              <button type="button" class="tree-title-btn" data-replay="bnobt"><strong>bnobt</strong> · Tìm vùng liền kề (theo địa chỉ)</button>
              <span class="time-stamp time-stamp--after">Sau khi cấp, trước thu hồi</span>
            </div>
            <div class="s28-sub">Trả <strong>400–409</strong> → tìm hàng xóm bắt đầu ở <strong>block 410</strong></div>
            <div class="s28-tree" data-role="tree-bnobt"></div>
            <div class="s28-foot" data-role="foot-bnobt">Sắp theo <code>(block đầu, độ dài)</code></div>
          </article>
        </div>

        <div class="s28-disk-bar" data-role="disk-map">
          <div class="s28-disk-label">Đĩa thật (AG) · 6 vùng trống:</div>
          <div class="s28-disk-segs">
            <span class="s28-seg" data-seg="100"><code>100</code><small>8 blk</small></span>
            <span class="s28-seg" data-seg="200"><code>200</code><small>20 blk</small></span>
            <span class="s28-seg" data-seg="300"><code>300</code><small>6 blk</small></span>
            <span class="s28-seg s28-seg--400" data-seg="400"><code>400–411</code><small data-role="seg400-lbl">12 blk</small></span>
            <span class="s28-seg" data-seg="500"><code>500</code><small>4 blk</small></span>
            <span class="s28-seg" data-seg="600"><code>600</code><small>16 blk</small></span>
          </div>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-replay]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (btn.dataset.replay === 'cntbt') {
          renderCntbt(ctx.slideEl, 2, ctx.getReducedMotion());
          updateS28DiskMap(ctx.slideEl, 2);
        } else {
          renderBnobt(ctx.slideEl, 4, ctx.getReducedMotion());
          updateS28DiskMap(ctx.slideEl, 4);
        }
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderCntbt(ctx.slideEl, step, ctx.getReducedMotion());
    renderBnobt(ctx.slideEl, step, ctx.getReducedMotion());
    updateS28DiskMap(ctx.slideEl, step);
  },
  cancelAnimations(slideEl) {
    slideEl.querySelectorAll<HTMLElement>('[data-role^="tree-"]').forEach((el) => cancelTreeAnimations(el));
  },
};

function updateS28DiskMap(slideEl: HTMLElement, step: number): void {
  const seg400 = slideEl.querySelector<HTMLElement>('[data-seg="400"]');
  const seg400Lbl = slideEl.querySelector<HTMLElement>('[data-role="seg400-lbl"]');
  if (!seg400 || !seg400Lbl) return;
  seg400.classList.remove('is-picked', 'is-merge');
  if (step === 1 || step === 2) {
    seg400.classList.add('is-picked');
    seg400.querySelector('code')!.textContent = '400–411';
    seg400Lbl.textContent = step === 2 ? 'cntbt chọn (12 ≥ 10)' : 'đang kiểm tra (12)';
  } else if (step >= 3) {
    seg400.classList.add('is-merge');
    seg400.querySelector('code')!.textContent = '400–409 | 410–411';
    seg400Lbl.textContent = step === 4 ? 'khớp 409|410 → gộp!' : 'tìm hàng xóm 410';
  } else {
    seg400.querySelector('code')!.textContent = '400–411';
    seg400Lbl.textContent = '12 blk';
  }
}

function renderCntbt(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const box = slideEl.querySelector<HTMLElement>('[data-role="tree-cntbt"]')!;
  const foot = slideEl.querySelector<HTMLElement>('[data-role="foot-cntbt"]')!;
  const panel = slideEl.querySelector<HTMLElement>('[data-panel="cntbt"]')!;
  panel.classList.toggle('is-active-card', step === 1 || step === 2);

  const scene: TreeSceneSpec = {
    viewBox: [0, 0, 560, 240],
    nodes: [
      {
        id: 'cnt-r',
        x: 280,
        y: 44,
        cellW: 56,
        cellH: 38,
        state: step >= 1 ? 'active' : 'normal',
        keys: [
          { id: 'cr4', label: '4', tone: 'guide' },
          { id: 'cr8', label: '8', tone: step >= 1 ? 'active' : 'guide' },
          { id: 'cr16', label: '16', tone: 'guide' },
        ],
      },
      {
        id: 'cnt-0',
        x: 92,
        y: 168,
        cellW: 72,
        cellH: 46,
        state: step >= 1 ? 'muted' : 'normal',
        keys: [
          { id: 'cl4', label: '4', sublabel: 'ở 500', tone: step >= 1 ? 'muted' : 'record' },
          { id: 'cl6', label: '6', sublabel: 'ở 300', tone: step >= 1 ? 'muted' : 'record' },
        ],
      },
      {
        id: 'cnt-1',
        x: 280,
        y: 168,
        cellW: 74,
        cellH: 46,
        state: step >= 2 ? 'success' : step === 1 ? 'active' : 'normal',
        tag: step >= 2 ? 'Đủ dài: (400, 12)' : undefined,
        tagPos: 'bottom',
        tagTone: 'success',
        keys: [
          { id: 'cl8', label: '8', sublabel: 'ở 100', tone: step >= 2 ? 'error' : 'record' },
          { id: 'cl12', label: '12', sublabel: 'ở 400', tone: step >= 2 ? 'success' : step === 1 ? 'active' : 'record' },
        ],
      },
      {
        id: 'cnt-2',
        x: 468,
        y: 168,
        cellW: 72,
        cellH: 46,
        state: step >= 1 ? 'muted' : 'normal',
        keys: [
          { id: 'cl16', label: '16', sublabel: 'ở 600', tone: step >= 1 ? 'muted' : 'record' },
          { id: 'cl20', label: '20', sublabel: 'ở 200', tone: step >= 1 ? 'muted' : 'record' },
        ],
      },
    ],
    edges: [
      { id: 'ce0', fromNode: 'cnt-r', portIndex: 0, toNode: 'cnt-0', state: step >= 1 ? 'muted' : 'normal' },
      { id: 'ce1', fromNode: 'cnt-r', portIndex: 1, toNode: 'cnt-1', state: step >= 1 ? 'active' : 'normal', arrow: step >= 1, label: step >= 1 ? '8 ≤ 10 < 16' : undefined },
      { id: 'ce2', fromNode: 'cnt-r', portIndex: 2, toNode: 'cnt-2', state: step >= 1 ? 'muted' : 'normal' },
    ],
    leafLinks: [
      { id: 'cll0', fromNode: 'cnt-0', toNode: 'cnt-1' },
      { id: 'cll1', fromNode: 'cnt-1', toNode: 'cnt-2' },
    ],
  };

  renderTreeScene(box, scene, { reducedMotion });
  foot.innerHTML =
    step === 0
      ? 'Sắp theo <code>(độ dài, block đầu)</code> · chờ yêu cầu 10 block.'
      : step === 1
        ? '<code>8 ≤ 10 &lt; 16</code> → mở lá giữa chứa <code>(8, ở 100)</code> và <code>(12, ở 400)</code>.'
        : 'Bỏ qua <code>8</code> (chưa đủ), chọn mục đầu đủ dài: <strong>vùng dài 12 ở block 400</strong>';
}

function renderBnobt(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const box = slideEl.querySelector<HTMLElement>('[data-role="tree-bnobt"]')!;
  const foot = slideEl.querySelector<HTMLElement>('[data-role="foot-bnobt"]')!;
  const panel = slideEl.querySelector<HTMLElement>('[data-panel="bnobt"]')!;
  panel.classList.toggle('is-active-card', step >= 3);

  const active = step >= 3;
  const scene: TreeSceneSpec = {
    viewBox: [0, 0, 560, 240],
    nodes: [
      {
        id: 'bno-r',
        x: 280,
        y: 44,
        cellW: 58,
        cellH: 38,
        state: active ? 'active' : 'normal',
        keys: [
          { id: 'br100', label: '100', tone: 'guide' },
          { id: 'br300', label: '300', tone: active ? 'active' : 'guide' },
          { id: 'br500', label: '500', tone: 'guide' },
        ],
      },
      {
        id: 'bno-0',
        x: 92,
        y: 168,
        cellW: 72,
        cellH: 46,
        state: active ? 'muted' : 'normal',
        keys: [
          { id: 'bl100', label: '100', sublabel: 'dài 8', tone: active ? 'muted' : 'record' },
          { id: 'bl200', label: '200', sublabel: 'dài 20', tone: active ? 'muted' : 'record' },
        ],
      },
      {
        id: 'bno-1',
        x: 280,
        y: 168,
        cellW: 74,
        cellH: 46,
        state: step >= 4 ? 'success' : active ? 'active' : 'normal',
        tag: step >= 4 ? '409 | 410 liền kề → Gộp' : undefined,
        tagPos: 'bottom',
        tagTone: 'success',
        keys: [
          { id: 'bl300', label: '300', sublabel: 'dài 6', tone: 'record' },
          { id: 'bl410', label: '410', sublabel: 'dài 2', tone: step >= 4 ? 'success' : active ? 'active' : 'record' },
        ],
      },
      {
        id: 'bno-2',
        x: 468,
        y: 168,
        cellW: 72,
        cellH: 46,
        state: active ? 'muted' : 'normal',
        keys: [
          { id: 'bl500', label: '500', sublabel: 'dài 4', tone: active ? 'muted' : 'record' },
          { id: 'bl600', label: '600', sublabel: 'dài 16', tone: active ? 'muted' : 'record' },
        ],
      },
    ],
    edges: [
      { id: 'be0', fromNode: 'bno-r', portIndex: 0, toNode: 'bno-0', state: active ? 'muted' : 'normal' },
      { id: 'be1', fromNode: 'bno-r', portIndex: 1, toNode: 'bno-1', state: active ? 'active' : 'normal', arrow: active, label: active ? '300 ≤ 410 < 500' : undefined },
      { id: 'be2', fromNode: 'bno-r', portIndex: 2, toNode: 'bno-2', state: active ? 'muted' : 'normal' },
    ],
    leafLinks: [
      { id: 'bll0', fromNode: 'bno-0', toNode: 'bno-1' },
      { id: 'bll1', fromNode: 'bno-1', toNode: 'bno-2' },
    ],
  };

  renderTreeScene(box, scene, { reducedMotion });
  foot.innerHTML =
    step < 3
      ? 'Sắp theo <code>(block đầu, độ dài)</code> · vùng 400 đã cập nhật thành <code>(410, dài 2)</code>.'
      : step === 3
        ? 'Trả 400–409 → tra <code>300 ≤ 410 &lt; 500</code> xuống lá chứa <code>(410, dài 2)</code>.'
        : 'Vùng <strong>410–411</strong> nằm sát ngay sau <strong>409</strong> → nối liền kề để chống phân mảnh';
}

// ============================================================================
// SLIDE 29 — Cấp phát, thu hồi và hỏi đáp
// ============================================================================
const ADDR_400_411 = Array.from({ length: 12 }, (_, i) => 400 + i);

const slide29: SlideDef = {
  number: 30,
  title: 'Cấp phát, thu hồi và hỏi đáp',
  chapter: '5. Các biến thể và ứng dụng · XFS',
  theme: 'xfs-blue',
  stepCount: 4,
  leadIn: '“Từ một khóa 17 đến một vùng trống dài 12 block, ta đều dùng thứ tự để chọn đúng nhánh. Nhóm 10 cảm ơn thầy cô và các bạn. Mọi người muốn xem lại bước nào?”',
  fullScript:
    'Slide cuối cùng minh họa trọn vẹn vòng đời cấp phát và thu hồi trên vùng (400, 12): Bước 1, trước khi cấp phát, toàn bộ 12 block từ 400 đến 411 đang trống; bnobt lưu (400, 12) và cntbt lưu (12, 400). Bước 2, XFS cấp 10 block đầu (400–409) cho tệp, còn dư 410–411; cả hai cây cùng cập nhật thành (410, 2) và (2, 410). Bước 3, khi tệp trả lại 400–409, kiểm tra 400 + 10 = 410 khớp ngay đầu vùng trống kế bên nên gộp thành 400–411 và khôi phục (400, 12) / (12, 400) trên cả hai chỉ mục. Lưu ý: gộp vùng trống là nối các block liền nhau trên đĩa, khác với gộp nút cân bằng cây. Nhóm 10 xin cảm ơn thầy cô và các bạn đã lắng nghe!',
  fullView: {
    summary: 'Vòng đời đầy đủ cấp phát 10 block và thu hồi 400–409 trên cặp vùng trống (400, 12) cùng đồng bộ bnobt & cntbt.',
    sections: [
      {
        heading: 'Ba mốc địa chỉ 400…411 và hai bảng chỉ mục',
        bodyHtml:
          '<ol>' +
          '<li><strong>Trước khi cấp:</strong> 400–411 trống 12 block · <code>bnobt: (400, 12)</code> · <code>cntbt: (12, 400)</code>.</li>' +
          '<li><strong>Sau khi cấp 10 block:</strong> 400–409 đã cấp, 410–411 còn trống · <code>bnobt: (410, 2)</code> · <code>cntbt: (2, 410)</code>.</li>' +
          '<li><strong>Sau khi thu hồi 400–409:</strong> <code>400 + 10 = 410</code> chạm 410–411 → gộp thành 400–411 · khôi phục <code>bnobt: (400, 12)</code>, <code>cntbt: (12, 400)</code>.</li>' +
          '</ol>',
      },
      {
        heading: 'Phân biệt quan trọng',
        bodyHtml: '<p><strong>Gộp vùng trống</strong> là nối các block liền nhau trên đĩa. <strong>Gộp nút (Merge)</strong> là thao tác cân bằng nút trong B-tree.</p>',
      },
    ],
    references: XFS_REFS,
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title"><span>Ví dụ cụ thể:</span> Cấp phát rồi thu hồi</h1>
            <p class="slide-lead">XFS lấy 10 block đầu của vùng (400, 12). Hai cây phải cùng phản ánh vùng trống mới.</p>
          </div>
          <div class="btn-row">
            <button type="button" class="inline-action-btn" data-s29-sim="0">1. Ban đầu</button>
            <button type="button" class="inline-action-btn" data-s29-sim="2">2. Cấp 10 block</button>
            <button type="button" class="inline-action-btn" data-s29-sim="3">3. Thu hồi</button>
            <button type="button" class="inline-action-btn" data-role="goto-toc">Mục lục</button>
          </div>
        </header>

        <div class="s29-layout">
          <div class="s29-strips">
            <div class="canva-card s29-stage-row" data-s29-row="1">
              <div class="s29-row-head"><strong>1. Trước khi cấp: trống 12 block</strong><span data-role="req-tag">Toàn bộ 400–411 đang trống</span></div>
              ${xfsBlockRowHtml(Array(12).fill('free'), { labels: ADDR_400_411 })}
            </div>

            <div class="canva-card s29-stage-row" data-s29-row="2">
              <div class="s29-row-head"><strong>2. Cấp 10 block (400–409)</strong><span>Xanh: đã cấp · Vàng: dư 410–411 (nhấn 409 / 410 để thử)</span></div>
              ${xfsBlockRowHtml(
                ADDR_400_411.map((a) => (a <= 409 ? 'used' : 'free')),
                { labels: ADDR_400_411, highlightRange: [400, 409], cutAfterAddr: 409 },
              )}
              <div class="s29-probe-out" data-role="probe-out"></div>
            </div>

            <div class="canva-card s29-stage-row" data-s29-row="3">
              <div class="s29-row-head"><strong>3. Khi tệp trả lại 400–409</strong><span class="badge-ok">400 + 10 = 410 → Gộp thành 400–411</span></div>
              ${xfsBlockRowHtml(Array(12).fill('free'), { labels: ADDR_400_411 })}
            </div>

            <div class="canva-card s29-sync-card" data-role="s29-sync">
              <div class="s29-sync-head">
                <strong>Đồng bộ trực tiếp hai lá B+ Tree</strong>
                <span class="s29-sync-pill" data-role="sync-pill">Cùng trỏ vào vùng (400, 12)</span>
              </div>
              <div class="s29-sync-svg" data-role="sync-svg"></div>
            </div>
          </div>

          <aside class="s29-right">
            <div class="canva-card s29-index-box">
              <h3>Bản ghi đổi ra sao?</h3>
              <div class="idx-row" data-idx="bnobt">
                <div class="idx-name"><strong>bnobt</strong> <small>(block đầu, độ dài)</small></div>
                <div class="idx-val" data-role="bnobt-val">(400, 12)</div>
              </div>
              <div class="idx-row" data-idx="cntbt">
                <div class="idx-name"><strong>cntbt</strong> <small>(độ dài, block đầu)</small></div>
                <div class="idx-val" data-role="cntbt-val">(12, 400)</div>
              </div>
              <p class="idx-note">Cả <code>bnobt</code> và <code>cntbt</code> đều cập nhật đồng bộ theo đúng thứ tự trường.</p>
            </div>

            <div class="canva-card s29-qa" data-role="qa-box">
              <div class="qa-kicker">Hỏi đáp · Nhóm 10</div>
              <p class="qa-q"><strong>Câu hỏi chốt:</strong> Vừa rồi, thứ được gộp là <em>vùng block</em> hay <em>nút cây</em>?</p>
              <button type="button" class="inline-action-btn inline-action-btn--primary" data-role="reveal-ans">Hiện đáp án</button>
              <div class="qa-ans" data-role="qa-ans" hidden>
                <strong>Hai vùng trống liền kề trên đĩa (400–409 + 410–411 → 400–411)!</strong><br/>
                <small>Gộp vùng trống là nối block liền nhau. Gộp nút là cân bằng cây.</small>
              </div>
            </div>

            <div class="s29-summary-card">
              <div class="s29-sum-head"><span>TỔNG KẾT · B-TREE</span><span>NHÓM 10</span></div>
              <div class="s29-sum-row"><i>01</i><span><strong>Cân bằng O(log<sub>M</sub> N)</strong> · mọi lá cùng độ sâu</span></div>
              <div class="s29-sum-row"><i>02</i><span><strong>Tối ưu I/O đĩa</strong> · 1 nút = 1 trang (4–16 KB)</span></div>
              <div class="s29-sum-row"><i>03</i><span><strong>Ứng dụng thực tế</strong> · InnoDB, HFS+, XFS</span></div>
            </div>
          </aside>
        </div>

        <div class="xfs-conclusion-strip s29-closing-strip">
          <strong>Gộp vùng trống = nối các block liền nhau trên đĩa · Gộp nút = thao tác cân bằng B-tree</strong>
          <span>Tiếp theo: Copy-on-Write B-tree (Không ghi đè nút cũ) →</span>
        </div>
      </div>
    `;

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="goto-toc"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.goToSlide(2);
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-s29-sim]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderSlide29State(Number(btn.dataset.s29Sim), ctx.slideEl, ctx.getReducedMotion());
      });
    });

    const ansBtn = ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="reveal-ans"]')!;
    const ansBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="qa-ans"]')!;
    const qaQ = ctx.slideEl.querySelector<HTMLElement>('.s29-qa .qa-q')!;
    const qaBoxEl = ctx.slideEl.querySelector<HTMLElement>('[data-role="qa-box"]')!;
    ansBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willShow = ansBox.hidden;
      ansBox.hidden = !willShow;
      qaQ.hidden = willShow;
      qaBoxEl.classList.remove('is-dim');
      qaBoxEl.classList.add('is-active-card');
      ansBtn.textContent = willShow ? 'Xem lại câu hỏi' : 'Hiện đáp án';
    });

    // Click block 409 or 410 (or any block in row 2) to inspect status without advancing slide
    const row2 = ctx.slideEl.querySelector<HTMLElement>('[data-s29-row="2"]')!;
    const probeOut = ctx.slideEl.querySelector<HTMLElement>('[data-role="probe-out"]')!;
    row2.querySelectorAll<HTMLButtonElement>('.xfs-cell').forEach((cell) => {
      cell.addEventListener('click', (e) => {
        e.stopPropagation();
        const addr = Number(cell.dataset.blockAddr);
        const isAlloc = addr <= 409;
        probeOut.innerHTML = isAlloc
          ? `Block <strong>${addr}</strong>: <span class="badge-cobalt">Đã cấp cho tệp</span> (nằm trong đoạn 400–409).`
          : `Block <strong>${addr}</strong>: <span class="badge-warn">Còn trống</span> (nằm trong phần dư 410–411, ranh giới 409 | 410).`;
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderSlide29State(step, ctx.slideEl, ctx.getReducedMotion());
  },
};

function renderSlide29State(step: number, slideEl: HTMLElement, reducedMotion: boolean): void {
  const r1 = slideEl.querySelector<HTMLElement>('[data-s29-row="1"]')!;
  const r2 = slideEl.querySelector<HTMLElement>('[data-s29-row="2"]')!;
  const r3 = slideEl.querySelector<HTMLElement>('[data-s29-row="3"]')!;
  const reqTag = slideEl.querySelector<HTMLElement>('[data-role="req-tag"]')!;
  const bnoVal = slideEl.querySelector<HTMLElement>('[data-role="bnobt-val"]')!;
  const cntVal = slideEl.querySelector<HTMLElement>('[data-role="cntbt-val"]')!;
  const qaBox = slideEl.querySelector<HTMLElement>('[data-role="qa-box"]')!;
  const ansBox = slideEl.querySelector<HTMLElement>('[data-role="qa-ans"]')!;
  const ansBtn = slideEl.querySelector<HTMLButtonElement>('[data-role="reveal-ans"]')!;
  const syncPill = slideEl.querySelector<HTMLElement>('[data-role="sync-pill"]')!;
  const syncSvg = slideEl.querySelector<HTMLElement>('[data-role="sync-svg"]')!;

  slideEl.querySelectorAll<HTMLButtonElement>('[data-s29-sim]').forEach((btn) => {
    const s = Number(btn.dataset.s29Sim);
    const active = (s === 0 && step <= 1) || (s === 2 && step === 2) || (s === 3 && step >= 3);
    btn.classList.toggle('inline-action-btn--primary', active);
  });

  r1.classList.toggle('is-active-card', step <= 1);
  r2.classList.toggle('is-dim', step < 2);
  r2.classList.toggle('is-active-card', step === 2);
  r3.classList.toggle('is-dim', step < 3);
  r3.classList.toggle('is-active-card', step === 3);
  qaBox.classList.toggle('is-dim', step < 4);
  qaBox.classList.toggle('is-active-card', step === 4);

  if (step === 0) {
    reqTag.textContent = 'Toàn bộ đoạn 400–411 đang trống (12 block)';
    bnoVal.innerHTML = '(400, 12)';
    cntVal.innerHTML = '(12, 400)';
    syncPill.textContent = 'Cùng trỏ vào vùng trống (400, 12)';
    ansBox.hidden = true;
    const qaQEl = slideEl.querySelector<HTMLElement>('.s29-qa .qa-q');
    if (qaQEl) qaQEl.hidden = false;
    ansBtn.textContent = 'Hiện đáp án';
  } else if (step === 1) {
    reqTag.innerHTML = 'Yêu cầu <strong>10 block</strong> → block cuối được cấp sẽ là?';
    bnoVal.innerHTML = '(400, 12)';
    cntVal.innerHTML = '(12, 400)';
    syncPill.textContent = 'Chờ cấp 10 block từ vùng (400, 12)';
  } else if (step === 2) {
    reqTag.textContent = 'Đã cắt 10 block đầu (400–409)';
    bnoVal.innerHTML = '<del>(400, 12)</del> → <strong>(410, 2)</strong>';
    cntVal.innerHTML = '<del>(12, 400)</del> → <strong>(2, 410)</strong>';
    syncPill.textContent = 'bnobt sửa tại chỗ · cntbt nhảy sang lá ngắn!';
  } else {
    reqTag.textContent = 'Đối chiếu đủ 3 mốc thời gian';
    bnoVal.innerHTML = '<del>(410, 2)</del> → <strong class="val-ok">(400, 12)</strong>';
    cntVal.innerHTML = '<del>(2, 410)</del> → <strong class="val-ok">(12, 400)</strong>';
    syncPill.textContent = 'Gộp 400–411 → cả hai lá về lại (400, 12)!';
  }

  syncSvg.innerHTML = buildS29DualLeafSvg(step, reducedMotion);

  if (!reducedMotion && (step === 2 || step === 3)) {
    slideEl.querySelectorAll<HTMLElement>('.idx-row').forEach((row) => {
      row.classList.remove('step-flash');
      void row.offsetWidth;
      row.classList.add('step-flash');
    });
    const activeRow = step === 2 ? r2 : r3;
    activeRow.querySelectorAll<HTMLElement>('.xfs-cell').forEach((cell, idx) => {
      if (idx >= 10) return;
      cell.style.setProperty('--di', String(idx));
      cell.classList.remove('is-domino');
      void cell.offsetWidth;
      cell.classList.add('is-domino');
    });
  }
}

function buildS29DualLeafSvg(step: number, reducedMotion: boolean): string {
  const isAlloc = step === 2;
  const isReclaim = step >= 3;
  const bnoCellBg = isAlloc ? '#FEF08A' : isReclaim ? '#DCFCE7' : '#DBEAFE';
  const bnoCellStroke = isAlloc ? '#B45309' : isReclaim ? '#16A34A' : '#004AAD';
  const bnoMain = isAlloc ? '410' : '400';
  const bnoSub = isAlloc ? 'dài 2' : 'dài 12';
  const bnoFoot = isAlloc
    ? 'Sửa tại chỗ: 400 → 410 (cùng lá [300..499])'
    : isReclaim
      ? 'Gộp 409 | 410 → khôi phục (400, dài 12)'
      : 'Khóa địa chỉ 400 nằm trong lá [300..499]';

  const cntFoot = isAlloc
    ? 'Độ dài giảm 12 → 2: bản ghi rời lá giữa, nhảy sang lá ngắn nhất!'
    : isReclaim
      ? 'Gộp thành dài 12: bản ghi quay về lại lá giữa [8..15]'
      : 'Khóa độ dài 12 đang nằm ở lá giữa [8..15]';

  return `
  <svg class="s29-dual-svg" viewBox="0 0 770 112" role="img" aria-label="Đồng bộ lá bnobt và cntbt theo trạng thái đĩa">
    <defs>
      <marker id="s29-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#2563EB"/>
      </marker>
      <marker id="s29-arr-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D97706"/>
      </marker>
      <marker id="s29-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#16A34A"/>
      </marker>
      <path id="s29-jump-l" d="M 702 34 Q 532 2 364 34" />
      <path id="s29-jump-r" d="M 364 34 Q 532 2 702 34" />
    </defs>

    <!-- LEFT: bnobt in-place update -->
    <rect x="10" y="6" width="128" height="20" rx="3" fill="#004AAD"/>
    <text x="74" y="19.5" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">bnobt · địa chỉ</text>

    <g>
      <polygon points="24,38 29,33 255,33 250,38" fill="#BDD8FF" stroke="#004AAD" stroke-width="1.3"/>
      <polygon points="250,38 255,33 255,73 250,78" fill="#7EB2FF" stroke="#004AAD" stroke-width="1.3"/>
      <rect x="24" y="38" width="113" height="40" fill="#FFFFFF" stroke="#004AAD" stroke-width="1.7"/>
      <text x="80.5" y="55" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">300</text>
      <text x="80.5" y="70" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">dài 6</text>

      <rect x="137" y="38" width="113" height="40" fill="${bnoCellBg}" stroke="${bnoCellStroke}" stroke-width="2.2"/>
      <text x="193.5" y="55" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${bnoMain}</text>
      <text x="193.5" y="70" text-anchor="middle" fill="${bnoCellStroke}" font-size="10.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">${bnoSub}</text>
    </g>
    <text x="138" y="100" text-anchor="middle" fill="#1E3A8A" font-size="10.8" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">${bnoFoot}</text>

    <!-- Divider -->
    <line x1="290" y1="8" x2="290" y2="104" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="4 3"/>

    <!-- RIGHT: cntbt cross-leaf jump -->
    <rect x="308" y="6" width="128" height="20" rx="3" fill="#0F1D3A"/>
    <text x="372" y="19.5" text-anchor="middle" fill="#FEF08A" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">cntbt · độ dài</text>

    <!-- cntbt Leaf 1 (short extents) -->
    <g>
      <polygon points="310,38 315,33 503,33 498,38" fill="#BDD8FF" stroke="#004AAD" stroke-width="1.3"/>
      <polygon points="498,38 503,33 503,73 498,78" fill="#7EB2FF" stroke="#004AAD" stroke-width="1.3"/>
      <rect x="310" y="38" width="94" height="40" fill="${isAlloc ? '#FEF08A' : '#FFFFFF'}" stroke="${isAlloc ? '#B45309' : '#004AAD'}" stroke-width="${isAlloc ? 2.2 : 1.7}"/>
      <text x="357" y="55" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${isAlloc ? '2' : '4'}</text>
      <text x="357" y="70" text-anchor="middle" fill="${isAlloc ? '#B45309' : '#475569'}" font-size="10.5" font-weight="${isAlloc ? 800 : 600}" font-family="'Be Vietnam Pro', sans-serif">${isAlloc ? 'ở 410' : 'ở 500'}</text>

      <rect x="404" y="38" width="94" height="40" fill="#FFFFFF" stroke="#004AAD" stroke-width="1.7"/>
      <text x="451" y="55" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${isAlloc ? '4' : '6'}</text>
      <text x="451" y="70" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">${isAlloc ? 'ở 500' : 'ở 300'}</text>
    </g>

    <!-- Leaf link -->
    <line x1="506" y1="58" x2="554" y2="58" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#s29-arr-b)"/>

    <!-- cntbt Leaf 2 (medium extents) -->
    <g>
      <polygon points="560,38 565,33 753,33 748,38" fill="#BDD8FF" stroke="#004AAD" stroke-width="1.3"/>
      <polygon points="748,38 753,33 753,73 748,78" fill="#7EB2FF" stroke="#004AAD" stroke-width="1.3"/>
      <rect x="560" y="38" width="94" height="40" fill="#FFFFFF" stroke="#004AAD" stroke-width="1.7"/>
      <text x="607" y="55" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">8</text>
      <text x="607" y="70" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">ở 100</text>

      <rect x="654" y="38" width="94" height="40" fill="${isAlloc ? '#F8FAFC' : isReclaim ? '#DCFCE7' : '#DBEAFE'}" stroke="${isAlloc ? '#94A3B8' : isReclaim ? '#16A34A' : '#004AAD'}" stroke-width="${isAlloc ? 1.6 : 2.2}"${isAlloc ? ' stroke-dasharray="4 3"' : ''}/>
      <text x="701" y="55" text-anchor="middle" fill="${isAlloc ? '#94A3B8' : '#0F1D3A'}" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${isAlloc ? '—' : '12'}</text>
      <text x="701" y="70" text-anchor="middle" fill="${isAlloc ? '#94A3B8' : isReclaim ? '#15803D' : '#004AAD'}" font-size="10.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">${isAlloc ? 'đã chuyển' : 'ở 400'}</text>
    </g>

    ${isAlloc ? `
      <path d="M 702 34 Q 532 2 364 34" fill="none" stroke="#D97706" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#s29-arr-w)"/>
      ${!reducedMotion ? `<circle r="3.8" fill="#FEF08A" stroke="#B45309" stroke-width="1.5"><animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#s29-jump-l"/></animateMotion></circle>` : ''}
      <rect x="462" y="7" width="154" height="19" rx="9.5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.3"/>
      <text x="539" y="20" text-anchor="middle" fill="#92400E" font-size="10.2" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">12 → 2: nhảy về lá ngắn!</text>
    ` : ''}

    ${isReclaim ? `
      <path d="M 364 34 Q 532 2 702 34" fill="none" stroke="#16A34A" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#s29-arr-g)"/>
      ${!reducedMotion ? `<circle r="3.8" fill="#BBF7D0" stroke="#15803D" stroke-width="1.5"><animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#s29-jump-r"/></animateMotion></circle>` : ''}
      <rect x="462" y="7" width="154" height="19" rx="9.5" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.3"/>
      <text x="539" y="20" text-anchor="middle" fill="#14532D" font-size="10.2" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">2 → 12: về lại lá giữa!</text>
    ` : ''}

    <text x="532" y="100" text-anchor="middle" fill="#1E3A8A" font-size="10.8" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">${cntFoot}</text>
  </svg>`;
}

// ============================================================================
// SLIDE 30 (Deck #36) — Bài toán Copy-on-Write (Phong cách tối giản đối xứng Slide 33 XFS)
// ============================================================================
const COW_ACCOUNTS: { id: string; balance: string; changed?: boolean }[] = [
  { id: '#05', balance: '2 tr' },
  { id: '#15', balance: '8 tr' },
  { id: '#42', balance: '10 → 15 tr', changed: true },
  { id: '#50', balance: '7 tr' },
  { id: '#70', balance: '9 tr' },
  { id: '#90', balance: '12 tr' },
];

const slide30: SlideDef = {
  number: 36,
  title: 'Bài toán CoW B-tree: Sao kê 00:00 & giao dịch trực tuyến',
  chapter: '5. Các biến thể và ứng dụng · Copy-on-Write',
  theme: 'white',
  stepCount: 3,
  leadIn:
    '“Ví điện tử dùng B-tree lưu 100 triệu tài khoản. Đúng 00:00, sao kê cần đọc nguyên trạng #42 = 10tr trong khi giao dịch mới ghi ngay #42 = 15tr. Ghi đè tại chỗ sẽ gặp vấn đề gì?”',
  fullScript:
    'Xét một bài toán quen thuộc trên CSDL B-tree lưu số dư 100 triệu tài khoản theo mã ID. Đúng 00:00, có hai tiến trình cùng chạy trên cây: Luồng A duyệt cây để chốt sao kê lúc 00:00 (cần thấy chính xác #42 = 10 triệu), đồng thời Luồng B nhận 50.000 giao dịch mỗi giây và nạp thêm 5 triệu vào chính tài khoản #42. Nếu dùng B-tree ghi đè tại chỗ truyền thống (Hàng A), ta mắc kẹt giữa hai lựa chọn: khóa cây sẽ làm treo giao dịch, còn cho ghi đè sẽ làm sai số sao kê hoặc hỏng cây khi mất điện. Ở Hàng B, mục tiêu của Copy-on-Write là giữ nguyên bản v1 (00:00) cho sao kê và chỉ cấp phát mới đúng đường đi 3 nút cho v2 — trong khi 5 trên 6 nhánh tài khoản còn lại không hề đổi và có thể dùng chung hoàn toàn!',
  fullView: {
    summary: 'Đặt bài toán thực tế trên B-tree số dư tài khoản: vừa đọc bản chụp sao kê 00:00, vừa ghi 50.000 GD/giây mà không khóa cây và không sao chép cả cây O(N).',
    sections: [
      {
        heading: 'Hàng A — Hạn chế của ghi đè tại chỗ (In-place)',
        bodyHtml:
          '<p>Khóa toàn cây gây nghẽn 50.000 GD/giây; sao chép cả cây 100 triệu nút tốn $O(N)$; ghi đè không khóa làm sai số liệu sao kê (Dirty Read) và hỏng cây nếu mất điện lúc Split.</p>',
      },
      {
        heading: 'Hàng B — Ý tưởng Copy-on-Write',
        bodyHtml:
          '<p>Không sửa đè lá <code>#42: 10tr</code>; chỉ cấp mới đường dẫn lên <code>Root v2</code> ($h + 1$ trang) để hai phiên bản <code>v1</code> và <code>v2</code> dùng chung phần lớn cây con.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title cow-title"><span>Bài toán CoW:</span> Sao kê 00:00 &amp; 50.000 GD/giây</h1>
            <p class="slide-lead">Cây B-tree lưu số dư <strong>100 triệu tài khoản</strong> — cần đọc đúng bản <code>00:00</code> trong khi vẫn ghi giao dịch mới tức thì.</p>
          </div>
          <div class="xfs-legend cow-legend">
            <span><i class="s36-dot is-old"></i>Bản v1 (00:00)</span>
            <span><i class="s36-dot is-new"></i>Bản v2 (Mới)</span>
            <span><i class="s36-dot is-share"></i>Dùng chung</span>
          </div>
        </header>

        <div class="s27-rows">
          <div class="canva-card s27-row cow-row" data-crow="a">
            <div class="s27-row__head">
              <strong>Hàng A · Ghi đè tại chỗ (In-place B-tree)</strong>
              <span class="badge-err">Khóa cây → treo GD · Ghi đè → sai số #42!</span>
            </div>
            <div class="cow-bar-row">
              <span class="cow-actor-chip is-blue cow36-l">Sao kê 00:00 → đọc #42 = 10tr</span>
              <span class="cow-arrow-mid is-err cow36-hit">XUNG ĐỘT TẠI LÁ [#42]</span>
              <span class="cow-actor-chip is-warn cow36-r">Giao dịch → ghi #42 = 15tr</span>
              <span class="cow-note-pill is-err">Copy cả cây 10⁸ nút = O(N)</span>
            </div>
          </div>

          <div class="canva-card s27-row cow-row" data-crow="b">
            <div class="s27-row__head">
              <strong>Hàng B · Mục tiêu Copy-on-Write (Không ghi đè nút cũ)</strong>
              <span class="badge-ok">Chạy song song · Chỉ ghi mới h + 1 trang!</span>
            </div>
            <div class="cow-bar-row">
              <span class="cow-actor-chip is-blue cow36-p1">Root v1 → #42 = 10tr (bất biến)</span>
              <span class="cow-arrow-mid is-ok cow36-sync">⇄ SONG SONG</span>
              <span class="cow-actor-chip is-ok cow36-p2">Root v2 → #42 = 15tr (chỉ +3 nút)</span>
              <span class="cow-note-pill is-ok cow36-snap">Snapshot O(1) · Không khóa</span>
            </div>
          </div>
        </div>

        <div class="canva-card s27-extents" data-role="cow-accounts">
          <div class="s27-ext-head">
            <strong>6 nhóm tài khoản mẫu trong B-tree — chỉ <code>#42</code> thay đổi số dư</strong>
            <span class="ext-hint">Nhấn từng tài khoản để kiểm tra: cần ghi mới hay dùng chung con trỏ?</span>
          </div>
          <div class="ext-grid">
            ${COW_ACCOUNTS.map(
              (acc, idx) => `
              <button type="button" class="ext-card cow-acc-card ${acc.changed ? 'is-target-acc' : ''}" style="--ei:${idx}" data-changed="${acc.changed ? '1' : '0'}">
                <span class="ext-tuple">${acc.id} · <strong>${acc.balance}</strong></span>
                <span class="ext-badge" data-role="ab">${acc.changed ? 'Thay đổi · Nhấn kiểm tra' : 'Không đổi · Nhấn kiểm tra'}</span>
              </button>
            `,
            ).join('')}
          </div>
        </div>

        <div class="xfs-conclusion-strip">
          <strong>Câu hỏi:</strong> Khi chỉ có 1 lá <code>#42</code> đổi, làm sao tạo <code>Root v2</code> mà <strong>dùng chung 5/6 nhánh còn lại</strong> không cần copy?
          <span>Xem giải pháp Path Copying ở trang sau →</span>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.cow-acc-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        const isChanged = card.dataset.changed === '1';
        card.classList.toggle('is-no', isChanged);
        card.classList.toggle('is-ok', !isChanged);
        card.querySelector<HTMLElement>('[data-role="ab"]')!.textContent = isChanged
          ? 'Cấp mới đường đi (h+1)'
          : 'Dùng chung 0 copy ✓';
      });
    });
  },
  renderStep(step, _prev, ctx) {
    const rowA = ctx.slideEl.querySelector<HTMLElement>('[data-crow="a"]')!;
    const rowB = ctx.slideEl.querySelector<HTMLElement>('[data-crow="b"]')!;
    const accs = ctx.slideEl.querySelector<HTMLElement>('[data-role="cow-accounts"]')!;

    rowA.classList.toggle('is-dim', step < 1);
    rowA.classList.toggle('is-active-card', step === 1);
    rowB.classList.toggle('is-dim', step < 2);
    rowB.classList.toggle('is-active-card', step === 2);
    accs.classList.toggle('is-dim', step < 3);
    accs.classList.toggle('is-active-card', step === 3);
  },
};

// ============================================================================
// SLIDE 31 (Deck #37) — Giải pháp CoW: Path Copying bằng renderTreeScene chuẩn của deck
// ============================================================================
function buildCowTreeScene(step: number, reducedMotion: boolean): TreeSceneSpec {
  const showV2 = step >= 1;
  const showShare = step >= 2;
  const showDual = step >= 3;
  const v1Muted = step === 1 || step === 2;

  const nodes: TreeSceneSpec['nodes'] = [
    // Root v1
    {
      id: 'root-v1',
      x: showV2 ? 310 : 490,
      y: 74,
      cellW: 62,
      cellH: 42,
      state: showDual || step === 0 ? 'active' : 'normal',
      opacity: v1Muted ? 0.58 : 1,
      tag: showDual ? 'SAO KÊ 00:00 → Root v1' : 'Root v1 (00:00)',
      tagPos: 'top',
      tagTone: 'cobalt',
      keys: [
        { id: 'r1-30', label: '#30', tone: 'guide' },
        { id: 'r1-60', label: '#60', tone: 'guide' },
      ],
    },
    // Shared Left Internal
    {
      id: 'int-l',
      x: 132,
      y: 194,
      cellW: 58,
      cellH: 40,
      state: showShare ? 'highlight-box' : 'normal',
      tag: showShare ? 'Dùng chung v1+v2' : 'Nhánh trái',
      tagPos: 'top',
      tagTone: showShare ? 'warn' : 'default',
      keys: [
        { id: 'il-10', label: '#10', tone: showShare ? 'active' : 'default' },
        { id: 'il-20', label: '#20', tone: showShare ? 'active' : 'default' },
      ],
    },
    // Old Middle Internal v1
    {
      id: 'int-m1',
      x: showV2 ? 344 : 490,
      y: 194,
      cellW: 66,
      cellH: 40,
      opacity: v1Muted ? 0.58 : 1,
      tag: 'Cha v1',
      tagPos: 'top',
      tagTone: 'cobalt',
      keys: [{ id: 'im1-42', label: '#42', tone: showDual ? 'guide' : 'default' }],
    },
    // Shared Right Internal
    {
      id: 'int-r',
      x: 848,
      y: 194,
      cellW: 58,
      cellH: 40,
      state: showShare ? 'highlight-box' : 'normal',
      tag: showShare ? 'Dùng chung v1+v2' : 'Nhánh phải',
      tagPos: 'top',
      tagTone: showShare ? 'warn' : 'default',
      keys: [
        { id: 'ir-75', label: '#75', tone: showShare ? 'active' : 'default' },
        { id: 'ir-90', label: '#90', tone: showShare ? 'active' : 'default' },
      ],
    },
    // Leaves
    {
      id: 'lf-l',
      x: 132,
      y: 320,
      cellW: 78,
      cellH: 42,
      tag: showShare ? '0 copy' : undefined,
      tagPos: 'bottom',
      tagTone: 'warn',
      keys: [
        { id: 'l-05', label: '#05:2tr', tone: showShare ? 'active' : 'record' },
        { id: 'l-15', label: '#15:8tr', tone: showShare ? 'active' : 'record' },
      ],
    },
    {
      id: 'lf-m1',
      x: showV2 ? 350 : 490,
      y: 320,
      cellW: 94,
      cellH: 42,
      opacity: v1Muted ? 0.58 : 1,
      state: showDual ? 'active' : 'normal',
      tag: 'Lá v1 (giữ nguyên)',
      tagPos: 'bottom',
      tagTone: 'cobalt',
      keys: [{ id: 'l-42-old', label: '#42: 10tr', tone: 'guide' }],
    },
    {
      id: 'lf-r',
      x: 840,
      y: 320,
      cellW: 78,
      cellH: 42,
      tag: showShare ? '0 copy' : undefined,
      tagPos: 'bottom',
      tagTone: 'warn',
      keys: [
        { id: 'l-70', label: '#70:9tr', tone: showShare ? 'active' : 'record' },
        { id: 'l-90', label: '#90:12tr', tone: showShare ? 'active' : 'record' },
      ],
    },
  ];

  const edges: TreeSceneSpec['edges'] = [
    { id: 'e-r1-l', fromNode: 'root-v1', portIndex: 0, toNode: 'int-l', state: v1Muted ? 'muted' : 'normal', arrow: true },
    { id: 'e-r1-m1', fromNode: 'root-v1', portIndex: 1, toNode: 'int-m1', state: showDual ? 'active' : v1Muted ? 'muted' : 'normal', arrow: true },
    { id: 'e-r1-r', fromNode: 'root-v1', portIndex: 2, toNode: 'int-r', state: v1Muted ? 'muted' : 'normal', arrow: true },
    { id: 'e-il-l', fromNode: 'int-l', portIndex: 1, toNode: 'lf-l', state: showShare ? 'active' : 'normal', arrow: true },
    { id: 'e-im1-l', fromNode: 'int-m1', portIndex: 0, toNode: 'lf-m1', state: showDual ? 'active' : v1Muted ? 'muted' : 'normal', arrow: true },
    { id: 'e-ir-l', fromNode: 'int-r', portIndex: 1, toNode: 'lf-r', state: showShare ? 'active' : 'normal', arrow: true },
  ];

  if (showV2) {
    nodes.push(
      {
        id: 'root-v2',
        x: 650,
        y: 74,
        cellW: 62,
        cellH: 42,
        state: 'success',
        tag: showDual ? 'GIAO DỊCH LIVE → Root v2' : '③ Root v2 (Mới)',
        tagPos: 'top',
        tagTone: 'success',
        keys: [
          { id: 'r2-30', label: '#30', tone: 'success' },
          { id: 'r2-60', label: '#60', tone: 'success' },
        ],
      },
      {
        id: 'int-m2',
        x: 590,
        y: 194,
        cellW: 66,
        cellH: 40,
        state: 'success',
        tag: '② Cha v2 (Mới)',
        tagPos: 'top',
        tagTone: 'success',
        keys: [{ id: 'im2-42', label: '#42', tone: 'success' }],
      },
      {
        id: 'lf-m2',
        x: 590,
        y: 320,
        cellW: 88,
        cellH: 42,
        state: 'success',
        tag: '① Lá mới (+5tr)',
        tagPos: 'bottom',
        tagTone: 'success',
        keys: [{ id: 'l-42-new', label: '#42: 15tr', tone: 'success' }],
      },
    );

    edges.push(
      { id: 'e-r2-l', fromNode: 'root-v2', portIndex: 0, toNode: 'int-l', state: showShare ? 'dashed' : 'muted', arrow: true },
      { id: 'e-r2-m2', fromNode: 'root-v2', portIndex: 1, toNode: 'int-m2', state: 'active', arrow: true },
      { id: 'e-r2-r', fromNode: 'root-v2', portIndex: 2, toNode: 'int-r', state: showShare ? 'dashed' : 'muted', arrow: true },
      { id: 'e-im2-l', fromNode: 'int-m2', portIndex: 0, toNode: 'lf-m2', state: 'active', arrow: true },
    );
  }

  // Rich per-step SVG motion overlays for Slide 37 (Path Copy climb / Structural Sharing laser flow / Dual MVCC race)
  let overlaySvg: string | undefined;
  if (!reducedMotion) {
    if (step === 1) {
      overlaySvg = `
        <path d="M 398 320 Q 470 282 544 320" fill="none" stroke="#16A34A" stroke-width="2.6" stroke-dasharray="6 4" class="cow37-clone-arc"/>
        <rect x="434" y="276" width="76" height="20" rx="10" fill="#16A34A"/>
        <text x="472" y="290" text-anchor="middle" fill="#FFFFFF" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">Copy +5tr</text>
        <circle r="11" fill="#22C55E" opacity="0.25">
          <animateMotion dur="1.7s" repeatCount="indefinite" path="M 590 320 L 590 194 L 650 74"/>
        </circle>
        <circle r="6" fill="#16A34A" stroke="#FFFFFF" stroke-width="2">
          <animateMotion dur="1.7s" repeatCount="indefinite" path="M 590 320 L 590 194 L 650 74"/>
        </circle>
        <circle cx="590" cy="320" r="14" fill="none" stroke="#16A34A" stroke-width="2" class="cow37-ring-1"/>
        <circle cx="590" cy="194" r="14" fill="none" stroke="#16A34A" stroke-width="2" class="cow37-ring-2"/>
        <circle cx="650" cy="74" r="14" fill="none" stroke="#16A34A" stroke-width="2" class="cow37-ring-3"/>
      `;
    } else if (step === 2) {
      overlaySvg = `
        <circle r="5.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.8">
          <animateMotion dur="1.6s" repeatCount="indefinite" path="M 604 95 L 180 174"/>
        </circle>
        <circle r="5.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.8">
          <animateMotion dur="1.6s" begin="-0.8s" repeatCount="indefinite" path="M 604 95 L 180 174"/>
        </circle>
        <circle r="5.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.8">
          <animateMotion dur="1.45s" repeatCount="indefinite" path="M 696 95 L 826 174"/>
        </circle>
        <circle r="5.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.8">
          <animateMotion dur="1.45s" begin="-0.72s" repeatCount="indefinite" path="M 696 95 L 826 174"/>
        </circle>
        <rect x="64" y="168" width="136" height="52" rx="10" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4" class="cow37-share-halo"/>
        <rect x="780" y="168" width="136" height="52" rx="10" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4" class="cow37-share-halo"/>
      `;
    } else if (showDual) {
      overlaySvg = `
        <circle r="11" fill="#2563EB" opacity="0.22">
          <animateMotion dur="1.9s" repeatCount="indefinite" path="M 310 96 L 344 174 L 350 298"/>
        </circle>
        <circle r="6.2" fill="#004AAD" stroke="#FFFFFF" stroke-width="2">
          <animateMotion dur="1.9s" repeatCount="indefinite" path="M 310 96 L 344 174 L 350 298"/>
        </circle>
        <circle r="4.2" fill="#60A5FA" opacity="0.85">
          <animateMotion dur="1.9s" begin="-0.14s" repeatCount="indefinite" path="M 310 96 L 344 174 L 350 298"/>
        </circle>
        <circle cx="350" cy="320" r="18" fill="none" stroke="#004AAD" stroke-width="2" class="cow37-mvcc-ripple"/>

        <circle r="11" fill="#16A34A" opacity="0.24">
          <animateMotion dur="1.9s" repeatCount="indefinite" path="M 650 96 L 590 174 L 590 298"/>
        </circle>
        <circle r="6.2" fill="#16A34A" stroke="#FFFFFF" stroke-width="2">
          <animateMotion dur="1.9s" repeatCount="indefinite" path="M 650 96 L 590 174 L 590 298"/>
        </circle>
        <circle r="4.2" fill="#4ADE80" opacity="0.85">
          <animateMotion dur="1.9s" begin="-0.14s" repeatCount="indefinite" path="M 650 96 L 590 174 L 590 298"/>
        </circle>
        <circle cx="590" cy="320" r="18" fill="none" stroke="#16A34A" stroke-width="2" class="cow37-mvcc-ripple"/>
      `;
    }
  }

  return {
    viewBox: [0, 0, 980, 384],
    nodes,
    edges,
    overlaySvg,
  };
}

const COW37_NOTES = [
  'Cây v1 ban đầu: mọi nút ở trạng thái bất biến (chỉ đọc).',
  'Path Copying: chỉ cấp mới đúng h + 1 = 3 nút (① Lá → ② Cha → ③ Root v2).',
  'Structural Sharing: Root v2 trỏ thẳng dùng chung nhánh trái & phải (0 copy — trên 10⁸ TK chia sẻ > 99,999%).',
  'MVCC & Snapshot O(1): Sao kê đi Root v1 đọc 10tr · Giao dịch đi Root v2 đọc 15tr song song không khóa!',
];

const slide31: SlideDef = {
  number: 37,
  title: 'Giải pháp CoW: Path Copying & Đọc–Ghi song song',
  chapter: '5. Các biến thể và ứng dụng · Copy-on-Write',
  theme: 'blue',
  stepCount: 3,
  leadIn:
    '“Không sửa đè lá cũ, không sao chép cả cây — Copy-on-Write chỉ tạo mới đúng một đường đi gồm h + 1 nút từ lá bị sửa lên gốc mới Root v2!”',
  fullScript:
    'Nhìn trực tiếp lên cây B-tree chuẩn của chúng ta: ban đầu ở bước 0, toàn bộ cây v1 giữ trạng thái bất biến với #42 = 10 triệu. Sang bước 1 (Path Copying), khi nạp thêm 5 triệu, hệ thống chỉ cấp phát mới đúng 3 nút màu xanh lá từ dưới lên: lá mới #42 = 15 triệu, cha mới và Root v2. Sang bước 2 (Structural Sharing), Root v2 trỏ thẳng sang nhánh trái và nhánh phải của cây cũ — chia sẻ hoàn toàn không tốn một byte sao chép. Sang bước 3, hai luồng chạy song song không cần khóa: hạt xanh dương của sao kê đi từ Root v1 luôn đọc đúng 10 triệu, còn hạt xanh lá của giao dịch mới đi từ Root v2 đọc ngay 15 triệu. Tạo Snapshot 00:00 chỉ tốn đúng 1 con trỏ gốc trong O(1)!',
  fullView: {
    summary: 'Mô phỏng Path Copying, Structural Sharing và đọc–ghi song song (MVCC) trực tiếp trên cây B-tree tài khoản.',
    sections: [
      {
        heading: '3 bước cốt lõi của Copy-on-Write B-tree',
        bodyHtml:
          '<ol>' +
          '<li><strong>Path Copying:</strong> Chỉ ghi mới $h + 1 = O(\\log_M N)$ trang dọc đường từ lá <code>#42</code> lên <code>Root v2</code>.</li>' +
          '<li><strong>Structural Sharing:</strong> Dùng chung toàn bộ cây con không thay đổi ($> 99{,}999\\%$ trên $10^8$ tài khoản).</li>' +
          '<li><strong>Snapshot $O(1)$ &amp; MVCC:</strong> Giữ lại con trỏ <code>Root v1</code> giúp sao kê và giao dịch chạy song song không cần khóa.</li>' +
          '</ol>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame cow-clean-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title cow-title"><span>Giải pháp CoW:</span> Path Copying &amp; Đọc–Ghi song song</h1>
            <p class="slide-lead">Cập nhật <code>#42: 10tr → 15tr</code> bằng đúng <strong>h + 1 = 3 nút mới</strong> · hai phiên bản cùng tồn tại.</p>
          </div>
          <div class="cow-step-pills">
            <button type="button" class="cow-pill is-on" data-c37-step="0">0. Gốc v1</button>
            <button type="button" class="cow-pill" data-c37-step="1">1. Path Copy</button>
            <button type="button" class="cow-pill" data-c37-step="2">2. Dùng chung</button>
            <button type="button" class="cow-pill is-ok" data-c37-step="3">3. Song song MVCC</button>
          </div>
        </header>

        <div class="canva-card cow37-big-stage">
          <div class="cow37-tree-host" data-role="c37-tree"></div>
          <div class="s28-foot" data-role="c37-note"></div>
        </div>

        <div class="cow37-foot-kpis">
          <div class="canva-card cow37-kpi-pill" data-c37-pt="1">
            <code>O(log_M N)</code>
            <strong>Chỉ ghi mới h + 1 = 3 trang</strong>
          </div>
          <div class="canva-card cow37-kpi-pill" data-c37-pt="2">
            <code>&gt; 99,999%</code>
            <strong>Chia sẻ con trỏ trên 10⁸ TK</strong>
          </div>
          <div class="canva-card cow37-kpi-pill" data-c37-pt="3">
            <code>O(1) · MVCC</code>
            <strong>Snapshot 1 con trỏ · không khóa</strong>
          </div>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-c37-step]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const st = Number(btn.dataset.c37Step);
        if (st === 1) soundFx.playBStarSplit2to3();
        else if (st === 2) soundFx.playXfsDualIndexSync('alloc');
        else if (st === 3) soundFx.playSparkleChime();
        else soundFx.playOrderDial(3);
        renderC37Tree(ctx.slideEl, st, ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, prev, ctx) {
    if (prev !== null && prev !== step) {
      if (step === 1) soundFx.playBStarSplit2to3();
      else if (step === 2) soundFx.playXfsDualIndexSync('alloc');
      else if (step === 3) soundFx.playSparkleChime();
    }
    renderC37Tree(ctx.slideEl, step, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="c37-tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

function renderC37Tree(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const host = slideEl.querySelector<HTMLElement>('[data-role="c37-tree"]');
  if (host) {
    renderTreeScene(host, buildCowTreeScene(step, reducedMotion), { reducedMotion, durationMs: 480 });
  }
  const noteEl = slideEl.querySelector<HTMLElement>('[data-role="c37-note"]');
  if (noteEl) noteEl.textContent = COW37_NOTES[step] ?? COW37_NOTES[0];
  slideEl.querySelectorAll<HTMLElement>('[data-c37-step]').forEach((b) => {
    b.classList.toggle('is-on', Number(b.dataset.c37Step) === step);
  });
  slideEl.querySelectorAll<HTMLElement>('[data-c37-pt]').forEach((pt) => {
    const p = Number(pt.dataset.c37Pt);
    pt.classList.toggle('is-active', step === p);
    pt.classList.toggle('is-done', step > p);
  });
}

// ============================================================================
// SLIDE 32 (Deck #38) — Atomic Switch, Wandering Tree & Tổng kết Phần 5 (Tối giản 2 cột kiểu XFS)
// ============================================================================
function buildS38CleanSwitchSvg(step: number, reducedMotion: boolean): string {
  const isPhaseA = step === 0;
  const isCrash = step === 1;
  const isFlip = step >= 2;
  const anim = !reducedMotion;

  const railBg = isCrash ? '#090F1D' : '#0F1D3A';
  const ledColor = isCrash ? '#EF4444' : '#22C55E';
  const ledLabel = isCrash ? 'PWR: LOST' : isFlip ? 'PWR: OK · COMMIT' : 'PWR: ON';

  return `
  <svg class="cow-svg cow38-svg ${isCrash ? 'is-crash' : isFlip ? 'is-flip' : 'is-write'}" viewBox="0 0 580 318" role="img" aria-label="Công tắc con trỏ gốc nguyên tử chống mất điện">
    <defs>
      <marker id="c38b-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#16A34A"/>
      </marker>
      <marker id="c38b-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#2563EB"/>
      </marker>
      <marker id="c38b-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#94A3B8"/>
      </marker>
      <pattern id="c38-hazard" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="8" height="8" fill="#FEE2E2"/>
        <rect width="4" height="8" fill="#FCA5A5" opacity="0.55"/>
      </pattern>
      <linearGradient id="c38-shield-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#22C55E" stop-opacity="0"/>
        <stop offset="50%" stop-color="#22C55E" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#22C55E" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="c38-v1-clip">
        <rect x="20" y="138" width="246" height="114" rx="8"/>
      </clipPath>
    </defs>

    <!-- Subtle Dark Emergency Backdrop inside SVG when Power Lost -->
    ${
      isCrash
        ? `<rect x="4" y="4" width="572" height="310" rx="10" fill="#0B1324" opacity="0.94" class="${anim ? 'cow38-blackout-bg' : ''}"/>
           <rect x="4" y="4" width="572" height="310" rx="10" fill="none" stroke="#EF4444" stroke-width="2" stroke-dasharray="10 6" opacity="0.7" class="${anim ? 'cow38-border-pulse' : ''}"/>`
        : ''
    }

    <!-- Meta Page / Superblock Toggle Rail -->
    <rect x="20" y="14" width="540" height="60" rx="8" fill="${railBg}" stroke="${isCrash ? '#475569' : '#1E3A8A'}" stroke-width="1.4"/>
    <g transform="translate(34, 34)">
      <circle cx="6" cy="10" r="4.5" fill="${ledColor}" class="${anim && isCrash ? 'cow38-led-blink' : ''}"/>
      <text x="17" y="9" fill="#93C5FD" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">CON TRỎ GỐC</text>
      <text x="17" y="21" fill="${isCrash ? '#FCA5A5' : '#86EFAC'}" font-size="9" font-weight="700" font-family="'IBM Plex Mono', monospace">${ledLabel}</text>
    </g>

    <rect x="176" y="22" width="370" height="44" rx="6" fill="#1E293B"/>
    <rect x="${isFlip ? 364 : 182}" y="27" width="176" height="34" rx="5" fill="${isFlip ? '#16A34A' : isCrash ? '#16A34A' : '#004AAD'}" class="cow-switch-thumb ${anim && isFlip ? 'cow38-thumb-flip' : ''}"/>
    <text x="270" y="49" text-anchor="middle" fill="${isFlip ? '#94A3B8' : '#FFFFFF'}" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">${isCrash ? 'Root v1 · LOCKED' : 'Root v1'}</text>
    <text x="452" y="49" text-anchor="middle" fill="${isFlip ? '#FFFFFF' : isCrash ? '#FCA5A5' : '#94A3B8'}" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">
      ${isFlip ? 'Root v2 · ACTIVE' : isCrash ? 'Root v2 · CHƯA LẬT' : 'Root v2'}
    </text>

    <!-- Left Pointer Wire: Root v1 -> Cây v1 -->
    <path d="M 270 74 L 143 132" fill="none" stroke="${isFlip ? '#94A3B8' : '#22C55E'}" stroke-width="${isFlip ? 1.8 : 3.2}" marker-end="${isFlip ? 'url(#c38b-m)' : 'url(#c38b-g)'}"/>
    ${
      !isFlip && anim
        ? `<circle r="4.2" fill="#4ADE80" stroke="#065F46" stroke-width="1">
             <animateMotion dur="1.35s" repeatCount="indefinite" path="M 270 74 L 143 132"/>
           </circle>`
        : ''
    }

    <!-- Right Pointer Wire: Root v2 -> Vùng trống / Cây v2 -->
    ${
      isCrash
        ? `<!-- Severed Circuit Wire with Geometric Cut, Electric Arc Bolts & Shockwave Rings -->
           <path d="M 452 74 L 444 96" fill="none" stroke="#EF4444" stroke-width="2.4" stroke-dasharray="5 3"/>
           <path d="M 436 116 L 430 132" fill="none" stroke="#EF4444" stroke-width="2.4" stroke-dasharray="5 3" opacity="0.55"/>
           <g transform="translate(440, 106)" class="${anim ? 'cow38-cut-group' : ''}">
             <circle cx="0" cy="0" r="15" fill="none" stroke="#EF4444" stroke-width="2" class="${anim ? 'cow38-spark-ring' : ''}"/>
             <circle cx="0" cy="0" r="15" fill="none" stroke="#FBBF24" stroke-width="1.4" class="${anim ? 'cow38-spark-ring-2' : ''}"/>
             <path d="M -18 -8 L -11 -4 L -15 2 M 18 -6 L 12 -2 L 16 4 M -12 14 L -6 9 M 10 15 L 5 10" fill="none" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${anim ? 'cow38-arc-snap' : ''}"/>
             <circle cx="0" cy="0" r="10" fill="#7F1D1D" stroke="#FCA5A5" stroke-width="1.5"/>
             <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
           </g>
           <rect x="462" y="95" width="94" height="22" rx="4" fill="#991B1B" stroke="#FCA5A5" stroke-width="1" class="${anim ? 'cow38-led-blink' : ''}"/>
           <text x="509" y="110" text-anchor="middle" fill="#FFFFFF" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">NGẮT ĐIỆN</text>`
        : `<path d="M 452 74 L 430 132" fill="none" stroke="${isFlip ? '#16A34A' : '#2563EB'}" stroke-width="${isFlip ? 3.2 : 2.2}" ${isPhaseA ? 'stroke-dasharray="6 4"' : ''} marker-end="${isFlip ? 'url(#c38b-g)' : 'url(#c38b-b)'}"/>
           ${
             anim
               ? `<circle r="4.5" fill="${isFlip ? '#4ADE80' : '#60A5FA'}" stroke="${isFlip ? '#065F46' : '#1E3A8A'}" stroke-width="1.2">
                    <animateMotion dur="${isFlip ? '1.05s' : '1.4s'}" repeatCount="indefinite" path="M 452 74 L 430 132"/>
                  </circle>
                  <circle r="3.2" fill="${isFlip ? '#86EFAC' : '#93C5FD'}" opacity="0.85">
                    <animateMotion dur="${isFlip ? '1.05s' : '1.4s'}" begin="-0.45s" repeatCount="indefinite" path="M 452 74 L 430 132"/>
                  </circle>`
               : ''
           }`
    }

    <!-- Left Box: Cây v1 (Protected & Immutable) -->
    <g class="${anim && isCrash ? 'cow38-v1-safe' : ''}">
      <rect x="20" y="138" width="246" height="114" rx="8" fill="${isCrash ? '#0F291E' : isFlip ? '#F8FAFC' : '#EFF6FF'}" stroke="${isCrash ? '#22C55E' : isFlip ? '#94A3B8' : '#004AAD'}" stroke-width="${isCrash ? 2.6 : 2}"/>
      ${
        isCrash && anim
          ? `<g clip-path="url(#c38-v1-clip)">
               <rect x="-60" y="138" width="90" height="114" fill="url(#c38-shield-grad)" class="cow38-shield-sweep"/>
             </g>`
          : ''
      }
      <text x="143" y="160" text-anchor="middle" fill="${isCrash ? '#4ADE80' : isFlip ? '#64748B' : '#004AAD'}" font-size="11.6" font-weight="800" font-family="'IBM Plex Mono', monospace">CÂY v1 · BẤT BIẾN</text>
      <rect x="38" y="170" width="210" height="38" rx="5" fill="${isCrash ? '#143828' : '#FFFFFF'}" stroke="${isCrash ? '#4ADE80' : '#93C5FD'}" stroke-width="1.5"/>
      <text x="143" y="194" text-anchor="middle" fill="${isCrash ? '#FFFFFF' : '#0F1D3A'}" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#42: 10tr (00:00)</text>
      <rect x="38" y="218" width="210" height="24" rx="12" fill="${isCrash ? '#16A34A' : '#DCFCE7'}"/>
      <text x="143" y="234" text-anchor="middle" fill="${isCrash ? '#FFFFFF' : '#15803D'}" font-size="10.4" font-weight="800" font-family="'IBM Plex Mono', monospace">
        ${isCrash ? 'AN TOÀN 100% · DÙNG NGAY' : isFlip ? 'Bản chụp cũ · chỉ đọc' : 'Luôn nguyên vẹn 100%'}
      </text>
    </g>

    <!-- Right Box: 3 Disk Pages in Free Space (shows exact 2/3 torn write on crash!) -->
    <g class="${anim && isCrash ? 'cow-node-shake' : ''}">
      <rect x="292" y="138" width="268" height="114" rx="8" fill="${isCrash ? '#231016' : isFlip ? '#F0FDF4' : '#F8FAFC'}" stroke="${isCrash ? '#EF4444' : isFlip ? '#16A34A' : '#2563EB'}" stroke-width="2.2" ${!isFlip ? 'stroke-dasharray="6 4"' : ''}/>
      <text x="426" y="159" text-anchor="middle" fill="${isCrash ? '#FCA5A5' : isFlip ? '#15803D' : '#1D4ED8'}" font-size="11.2" font-weight="800" font-family="'IBM Plex Mono', monospace">
        ${isCrash ? 'VÙNG TRỐNG · GHI DỞ 2/3 TRANG' : isFlip ? 'CÂY v2 · ĐÃ COMMIT (3/3 TRANG)' : 'VÙNG TRỐNG · ĐANG GHI 3 TRANG'}
      </text>

      <!-- 3 Individual Disk Pages -->
      <!-- Page 1: Leaf #42 (15tr) -->
      <g class="${anim && isCrash ? 'cow38-orphan-fade' : anim && isPhaseA ? 'cow38-p1-write' : ''}">
        <rect x="304" y="169" width="76" height="46" rx="5" fill="${isCrash ? '#3B1A22' : '#DCFCE7'}" stroke="${isCrash ? '#9F1239' : '#16A34A'}" stroke-width="1.4"/>
        <text x="342" y="186" text-anchor="middle" fill="${isCrash ? '#FDA4AF' : '#15803D'}" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">TRANG 1</text>
        <text x="342" y="200" text-anchor="middle" fill="${isCrash ? '#E2E8F0' : '#0F1D3A'}" font-size="9.5" font-weight="700" font-family="'IBM Plex Mono', monospace">#42: 15tr</text>
        <text x="342" y="211" text-anchor="middle" fill="${isCrash ? '#FCA5A5' : '#16A34A'}" font-size="8.2" font-weight="800" font-family="'IBM Plex Mono', monospace">${isCrash ? 'MỒ CÔI' : 'OK'}</text>
        ${isCrash ? `<line x1="306" y1="213" x2="378" y2="171" stroke="#EF4444" stroke-width="2" class="${anim ? 'cow38-slash-draw' : ''}"/>` : ''}
      </g>

      <!-- Page 2: Parent v2 -->
      <g class="${anim && isCrash ? 'cow38-orphan-fade' : anim && isPhaseA ? 'cow38-p2-write' : ''}">
        <rect x="388" y="169" width="76" height="46" rx="5" fill="${isCrash ? '#3B1A22' : '#DCFCE7'}" stroke="${isCrash ? '#9F1239' : '#16A34A'}" stroke-width="1.4"/>
        <text x="426" y="186" text-anchor="middle" fill="${isCrash ? '#FDA4AF' : '#15803D'}" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">TRANG 2</text>
        <text x="426" y="200" text-anchor="middle" fill="${isCrash ? '#E2E8F0' : '#0F1D3A'}" font-size="9.5" font-weight="700" font-family="'IBM Plex Mono', monospace">Cha v2</text>
        <text x="426" y="211" text-anchor="middle" fill="${isCrash ? '#FCA5A5' : '#16A34A'}" font-size="8.2" font-weight="800" font-family="'IBM Plex Mono', monospace">${isCrash ? 'MỒ CÔI' : 'OK'}</text>
        ${isCrash ? `<line x1="390" y1="213" x2="462" y2="171" stroke="#EF4444" stroke-width="2" class="${anim ? 'cow38-slash-draw-2' : ''}"/>` : ''}
      </g>

      <!-- Page 3: Root v2 (CUT MID-WRITE ON CRASH! Live write progress bar in Phase A!) -->
      <g class="${anim && isCrash ? 'cow38-p3-corrupt' : anim && isPhaseA ? 'cow38-p3-write' : anim && isFlip ? 'cow38-commit-pop' : ''}">
        <rect x="472" y="169" width="76" height="46" rx="5" fill="${isCrash ? 'url(#c38-hazard)' : isFlip ? '#16A34A' : '#DBEAFE'}" stroke="${isCrash ? '#EF4444' : isFlip ? '#15803D' : '#2563EB'}" stroke-width="${isCrash ? 2 : 1.4}" ${isCrash ? 'stroke-dasharray="4 2"' : ''}/>
        ${isPhaseA && anim ? `<rect x="475" y="209" width="70" height="3.5" rx="2" fill="#93C5FD"/><rect x="475" y="209" width="46" height="3.5" rx="2" fill="#2563EB" class="cow38-write-bar"/>` : ''}
        <text x="510" y="186" text-anchor="middle" fill="${isCrash ? '#991B1B' : isFlip ? '#DCFCE7' : '#1D4ED8'}" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">TRANG 3</text>
        <text x="510" y="200" text-anchor="middle" fill="${isCrash ? '#7F1D1D' : isFlip ? '#FFFFFF' : '#0F1D3A'}" font-size="9.5" font-weight="800" font-family="'IBM Plex Mono', monospace">Root v2</text>
        <text x="510" y="211" text-anchor="middle" fill="${isCrash ? '#DC2626' : isFlip ? '#FFFFFF' : '#2563EB'}" font-size="8.2" font-weight="800" font-family="'IBM Plex Mono', monospace">${isCrash ? 'NGẮT DỞ' : isFlip ? 'ACTIVE' : 'ĐANG GHI'}</text>
      </g>

      <text x="426" y="239" text-anchor="middle" fill="${isCrash ? '#FCA5A5' : isFlip ? '#15803D' : '#475569'}" font-size="11" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">
        ${isCrash ? 'Không ai trỏ tới → tự bỏ qua' : isFlip ? 'Đủ 3/3 trang → lật gốc 1 nhịp' : 'Ghi xong 3 trang mới lật gốc'}
      </text>
    </g>

    <!-- Bottom Verdict Bar -->
    <rect x="20" y="266" width="540" height="36" rx="6" fill="${isCrash ? '#7F1D1D' : isFlip ? '#15803D' : '#EFF6FF'}" stroke="${isCrash ? '#EF4444' : isFlip ? '#16A34A' : '#93C5FD'}" stroke-width="1.5"/>
    <text x="290" y="289" text-anchor="middle" fill="${isCrash || isFlip ? '#FFFFFF' : '#004AAD'}" font-size="11.6" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">
      ${
        isCrash
          ? 'MẤT ĐIỆN PHA A: Ghi dở 2/3 tự bỏ · Cây v1 nguyên vẹn 100%, khởi động ngay.'
          : isFlip
            ? 'PHA B NGUYÊN TỬ: Lật duy nhất 1 con trỏ gốc → giao dịch +5tr có hiệu lực.'
            : 'PHA A: Ghi trước 3 trang mới vào vùng trống · con trỏ gốc vẫn giữ ở Root v1.'
      }
    </text>
  </svg>`;
}

const slide32: SlideDef = {
  number: 38,
  title: 'Atomic Switch, Đánh đổi Wandering Tree & Tổng kết Phần 5',
  chapter: '5. Các biến thể và ứng dụng · Copy-on-Write',
  theme: 'white',
  stepCount: 3,
  leadIn:
    '“Nhờ chỉ lật duy nhất một con trỏ gốc sau khi ghi xong vùng trống, Copy-on-Write B-tree miễn nhiễm với mất điện — đổi lại một hiệu ứng rất đáng chú ý là Wandering Tree.”',
  fullScript:
    'Cơ chế chốt giao dịch của Copy-on-Write B-tree chỉ gồm 2 pha rõ ràng: Pha A ghi đủ h + 1 trang mới xuống vùng trống trong khi con trỏ gốc vẫn trỏ vào v1. Nếu mất điện ở Pha A, các trang ghi dở không có ai trỏ tới nên bị bỏ qua tự nhiên — cây v1 nguyên vẹn 100%. Khi đĩa đã ghi xong hoàn toàn, Pha B lật con trỏ gốc sang Root v2 trong một thao tác nguyên tử. Đánh đổi của CoW là hiệu ứng Wandering Tree: sửa 1 lá phải cấp phát lại h + 1 nút đến gốc. Nhưng vì B-tree có bậc M lớn nên chiều cao h chỉ 3 đến 4 tầng và có thể gom đợt giao dịch trong RAM (TXG), chi phí này rất nhỏ để đổi lấy độ tin cậy của LMDB, ZFS và Btrfs.',
  fullView: {
    summary: 'Giao thức 2 pha Atomic Root Switch chống mất điện, đánh đổi Wandering Tree và tổng kết Phần 5.',
    sections: [
      {
        heading: 'Atomic Root Switch (2 pha)',
        bodyHtml:
          '<p>Pha A ghi trước $h+1$ trang vào vùng trống; mất điện ở Pha A giữ nguyên <code>Root v1</code>. Pha B lật 1 con trỏ gốc sang <code>Root v2</code>.</p>',
      },
      {
        heading: 'Đánh đổi Wandering Tree & Thực tế',
        bodyHtml:
          '<p>Sửa 1 lá kéo theo ghi mới $h+1$ nút lên gốc. Nhờ B-tree có $M$ lớn ($h \\approx 3\\text{–}4$) và gom đợt giao dịch (TXG), chi phí khuếch đại ghi rất thấp.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame cow-clean-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title"><span>Atomic Switch</span> &amp; Đánh đổi Wandering Tree</h1>
            <p class="slide-lead">Miễn nhiễm mất điện nhờ lật <strong>1 con trỏ gốc</strong> · đối chiếu nhanh <code>XFS</code> và <code>CoW</code>.</p>
          </div>
          <div class="cow-step-pills">
            <button type="button" class="cow-pill is-on" data-c38-step="0">Pha A: Ghi trống</button>
            <button type="button" class="cow-pill is-danger" data-c38-step="1">Mất điện Pha A</button>
            <button type="button" class="cow-pill is-ok" data-c38-step="2">Pha B: Lật gốc</button>
          </div>
        </header>

        <div class="cow38-layout">
          <div class="canva-card cow-canvas-card">
            <div class="cow-svg-wrap" data-role="c38-svg"></div>
          </div>

          <aside class="cow38-side">
            <div class="canva-card cow38-wander" data-c38-box="wander">
              <div class="cow38-head">
                <span class="cow-badge is-warn">WANDERING TREE</span>
                <code>h ≈ 3–4</code>
              </div>
              <strong>1 lá đổi → ghi mới h + 1 trang lên gốc</strong>
              <p>B-tree có bậc <strong>M lớn</strong> + gom đợt <code>TXG</code> trong RAM nên chi phí ghi thêm rất nhỏ.</p>
            </div>

            <div class="canva-card cow38-apps" data-c38-box="apps">
              <div class="cow38-apps-head">
                <div class="s36-card-kicker">ỨNG DỤNG THỰC TẾ</div>
                <span class="cow38-apps-tag">PRODUCTION</span>
              </div>
              <div class="cow38-app-row is-db">
                <code class="is-db">LMDB · BoltDB</code>
                <div class="cow38-app-copy">
                  <strong>MVCC đọc–ghi không khóa</strong>
                  <span>Nhúng trong tiến trình, độc giả đọc thẳng mmap không chờ writer.</span>
                </div>
              </div>
              <div class="cow38-app-row is-fs">
                <code class="is-fs">ZFS · Btrfs</code>
                <div class="cow38-app-copy">
                  <strong>Snapshot O(1) · bất tử mất điện</strong>
                  <span>Chụp nguyên ổ đĩa bằng 1 con trỏ gốc, khởi động không cần fsck.</span>
                </div>
              </div>
              <div class="cow38-app-row is-vs">
                <code class="is-vs">XFS vs CoW</code>
                <div class="cow38-app-copy">
                  <strong>Tại chỗ + Journal ⇄ Bất biến + Lật gốc</strong>
                  <span>XFS mạnh ghi ngẫu nhiên · CoW mạnh đọc song song &amp; Snapshot.</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div class="s36-foot">
          <strong>Tổng kết Phần 5:</strong> <code>B+ / B*</code> (tối ưu I/O) · <code>XFS</code> (2 cây <code>cntbt + bnobt</code>) · <code>CoW B-tree</code> (LMDB · ZFS · Btrfs).
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-c38-step]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const st = Number(btn.dataset.c38Step);
        if (st === 1) soundFx.playRootCollapse();
        else if (st === 2) soundFx.playSparkleChime();
        else soundFx.playOrderDial(3);
        renderC38CleanState(ctx.slideEl, st, ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, prev, ctx) {
    if (prev !== null && prev !== step) {
      if (step === 1) soundFx.playRootCollapse();
      else if (step === 2) soundFx.playSparkleChime();
    }
    renderC38CleanState(ctx.slideEl, step, ctx.getReducedMotion());
  },
};

function renderC38CleanState(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const phase = Math.min(step, 2);
  const host = slideEl.querySelector<HTMLElement>('[data-role="c38-svg"]');
  if (host) host.innerHTML = buildS38CleanSwitchSvg(phase, reducedMotion);

  const canvasCard = slideEl.querySelector<HTMLElement>('.cow-canvas-card');
  if (canvasCard) {
    canvasCard.classList.remove('cow38-power-flicker', 'is-crash-mode', 'is-flip-mode');
    if (phase === 1) {
      canvasCard.classList.add('is-crash-mode');
      if (!reducedMotion) {
        // Force reflow so flicker replays crisply every time step 1 is entered
        void canvasCard.offsetWidth;
        canvasCard.classList.add('cow38-power-flicker');
      }
    } else if (phase === 2) {
      canvasCard.classList.add('is-flip-mode');
    }
  }

  slideEl.querySelectorAll<HTMLElement>('[data-c38-step]').forEach((b) => {
    b.classList.toggle('is-on', Number(b.dataset.c38Step) === phase);
  });

  const wander = slideEl.querySelector<HTMLElement>('[data-c38-box="wander"]');
  const apps = slideEl.querySelector<HTMLElement>('[data-c38-box="apps"]');
  if (wander) wander.classList.toggle('is-lit-box', step === 3);
  if (apps) apps.classList.toggle('is-lit-box', step === 3);
}

// ============================================================================
// SLIDE 33 (Deck #39) — Trang Cảm Ơn: Video Canvas 60fps B-tree Bảng Chữ Cái (Insert + Search)
// Đồng bộ 100% phong cách Xanh Blueprint sáng của Trang Bìa Nhóm 10!
// ============================================================================
const s39Controllers = new WeakMap<HTMLElement, ThankYouController>();

const slide33: SlideDef = {
  number: 39,
  title: 'Cảm ơn đã lắng nghe — Video B-tree Bảng Chữ Cái (Insert & Search)',
  chapter: 'Lời kết · Q&A',
  theme: 'cover',
  stepCount: 0,
  leadIn:
    '“Để khép lại bài trình bày, hãy xem cây B-tree bậc 5 đánh số đủ 29 chữ cái tiếng Việt (key = 01..29, value = A..Y) tự động INSERT kèm Split rồi chạy SEARCH theo key số để ghép thành lời cảm ơn của Nhóm 10!”',
  fullScript:
    'Cảm ơn thầy cô và các bạn đã lắng nghe bài thuyết trình của Nhóm 10 về cấu trúc dữ liệu B-tree cùng các cải tiến và ứng dụng thực tế. Nhóm rất mong nhận được câu hỏi và góp ý từ thầy cô và các bạn!',
  fullView: {
    summary: 'Trang kết thúc hoạt họa Canvas 60fps đồng bộ nền xanh Blueprint của Nhóm 10: B-tree bậc M = 5 lưu đủ 29 cặp (key = 1..29, value = A..Y) thực hiện thật hai thao tác INSERT (kèm Split) và SEARCH(key) truy xuất từng chữ cái bay lên ghép thành "CẢM ƠN ĐÃ LẮNG NGHE!".',
    sections: [
      {
        heading: 'Hai pha thuật toán trên cây B-tree Key→Value (1..29 → A..Y)',
        bodyHtml:
          '<ol>' +
          '<li><strong>Pha 1 — Insert (29 cặp key→value):</strong> Chèn lần lượt <code>(01:A) .. (29:Y)</code> vào B-tree bậc 5, tự động tách nút <em>Split</em> khi đầy 4 khóa.</li>' +
          '<li><strong>Pha 2 — Search(key) → value:</strong> Định tuyến bằng khóa số <code>1..29</code>, lấy chữ cái tương ứng bay theo quỹ đạo parabol ghép thành <strong>CẢM ƠN ĐÃ LẮNG NGHE!</strong></li>' +
          '</ol>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame ty2-frame">
        <div class="ty2-topbar">
          <div class="ty2-brand-chips">
            <span class="cover-chip-top">NHÓM 10 · CTDL &amp; GT</span>
            <span class="ty2-phase is-insert" data-role="ty2-phase">PHA 1 · INSERT (KEY 1..29)</span>
          </div>
          <div class="ty2-log" data-role="ty2-log">BTree(M=5) · Key 01..29 → Value A..Y</div>
        </div>

        <div class="canva-card ty2-canvas-card" title="Nhấp vào khung để phát lại hoạt ảnh">
          <canvas class="ty2-canvas" data-role="ty2-canvas" width="1140" height="580" aria-label="Video B-tree 29 cặp key số 1..29 và value chữ cái tiếng Việt chạy Insert và Search tạo lời cảm ơn"></canvas>
        </div>
      </div>
    `;

    const canvas = ctx.slideEl.querySelector<HTMLCanvasElement>('[data-role="ty2-canvas"]')!;
    const ctrl = mountThankYouCanvas(
      canvas,
      {
        logEl: ctx.slideEl.querySelector<HTMLElement>('[data-role="ty2-log"]')!,
        phaseBadgeEl: ctx.slideEl.querySelector<HTMLElement>('[data-role="ty2-phase"]')!,
      },
      () => ctx.getReducedMotion(),
    );
    s39Controllers.set(ctx.slideEl, ctrl);

    canvas.addEventListener('click', (e) => {
      e.stopPropagation();
      ctrl.playFrom(0);
    });
  },
  renderStep(_step, _prev, ctx) {
    s39Controllers.get(ctx.slideEl)?.playFrom(0);
  },
  cancelAnimations(slideEl) {
    s39Controllers.get(slideEl)?.destroy();
  },
};

export const PART5_SLIDES: SlideDef[] = [
  slide22,
  slide23,
  slide24,
  slide25,
  slide26,
  slide27,
  slide28,
  slide29,
  slide30,
  slide31,
  slide32,
  slide33,
];
