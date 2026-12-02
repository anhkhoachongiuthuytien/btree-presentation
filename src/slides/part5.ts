import type { SlideDef, TreeSceneSpec } from '../types';
import { renderTreeScene, cancelTreeAnimations } from '../svg/treeRenderer';
import { xfsBlockRowHtml } from '../svg/illustrations';
import { soundFx } from '../soundEffects';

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
  chapterStart: 23,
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
  query: string;
  specs: Array<{ k: string; v: string }>;
  phases: Array<{ step: string; detail: string }>;
  takeaway: string;
}

const S26_DETAILS: Record<number, S26AppDetail> = {
  1: {
    id: 1,
    query: 'WHERE id BETWEEN 20 AND 40',
    specs: [
      { k: 'Trang đĩa', v: '16 KB · ~1.200 khóa/nút' },
      { k: 'Lưu trữ', v: 'Clustered B+ (lá giữ nguyên dòng)' },
      { k: 'Độ sâu 10⁷ dòng', v: 'Chỉ 3–4 tầng · 0 Full Scan' },
    ],
    phases: [
      { step: '1. Tra gốc Root Page', detail: 'bisect khóa 20 tại nút gốc 16 KB → rẽ nhánh giữa.' },
      { step: '2. Hạ xuống Leaf Page', detail: 'Chạm đúng trang lá chứa bản ghi id = 20 trong RAM Buffer Pool.' },
      { step: '3. Lướt con trỏ ngang lá', detail: 'Đi theo liên kết next_page đọc liền 20 → 40 rồi dừng tức thì!' },
    ],
    takeaway: 'Hash Index bó tay với BETWEEN / ORDER BY — chỉ B+ Tree vừa tìm điểm khởi đầu O(log N) vừa quét khoảng tuần tự cực nhanh.',
  },
  2: {
    id: 2,
    query: 'lookup("/docs/report.pdf")',
    specs: [
      { k: 'Catalog Node', v: '4 KB – 8 KB trên ổ đĩa' },
      { k: 'Khóa chỉ mục', v: 'Khóa kép (parentID, filename)' },
      { k: 'Cây song hành', v: 'Extents Overflow B-tree' },
    ],
    phases: [
      { step: '1. Chuẩn hóa khóa kép', detail: 'Ghép ID thư mục /docs (CNID = 42) với tên "report.pdf".' },
      { step: '2. Đi 2 mức Catalog B-tree', detail: 'So sánh thứ tự từ điển, bỏ qua hàng chục nghìn tệp khác.' },
      { step: '3. Trả Extent Descriptor', detail: 'Trỏ thẳng tới block vật lý đầu tiên của report.pdf trên đĩa.' },
    ],
    takeaway: 'Thư mục 100.000 tệp tra cứu chỉ tốn ~3 lần đọc node thay vì quét tuyến tính O(N) từng mục danh bạ.',
  },
  3: {
    id: 3,
    query: 'cursor.scan(101..103)',
    specs: [
      { k: 'Kiến trúc', v: 'Thư viện nhúng · 0 server trung gian' },
      { k: 'Duyệt thứ tự', v: 'Cursor Scan O(log N + k)' },
      { k: 'Tin cậy', v: 'ACID Transaction & Page Lock' },
    ],
    phases: [
      { step: '1. Định vị cursor.seek(101)', detail: 'Tìm đúng cặp (101, val) bằng đường đi O(log N) từ gốc.' },
      { step: '2. Đọc tuần tự 101 → 102', detail: 'Dịch con trỏ sang ô kế tiếp ngay trong cùng trang lá RAM.' },
      { step: '3. Hoàn tất dải 103', detail: 'Trả đủ 3 cặp khóa-giá trị đúng thứ tự mà không cần sort lại.' },
    ],
    takeaway: 'Giữ khóa có thứ tự tự nhiên giúp hỗ trợ đồng thời Point Lookup, Prefix Search và Range Cursor trên cùng 1 cấu trúc.',
  },
};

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
    const buildDetailHtml = (id: number) => {
      const d = S26_DETAILS[id];
      return `
        <div class="s26-detail-pane" data-detail-pane="${id}">
          <div class="s26-detail-head">
            <span class="s26-detail-badge">MỔ XẺ KIẾN TRÚC THỰC TẾ</span>
            <div class="s26-detail-acts">
              <button type="button" class="s26-mini-btn" data-s26-replay="${id}">↺ Chạy lại</button>
              <button type="button" class="s26-mini-btn s26-mini-btn--close" data-s26-close="${id}">✕ Thu gọn</button>
            </div>
          </div>
          <div class="s26-spec-grid">
            ${d.specs.map((sp, i) => `<div class="s26-spec-chip" style="--si:${i}"><span>${sp.k}</span><strong>${sp.v}</strong></div>`).join('')}
          </div>
          <div class="s26-trace-list" data-trace-list="${id}">
            ${d.phases
              .map(
                (ph, i) => `
              <div class="s26-trace-step" data-phase="${i}">
                <span class="s26-trace-dot">${i + 1}</span>
                <div>
                  <strong>${ph.step}</strong>
                  <p>${ph.detail}</p>
                </div>
              </div>`,
              )
              .join('')}
          </div>
          <div class="s26-takeaway"><strong>Điểm mấu chốt:</strong> ${d.takeaway}</div>
        </div>
      `;
    };

    ctx.slideEl.innerHTML = `
      <div class="slide-frame s26-canva-frame">
        <header class="s26-canva-head">
          <div class="s26-head-row">
            <div>
              <h1 class="s26-canva-title">Ứng dụng cơ bản của <span>B-tree</span></h1>
              <p class="s26-canva-sub">B-tree và các biến thể giúp tra cứu dữ liệu có thứ tự trên bộ nhớ ngoài.</p>
            </div>
            <span class="s26-click-hint">Nhấn vào từng ô để mở rộng &amp; chạy mô phỏng chi tiết</span>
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
                <div class="s26-qout" data-qout="1">Nhấn để mở rộng &amp; chạy truy vấn khoảng</div>
              </div>
              ${buildDetailHtml(1)}
            </div>
            <div class="s26-collapsed-cue"><span>Nhấn để xem chi tiết →</span></div>
          </article>

          <article class="s26-card" data-app="2" tabindex="0">
            <div class="s26-card__band"><span class="s26-num">02</span><h3>Hệ thống tệp</h3><span class="s26-var-tag">Catalog B-tree</span></div>
            <div class="s26-card__body">
              <div class="s26-card__main">
                <div class="s26-impl">HFS+ • Catalog B-tree</div>
                <div class="s26-illus-box" data-role="illus-2"></div>
                <p class="s26-summary-p">Quản lý thông tin tệp và thư mục. Tra cứu tên tệp mà không cần duyệt lần lượt mọi mục.</p>
                <button type="button" class="s26-qbtn" data-qapp="2">▶ <code>lookup("/docs/report.pdf")</code></button>
                <div class="s26-qout" data-qout="2">Nhấn để mở rộng &amp; tra cứu Catalog</div>
              </div>
              ${buildDetailHtml(2)}
            </div>
            <div class="s26-collapsed-cue"><span>Nhấn để xem chi tiết →</span></div>
          </article>

          <article class="s26-card" data-app="3" tabindex="0">
            <div class="s26-card__band"><span class="s26-num">03</span><h3>Kho khóa–giá trị</h3><span class="s26-var-tag">B-tree / B+</span></div>
            <div class="s26-card__body">
              <div class="s26-card__main">
                <div class="s26-impl">Berkeley DB • Btree</div>
                <div class="s26-illus-box" data-role="illus-3"></div>
                <p class="s26-summary-p">Lưu các cặp khóa–giá trị theo thứ tự. Hỗ trợ tìm một khóa và duyệt các khóa liên tiếp.</p>
                <button type="button" class="s26-qbtn" data-qapp="3">▶ <code>cursor.scan(101..103)</code></button>
                <div class="s26-qout" data-qout="3">Nhấn để mở rộng &amp; quét con trỏ</div>
              </div>
              ${buildDetailHtml(3)}
            </div>
            <div class="s26-collapsed-cue"><span>Nhấn để xem chi tiết →</span></div>
          </article>
        </div>

        <div class="s26-canva-footer">
          <strong>Giữ khóa có thứ tự để tra cứu nhanh và đọc dữ liệu theo khoảng.</strong>
          <span class="s26-q" data-role="q-xfs">Câu hỏi mở: Nếu dữ liệu là <em>vùng trống trên đĩa</em>, sắp xếp theo gì?</span>
        </div>
      </div>
    `;

    const qMsgs: Record<number, string> = {
      1: 'Đọc 1 trang gốc + quét ngang 2 trang lá → khớp 2 bản ghi (không full scan).',
      2: 'Đi 2 mức theo (parentID, filename) → trỏ thẳng extent của report.pdf.',
      3: 'Tìm khóa 101 trong O(log N) rồi dịch con trỏ đọc liền 101 → 102 → 103.',
    };

    const grid = ctx.slideEl.querySelector<HTMLElement>('[data-role="cards-grid"]')!;
    const cards = Array.from(ctx.slideEl.querySelectorAll<HTMLElement>('.s26-card'));

    const playTraceFor = (id: number) => {
      stopS26Timers(ctx.slideEl);
      const timers: number[] = [];
      s26SpotlightTimers.set(ctx.slideEl, timers);

      const box = ctx.slideEl.querySelector<HTMLElement>(`[data-role="illus-${id}"]`)!;
      box.innerHTML = id === 1 ? s26InnoDbSvg(true) : id === 2 ? s26HfsSvg(true) : s26BdbSvg(true);

      const out = ctx.slideEl.querySelector<HTMLElement>(`[data-qout="${id}"]`)!;
      out.textContent = qMsgs[id];
      out.classList.add('is-hit');

      const steps = Array.from(ctx.slideEl.querySelectorAll<HTMLElement>(`[data-trace-list="${id}"] .s26-trace-step`));
      steps.forEach((st) => st.classList.remove('is-now', 'is-done'));

      if (ctx.getReducedMotion()) {
        steps.forEach((st) => st.classList.add('is-done'));
        return;
      }

      if (id === 1) soundFx.playRangeScan(3);
      else if (id === 2) soundFx.playDiskSeek();
      else soundFx.playBisectProbe(1);

      steps.forEach((st, idx) => {
        timers.push(
          window.setTimeout(() => {
            if (idx > 0) {
              steps[idx - 1].classList.remove('is-now');
              steps[idx - 1].classList.add('is-done');
            }
            st.classList.add('is-now');
            if (idx === steps.length - 1) {
              timers.push(
                window.setTimeout(() => {
                  st.classList.remove('is-now');
                  st.classList.add('is-done');
                }, 620),
              );
            }
          }, 120 + idx * 540),
        );
      });
    };

    const collapseAll = () => {
      stopS26Timers(ctx.slideEl);
      grid.classList.remove('has-expanded');
      ctx.slideEl.dataset.expandedApp = '';
      cards.forEach((c) => {
        c.classList.remove('is-expanded', 'is-collapsed');
      });
    };

    const expandCard = (id: number) => {
      grid.classList.add('has-expanded');
      ctx.slideEl.dataset.expandedApp = String(id);
      cards.forEach((c) => {
        const cid = Number(c.dataset.app);
        const isTarget = cid === id;
        c.classList.remove('is-dim');
        c.classList.toggle('is-expanded', isTarget);
        c.classList.toggle('is-collapsed', !isTarget);
        c.classList.toggle('is-lit-card', isTarget);
      });
      playTraceFor(id);
    };

    cards.forEach((card) => {
      const id = Number(card.dataset.app);
      card.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-s26-close]') || target.closest('[data-s26-replay]')) return;
        e.stopPropagation();
        if (ctx.slideEl.dataset.expandedApp === String(id)) {
          // Clicking query button while already expanded replays animation; clicking header collapses
          if (target.closest('[data-qapp]')) {
            playTraceFor(id);
          } else if (target.closest('.s26-card__band')) {
            soundFx.playOrderDial(2);
            collapseAll();
          }
          return;
        }
        expandCard(id);
      });
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-s26-close]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        soundFx.playOrderDial(2);
        collapseAll();
      });
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-s26-replay]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        playTraceFor(Number(btn.dataset.s26Replay));
      });
    });
  },
  renderStep(step, _prev, ctx) {
    stopS26Timers(ctx.slideEl);
    const grid = ctx.slideEl.querySelector<HTMLElement>('[data-role="cards-grid"]')!;
    const cards = ctx.slideEl.querySelectorAll<HTMLElement>('.s26-card');
    const q = ctx.slideEl.querySelector<HTMLElement>('[data-role="q-xfs"]')!;
    grid.classList.remove('has-expanded');
    ctx.slideEl.dataset.expandedApp = '';

    ctx.slideEl.querySelector<HTMLElement>('[data-role="illus-1"]')!.innerHTML = s26InnoDbSvg(step >= 1);
    ctx.slideEl.querySelector<HTMLElement>('[data-role="illus-2"]')!.innerHTML = s26HfsSvg(step >= 2);
    ctx.slideEl.querySelector<HTMLElement>('[data-role="illus-3"]')!.innerHTML = s26BdbSvg(step >= 3);

    cards.forEach((c) => {
      const idx = Number(c.dataset.app);
      c.classList.remove('is-expanded', 'is-collapsed');
      c.classList.toggle('is-dim', step < idx);
      c.classList.toggle('is-lit-card', step === idx);
    });
    q.classList.toggle('is-visible', step >= 3);
  },
  cancelAnimations(slideEl) {
    stopS26Timers(slideEl);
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
          <span>Nhóm 10 cảm ơn thầy cô &amp; các bạn đã lắng nghe!</span>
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
// SLIDE 30 (Deck #36) — Bài toán Copy-on-Write: Chốt sao kê 00:00 song song với giao dịch
// ============================================================================
function buildS36CollisionSvg(step: number, reducedMotion: boolean): string {
  const isConflict = step >= 1;
  const isCopyCost = step === 2;
  const isDirty = step >= 3;
  const animFlow = reducedMotion ? '' : 'cow-flow-line';
  const animShake = !reducedMotion && isDirty ? 'cow-node-shake' : '';

  return `
  <svg class="cow-svg" viewBox="0 0 760 320" role="img" aria-label="Minh họa xung đột đọc sao kê và ghi giao dịch trên cùng một nút lá B-tree tài khoản">
    <defs>
      <marker id="cow36-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#1D4ED8"/>
      </marker>
      <marker id="cow36-arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#EA580C"/>
      </marker>
      <marker id="cow36-arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#DC2626"/>
      </marker>
      <path id="cow36-read-path" d="M 176 92 C 258 92, 286 154, 304 198"/>
      <path id="cow36-write-path" d="M 584 92 C 502 92, 474 154, 456 198"/>
    </defs>

    <!-- LEFT ACTOR: AUDIT / STATEMENT 00:00 -->
    <g class="cow-actor">
      <rect x="18" y="34" width="190" height="106" rx="10" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.2"/>
      <rect x="18" y="34" width="190" height="28" rx="10" fill="#1D4ED8"/>
      <rect x="18" y="50" width="190" height="12" fill="#1D4ED8"/>
      <text x="113" y="53" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="800" font-family="'IBM Plex Mono', monospace">LUỒNG A · SAO KÊ 00:00</text>
      <text x="113" y="84" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">Duyệt B-tree tính tổng</text>
      <text x="113" y="106" text-anchor="middle" fill="#1E40AF" font-size="12.5" font-weight="700" font-family="'IBM Plex Mono', monospace">Cần đọc: #42 = 10tr</text>
      <text x="113" y="126" text-anchor="middle" fill="#475569" font-size="11" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">Không được nhảy số giữa chừng</text>
    </g>

    <!-- RIGHT ACTOR: LIVE TRANSACTION 00:00:01 -->
    <g class="cow-actor">
      <rect x="552" y="34" width="190" height="106" rx="10" fill="#FFF7ED" stroke="#EA580C" stroke-width="2.2"/>
      <rect x="552" y="34" width="190" height="28" rx="10" fill="#EA580C"/>
      <rect x="552" y="50" width="190" height="12" fill="#EA580C"/>
      <text x="647" y="53" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="800" font-family="'IBM Plex Mono', monospace">LUỒNG B · NẠP TIỀN</text>
      <text x="647" y="84" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">50.000 giao dịch / giây</text>
      <text x="647" y="106" text-anchor="middle" fill="#C2410C" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">Ghi: #42 (10tr → 15tr)</text>
      <text x="647" y="126" text-anchor="middle" fill="#7C2D12" font-size="11" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">Phải xác nhận ngay &lt; 10 ms</text>
    </g>

    <!-- CENTER: B-TREE MINI STRUCTURE -->
    <!-- Root -->
    <rect x="314" y="24" width="132" height="44" rx="7" fill="#DBEAFE" stroke="#004AAD" stroke-width="2.2"/>
    <text x="380" y="41" text-anchor="middle" fill="#1E40AF" font-size="10" font-weight="800" font-family="'IBM Plex Mono', monospace">ROOT · B-TREE</text>
    <text x="380" y="59" text-anchor="middle" fill="#0F1D3A" font-size="15.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#30 | #60</text>

    <!-- Root to Internal -->
    <path d="M 346 68 L 284 114" fill="none" stroke="#94A3B8" stroke-width="1.8"/>
    <path d="M 380 68 L 380 114" fill="none" stroke="#004AAD" stroke-width="2.2"/>
    <path d="M 414 68 L 476 114" fill="none" stroke="#94A3B8" stroke-width="1.8"/>

    <!-- Level 1 nodes -->
    <rect x="234" y="114" width="82" height="34" rx="6" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.5"/>
    <text x="275" y="136" text-anchor="middle" fill="#64748B" font-size="12.5" font-weight="700" font-family="'IBM Plex Mono', monospace">#10 | #20</text>

    <rect x="334" y="114" width="92" height="34" rx="6" fill="#EFF6FF" stroke="#004AAD" stroke-width="2"/>
    <text x="380" y="136" text-anchor="middle" fill="#0F1D3A" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">#42</text>

    <rect x="444" y="114" width="82" height="34" rx="6" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.5"/>
    <text x="485" y="136" text-anchor="middle" fill="#64748B" font-size="12.5" font-weight="700" font-family="'IBM Plex Mono', monospace">#75 | #90</text>

    <!-- Internal to Target Leaf -->
    <path d="M 380 148 L 380 188" fill="none" stroke="${isDirty ? '#DC2626' : '#004AAD'}" stroke-width="2.4"/>

    <!-- Collision Flows from Luồng A & Luồng B into Target Leaf -->
    <path d="M 208 92 C 254 92, 260 220, 276 222" fill="none" stroke="#1D4ED8" stroke-width="2.6" stroke-dasharray="7 5" class="${animFlow}" marker-end="url(#cow36-arr-b)"/>
    <path d="M 552 92 C 506 92, 500 220, 484 222" fill="none" stroke="${isDirty ? '#DC2626' : '#EA580C'}" stroke-width="2.6" stroke-dasharray="7 5" class="${animFlow}" marker-end="${isDirty ? 'url(#cow36-arr-r)' : 'url(#cow36-arr-o)'}"/>

    <!-- Animated beads moving into leaf -->
    ${
      !reducedMotion
        ? `
      <circle r="5" fill="#1D4ED8">
        <animateMotion dur="2.1s" repeatCount="indefinite" path="M 208 92 C 254 92, 260 220, 276 222"/>
      </circle>
      <circle r="5" fill="${isDirty ? '#DC2626' : '#EA580C'}">
        <animateMotion dur="2.1s" repeatCount="indefinite" path="M 552 92 C 506 92, 500 220, 484 222"/>
      </circle>
    `
        : ''
    }

    <!-- TARGET LEAF NODE (THE BATTLEGROUND!) -->
    <g class="${animShake}">
      <rect x="280" y="192" width="200" height="66" rx="9" fill="${isDirty ? '#FEE2E2' : isConflict ? '#FEF3C7' : '#FFFFFF'}" stroke="${isDirty ? '#DC2626' : isConflict ? '#D97706' : '#004AAD'}" stroke-width="2.6"/>
      <text x="380" y="213" text-anchor="middle" fill="${isDirty ? '#991B1B' : '#1E40AF'}" font-size="10.8" font-weight="800" font-family="'IBM Plex Mono', monospace">
        ${isDirty ? '⚡ XUNG ĐỘT GHI ĐÈ TẠI CHỖ' : isCopyCost ? '100 TRIỆU TÀI KHOẢN → COPY O(N)?' : isConflict ? 'KHÓA LÁ → TREO LUỒNG B!' : 'TRANG LÁ #04 · DỮ LIỆU CHUNG'}
      </text>
      <rect x="294" y="222" width="78" height="26" rx="4" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
      <text x="333" y="239" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="700" font-family="'IBM Plex Mono', monospace">#35: 4tr</text>

      <rect x="380" y="222" width="88" height="26" rx="4" fill="${isDirty ? '#DC2626' : '#DBEAFE'}" stroke="${isDirty ? '#991B1B' : '#2563EB'}" stroke-width="1.5"/>
      <text x="424" y="239" text-anchor="middle" fill="${isDirty ? '#FFFFFF' : '#1E3A8A'}" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">
        ${isDirty ? '#42: 10→15?' : '#42: 10tr'}
      </text>
    </g>

    <!-- Status Pill below Leaf -->
    <rect x="86" y="274" width="588" height="34" rx="6" fill="${isDirty ? '#FEF2F2' : '#0F1D3A'}" stroke="${isDirty ? '#DC2626' : '#1D4ED8'}" stroke-width="1.4"/>
    <text x="380" y="295" text-anchor="middle" fill="${isDirty ? '#991B1B' : '#FFFFFF'}" font-size="12.8" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">
      ${
        step === 0
          ? 'Đúng 00:00:00 — Sao kê cần giữ nguyên #42 = 10tr, nhưng giao dịch nạp +5tr cũng phải ghi ngay!'
          : step === 1
            ? 'Cách 1 (Khóa toàn cây): Sao kê đúng nhưng 50.000 giao dịch/giây bị đứng hình chờ hàng phút!'
            : step === 2
              ? 'Cách 2 (Copy toàn bộ cây B-tree): 100 triệu tài khoản tốn O(N) thời gian & gấp đôi bộ nhớ!'
              : 'Cách 3 (Ghi đè không khóa): Đọc lẫn số cũ–mới (Dirty Read), mất điện lúc Split làm hỏng cây!'
      }
    </text>
  </svg>`;
}

const slide30: SlideDef = {
  number: 36,
  title: 'Bài toán CoW B-tree: Sao kê 00:00 song song với giao dịch',
  chapter: '5. Các biến thể và ứng dụng · Copy-on-Write',
  theme: 'xfs-blue',
  stepCount: 3,
  leadIn:
    '“XFS giúp tìm chỗ trống trên đĩa rất nhanh. Bây giờ xét một bài toán CSDL cực quen thuộc: ví điện tử 100 triệu tài khoản vừa phải chốt sao kê 00:00, vừa phải xử lý 50.000 giao dịch mỗi giây trên cùng một cây B-tree!”',
  fullScript:
    'Hãy xét một bài toán thực tế gắn trực tiếp với chỉ mục B-tree: một hệ thống ví điện tử hoặc ngân hàng dùng B-tree để lưu số dư của 100 triệu tài khoản theo khóa ID. Đúng 0 giờ 00 phút, có hai tiến trình cùng truy cập vào nút lá chứa tài khoản #42 đang có 10 triệu: Luồng A là tiến trình kiểm toán chốt sao kê toàn hệ thống lúc 00:00, cần đọc chính xác trạng thái đóng băng #42 bằng 10 triệu. Cùng khoảnh khắc đó, Luồng B nhận giao dịch nạp thêm 5 triệu cho tài khoản #42 (cập nhật 10 triệu thành 15 triệu) ở tốc độ 50.000 giao dịch mỗi giây. Với B-tree ghi đè tại chỗ truyền thống, cả ba cách xử lý đều bế tắc: Khóa cây sẽ làm treo toàn bộ ứng dụng thanh toán; sao chép toàn bộ cây 100 triệu tài khoản tốn O(N) thời gian và nhân đôi dung lượng; còn cho ghi đè trực tiếp không khóa sẽ gây sai lệch số liệu sao kê và có nguy cơ hỏng cây nếu mất điện giữa phép tách nút. Làm sao cả hai luồng cùng thấy đúng phiên bản dữ liệu của mình mà không khóa cây và không copy cả cây?',
  fullView: {
    summary: 'Bài toán thực tế trên B-tree chỉ mục số dư tài khoản: chạy đồng thời báo cáo chốt sao kê 00:00 và luồng giao dịch 50.000 GD/giây mà không khóa cây, không sao chép O(N) và không hỏng dữ liệu.',
    sections: [
      {
        heading: 'Xung đột trên cùng một nút lá B-tree',
        bodyHtml:
          '<p>B-tree lưu cặp <code>(ID → Số dư)</code> cho 100 triệu tài khoản. Tại thời điểm <code>00:00</code>, Luồng A cần đọc bản chụp nhất quán (<code>#42 = 10tr</code>) trong khi Luồng B phải ghi ngay giao dịch mới (<code>#42: 10tr → 15tr</code>).</p>',
      },
      {
        heading: 'Ba lối cụt của B-tree cập nhật tại chỗ (In-place)',
        bodyHtml:
          '<ul>' +
          '<li><strong>Khóa toàn cây (Global Lock):</strong> Treo 50.000 giao dịch/giây.</li>' +
          '<li><strong>Nhân bản cả cây:</strong> Tốn $O(N)$ thời gian và gấp đôi bộ nhớ.</li>' +
          '<li><strong>Ghi đè không khóa:</strong> Gây <em>Dirty Read</em> (sao kê sai lệch) và <em>Torn Write</em> nếu mất điện lúc tách nút.</li>' +
          '</ul>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame cow-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title cow-title-anim"><span>Bài toán CoW:</span> Sao kê 00:00 &amp; 50.000 GD/giây</h1>
            <p class="slide-lead">Cùng một cây B-tree lưu số dư <strong>100 triệu tài khoản</strong> — vừa phải đọc bản chốt <code>00:00</code>, vừa phải cập nhật số dư tức thì.</p>
          </div>
          <div class="cow-step-pills">
            <button type="button" class="cow-pill is-on" data-c36-step="0">Tình huống</button>
            <button type="button" class="cow-pill" data-c36-step="1">1. Khóa cây</button>
            <button type="button" class="cow-pill" data-c36-step="2">2. Copy O(N)</button>
            <button type="button" class="cow-pill is-danger" data-c36-step="3">3. Ghi đè</button>
          </div>
        </header>

        <div class="canva-card cow-stage-card">
          <div class="cow-svg-wrap" data-role="c36-svg"></div>
        </div>

        <div class="cow-trio">
          <button type="button" class="canva-card cow-fail-card" data-c36-card="1">
            <div class="cow-fail-top">
              <span class="cow-badge is-warn">CÁCH 1 · KHÓA CÂY</span>
              <strong>Treo giao dịch</strong>
            </div>
            <p>Chặn Luồng B chờ sao kê xong → app thanh toán đứng hình hàng phút.</p>
          </button>

          <button type="button" class="canva-card cow-fail-card" data-c36-card="2">
            <div class="cow-fail-top">
              <span class="cow-badge is-warn">CÁCH 2 · NHÂN BẢN CẢ CÂY</span>
              <strong>Tốn O(N) đĩa &amp; giờ</strong>
            </div>
            <p>Sao chép toàn bộ 100 triệu nút B-tree → nhân đôi dung lượng lưu trữ.</p>
          </button>

          <button type="button" class="canva-card cow-fail-card" data-c36-card="3">
            <div class="cow-fail-top">
              <span class="cow-badge is-err">CÁCH 3 · GHI ĐÈ TẠI CHỖ</span>
              <strong>Sai số &amp; hỏng cây</strong>
            </div>
            <p>Đọc lẫn số cũ–mới (Dirty Read), mất điện lúc Split làm đứt con trỏ.</p>
          </button>
        </div>

        <div class="xfs-conclusion-strip cow-q-strip">
          <strong>Câu hỏi đặt ra:</strong> Làm sao <strong>không khóa cây</strong>, <strong>không copy cả cây</strong> mà Luồng A vẫn đọc <code>#42 = 10tr</code> còn Luồng B ghi ngay <code>15tr</code>?
          <span>Đáp án: Copy-on-Write B-tree →</span>
        </div>
      </div>
    `;

    const selectStep = (st: number) => {
      renderC36State(ctx.slideEl, st, ctx.getReducedMotion());
    };

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-c36-step]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const st = Number(btn.dataset.c36Step);
        if (st === 3) soundFx.playRootCollapse();
        else soundFx.playOrderDial(st + 1);
        selectStep(st);
      });
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-c36-card]').forEach((card) => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        const st = Number(card.dataset.c36Card);
        if (st === 3) soundFx.playRootCollapse();
        else soundFx.playOrderDial(st + 1);
        selectStep(st);
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderC36State(ctx.slideEl, step, ctx.getReducedMotion());
  },
};

function renderC36State(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const host = slideEl.querySelector<HTMLElement>('[data-role="c36-svg"]');
  if (host) host.innerHTML = buildS36CollisionSvg(step, reducedMotion);

  slideEl.querySelectorAll<HTMLElement>('[data-c36-step]').forEach((b) => {
    b.classList.toggle('is-on', Number(b.dataset.c36Step) === step);
  });

  slideEl.querySelectorAll<HTMLElement>('[data-c36-card]').forEach((c) => {
    const idx = Number(c.dataset.c36Card);
    c.classList.toggle('is-dim', step > 0 && step < idx);
    c.classList.toggle('is-active', step === idx);
    c.classList.toggle('is-passed', step > idx);
  });
}

// ============================================================================
// SLIDE 31 (Deck #37) — Giải pháp Copy-on-Write: Path Copying & 2 Luồng Song Song
// ============================================================================
function buildS37PathCopySvg(step: number, reducedMotion: boolean): string {
  const showPathCopy = step >= 1;
  const showSharing = step >= 2;
  const showDualRun = step >= 3;

  const v1Op = step === 0 || showDualRun ? 1 : 0.56;
  const flowCls = reducedMotion ? '' : 'cow-flow-line';
  const pop1 = !reducedMotion && step === 1 ? 'cow-pop-1' : '';
  const pop2 = !reducedMotion && step === 1 ? 'cow-pop-2' : '';
  const pop3 = !reducedMotion && step === 1 ? 'cow-pop-3' : '';
  const drawEdge = !reducedMotion && step === 1 ? 'cow-edge-draw' : '';

  return `
  <svg class="cow-svg" viewBox="0 0 740 426" role="img" aria-label="Hoạt họa Copy-on-Write Path Copying, dùng chung nhánh và đọc ghi song song MVCC trên B-tree tài khoản">
    <defs>
      <marker id="c37-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#1D4ED8"/>
      </marker>
      <marker id="c37-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#16A34A"/>
      </marker>
      <marker id="c37-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#7C3AED"/>
      </marker>
    </defs>

    <!-- TOP ROOT POINTER DIRECTORY -->
    <rect x="18" y="8" width="704" height="48" rx="8" fill="#0F1D3A" stroke="#1D4ED8" stroke-width="1.6"/>
    <text x="36" y="37" fill="#93C5FD" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">ROOT TABLE</text>

    <!-- Pointer v1 -->
    <rect x="148" y="17" width="246" height="30" rx="5" fill="${showDualRun || step === 0 ? '#1D4ED8' : 'rgba(148,163,184,0.22)'}" stroke="#60A5FA" stroke-width="1.4"/>
    <text x="271" y="36" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="800" font-family="'IBM Plex Mono', monospace">
      ${showDualRun ? 'SAO KÊ 00:00 → Root v1 (O(1))' : 'v1 (00:00) → Root v1 · Bất biến'}
    </text>

    <!-- Pointer v2 -->
    ${
      showPathCopy
        ? `
      <rect x="412" y="17" width="294" height="30" rx="5" fill="#15803D" stroke="#4ADE80" stroke-width="1.5" class="${pop3}"/>
      <text x="559" y="36" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="800" font-family="'IBM Plex Mono', monospace">
        ${showDualRun ? 'GIAO DỊCH LIVE → Root v2 (Song song!)' : showSharing ? 'Dùng chung 6/9 nút (0 copy!)' : 'PATH COPY: cấp mới đúng 3 nút'}
      </text>
    `
        : `
      <text x="556" y="36" text-anchor="middle" fill="#CBD5E1" font-size="12" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">Chờ giao dịch cập nhật #42: 10tr → 15tr</text>
    `
    }

    <!-- Pointers from Root Table down -->
    <path d="M 254 56 L 254 88" fill="none" stroke="#1D4ED8" stroke-width="2.5" marker-end="url(#c37-b)" opacity="${v1Op}"/>
    ${
      showPathCopy
        ? `<path d="M 516 56 L 516 88" fill="none" stroke="#16A34A" stroke-width="2.6" class="${flowCls}" marker-end="url(#c37-g)"/>`
        : ''
    }

    <!-- LEVEL 0: ROOT v1 & ROOT v2 -->
    <g opacity="${v1Op}">
      <rect x="176" y="94" width="156" height="46" rx="7" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2.2"/>
      <text x="254" y="112" text-anchor="middle" fill="#1E40AF" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">ROOT v1 · 00:00</text>
      <text x="254" y="131" text-anchor="middle" fill="#0F1D3A" font-size="15.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#30 | #60</text>
    </g>

    ${
      showPathCopy
        ? `
      <g class="${pop3}">
        <rect x="438" y="94" width="156" height="46" rx="7" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>
        <text x="516" y="112" text-anchor="middle" fill="#15803D" font-size="10.2" font-weight="800" font-family="'IBM Plex Mono', monospace">③ ROOT v2 · MỚI</text>
        <text x="516" y="131" text-anchor="middle" fill="#0F1D3A" font-size="15.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#30 | #60</text>
      </g>
    `
        : ''
    }

    <!-- EDGES: L0 -> L1 -->
    <path d="M 206 140 L 106 204" fill="none" stroke="#1D4ED8" stroke-width="2" marker-end="url(#c37-b)" opacity="${v1Op}"/>
    <path d="M 254 140 L 274 204" fill="none" stroke="#1D4ED8" stroke-width="2.2" marker-end="url(#c37-b)" opacity="${v1Op}"/>
    <path d="M 304 140 C 398 164, 540 174, 622 204" fill="none" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#c37-b)" opacity="${v1Op}"/>

    ${
      showPathCopy
        ? `
      <!-- Shared edges from Root v2 -->
      <path d="M 464 140 C 330 162, 186 170, 126 204" fill="none" stroke="#7C3AED" stroke-width="${showSharing ? 2.8 : 2}" stroke-dasharray="6 4" class="${flowCls}" marker-end="url(#c37-p)" opacity="${showSharing ? 1 : 0.65}"/>
      <path d="M 564 140 L 632 204" fill="none" stroke="#7C3AED" stroke-width="${showSharing ? 2.8 : 2}" stroke-dasharray="6 4" class="${flowCls}" marker-end="url(#c37-p)" opacity="${showSharing ? 1 : 0.65}"/>
      <!-- New Path Copy edge L0 -> L1 -->
      <path d="M 506 140 L 454 204" fill="none" stroke="#16A34A" stroke-width="2.8" pathLength="1" class="${drawEdge}" marker-end="url(#c37-g)"/>
    `
        : ''
    }

    <!-- LEVEL 1: INTERNAL NODES -->
    <g>
      <rect x="34" y="208" width="136" height="46" rx="7" fill="${showSharing ? '#F5F3FF' : '#FFFFFF'}" stroke="${showSharing ? '#7C3AED' : '#004AAD'}" stroke-width="2.2"/>
      <text x="102" y="226" text-anchor="middle" fill="${showSharing ? '#6D28D9' : '#475569'}" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">${showSharing ? 'DÙNG CHUNG v1+v2' : 'NHÁNH TRÁI'}</text>
      <text x="102" y="245" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#10 | #20</text>
    </g>

    <g opacity="${v1Op}">
      <rect x="210" y="208" width="128" height="46" rx="7" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.1"/>
      <text x="274" y="226" text-anchor="middle" fill="#1E40AF" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">CHA CŨ (v1)</text>
      <text x="274" y="245" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#42</text>
    </g>

    ${
      showPathCopy
        ? `
      <g class="${pop2}">
        <rect x="384" y="208" width="136" height="46" rx="7" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>
        <text x="452" y="226" text-anchor="middle" fill="#15803D" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">② CHA MỚI (v2)</text>
        <text x="452" y="245" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#42</text>
      </g>
    `
        : ''
    }

    <g>
      <rect x="564" y="208" width="142" height="46" rx="7" fill="${showSharing ? '#F5F3FF' : '#FFFFFF'}" stroke="${showSharing ? '#7C3AED' : '#004AAD'}" stroke-width="2.2"/>
      <text x="635" y="226" text-anchor="middle" fill="${showSharing ? '#6D28D9' : '#475569'}" font-size="9.6" font-weight="800" font-family="'IBM Plex Mono', monospace">${showSharing ? 'DÙNG CHUNG v1+v2' : 'NHÁNH PHẢI'}</text>
      <text x="635" y="245" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#75 | #90</text>
    </g>

    <!-- EDGES: L1 -> L2 -->
    <path d="M 76 254 L 62 318" fill="none" stroke="${showSharing ? '#7C3AED' : '#1D4ED8'}" stroke-width="1.9" marker-end="${showSharing ? 'url(#c37-p)' : 'url(#c37-b)'}"/>
    <path d="M 130 254 L 154 318" fill="none" stroke="${showSharing ? '#7C3AED' : '#1D4ED8'}" stroke-width="1.9" marker-end="${showSharing ? 'url(#c37-p)' : 'url(#c37-b)'}"/>
    <path d="M 254 254 L 254 318" fill="none" stroke="#1D4ED8" stroke-width="2.2" marker-end="url(#c37-b)" opacity="${v1Op}"/>
    <path d="M 304 254 C 366 284, 464 290, 514 318" fill="none" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#c37-b)" opacity="${v1Op}"/>

    ${
      showPathCopy
        ? `
      <path d="M 426 254 L 392 318" fill="none" stroke="#16A34A" stroke-width="2.8" pathLength="1" class="${drawEdge}" marker-end="url(#c37-g)"/>
      <path d="M 480 254 L 520 318" fill="none" stroke="#7C3AED" stroke-width="${showSharing ? 2.5 : 1.9}" stroke-dasharray="5 4" class="${flowCls}" marker-end="url(#c37-p)" opacity="${showSharing ? 1 : 0.65}"/>
    `
        : ''
    }
    <path d="M 635 254 L 635 318" fill="none" stroke="${showSharing ? '#7C3AED' : '#1D4ED8'}" stroke-width="1.9" marker-end="${showSharing ? 'url(#c37-p)' : 'url(#c37-b)'}"/>

    <!-- LEVEL 2: LEAVES -->
    <g>
      <rect x="18" y="322" width="88" height="46" rx="6" fill="${showSharing ? '#F5F3FF' : '#FFFFFF'}" stroke="${showSharing ? '#7C3AED' : '#004AAD'}" stroke-width="1.8"/>
      <text x="62" y="350" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#05|#10</text>
    </g>
    <g>
      <rect x="114" y="322" width="88" height="46" rx="6" fill="${showSharing ? '#F5F3FF' : '#FFFFFF'}" stroke="${showSharing ? '#7C3AED' : '#004AAD'}" stroke-width="1.8"/>
      <text x="158" y="350" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#15|#20</text>
    </g>

    <!-- Old Leaf v1 (#42 = 10tr) -->
    <g opacity="${v1Op}">
      <rect x="210" y="322" width="112" height="46" rx="6" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2.2"/>
      <text x="266" y="339" text-anchor="middle" fill="#1E40AF" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">LÁ CŨ · 00:00</text>
      <text x="266" y="357" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#42: 10tr</text>
    </g>

    <!-- New Leaf v2 (#42 = 15tr) -->
    ${
      showPathCopy
        ? `
      <g class="${pop1}">
        <rect x="332" y="322" width="122" height="46" rx="6" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>
        <text x="393" y="339" text-anchor="middle" fill="#15803D" font-size="9.2" font-weight="800" font-family="'IBM Plex Mono', monospace">① LÁ MỚI · v2</text>
        <text x="393" y="357" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#42: 15tr</text>
      </g>
    `
        : ''
    }

    <!-- Shared Leaves -->
    <g>
      <rect x="466" y="322" width="106" height="46" rx="6" fill="${showSharing ? '#F5F3FF' : '#FFFFFF'}" stroke="${showSharing ? '#7C3AED' : '#004AAD'}" stroke-width="1.8"/>
      <text x="519" y="339" text-anchor="middle" fill="${showSharing ? '#6D28D9' : '#64748B'}" font-size="8.8" font-weight="800" font-family="'IBM Plex Mono', monospace">${showSharing ? 'DÙNG CHUNG' : 'LÁ #08'}</text>
      <text x="519" y="357" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#50 | #55</text>
    </g>
    <g>
      <rect x="582" y="322" width="140" height="46" rx="6" fill="${showSharing ? '#F5F3FF' : '#FFFFFF'}" stroke="${showSharing ? '#7C3AED' : '#004AAD'}" stroke-width="1.8"/>
      <text x="652" y="339" text-anchor="middle" fill="${showSharing ? '#6D28D9' : '#64748B'}" font-size="8.8" font-weight="800" font-family="'IBM Plex Mono', monospace">${showSharing ? 'DÙNG CHUNG' : 'LÁ PHẢI'}</text>
      <text x="652" y="357" text-anchor="middle" fill="#0F1D3A" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">#70 | #85 | #90</text>
    </g>

    <!-- LIVE DUAL DATA BEADS (Step 3 — MVCC parallel reading without locks!) -->
    ${
      !reducedMotion && showDualRun
        ? `
      <circle r="6" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2">
        <animateMotion dur="2.2s" repeatCount="indefinite" path="M 254 56 L 254 118 L 274 230 L 254 345"/>
      </circle>
      <circle r="6" fill="#16A34A" stroke="#FFFFFF" stroke-width="2">
        <animateMotion dur="2.2s" repeatCount="indefinite" path="M 516 56 L 516 118 L 452 230 L 392 345"/>
      </circle>
    `
        : ''
    }

    <!-- BOTTOM CAPTION STRIP -->
    <rect x="18" y="382" width="704" height="34" rx="6" fill="${showDualRun ? '#F0FDF4' : '#F8FAFC'}" stroke="${showDualRun ? '#16A34A' : '#CBD5E1'}" stroke-width="1.4"/>
    <text x="370" y="403" text-anchor="middle" fill="${showDualRun ? '#15803D' : '#1E3A8A'}" font-size="12.4" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">
      ${
        step === 0
          ? 'Cây B-tree v1 lưu 100 triệu tài khoản ở trạng thái chỉ đọc — chuẩn bị cập nhật #42: 10tr → 15tr.'
          : step === 1
            ? 'Path Copying: chỉ tạo mới đúng h + 1 = 3 nút (① Lá → ② Cha → ③ Root v2) · Lá cũ #42 = 10tr giữ nguyên!'
            : step === 2
              ? 'Structural Sharing: Root v2 trỏ thẳng sang 6/9 nút cũ (0 byte copy) · Với 10⁸ tài khoản chia sẻ > 99,999%!'
              : '✓ Song song không khóa: Sao kê đi Root v1 đọc đúng 10tr · Giao dịch đi Root v2 đọc ngay 15tr!'
      }
    </text>
  </svg>`;
}

const slide31: SlideDef = {
  number: 37,
  title: 'Giải pháp CoW B-tree: Path Copying & Đọc–Ghi song song',
  chapter: '5. Các biến thể và ứng dụng · Copy-on-Write',
  theme: 'white',
  stepCount: 3,
  leadIn:
    '“Để không bao giờ đụng vào bản sao kê 00:00 mà cũng không copy cả cây 100 triệu nút, Copy-on-Write B-tree dùng một ý tưởng cực đẹp: chỉ sao chép đúng một đường đi từ lá bị sửa lên gốc mới!”',
  fullScript:
    'Hãy xem Copy-on-Write B-tree giải quyết bài toán số dư tài khoản #42 như thế nào qua 3 bước. Bước 1 — Path Copying: khi nạp thêm 5 triệu cho #42, ta tuyệt đối không ghi đè lá cũ [#42: 10tr]. Hệ thống cấp phát lá mới [#42: 15tr] ở vùng trống, rồi tạo bản sao mới cho nút cha và tạo gốc mới Root v2. Tổng số nút phải ghi mới đúng bằng chiều cao cộng 1 (ở đây là 3 trang — tức O(log_M N)). Bước 2 — Structural Sharing: toàn bộ các nhánh không liên quan (#10|#20, #50|#55, #75|#90) được Root v2 trỏ thẳng dùng chung với Root v1 mà không sao chép một byte nào. Trên cây thực tế 100 triệu tài khoản cao 4 tầng, mỗi giao dịch chỉ ghi mới 4 trang và chia sẻ trên 99,999% cây! Bước 3 — Đọc ghi song song không khóa và Snapshot O(1): Luồng sao kê cứ đi từ Root v1 để đọc đúng số dư 10 triệu lúc 00:00, trong khi luồng giao dịch mới chạy song song trên Root v2 với số dư 15 triệu. Chụp Snapshot cả CSDL chỉ tốn đúng 1 con trỏ gốc trong O(1)!',
  fullView: {
    summary: 'Giải quyết bài toán sao kê 00:00 + 50.000 GD/giây bằng Copy-on-Write Path Copying: chỉ ghi mới h + 1 nút, chia sẻ > 99,999% cây và đọc–ghi song song không khóa (MVCC).',
    sections: [
      {
        heading: 'Path Copying — O(log_M N) trang đĩa mới',
        bodyHtml:
          '<p>Cập nhật <code>#42: 10tr → 15tr</code> chỉ tạo mới đúng $h + 1$ nút dọc đường dẫn lên <code>Root v2</code>; lá cũ <code>#42: 10tr</code> được giữ nguyên bất biến.</p>',
      },
      {
        heading: 'Structural Sharing & MVCC không khóa',
        bodyHtml:
          '<p><code>Root v1</code> và <code>Root v2</code> dùng chung toàn bộ các nhánh không đổi ($> 99{,}999\\%$ trên $10^8$ tài khoản). Luồng đọc sao kê đi theo <code>Root v1</code>, luồng giao dịch đi theo <code>Root v2</code> hoàn toàn không chặn nhau.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame cow-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title cow-title-anim"><span>Giải pháp CoW:</span> Path Copying &amp; Đọc–Ghi song song</h1>
            <p class="slide-lead">Sửa <code>#42: 10tr → 15tr</code> mà <strong>không ghi đè lá cũ</strong> — sao kê và giao dịch chạy cùng lúc không cần khóa.</p>
          </div>
          <div class="cow-step-pills">
            <button type="button" class="cow-pill is-on" data-c37-step="0">0. Cây v1</button>
            <button type="button" class="cow-pill" data-c37-step="1">1. Path Copy</button>
            <button type="button" class="cow-pill" data-c37-step="2">2. Dùng chung</button>
            <button type="button" class="cow-pill is-ok" data-c37-step="3">3. Chạy song song</button>
          </div>
        </header>

        <div class="cow37-layout">
          <div class="canva-card cow-canvas-card">
            <div class="cow-svg-wrap" data-role="c37-svg"></div>
            <div class="s36-legend">
              <span><i class="s36-dot is-new"></i>Ghi mới (h + 1 = 3 nút)</span>
              <span><i class="s36-dot is-share"></i>Dùng chung con trỏ (0 copy)</span>
              <span><i class="s36-dot is-old"></i>Bản gốc 00:00 (v1)</span>
            </div>
          </div>

          <aside class="cow37-side">
            <div class="canva-card cow37-steps">
              <div class="cow-step-item" data-c37-pt="1">
                <span class="cow-num">01</span>
                <div>
                  <strong>Chỉ ghi mới h + 1 nút</strong>
                  <p>Sao chép đường đi <code>Lá → Cha → Root v2</code>; chi phí đúng <code>O(log_M N)</code>.</p>
                </div>
              </div>
              <div class="cow-step-item" data-c37-pt="2">
                <span class="cow-num">02</span>
                <div>
                  <strong>Chia sẻ cấu trúc &gt; 99,999%</strong>
                  <p>Các nhánh không sửa được hai gốc dùng chung trực tiếp — không tốn bộ nhớ copy.</p>
                </div>
              </div>
              <div class="cow-step-item" data-c37-pt="3">
                <span class="cow-num">03</span>
                <div>
                  <strong>Snapshot O(1) &amp; MVCC</strong>
                  <p>Giữ 1 con trỏ <code>Root v1</code> cho sao kê; giao dịch mới đi <code>Root v2</code> không bị chặn.</p>
                </div>
              </div>
            </div>

            <div class="canva-card cow37-kpi">
              <div class="cow37-kpi-cell">
                <strong>4 trang</strong>
                <span>Ghi mới trên 10⁸ TK (h = 3)</span>
              </div>
              <div class="cow37-kpi-cell is-accent">
                <strong>O(1)</strong>
                <span>Chụp Snapshot 00:00</span>
              </div>
            </div>
          </aside>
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
        renderC37State(ctx.slideEl, st, ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderC37State(ctx.slideEl, step, ctx.getReducedMotion());
  },
};

function renderC37State(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const host = slideEl.querySelector<HTMLElement>('[data-role="c37-svg"]');
  if (host) host.innerHTML = buildS37PathCopySvg(step, reducedMotion);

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
// SLIDE 32 (Deck #38) — Chốt giao dịch Nguyên tử (Atomic Switch), Đánh đổi & Tổng kết
// ============================================================================
function buildS38SwitchSvg(step: number, reducedMotion: boolean): string {
  // 0: Phase A writing to free space; 1: Crash during Phase A -> v1 intact; 2+: Phase B atomic switch to v2
  const isCrash = step === 1;
  const isFlip = step >= 2;
  const flowCls = reducedMotion ? '' : 'cow-flow-line';
  const pulseCls = !reducedMotion && isFlip ? 'cow-sonar-ring' : '';
  const shakeCls = !reducedMotion && isCrash ? 'cow-node-shake' : '';

  return `
  <svg class="cow-svg" viewBox="0 0 640 340" role="img" aria-label="Hoạt họa lật con trỏ gốc nguyên tử Atomic Root Switch chống mất điện">
    <defs>
      <marker id="c38-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#16A34A"/>
      </marker>
      <marker id="c38-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#1D4ED8"/>
      </marker>
      <marker id="c38-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#DC2626"/>
      </marker>
    </defs>

    <!-- ATOMIC META-PAGE SWITCH TRACK -->
    <rect x="20" y="14" width="600" height="72" rx="10" fill="#0F1D3A" stroke="#1D4ED8" stroke-width="1.8"/>
    <text x="40" y="42" fill="#93C5FD" font-size="11.5" font-weight="800" font-family="'IBM Plex Mono', monospace">CON TRỎ GỐC</text>
    <text x="40" y="62" fill="#94A3B8" font-size="10.2" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">Meta Page / Uberblock</text>

    <!-- Sliding Switch Rail -->
    <rect x="206" y="26" width="396" height="48" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.4"/>
    <!-- Active Sliding Thumb -->
    <rect x="${isFlip ? 406 : 212}" y="31" width="190" height="38" rx="6" fill="${isFlip ? '#16A34A' : '#1D4ED8'}" class="cow-switch-thumb"/>

    <text x="307" y="55" text-anchor="middle" fill="${isFlip ? '#94A3B8' : '#FFFFFF'}" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">
      ${isFlip ? 'Root v1 (cũ)' : '● ACTIVE: Root v1'}
    </text>
    <text x="501" y="55" text-anchor="middle" fill="${isFlip ? '#FFFFFF' : isCrash ? '#FCA5A5' : '#94A3B8'}" font-size="13" font-weight="800" font-family="'IBM Plex Mono', monospace">
      ${isFlip ? '✓ ACTIVE: Root v2' : isCrash ? '⚡ CHƯA LẬT' : 'Root v2 (chờ)'}
    </text>

    <!-- Arrows from Switch down to v1 & v2 -->
    <path d="M 307 86 L 164 148" fill="none" stroke="${isFlip ? '#94A3B8' : '#16A34A'}" stroke-width="${isFlip ? 1.8 : 3}" marker-end="${isFlip ? 'url(#c38-b)' : 'url(#c38-g)'}"/>
    <path d="M 501 86 L 478 148" fill="none" stroke="${isFlip ? '#16A34A' : isCrash ? '#DC2626' : '#3B82F6'}" stroke-width="${isFlip ? 3 : 2.2}" ${!isFlip ? 'stroke-dasharray="6 4"' : ''} class="${isFlip ? flowCls : ''}" marker-end="${isFlip ? 'url(#c38-g)' : isCrash ? 'url(#c38-r)' : 'url(#c38-b)'}"/>

    <!-- LEFT CARD: VERSION v1 (ALWAYS SAFE!) -->
    <g>
      <rect x="20" y="154" width="286" height="118" rx="10" fill="${!isFlip ? '#EFF6FF' : '#F8FAFC'}" stroke="${!isFlip ? '#1D4ED8' : '#CBD5E1'}" stroke-width="2.2"/>
      <text x="163" y="180" text-anchor="middle" fill="#1E40AF" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">CÂY v1 · TRẠNG THÁI 00:00</text>
      <rect x="44" y="194" width="238" height="38" rx="6" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.4"/>
      <text x="163" y="218" text-anchor="middle" fill="#0F1D3A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">Root v1 → Cha → #42: 10tr</text>
      <text x="163" y="256" text-anchor="middle" fill="#15803D" font-size="12" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">
        ${isCrash ? '✓ Nguyên vẹn 100% — bật máy chạy ngay!' : 'Không bao giờ bị ghi đè'}
      </text>
    </g>

    <!-- RIGHT CARD: VERSION v2 (FREE SPACE WRITE) -->
    <g class="${shakeCls}">
      <rect x="334" y="154" width="286" height="118" rx="10" fill="${isCrash ? '#FEF2F2' : isFlip ? '#F0FDF4' : '#F8FAFC'}" stroke="${isCrash ? '#DC2626' : isFlip ? '#16A34A' : '#3B82F6'}" stroke-width="2.2" ${!isFlip ? 'stroke-dasharray="6 4"' : ''}/>
      <text x="477" y="180" text-anchor="middle" fill="${isCrash ? '#B91C1C' : isFlip ? '#15803D' : '#1D4ED8'}" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">
        ${isCrash ? '⚡ GHI DỞ 2/3 TRANG → BỎ QUA' : isFlip ? '✓ CÂY v2 · ĐÃ COMMIT' : 'PHA A · GHI VÀO VÙNG TRỐNG'}
      </text>
      <rect x="358" y="194" width="238" height="38" rx="6" fill="${isCrash ? '#FEE2E2' : '#DCFCE7'}" stroke="${isCrash ? '#DC2626' : '#16A34A'}" stroke-width="1.5"/>
      <text x="477" y="218" text-anchor="middle" fill="${isCrash ? '#991B1B' : '#0F1D3A'}" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">
        ${isCrash ? 'Root ✗ ← Cha ✓ ← #42: 15tr ✓' : 'Root v2 → Cha → #42: 15tr'}
      </text>
      <text x="477" y="256" text-anchor="middle" fill="${isCrash ? '#991B1B' : isFlip ? '#15803D' : '#475569'}" font-size="12" font-weight="700" font-family="'Be Vietnam Pro', sans-serif">
        ${isCrash ? 'Không có con trỏ trỏ tới → coi như vùng trống' : isFlip ? '1 thao tác lật con trỏ → có hiệu lực toàn bộ!' : 'Ghi đủ h+1 trang + checksum trước khi lật gốc'}
      </text>
      ${isFlip ? `<circle cx="598" cy="176" r="9" fill="#16A34A" class="${pulseCls}" opacity="0.45"/>` : ''}
    </g>

    <!-- BOTTOM VERDICT BAR -->
    <rect x="20" y="288" width="600" height="38" rx="7" fill="${isCrash ? '#FEF2F2' : isFlip ? '#F0FDF4' : '#F8FAFC'}" stroke="${isCrash ? '#DC2626' : isFlip ? '#16A34A' : '#CBD5E1'}" stroke-width="1.5"/>
    <text x="320" y="312" text-anchor="middle" fill="${isCrash ? '#991B1B' : isFlip ? '#15803D' : '#1E3A8A'}" font-size="12.8" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">
      ${
        isCrash
          ? '⚡ Mất điện trước khi lật công tắc → tài khoản #42 vẫn nguyên vẹn 10tr · KHÔNG cần fsck!'
          : isFlip
            ? '✓ Pha B nguyên tử (All-or-Nothing): Giao dịch nạp +5tr chính thức có hiệu lực trong 1 nhịp!'
            : 'Pha A ghi trước 3 trang mới xuống vùng trống — công tắc gốc chỉ lật sau khi đĩa ghi xong 100%.'
      }
    </text>
  </svg>`;
}

const slide32: SlideDef = {
  number: 38,
  title: 'Atomic Commit, Đánh đổi Wandering Tree & Tổng kết Phần 5',
  chapter: '5. Các biến thể và ứng dụng · Copy-on-Write',
  theme: 'white',
  stepCount: 3,
  leadIn:
    '“Còn một câu hỏi cuối cùng: nếu mất điện đúng lúc đang ghi 3 trang mới thì sao? Cơ chế lật công tắc gốc 2 pha sẽ biến CoW B-tree thành pháo đài bất tử — kèm theo một đánh đổi rất thú vị.”',
  fullScript:
    'Copy-on-Write B-tree bảo vệ dữ liệu tuyệt đối trước mất điện bằng quy tắc 2 pha cực gọn. Ở Pha A, hệ thống ghi đủ h + 1 trang mới kèm checksum xuống vùng trống, trong khi công tắc gốc (Meta Page trong LMDB hay Uberblock trong ZFS) vẫn đang khóa chặt ở Root v1. Nếu mất điện ngay giữa Pha A, các trang ghi dở không hề có con trỏ nào trỏ tới nên tự động bị bỏ qua — cây v1 nguyên vẹn 100%, không cần quét sửa đĩa. Chỉ khi đĩa xác nhận đã ghi xong hoàn toàn, Pha B mới trượt công tắc gốc sang Root v2 trong đúng một thao tác nguyên tử. Đánh đổi duy nhất của CoW là hiệu ứng Wandering Tree: sửa 1 lá kéo theo cấp phát lại h + 1 nút đến gốc. Nhưng vì B-tree có bậc M rất lớn nên chiều cao h chỉ 3 đến 4 tầng, lại có thể gom hàng nghìn giao dịch trong RAM trước khi lật gốc một lần, nên chi phí khuếch đại ghi rất nhỏ. Đó là lý do các hệ thống hàng đầu như LMDB, CouchDB, ZFS và Btrfs đều xây dựng trên Copy-on-Write B-tree — khép lại Phần 5 về sức sống mạnh mẽ của họ cây B-tree.',
  fullView: {
    summary: 'Hoàn thiện kiến trúc Copy-on-Write B-tree: lật con trỏ gốc 2 pha (Atomic Root Switch), đánh đổi Wandering Tree và ứng dụng thực tế (LMDB, CouchDB, ZFS, Btrfs).',
    sections: [
      {
        heading: 'Lật con trỏ gốc nguyên tử (Atomic Root Switch)',
        bodyHtml:
          '<p><strong>Pha A:</strong> Ghi đủ $h+1$ trang mới vào vùng trống; mất điện ở Pha A bỏ qua trang dở, giữ nguyên <code>Root v1</code>. <strong>Pha B:</strong> Ghi 1 block Meta/Uberblock chuyển gốc sang <code>Root v2</code>.</p>',
      },
      {
        heading: 'Đánh đổi Wandering Tree & Cách khấu hao',
        bodyHtml:
          '<p>Sửa 1 lá kéo theo ghi mới $h+1$ nút cha (Write Amplification). Nhờ B-tree có fanout $M$ lớn ($h \\approx 3\\text{–}4$) và gom nhiều giao dịch theo đợt (batching/TXG), chi phí ghi gốc được chia nhỏ tối đa.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame cow-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title cow-title-anim"><span>Atomic Switch</span> &amp; Đánh đổi Wandering Tree</h1>
            <p class="slide-lead">Chốt giao dịch bằng <strong>1 nhịp lật con trỏ gốc</strong> — bất tử trước mất điện và bài toán đánh đổi thực tế.</p>
          </div>
          <div class="cow-step-pills">
            <button type="button" class="cow-pill is-on" data-c38-step="0">Pha A: Ghi trống</button>
            <button type="button" class="cow-pill is-danger" data-c38-step="1">⚡ Ngắt điện Pha A</button>
            <button type="button" class="cow-pill is-ok" data-c38-step="2">✓ Pha B: Lật gốc</button>
          </div>
        </header>

        <div class="cow38-layout">
          <div class="canva-card cow-canvas-card">
            <div class="cow-svg-wrap" data-role="c38-svg"></div>
          </div>

          <aside class="cow38-side">
            <div class="canva-card cow38-wander" data-c38-box="wander">
              <div class="cow38-head">
                <span class="cow-badge is-warn">ĐÁNH ĐỔI · WANDERING TREE</span>
                <code>h ≈ 3–4</code>
              </div>
              <strong>1 lá đổi → ghi mới h + 1 trang lên gốc</strong>
              <p>Tăng khuếch đại ghi &amp; phân mảnh tuần tự, nhưng B-tree có <strong>M rất lớn</strong> và gom hàng nghìn giao dịch theo đợt (<code>TXG</code>) nên chi phí thực tế cực thấp.</p>
            </div>

            <div class="canva-card cow38-apps" data-c38-box="apps">
              <div class="s36-card-kicker">ỨNG DỤNG THỰC TẾ &amp; ĐỐI CHIẾU XFS</div>
              <div class="cow38-app-row">
                <code>LMDB · BoltDB</code>
                <span>CSDL đọc–ghi song song không khóa (MVCC)</span>
              </div>
              <div class="cow38-app-row">
                <code>ZFS · Btrfs</code>
                <span>Snapshot 10 TB trong O(1), miễn nhiễm mất điện</span>
              </div>
              <div class="cow38-app-row is-vs">
                <code>XFS vs CoW</code>
                <span><strong>XFS:</strong> ghi tại chỗ + Journal · <strong>CoW:</strong> bất biến + Atomic Flip</span>
              </div>
            </div>
          </aside>
        </div>

        <div class="s36-foot">
          <strong>Tổng kết Phần 5:</strong> Từ <code>B+ / B*</code> (hiệu năng I/O), <code>XFS</code> (2 cây <code>cntbt + bnobt</code>) đến <code>Copy-on-Write B-tree</code> (LMDB · ZFS · Btrfs) — B-tree là trụ cột của lưu trữ hiện đại.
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
        renderC38State(ctx.slideEl, st, ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderC38State(ctx.slideEl, step, ctx.getReducedMotion());
  },
};

function renderC38State(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const phase = Math.min(step, 2);
  const host = slideEl.querySelector<HTMLElement>('[data-role="c38-svg"]');
  if (host) host.innerHTML = buildS38SwitchSvg(phase, reducedMotion);

  slideEl.querySelectorAll<HTMLElement>('[data-c38-step]').forEach((b) => {
    b.classList.toggle('is-on', Number(b.dataset.c38Step) === phase);
  });

  const wander = slideEl.querySelector<HTMLElement>('[data-c38-box="wander"]');
  const apps = slideEl.querySelector<HTMLElement>('[data-c38-box="apps"]');
  if (wander) wander.classList.toggle('is-lit-box', step === 3);
  if (apps) apps.classList.toggle('is-lit-box', step === 3);
}

// ============================================================================
// SLIDE 33 (Deck #39) — Trang Cảm Ơn: Video B-tree truy xuất từng chữ cái "CẢM ƠN ĐÃ LẮNG NGHE"
// ============================================================================
interface ThankKeyDef {
  key: number;
  ch: string;
  wordBreakAfter?: boolean;
  /** Exact SVG coordinates of the key cell center on the B-tree */
  x: number;
  y: number;
  /** Which leaf branch (0..3) or -1 if stored directly in Root */
  branch: number;
  /** Beam path from Root to this key */
  beamPath: string;
}

const THANK_KEYS: ThankKeyDef[] = [
  // Leaf 0: [1:C | 2:Ả | 3:M]
  { key: 1, ch: 'C', x: 74, y: 238, branch: 0, beamPath: 'M 380 86 C 280 120, 146 146, 74 220' },
  { key: 2, ch: 'Ả', x: 126, y: 238, branch: 0, beamPath: 'M 380 86 C 284 120, 168 148, 126 220' },
  { key: 3, ch: 'M', wordBreakAfter: true, x: 178, y: 238, branch: 0, beamPath: 'M 380 86 C 292 120, 198 150, 178 220' },
  // Root key 4: Ơ
  { key: 4, ch: 'Ơ', x: 350, y: 74, branch: -1, beamPath: 'M 440 24 L 350 62' },
  // Leaf 1: [5:N | 6:Đ | 7:Ã]
  { key: 5, ch: 'N', wordBreakAfter: true, x: 292, y: 238, branch: 1, beamPath: 'M 392 86 C 350 132, 310 164, 292 220' },
  { key: 6, ch: 'Đ', x: 344, y: 238, branch: 1, beamPath: 'M 392 86 C 366 132, 350 166, 344 220' },
  { key: 7, ch: 'Ã', wordBreakAfter: true, x: 396, y: 238, branch: 1, beamPath: 'M 392 86 C 392 132, 396 166, 396 220' },
  // Root key 8: L
  { key: 8, ch: 'L', x: 440, y: 74, branch: -1, beamPath: 'M 440 24 L 440 62' },
  // Leaf 2: [9:Ắ | 10:N | 11:G]
  { key: 9, ch: 'Ắ', x: 486, y: 238, branch: 2, beamPath: 'M 486 86 C 486 132, 486 166, 486 220' },
  { key: 10, ch: 'N', x: 538, y: 238, branch: 2, beamPath: 'M 486 86 C 510 132, 530 166, 538 220' },
  { key: 11, ch: 'G', wordBreakAfter: true, x: 590, y: 238, branch: 2, beamPath: 'M 486 86 C 534 132, 574 164, 590 220' },
  // Root key 12: N
  { key: 12, ch: 'N', x: 530, y: 74, branch: -1, beamPath: 'M 440 24 L 530 62' },
  // Leaf 3: [13:G | 14:H | 15:E]
  { key: 13, ch: 'G', x: 702, y: 238, branch: 3, beamPath: 'M 548 86 C 618 122, 682 152, 702 220' },
  { key: 14, ch: 'H', x: 754, y: 238, branch: 3, beamPath: 'M 548 86 C 640 122, 724 150, 754 220' },
  { key: 15, ch: 'E', x: 806, y: 238, branch: 3, beamPath: 'M 548 86 C 664 122, 768 148, 806 220' },
];

const s39PlaybackMap = new WeakMap<HTMLElement, { timer: number | null; paused: boolean; idx: number }>();

function stopS39Playback(slideEl: HTMLElement): void {
  const st = s39PlaybackMap.get(slideEl);
  if (st && st.timer !== null) {
    window.clearTimeout(st.timer);
    st.timer = null;
  }
}

function buildS39TreeSvg(): string {
  const renderCell = (k: ThankKeyDef, rx: number, ry: number, w: number, h: number) => `
    <g class="ty-cell" data-ty-key="${k.key}">
      <rect x="${rx}" y="${ry}" width="${w}" height="${h}" rx="6" class="ty-cell-bg"/>
      <text x="${rx + w / 2}" y="${ry + 15}" text-anchor="middle" class="ty-cell-k">${String(k.key).padStart(2, '0')}</text>
      <text x="${rx + w / 2}" y="${ry + 36}" text-anchor="middle" class="ty-cell-ch">${k.ch}</text>
    </g>
  `;

  const leafGroups = [
    { idx: 0, x: 40, keys: THANK_KEYS.filter((k) => k.branch === 0), label: 'LÁ 0 (< 04)' },
    { idx: 1, x: 258, keys: THANK_KEYS.filter((k) => k.branch === 1), label: 'LÁ 1 (04..08)' },
    { idx: 2, x: 452, keys: THANK_KEYS.filter((k) => k.branch === 2), label: 'LÁ 2 (08..12)' },
    { idx: 3, x: 668, keys: THANK_KEYS.filter((k) => k.branch === 3), label: 'LÁ 3 (> 12)' },
  ];
  const rootKeys = THANK_KEYS.filter((k) => k.branch === -1);

  return `
  <svg class="ty-svg" viewBox="0 0 880 286" role="img" aria-label="Cây B-tree bậc 4 truy xuất 15 chữ cái hiện ra lời kết CẢM ƠN ĐÃ LẮNG NGHE">
    <defs>
      <filter id="ty-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    <!-- Entry probe arrow into Root -->
    <line x1="440" y1="8" x2="440" y2="38" stroke="#60A5FA" stroke-width="2.2" stroke-dasharray="4 3"/>
    <circle cx="440" cy="14" r="4" fill="#38BDF8"/>

    <!-- Static Structural Edges (Root -> 4 Leaves) -->
    <path d="M 332 98 C 254 134, 174 156, 126 198" fill="none" stroke="rgba(147,197,253,0.34)" stroke-width="2.2" data-ty-branch="0" class="ty-edge"/>
    <path d="M 396 98 C 374 138, 356 164, 344 198" fill="none" stroke="rgba(147,197,253,0.34)" stroke-width="2.2" data-ty-branch="1" class="ty-edge"/>
    <path d="M 484 98 C 506 138, 524 164, 538 198" fill="none" stroke="rgba(147,197,253,0.34)" stroke-width="2.2" data-ty-branch="2" class="ty-edge"/>
    <path d="M 548 98 C 626 134, 706 156, 754 198" fill="none" stroke="rgba(147,197,253,0.34)" stroke-width="2.2" data-ty-branch="3" class="ty-edge"/>

    <!-- Active Animated Beam Layer -->
    <path data-role="ty-beam" d="" fill="none" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round" filter="url(#ty-glow)" opacity="0"/>
    <circle data-role="ty-pulse" cx="440" cy="74" r="10" fill="none" stroke="#FACC15" stroke-width="2.6" opacity="0"/>

    <!-- ROOT NODE [ 04:Ơ | 08:L | 12:N ] -->
    <g class="ty-node-box">
      <rect x="304" y="42" width="272" height="64" rx="10" fill="rgba(15,29,58,0.92)" stroke="#3B82F6" stroke-width="2"/>
      <text x="318" y="34" fill="#93C5FD" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">ROOT · B-TREE M = 4 (h = 1)</text>
      ${rootKeys.map((k, idx) => renderCell(k, 316 + idx * 86, 51, 76, 46)).join('')}
    </g>

    <!-- 4 LEAF NODES -->
    ${leafGroups
      .map(
        (lg) => `
      <g class="ty-node-box" data-ty-leaf="${lg.idx}">
        <rect x="${lg.x}" y="204" width="172" height="64" rx="10" fill="rgba(15,29,58,0.88)" stroke="rgba(96,165,250,0.65)" stroke-width="1.8"/>
        <text x="${lg.x + 86}" y="282" text-anchor="middle" fill="#94A3B8" font-size="9.5" font-weight="700" font-family="'IBM Plex Mono', monospace">${lg.label}</text>
        ${lg.keys.map((k, ki) => renderCell(k, lg.x + 10 + ki * 52, 213, 48, 46)).join('')}
      </g>
    `,
      )
      .join('')}
  </svg>`;
}

const slide33: SlideDef = {
  number: 39,
  title: 'Cảm ơn đã lắng nghe — B-tree In-order Finale',
  chapter: 'Lời kết · Q&A',
  theme: 'cover',
  stepCount: 0,
  leadIn:
    '“Và để khép lại bài thuyết trình, hãy xem chính cây B-tree bậc 4 duyệt trung thứ tự 15 khóa từ 01 đến 15 để gửi lời cảm ơn tới thầy cô và các bạn!”',
  fullScript:
    'Cảm ơn thầy cô và các bạn đã lắng nghe bài thuyết trình của nhóm về cấu trúc dữ liệu B-tree — từ bài toán bộ nhớ ngoài, các thao tác cơ bản, cài đặt Python, phân tích độ phức tạp cho đến các biến thể B+, B*, XFS và Copy-on-Write B-tree. Nhóm rất mong nhận được câu hỏi và góp ý từ thầy cô và các bạn!',
  fullView: {
    summary: 'Trang kết thúc trực quan: mô phỏng dạng video cây B-tree bậc 4 duyệt trung thứ tự (In-order Traversal) 15 khóa 01..15 để lần lượt truy xuất các chữ cái tạo thành lời kết “CẢM ƠN ĐÃ LẮNG NGHE!”.',
    sections: [
      {
        heading: 'Cấu trúc cây B-tree bậc M = 4 của lời kết',
        bodyHtml:
          '<p>Gốc chứa 3 khóa dẫn đường <code>[04:Ơ | 08:L | 12:N]</code>; 4 lá đầy đủ 3 khóa <code>[01:C, 02:Ả, 03:M]</code>, <code>[05:N, 06:Đ, 07:Ã]</code>, <code>[09:Ắ, 10:N, 11:G]</code>, <code>[13:G, 14:H, 15:E]</code>. Phép duyệt trung thứ tự trả đúng chuỗi <strong>CẢM ƠN ĐÃ LẮNG NGHE!</strong></p>',
      },
    ],
  },
  mount(ctx) {
    const letterSlotsHtml = THANK_KEYS.map(
      (k) => `
      <span class="ty-slot" data-ty-slot="${k.key}">
        <span class="ty-slot-char">${k.ch}</span>
        <span class="ty-slot-key">${String(k.key).padStart(2, '0')}</span>
      </span>${k.wordBreakAfter ? '<span class="ty-space" aria-hidden="true"></span>' : ''}
    `,
    ).join('');

    ctx.slideEl.innerHTML = `
      <div class="slide-frame ty-frame">
        <div class="ty-top-bar">
          <div class="ty-live-pill">
            <span class="ty-rec-dot"></span>
            <span>B-TREE IN-ORDER RETRIEVAL · LIVE PLAYBACK</span>
          </div>
          <div class="ty-query-readout" data-role="ty-log">READY · BTree(M=4).inorder_traverse()</div>
        </div>

        <!-- REVEALED MESSAGE STAGE -->
        <div class="ty-message-stage" data-role="ty-stage">
          <div class="ty-letters">${letterSlotsHtml}<span class="ty-bang" data-role="ty-bang">!</span></div>
          <p class="ty-subline" data-role="ty-subline">
            Cấu trúc dữ liệu &amp; Giải thuật · <strong>B-Tree &amp; Các Biến Thể Hiện Đại</strong> · Q&amp;A — Mời thầy cô &amp; các bạn đặt câu hỏi
          </p>
        </div>

        <!-- ANIMATED B-TREE VIDEO CANVAS -->
        <div class="ty-tree-stage">
          ${buildS39TreeSvg()}
        </div>

        <!-- VIDEO PLAYER CONTROLS -->
        <div class="ty-player-bar">
          <div class="ty-player-btns">
            <button type="button" class="ty-ctrl-btn is-primary" data-role="ty-toggle">⏸ Tạm dừng</button>
            <button type="button" class="ty-ctrl-btn" data-role="ty-replay">↺ Phát lại video</button>
          </div>
          <div class="ty-timeline">
            <div class="ty-timeline-fill" data-role="ty-prog"></div>
          </div>
          <div class="ty-timecode" data-role="ty-time">00 / 15 khóa</div>
        </div>
      </div>
    `;

    const stateObj = { timer: null as number | null, paused: false, idx: 0 };
    s39PlaybackMap.set(ctx.slideEl, stateObj);

    const logEl = ctx.slideEl.querySelector<HTMLElement>('[data-role="ty-log"]')!;
    const progEl = ctx.slideEl.querySelector<HTMLElement>('[data-role="ty-prog"]')!;
    const timeEl = ctx.slideEl.querySelector<HTMLElement>('[data-role="ty-time"]')!;
    const toggleBtn = ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="ty-toggle"]')!;
    const replayBtn = ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="ty-replay"]')!;
    const stageEl = ctx.slideEl.querySelector<HTMLElement>('[data-role="ty-stage"]')!;
    const bangEl = ctx.slideEl.querySelector<HTMLElement>('[data-role="ty-bang"]')!;
    const sublineEl = ctx.slideEl.querySelector<HTMLElement>('[data-role="ty-subline"]')!;
    const beamEl = ctx.slideEl.querySelector<SVGPathElement>('[data-role="ty-beam"]')!;
    const pulseEl = ctx.slideEl.querySelector<SVGCircleElement>('[data-role="ty-pulse"]')!;

    const resetVisuals = () => {
      stopS39Playback(ctx.slideEl);
      stateObj.idx = 0;
      stateObj.paused = false;
      toggleBtn.textContent = '⏸ Tạm dừng';
      stageEl.classList.remove('is-finished');
      bangEl.classList.remove('is-shown');
      sublineEl.classList.remove('is-shown');
      progEl.style.width = '0%';
      timeEl.textContent = '00 / 15 khóa';
      logEl.textContent = 'EXEC: BTree(M=4).inorder_traverse(root)';
      beamEl.setAttribute('opacity', '0');
      pulseEl.setAttribute('opacity', '0');

      ctx.slideEl.querySelectorAll<HTMLElement>('.ty-slot').forEach((el) => {
        el.classList.remove('is-revealed', 'is-fresh');
      });
      ctx.slideEl.querySelectorAll<SVGElement>('.ty-cell').forEach((el) => {
        el.classList.remove('is-hit', 'is-visited');
      });
      ctx.slideEl.querySelectorAll<SVGElement>('.ty-edge').forEach((el) => {
        el.classList.remove('is-lit');
      });
    };

    const revealInstant = () => {
      resetVisuals();
      THANK_KEYS.forEach((k) => {
        ctx.slideEl.querySelector<HTMLElement>(`[data-ty-slot="${k.key}"]`)?.classList.add('is-revealed');
        ctx.slideEl.querySelector<SVGElement>(`[data-ty-key="${k.key}"]`)?.classList.add('is-visited');
      });
      stageEl.classList.add('is-finished');
      bangEl.classList.add('is-shown');
      sublineEl.classList.add('is-shown');
      progEl.style.width = '100%';
      timeEl.textContent = '15 / 15 khóa';
      logEl.textContent = 'DONE · 15/15 khóa → "CẢM ƠN ĐÃ LẮNG NGHE!"';
      stateObj.idx = THANK_KEYS.length;
      toggleBtn.textContent = '▶ Phát lại';
    };

    const runNextTick = () => {
      if (stateObj.paused) return;
      if (stateObj.idx >= THANK_KEYS.length) {
        beamEl.setAttribute('opacity', '0');
        pulseEl.setAttribute('opacity', '0');
        ctx.slideEl.querySelectorAll<SVGElement>('.ty-cell.is-hit').forEach((c) => c.classList.remove('is-hit'));
        ctx.slideEl.querySelectorAll<SVGElement>('.ty-edge.is-lit').forEach((e) => e.classList.remove('is-lit'));
        stageEl.classList.add('is-finished');
        bangEl.classList.add('is-shown');
        sublineEl.classList.add('is-shown');
        logEl.textContent = 'COMPLETE · 15/15 khóa · O(N) In-order Traversal ✓';
        toggleBtn.textContent = '▶ Phát lại';
        soundFx.playSparkleChime();
        return;
      }

      const item = THANK_KEYS[stateObj.idx];
      // Clear previous hit highlights
      ctx.slideEl.querySelectorAll<SVGElement>('.ty-cell.is-hit').forEach((c) => {
        c.classList.remove('is-hit');
        c.classList.add('is-visited');
      });
      ctx.slideEl.querySelectorAll<SVGElement>('.ty-edge.is-lit').forEach((e) => e.classList.remove('is-lit'));
      ctx.slideEl.querySelectorAll<HTMLElement>('.ty-slot.is-fresh').forEach((s) => s.classList.remove('is-fresh'));

      // Highlight branch & beam
      if (item.branch >= 0) {
        ctx.slideEl.querySelector<SVGElement>(`[data-ty-branch="${item.branch}"]`)?.classList.add('is-lit');
      }
      beamEl.setAttribute('d', item.beamPath);
      beamEl.setAttribute('opacity', '1');
      beamEl.classList.remove('is-shooting');
      void beamEl.getBoundingClientRect();
      beamEl.classList.add('is-shooting');

      pulseEl.setAttribute('cx', String(item.x));
      pulseEl.setAttribute('cy', String(item.y));
      pulseEl.setAttribute('opacity', '1');
      pulseEl.classList.remove('is-pulsing');
      void pulseEl.getBoundingClientRect();
      pulseEl.classList.add('is-pulsing');

      // Highlight cell & reveal letter slot
      ctx.slideEl.querySelector<SVGElement>(`[data-ty-key="${item.key}"]`)?.classList.add('is-hit');
      const slot = ctx.slideEl.querySelector<HTMLElement>(`[data-ty-slot="${item.key}"]`);
      if (slot) {
        slot.classList.add('is-revealed', 'is-fresh');
      }

      const count = stateObj.idx + 1;
      progEl.style.width = `${Math.round((count / THANK_KEYS.length) * 100)}%`;
      timeEl.textContent = `${String(count).padStart(2, '0')} / 15 khóa`;
      const where = item.branch === -1 ? 'ROOT' : `LÁ ${item.branch}`;
      logEl.textContent = `search(${String(item.key).padStart(2, '0')}) → [${where}] → '${item.ch}'`;

      // Soft musical step chime
      soundFx.playStepTick(count, THANK_KEYS.length, 'ch5');

      stateObj.idx += 1;
      const delay = item.wordBreakAfter ? 520 : 380;
      stateObj.timer = window.setTimeout(runNextTick, delay);
    };

    const startPlayback = () => {
      if (ctx.getReducedMotion()) {
        revealInstant();
        return;
      }
      resetVisuals();
      stateObj.timer = window.setTimeout(runNextTick, 420);
    };

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (stateObj.idx >= THANK_KEYS.length) {
        startPlayback();
        return;
      }
      stateObj.paused = !stateObj.paused;
      toggleBtn.textContent = stateObj.paused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
      if (!stateObj.paused) {
        runNextTick();
      } else {
        stopS39Playback(ctx.slideEl);
      }
    });

    replayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startPlayback();
    });

    (ctx.slideEl as HTMLElement & { __startS39?: () => void }).__startS39 = startPlayback;
  },
  renderStep(_step, _prev, ctx) {
    const fn = (ctx.slideEl as HTMLElement & { __startS39?: () => void }).__startS39;
    if (fn) fn();
  },
  cancelAnimations(slideEl) {
    stopS39Playback(slideEl);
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
