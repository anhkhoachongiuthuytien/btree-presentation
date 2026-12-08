import type { SlideDef, TreeSceneSpec } from '../types';
import { renderPythonWindow, updateCodeHighlight, highlightPythonLine } from '../pythonCode';
import { renderTreeScene, cancelTreeAnimations } from '../svg/treeRenderer';
import { soundFx } from '../soundEffects';

function triggerStepPulse(el: HTMLElement, reducedMotion: boolean): void {
  if (reducedMotion) return;
  el.classList.remove('step-flash');
  void el.offsetWidth;
  el.classList.add('step-flash');
}

// ============================================================================
// SLIDE 13 — Python: khởi tạo và search
// ============================================================================
const slide13: SlideDef = {
  number: 13,
  title: 'Python: khởi tạo và search',
  chapter: '3. Cài đặt Python và trực quan hóa',
  theme: 'blue',
  stepCount: 3,
  leadIn: '“Hàm chỉ chọn gốc khi người gọi chưa truyền nút. Mỗi lần đệ quy đã biết chính xác cây con phải xét.”',
  fullScript:
    'Chuyển sang phần cài đặt bằng Python. Ta tổ chức cây thành 2 class: BTreeNode lưu mảng keys, mảng con trỏ children riêng cho từng nút và cờ leaf; class BTree lưu bậc M, tính sẵn max_keys = M − 1, min_children = (M + 1) // 2, min_keys = min_children − 1 và khởi tạo root là một lá rỗng. Hàm search(key, node=None) dùng bisect_left để tìm nhị phân vị trí đầu tiên có keys[i] >= key. Nếu khớp thì trả (node, i); nếu ở lá thì trả None; ngược lại gọi đệ quy xuống node.children[i].',
  fullView: {
    summary: 'Cấu trúc lớp BTreeNode, BTree.__init__(M) và hàm đệ quy search(key, node=None) dùng bisect_left.',
    sections: [
      {
        heading: 'Giải thích các thành phần',
        bodyHtml:
          '<ul>' +
          '<li><code>BTreeNode.__init__(leaf=True)</code>: khởi tạo hai danh sách <code>keys</code> và <code>children</code> độc lập cho từng đối tượng nút.</li>' +
          '<li><code>BTree.__init__(M)</code>: kiểm tra <code>M ≥ 3</code>, lưu <code>max_keys</code>, <code>min_children = (M+1)//2</code>, <code>min_keys</code> và tạo gốc là lá rỗng.</li>' +
          '<li><code>search(key, node=None)</code>: gọi ngoài bắt đầu từ <code>self.root</code>, đệ quy truyền thẳng <code>node.children[i]</code>; trả <code>(node, i)</code> hoặc <code>None</code>.</li>' +
          '</ul>',
      },
    ],
    codeSlice: { title: 'BTreeNode, BTree.__init__ & search', startLine: 1, endLine: 33 },
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><span>Khởi tạo</span> và <span>Search</span></h1>
        </header>

        <div class="code-slide-grid">
          <div class="code-col">
            ${renderPythonWindow({ title: 'BTreeNode & BTree.__init__(M)', startLine: 6, endLine: 21, compact: true, blockId: 's13-code-init' })}
            ${renderPythonWindow({ title: 'BTree.search(key, node=None)', startLine: 23, endLine: 33, compact: true, blockId: 's13-code-search' })}
          </div>

          <div class="vis-col">
            <div class="canva-card vis-panel" data-role="vis"></div>
            <div class="canva-card note-strip" data-role="note">Nhấn vào bất kỳ cửa sổ mã nào để phóng to và cuộn bằng bàn phím.</div>
          </div>
        </div>
      </div>
    `;
  },
  renderStep(step, _prev, ctx) {
    const cInit = ctx.slideEl.querySelector('#s13-code-init');
    const cSearch = ctx.slideEl.querySelector('#s13-code-search');
    const vis = ctx.slideEl.querySelector<HTMLElement>('[data-role="vis"]')!;
    const note = ctx.slideEl.querySelector<HTMLElement>('[data-role="note"]')!;

    if (step === 0) {
      updateCodeHighlight(cInit, []);
      updateCodeHighlight(cSearch, []);
      vis.innerHTML = `
        <div class="obj-stage">
          <h3>Kiến trúc 2 lớp Python</h3>
          <div class="obj-cards">
            <div class="obj-box"><strong>BTreeNode</strong><code>leaf: bool = True</code><code>keys = []</code><code>children = []</code></div>
            <div class="obj-box"><strong>BTree</strong><code>M, max_keys</code><code>min_children, min_keys</code><code>root: BTreeNode</code></div>
          </div>
          <p class="vis-sub">Mỗi khung nút B-tree ánh xạ thành cặp danh sách <code>keys</code> / <code>children</code>.</p>
        </div>
      `;
      note.innerHTML = 'Sẵn sàng đối chiếu từng khối mã với đối tượng trong bộ nhớ và cây <code>Search(17)</code>.';
    } else if (step === 1) {
      updateCodeHighlight(cInit, [7, 8, 9, 10]);
      updateCodeHighlight(cSearch, []);
      vis.innerHTML = `
        <div class="obj-stage">
          <h3>Mỗi nút có danh sách riêng biệt</h3>
          <div class="obj-cards">
            <div class="obj-box is-lit"><strong>node_A = BTreeNode()</strong><code>leaf = True</code><code>keys = []  # id 0x10a</code><code>children = []</code></div>
            <div class="obj-box is-lit"><strong>node_B = BTreeNode()</strong><code>leaf = True</code><code>keys = []  # id 0x20f</code><code>children = []</code></div>
          </div>
          <p class="vis-sub">Tạo <code>[]</code> bên trong <code>__init__</code> tránh lỗi dùng chung danh sách giữa các nút.</p>
        </div>
      `;
      note.innerHTML = '<strong>BTreeNode.__init__():</strong> <code>leaf: bool = True</code> cho phép khởi tạo nhanh nút lá rỗng <code>BTreeNode()</code>.';
    } else if (step === 2) {
      updateCodeHighlight(cInit, [14, 15, 16, 17, 18, 19, 20, 21]);
      updateCodeHighlight(cSearch, []);
      const renderMTable = (activeM: number) => {
        const maxK = activeM - 1;
        const minC = Math.floor((activeM + 1) / 2);
        const minK = minC - 1;
        const slotsHtml = Array.from({ length: maxK }, (_, idx) => {
          const isMin = idx < minK;
          return `<span class="s13-cap-slot${isMin ? ' is-min' : ''}" style="animation-delay:${idx * 55}ms">${isMin ? `min #${idx + 1}` : `ô #${idx + 1}`}</span>`;
        }).join('');
        vis.innerHTML = `
          <div class="obj-stage">
            <div class="s13-m-row">
              <h3>Khởi tạo ngưỡng <code>BTree(M)</code></h3>
              <div class="s13-m-tabs">
                ${[3, 4, 5, 6].map((m) => `<button type="button" class="s13-m-btn${m === activeM ? ' is-active' : ''}" data-mval="${m}">M=${m}</button>`).join('')}
              </div>
            </div>
            <table class="mini-kv-table">
              <thead><tr><th>Thuộc tính</th><th>Công thức</th><th>M = ${activeM}</th></tr></thead>
              <tbody>
                <tr><td><code>max_keys</code></td><td><code>M - 1</code></td><td><strong>${maxK}</strong> khóa</td></tr>
                <tr><td><code>min_children</code></td><td><code>(M + 1) // 2</code></td><td><strong>${minC}</strong> nhánh</td></tr>
                <tr><td><code>min_keys</code></td><td><code>min_children - 1</code></td><td><strong>${minK}</strong> khóa</td></tr>
                <tr><td><code>self.root</code></td><td><code>BTreeNode()</code></td><td>Lá rỗng <code>[]</code></td></tr>
              </tbody>
            </table>
            <div class="s13-cap-preview">
              <div class="s13-cap-slots">${slotsHtml}</div>
              <div class="s13-cap-caption">
                <span>Vàng: tối thiểu <strong>${minK}</strong> khóa/nút</span>
                <span>Tối đa <strong>${maxK}</strong> khóa · <strong>${activeM}</strong> nhánh con</span>
              </div>
            </div>
          </div>
        `;
        vis.querySelectorAll<HTMLButtonElement>('[data-mval]').forEach((b) => {
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            renderMTable(Number(b.dataset.mval));
          });
        });
      };
      renderMTable(4);
      note.innerHTML = '<strong>BTree.__init__(M):</strong> Kiểm tra <code>M &ge; 3</code>, tính sẵn ngưỡng dùng chung (nhấn <code>M=3..6</code> để xem cấu trúc nút).';
    } else {
      updateCodeHighlight(cInit, []);
      updateCodeHighlight(cSearch, [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33]);
      vis.innerHTML = `
        <div class="s13-search-sync">
          <div class="s13-mini-tree" data-role="s13-tree"></div>
          <div class="stack-panel">
            <div class="stack-title">Call Stack · <code>search(17)</code> (nhấn từng khung để rọi mã &amp; cây)</div>
            <button type="button" class="stack-frame is-stagger" data-s13f="1" style="--fi:0">1. <code>node=[10]</code> · <code>bisect_left → i=1</code> → xuống <code>[20]</code></button>
            <button type="button" class="stack-frame is-stagger" data-s13f="2" style="--fi:1">2. <code>node=[20]</code> · <code>bisect_left → i=0</code> → xuống <code>[12, 17]</code></button>
            <button type="button" class="stack-frame is-stagger is-ok is-selected" data-s13f="3" style="--fi:2">3. <code>node=[12, 17]</code> · <code>i=1</code> → trả <code>(node, 1)</code></button>
          </div>
        </div>
      `;
      const miniTree = vis.querySelector<HTMLElement>('[data-role="s13-tree"]')!;
      const frameNotes: Record<number, string> = {
        1: '<strong>Khung 1 · <code>search(17)</code>:</strong> <code>node is None → self.root ([10])</code>; <code>bisect_left([10], 17) → i = 1</code> → đệ quy <code>children[1]</code>.',
        2: '<strong>Khung 2 · <code>search(17, [20])</code>:</strong> <code>bisect_left([20], 17) → i = 0</code> (không khớp 20, chưa phải lá) → đệ quy <code>children[0]</code>.',
        3: '<strong>Khung 3 · <code>search(17, [12, 17])</code>:</strong> <code>bisect_left → i = 1</code>, khớp <code>node.keys[1] == 17</code> → trả về <code>(node, 1)</code>.',
      };
      const renderSearchFrame = (f: number) => {
        const hlMap: Record<number, number[]> = {
          1: [26, 27, 28, 33],
          2: [28, 33],
          3: [28, 29, 30],
        };
        updateCodeHighlight(cSearch, hlMap[f] ?? [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33]);
        note.innerHTML = frameNotes[f] ?? '<strong>3 nhánh của <code>search</code>:</strong> khớp trả <code>(node, i)</code> · ở lá chưa khớp trả <code>None</code> · còn lại đệ quy <code>children[i]</code>.';
        vis.querySelectorAll<HTMLElement>('[data-s13f]').forEach((el) => {
          el.classList.toggle('is-selected', Number(el.dataset.s13f) === f);
        });
        renderTreeScene(
          miniTree,
          {
            viewBox: [0, 0, 420, 210],
            nodes: [
              { id: 'p13-r', x: 210, y: 34, cellW: 44, cellH: 32, state: f >= 1 ? 'active' : 'normal', keys: [{ id: 'p13-10', label: '10', tone: f === 1 ? 'active' : 'default' }] },
              { id: 'p13-0', x: 105, y: 104, cellW: 40, cellH: 30, state: 'muted', keys: [{ id: 'p13-5', label: '5', tone: 'muted' }] },
              { id: 'p13-1', x: 315, y: 104, cellW: 44, cellH: 32, state: f >= 2 ? 'active' : 'normal', keys: [{ id: 'p13-20', label: '20', tone: f === 2 ? 'active' : 'default' }] },
              { id: 'p13-l', x: 245, y: 176, cellW: 44, cellH: 32, state: f === 3 ? 'success' : f === 2 ? 'active' : 'normal', keys: [{ id: 'p13-12', label: '12' }, { id: 'p13-17', label: '17', tone: f === 3 ? 'success' : 'default' }] },
              { id: 'p13-r2', x: 372, y: 176, cellW: 36, cellH: 30, state: 'muted', keys: [{ id: 'p13-25', label: '25', tone: 'muted' }] },
            ],
            edges: [
              { id: 'p13e0', fromNode: 'p13-r', portIndex: 0, toNode: 'p13-0', state: 'muted' },
              { id: 'p13e1', fromNode: 'p13-r', portIndex: 1, toNode: 'p13-1', state: f >= 1 ? 'active' : 'normal', arrow: f >= 1, label: f >= 1 ? 'i=1' : undefined },
              { id: 'p13e2', fromNode: 'p13-1', portIndex: 0, toNode: 'p13-l', state: f >= 2 ? 'active' : 'normal', arrow: f >= 2, label: f >= 2 ? 'i=0' : undefined },
              { id: 'p13e3', fromNode: 'p13-1', portIndex: 1, toNode: 'p13-r2', state: 'muted' },
            ],
          },
          { reducedMotion: ctx.getReducedMotion() },
        );
      };
      renderSearchFrame(3);
      vis.querySelectorAll<HTMLButtonElement>('[data-s13f]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          renderSearchFrame(Number(btn.dataset.s13f));
        });
      });
    }
  },
};

// ============================================================================
// SLIDE 14 — Python: insert và split
// ============================================================================
const slide14: SlideDef = {
  number: 14,
  title: 'Python: insert và split',
  chapter: '3. Cài đặt Python và trực quan hóa',
  theme: 'white',
  stepCount: 4,
  leadIn: '“Tại sao _split() chỉ trả (promoted_key, right_node)? Vì địa chỉ node cũ mà cha đang giữ đã trỏ sẵn vào nửa trái.”',
  fullScript:
    'Thao tác chèn tách rõ làm 3 hàm: insert(key) công khai kiểm tra khóa trùng (nếu có trả False), gọi _insert(self.root, key); nếu gốc bị tách, insert tạo new_root nối [old_root, right_node] rồi trả True. Bên trong _insert(node, key), thuật toán đệ quy xuống lá để chèn khóa theo thứ tự; trên đường quay lên nếu len(node.keys) > max_keys thì ủy quyền cho _split(node). Hàm _split(node) cắt đôi keys tại mid (và cắt children tại mid+1 nếu là nút trong), giữ nửa trái ngay trong node cũ rồi trả về cặp (promoted_key, right_node).',
  fullView: {
    summary: 'Hợp đồng trả về giữa insert(key), _insert(node, key) và _split(node) minh họa trên phép Insert(72).',
    sections: [
      {
        heading: 'Vai trò ba hàm',
        bodyHtml:
          '<ul>' +
          '<li><code>insert(key)</code>: kiểm tra trùng bằng <code>search(key)</code>; xử lý duy nhất trường hợp gốc tách (tạo <code>new_root</code> nối <code>[old_root, right_node]</code>); trả <code>True/False</code>.</li>' +
          '<li><code>_insert(node, key)</code>: đệ quy chèn xuống lá, nhận <code>result = (promoted_key, right_node)</code> từ con để chèn vào cha; nếu tràn thì gọi <code>self._split(node)</code>.</li>' +
          '<li><code>_split(node)</code>: tách nút tràn tại <code>mid</code>, giữ nửa trái ngay trong <code>node</code> và trả <code>(promoted_key, right_node)</code>.</li>' +
          '</ul>',
      },
    ],
    codeSlice: { title: 'BTree.insert, _insert & _split', startLine: 47, endLine: 85 },
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><span>Insert</span> và <span>Split</span></h1>
        </header>

        <div class="s14-grid">
          <div class="s14-left">
            ${renderPythonWindow({ title: 'insert(key) -> bool', startLine: 47, endLine: 58, compact: true, blockId: 's14-pub' })}
            <div class="canva-card contract-box" data-role="contract">
              <h3>Hợp đồng trả về của <code>_insert</code> &amp; <code>_split</code></h3>
              <ul>
                <li>Không tràn → trả <code>None</code></li>
                <li>Tràn → <code>_split(node)</code> trả <code>(promoted_key, right_node)</code> (nửa trái giữ tại <code>node</code>)</li>
              </ul>
            </div>
            <div class="ch3-trace-card" data-role="s14-trace">
              <div class="ch3-trace-head"><span>Luồng đệ quy · insert(72)</span><span>Bottom-up</span></div>
              <div class="ch3-trace-item" data-t14="1"><span class="ch3-trace-num">1</span><span><code>search(72) → None</code>, xuống lá <code>[52,60,65]</code></span></div>
              <div class="ch3-trace-item" data-t14="2"><span class="ch3-trace-num">2</span><span>Lá tràn → <code>_split()</code> trả <code>(65, [72]) ↑</code></span></div>
              <div class="ch3-trace-item" data-t14="3"><span class="ch3-trace-num">3</span><span>Cha chèn <code>65</code> tràn → <code>_split()</code> cắt <code>children</code></span></div>
              <div class="ch3-trace-item" data-t14="4"><span class="ch3-trace-num">4</span><span><code>insert()</code> tạo <code>new_root = [65]</code> → <code>True</code></span></div>
            </div>
          </div>

          <div class="s14-mid">
            ${renderPythonWindow({ title: '_insert(node, key)', startLine: 60, endLine: 74, compact: true, blockId: 's14-priv' })}
            ${renderPythonWindow({ title: '_split(node) -> tuple[int, BTreeNode]', startLine: 76, endLine: 85, compact: true, blockId: 's14-split' })}
          </div>

          <div class="s14-right">
            <div class="ticket-bar" data-role="ticket">Chờ gọi <code>insert(72)</code></div>
            <div class="s14-tree" data-role="tree"></div>
          </div>
        </div>
      </div>
    `;
  },
  renderStep(step, _prev, ctx) {
    const cPub = ctx.slideEl.querySelector('#s14-pub');
    const cPriv = ctx.slideEl.querySelector('#s14-priv');
    const cSplit = ctx.slideEl.querySelector('#s14-split');
    const ticket = ctx.slideEl.querySelector<HTMLElement>('[data-role="ticket"]')!;
    const treeBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;

    const hlPub = [[], [48, 49, 50], [], [], [51, 52, 53, 54, 55, 56, 57, 58]][step];
    const hlPriv = [[], [63, 66, 67], [64, 65, 72, 73], [68, 69, 70, 71, 72, 73], []][step];
    const hlSplit = [[], [], [76, 77, 78, 79, 80, 81, 85], [76, 77, 78, 79, 80, 81, 82, 83, 84, 85], []][step];
    updateCodeHighlight(cPub, hlPub);
    updateCodeHighlight(cPriv, hlPriv);
    updateCodeHighlight(cSplit, hlSplit);

    ctx.slideEl.querySelectorAll<HTMLElement>('[data-t14]').forEach((el) => {
      const idx = Number(el.dataset.t14);
      el.classList.toggle('is-done', step > idx);
      el.classList.toggle('is-now', step === idx);
    });

    const tickets = [
      'Chuẩn bị gọi <code>insert(72)</code> trên cây M = 4',
      '<code>search(72) is None</code> → <code>_insert</code> đi xuống lá <code>[52, 60, 65]</code>',
      'Lá tràn → <code>_split(node)</code> cắt tại <code>mid = 2</code>, giữ <code>[52, 60]</code>, tạo <code>right_node = [72]</code>',
      'Cha nhận <code>(65, [72])</code> → tràn, <code>_split(node)</code> cắt <code>children[mid+1:]</code>',
      '<code>insert()</code> tạo <code>new_root = [65]</code> nối <code>[old_root, right_node]</code> → <code>True</code>',
    ];
    ticket.innerHTML = tickets[step];
    triggerStepPulse(ticket, ctx.getReducedMotion());

    const scene: TreeSceneSpec =
      step <= 1
        ? {
            viewBox: [0, 0, 360, 260],
            nodes: [
              ...(step === 1
                ? [{ id: 'p14-in72', x: 304, y: 108, cellW: 40, cellH: 32, state: 'active' as const, tag: 'Chèn 72', tagPos: 'top' as const, tagTone: 'warn' as const, keys: [{ id: 'q72', label: '72', tone: 'active' as const }] }]
                : []),
              { id: 'p14r', x: 180, y: 48, cellW: 40, cellH: 34, state: step === 1 ? 'active' : 'normal', keys: [{ id: 'q30', label: '30' }, { id: 'q50', label: '50', tone: step === 1 ? 'active' : 'default' }, { id: 'q75', label: '75', tone: step === 1 ? 'active' : 'default' }] },
              { id: 'p14l0', x: 54, y: 184, cellW: 34, cellH: 30, state: 'muted', keys: [{ id: 'q10', label: '10', tone: 'muted' }] },
              { id: 'p14l2', x: 185, y: 184, cellW: 36, cellH: 32, state: step === 1 ? 'active' : 'normal', keys: [{ id: 'q52', label: '52' }, { id: 'q60', label: '60' }, { id: 'q65', label: '65' }] },
              { id: 'p14l3', x: 314, y: 184, cellW: 34, cellH: 30, state: 'muted', keys: [{ id: 'q80', label: '80', tone: 'muted' }] },
            ],
            edges: [
              { id: 'p14e0', fromNode: 'p14r', portIndex: 0, toNode: 'p14l0', state: 'muted' },
              { id: 'p14e2', fromNode: 'p14r', portIndex: 2, toNode: 'p14l2', state: step === 1 ? 'active' : 'normal', arrow: step === 1 },
              { id: 'p14e3', fromNode: 'p14r', portIndex: 3, toNode: 'p14l3', state: 'muted' },
            ],
            transfers: step === 1
              ? [{ id: 'p14tr-in', fromX: 294, fromY: 126, toX: 244, toY: 170, ctrlX: 280, ctrlY: 158, tone: 'warn' }]
              : [],
          }
        : step === 2
          ? {
              viewBox: [0, 0, 360, 260],
              nodes: [
                { id: 'p14r', x: 180, y: 48, cellW: 40, cellH: 34, keys: [{ id: 'q30', label: '30' }, { id: 'q50', label: '50' }, { id: 'q75', label: '75' }] },
                { id: 'p14l2', x: 180, y: 184, cellW: 42, cellH: 36, state: 'overflow', tag: 'mid = 2 → 65', tagPos: 'bottom', tagTone: 'error', keys: [{ id: 'q52', label: '52' }, { id: 'q60', label: '60' }, { id: 'q65', label: '65', tone: 'active' }, { id: 'q72', label: '72', tone: 'active' }] },
              ],
              edges: [{ id: 'p14e2', fromNode: 'p14r', portIndex: 2, toNode: 'p14l2', state: 'active' }],
              transfers: [
                { id: 'p14tr-up1', fromX: 204, fromY: 156, toX: 204, toY: 72, ctrlX: 248, ctrlY: 102, label: 'return (65, [72]) ↑', tone: 'error' },
              ],
            }
          : step === 3
            ? {
                viewBox: [0, 0, 360, 260],
                nodes: [
                  { id: 'p14r', x: 180, y: 70, cellW: 42, cellH: 36, state: 'overflow', tag: 'Tràn gốc! tách children', tagPos: 'bottom', tagTone: 'error', keys: [{ id: 'q30', label: '30' }, { id: 'q50', label: '50' }, { id: 'q65', label: '65', tone: 'active' }, { id: 'q75', label: '75' }] },
                  { id: 'p14l2', x: 102, y: 208, cellW: 38, cellH: 34, tag: 'node cũ (trái)', tagPos: 'bottom', keys: [{ id: 'q52', label: '52' }, { id: 'q60', label: '60' }] },
                  { id: 'p14l2b', x: 256, y: 208, cellW: 38, cellH: 34, state: 'success', tag: 'right_node mới', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'q72', label: '72', tone: 'success' }] },
                ],
                edges: [
                  { id: 'p14e2', fromNode: 'p14r', portIndex: 2, toNode: 'p14l2' },
                  { id: 'p14e2b', fromNode: 'p14r', portIndex: 3, toNode: 'p14l2b', state: 'active', arrow: true },
                ],
                transfers: [
                  { id: 'p14tr-up2', fromX: 201, fromY: 44, toX: 201, toY: 8, ctrlX: 201, ctrlY: 26, label: '65 ↑ gốc mới', tone: 'error' },
                ],
              }
            : {
                viewBox: [0, 0, 360, 260],
                nodes: [
                  { id: 'p14rn', x: 180, y: 38, cellW: 44, cellH: 34, state: 'success', keys: [{ id: 'q65', label: '65', tone: 'success' }] },
                  { id: 'p14r', x: 102, y: 124, cellW: 40, cellH: 32, keys: [{ id: 'q30', label: '30' }, { id: 'q50', label: '50' }] },
                  { id: 'p14rr', x: 266, y: 124, cellW: 40, cellH: 32, keys: [{ id: 'q75', label: '75' }] },
                  { id: 'p14l2', x: 102, y: 214, cellW: 36, cellH: 30, keys: [{ id: 'q52', label: '52' }, { id: 'q60', label: '60' }] },
                  { id: 'p14l2b', x: 222, y: 214, cellW: 36, cellH: 30, keys: [{ id: 'q72', label: '72' }] },
                  { id: 'p14l3', x: 314, y: 214, cellW: 34, cellH: 30, keys: [{ id: 'q80', label: '80' }] },
                ],
                edges: [
                  { id: 'p14en0', fromNode: 'p14rn', portIndex: 0, toNode: 'p14r', state: 'active', arrow: true },
                  { id: 'p14en1', fromNode: 'p14rn', portIndex: 1, toNode: 'p14rr', state: 'active', arrow: true },
                  { id: 'p14e2', fromNode: 'p14r', portIndex: 2, toNode: 'p14l2' },
                  { id: 'p14e2b', fromNode: 'p14rr', portIndex: 0, toNode: 'p14l2b' },
                  { id: 'p14e3', fromNode: 'p14rr', portIndex: 1, toNode: 'p14l3' },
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
// SLIDE 15 — Python: delete và predecessor
// ============================================================================
const slide15: SlideDef = {
  number: 15,
  title: 'Python: delete và predecessor',
  chapter: '3. Cài đặt Python và trực quan hóa',
  theme: 'blue',
  stepCount: 4,
  leadIn: '“Sau khi _get_predecessor() đưa 7 lên gốc, lời gọi đệ quy truyền thẳng predecessor (= 7) xuống để xóa bản cũ dưới lá.”',
  fullScript:
    'Thao tác xóa gồm 3 hàm: delete(key) gọi _delete(self.root, key) rồi kiểm tra nếu len(self.root.keys) == 0 và không phải lá thì đẩy children[0] lên làm self.root để giảm chiều cao. Hàm _get_predecessor(node) đi tận cùng về phải (children[-1]) để lấy khóa lớn nhất của cây con trái. Trong _delete(node, key), nếu ở lá và tìm thấy thì pop(i) trả True (không thấy trả False); nếu khớp ở nút trong thì gọi _get_predecessor(node.children[i]), ghi đè node.keys[i] = predecessor rồi đệ quy _delete(node.children[i], predecessor). Khi quay lên, nếu con có ít hơn min_keys khóa thì gọi _fix_underflow(node, i).',
  fullView: {
    summary: 'Cài đặt delete(key), _get_predecessor(node) và _delete(node, key) kèm đồng bộ biến trên ví dụ Delete(10).',
    sections: [
      {
        heading: 'Vai trò ba hàm',
        bodyHtml:
          '<ul>' +
          '<li><code>delete(key)</code>: tập trung việc thu gọn <code>self.root</code> khi gốc là nút trong rỗng (xem lại Trang 13).</li>' +
          '<li><code>_get_predecessor(node)</code>: đi dọc <code>children[-1]</code> tới lá để lấy phần tử thế chỗ lớn nhất của nhánh trái.</li>' +
          '<li><code>_delete(node, key)</code>: biến bài toán xóa nút trong về xóa <code>predecessor</code> ở lá, rồi kiểm tra thiếu khóa khi quay lui để gọi <code>_fix_underflow</code>.</li>' +
          '</ul>',
      },
    ],
    codeSlice: { title: 'BTree.delete, _get_predecessor & _delete', startLine: 87, endLine: 116 },
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title"><span>Delete</span> và <span>Predecessor</span></h1>
          </div>
          <button type="button" class="inline-action-btn" data-role="goto-12">↩ Xem ví dụ thu gọn gốc (Trang 13)</button>
        </header>

        <div class="s15-grid">
          <div class="s15-left">
            ${renderPythonWindow({ title: 'delete(key) -> bool', startLine: 87, endLine: 91, compact: true, blockId: 's15-pub' })}
            ${renderPythonWindow({ title: '_get_predecessor(node) -> int', startLine: 93, endLine: 97, compact: true, blockId: 's15-pred' })}
            <div class="canva-card var-watch" data-role="vars"></div>
            <div class="s15-tree" data-role="tree"></div>
          </div>

          <div class="s15-right">
            ${renderPythonWindow({ title: '_delete(node, key) -> bool', startLine: 99, endLine: 116, compact: true, blockId: 's15-priv' })}
            <div class="canva-card note-strip" data-role="note"></div>
            <div class="ch3-trace-card" data-role="s15-trace">
              <div class="ch3-trace-head"><span>Theo dõi thực thi · delete(10)</span><span>M = 3</span></div>
              <div class="ch3-trace-item" data-t15="1"><span class="ch3-trace-num">1</span><span>Khớp <code>10</code> ở gốc (<code>i=0</code>, <code>node.leaf=False</code>)</span></div>
              <div class="ch3-trace-item" data-t15="2"><span class="ch3-trace-num">2</span><span><code>_get_predecessor()</code> → <code>7</code>, ghi đè <code>node.keys[0] = 7</code></span></div>
              <div class="ch3-trace-item" data-t15="3"><span class="ch3-trace-num">3</span><span>Đệ quy <code>_delete([5,7], 7)</code> → lá còn <code>[5]</code> (hợp lệ)</span></div>
              <div class="ch3-trace-item" data-t15="4"><span class="ch3-trace-num">4</span><span><code>len(root.keys) == 2</code> ≠ 0 → giữ nguyên chiều cao</span></div>
            </div>
          </div>
        </div>
      </div>
    `;

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="goto-12"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.goToSlide(13);
    });
  },
  renderStep(step, _prev, ctx) {
    const cPub = ctx.slideEl.querySelector('#s15-pub');
    const cPred = ctx.slideEl.querySelector('#s15-pred');
    const cPriv = ctx.slideEl.querySelector('#s15-priv');
    const vars = ctx.slideEl.querySelector<HTMLElement>('[data-role="vars"]')!;
    const treeBox = ctx.slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
    const note = ctx.slideEl.querySelector<HTMLElement>('[data-role="note"]')!;

    const hlPub = [[], [88], [], [], [89, 90, 91]][step];
    const hlPred = [[], [], [93, 94, 95, 96, 97], [], []][step];
    const hlPriv = [[], [100, 101, 106], [107, 108], [101, 102, 103, 104, 109, 110, 111, 112], []][step];
    updateCodeHighlight(cPub, hlPub);
    updateCodeHighlight(cPred, hlPred);
    updateCodeHighlight(cPriv, hlPriv);

    ctx.slideEl.querySelectorAll<HTMLElement>('[data-t15]').forEach((el) => {
      const idx = Number(el.dataset.t15);
      el.classList.toggle('is-done', step > idx);
      el.classList.toggle('is-now', step === idx);
    });

    const varHtml = [
      '<strong>Biến:</strong> <code>key = 10</code> · <code>i = ?</code> · <code>predecessor = ?</code> · <code>deleted = ?</code>',
      '<strong>Biến:</strong> <code>key = 10</code> · <code>i = 0</code> · <code>node.leaf = False</code> · khớp <code>node.keys[0]</code>',
      '<strong>Biến:</strong> <code>predecessor = _get_predecessor(children[0]) → <strong>7</strong></code> · <code>node.keys[0] = 7</code>',
      '<strong>Biến:</strong> <code>_delete(children[0], 7)</code> → <code>pop(1)</code> → <code>deleted = True</code> · <code>len([5]) ≥ 1</code>',
      '<strong>Kiểm tra gốc:</strong> <code>len(self.root.keys) == 2</code> (không rỗng) → giữ nguyên chiều cao.',
    ];
    vars.innerHTML = varHtml[step];
    triggerStepPulse(vars, ctx.getReducedMotion());
    if (!ctx.getReducedMotion() && step > 0) {
      vars.querySelectorAll<HTMLElement>('code').forEach((c) => {
        c.classList.remove('is-var-changed');
        void c.offsetWidth;
        c.classList.add('is-var-changed');
      });
    }

    const notes = [
      'Cây ví dụ Trang 11 (M = 3): chuẩn bị chạy <code>delete(10)</code>.',
      'Nhánh <code>if node.leaf</code> xử lý xóa trực tiếp ở lá. Vì <code>10</code> nằm tại nút trong nên rẽ vào nhánh <code>keys[i] == key</code>.',
      'Hàm <code>_get_predecessor()</code> đi tận cùng bên phải nhánh trái → trả <strong>7</strong>, gán đè lên <code>node.keys[0]</code>.',
      'Đệ quy <code>_delete(children[0], predecessor)</code> xóa bản <strong>7</strong> cũ ở lá. Vì <code>len([5]) == 1 ≥ min_keys</code> nên không gọi <code>_fix_underflow</code>.',
      'Dòng <code>if len(self.root.keys) == 0 and not self.root.leaf</code> chỉ chạy khi gốc rỗng (như Delete(5) ở Trang 13).',
    ];
    note.innerHTML = notes[step];

    const scene: TreeSceneSpec = {
      viewBox: [0, 0, 520, 175],
      nodes: [
        {
          id: 'p15r',
          x: 260,
          y: 38,
          cellW: 48,
          cellH: 34,
          state: step === 4 ? 'success' : 'normal',
          keys: [
            {
              id: 'p15-k0',
              label: step >= 2 ? '7' : '10',
              tone: step === 1 ? 'error' : step >= 2 ? 'success' : 'default',
            },
            { id: 'p15-20', label: '20' },
          ],
        },
        {
          id: 'p15l0',
          x: 110,
          y: 132,
          cellW: 44,
          cellH: 34,
          state: step === 2 ? 'active' : step >= 3 ? 'success' : 'normal',
          keys:
            step >= 3
              ? [{ id: 'p15-5', label: '5', tone: 'success' }]
              : [
                  { id: 'p15-5', label: '5' },
                  { id: 'p15-7', label: '7', tone: step === 2 ? 'error' : 'default', badge: step === 2 ? 'xóa cũ' : undefined },
                ],
        },
        { id: 'p15l1', x: 260, y: 132, cellW: 42, cellH: 32, keys: [{ id: 'p15-12', label: '12' }, { id: 'p15-17', label: '17' }] },
        { id: 'p15l2', x: 410, y: 132, cellW: 42, cellH: 32, keys: [{ id: 'p15-25', label: '25' }, { id: 'p15-30', label: '30' }] },
      ],
      edges: [
        { id: 'p15e0', fromNode: 'p15r', portIndex: 0, toNode: 'p15l0', state: step >= 2 ? 'active' : 'normal', arrow: step >= 2 },
        { id: 'p15e1', fromNode: 'p15r', portIndex: 1, toNode: 'p15l1' },
        { id: 'p15e2', fromNode: 'p15r', portIndex: 2, toNode: 'p15l2' },
      ],
      transfers: step === 2
        ? [{ id: 'p15tr', fromX: 134, fromY: 102, toX: 208, toY: 38, ctrlX: 142, ctrlY: 32, label: '7 ↑ ghi đè', tone: 'warn' }]
        : [],
    };
    renderTreeScene(treeBox, scene, { reducedMotion: ctx.getReducedMotion() });
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

const s16Timers = new WeakMap<HTMLElement, number[]>();

function clearSlide16Timers(slideEl: HTMLElement): void {
  const list = s16Timers.get(slideEl);
  if (list) {
    list.forEach((id) => window.clearTimeout(id));
    s16Timers.delete(slideEl);
  }
}

// ============================================================================
// SLIDE 16 — Python: _fix_underflow(parent, index) & 3 hàm xử lý
// ============================================================================
const slide16: SlideDef = {
  number: 16,
  title: 'Python: _fix_underflow(parent, index)',
  chapter: '3. Cài đặt Python và trực quan hóa',
  theme: 'white',
  stepCount: 3,
  leadIn: '“Một phép mượn ở nút trong còn mang theo cả một khoảng giá trị. Nếu quên chuyển cạnh, khóa nhìn vẫn đúng nhưng tìm kiếm sẽ rẽ sai.”',
  fullScript:
    'Hàm _fix_underflow(parent, index) đóng vai trò bộ điều phối: nhận nút cha và chỉ số index của nút con đang thiếu khóa nên từng nút không cần con trỏ ngược về cha. Sau bước kiểm tra bảo vệ len(child.keys) >= min_keys, hàm xét đúng 3 hướng và ủy quyền sang 3 hàm nhỏ: (1) _borrow_from_left(parent, index) khi anh em trái dư khóa — kéo parent.keys[index-1] xuống đầu child, đưa left.keys.pop() lên cha, và chuyển left.children.pop() nếu là nút trong; (2) _borrow_from_right(parent, index) đối xứng với anh em phải; (3) _merge(parent, index) (hoặc index - 1 nếu là con cuối cùng) rút separator = parent.keys.pop(index), gộp left + separator + right và bỏ con phải khỏi parent.',
  fullView: {
    summary: 'Bộ điều phối _fix_underflow(parent, index) cùng 3 hàm chuyên biệt: _borrow_from_left, _borrow_from_right và _merge.',
    sections: [
      {
        heading: 'Chi tiết 3 hàm xử lý',
        bodyHtml:
          '<ol>' +
          '<li><code>_borrow_from_left(parent, index)</code>: <code>parent.keys[index-1]</code> → đầu <code>child</code>; <code>left.keys.pop()</code> → cha; nếu nút trong chuyển <code>left.children.pop()</code> → đầu <code>child.children</code>.</li>' +
          '<li><code>_borrow_from_right(parent, index)</code>: <code>parent.keys[index]</code> → cuối <code>child</code>; <code>right.keys.pop(0)</code> → cha; nếu nút trong chuyển <code>right.children.pop(0)</code> → cuối <code>child.children</code>.</li>' +
          '<li><code>_merge(parent, index)</code>: rút <code>separator = parent.keys.pop(index)</code> và <code>parent.children.pop(index+1)</code>; nối <code>left + separator + right</code> cùng <code>children</code>.</li>' +
          '</ol>',
      },
    ],
    codeSlice: { title: 'BTree._fix_underflow & 3 hàm Borrow / Merge', startLine: 118, endLine: 160 },
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <h1 class="slide-title"><span>Borrow</span> và <span>Merge</span> (_fix_underflow)</h1>
          <div class="btn-row">
            <button type="button" class="inline-action-btn" data-role="s16-next-phase">Bước tiếp →</button>
            <button type="button" class="inline-action-btn" data-role="s16-replay">↺ Chạy tự động</button>
          </div>
        </header>

        <div class="s16-grid">
          <div class="s16-code">
            ${renderPythonWindow({ title: '_fix_underflow(parent, index) — Điều phối', startLine: 118, endLine: 134, compact: true, blockId: 's16-code-main' })}
            <div class="s16-helper-slot" data-role="s16-helper">
              <div class="canva-card s16-helper-map" data-s16-panel="0">
                <div class="s16-helper-map__head">
                  <strong>3 hàm chuyên biệt được gọi từ <code>_fix_underflow</code></strong>
                  <button type="button" class="s16-zoom-all-btn" data-role="s16-zoom-all">Xem trọn 4 hàm</button>
                </div>
                <div class="s16-helper-map__list">
                  <button type="button" class="s16-helper-chip" data-b16-jump="1"><code>_borrow_from_left(parent, index)</code><span>Ưu tiên 1 · Mượn trái</span></button>
                  <button type="button" class="s16-helper-chip" data-b16-jump="2"><code>_borrow_from_right(parent, index)</code><span>Ưu tiên 2 · Mượn phải</span></button>
                  <button type="button" class="s16-helper-chip" data-b16-jump="3"><code>_merge(parent, index)</code><span>Ưu tiên 3 · Gộp cặp liền kề</span></button>
                </div>
              </div>
              <div class="s16-helper-pane" data-s16-panel="1" hidden>
                ${renderPythonWindow({ title: '_borrow_from_left(parent, index)', startLine: 136, endLine: 142, compact: true, blockId: 's16-h-left', highlightLines: [137, 138, 139] })}
                <div class="s16-step-card">
                  <div class="s16-step-head"><span>Trình tự _borrow_from_left (nhấn từng bước để rọi mã)</span><span>3 pha</span></div>
                  <button type="button" class="s16-step-btn" data-s16-go="1:0"><span class="s16-step-num">1</span><span class="s16-step-txt">Kéo <code>parent.keys[index-1]</code> (30 ↓) xuống đầu <code>child</code></span><span class="s16-step-ln">L137–139</span></button>
                  <button type="button" class="s16-step-btn" data-s16-go="1:1"><span class="s16-step-num">2</span><span class="s16-step-txt">Đẩy <code>left.keys.pop()</code> (20 ↑) lên cha &amp; chuyển nhánh con <code>c2</code></span><span class="s16-step-ln">L140–142</span></button>
                  <button type="button" class="s16-step-btn" data-s16-go="1:2"><span class="s16-step-num">3</span><span class="s16-step-txt"><code>return</code> ngay — cây hợp lệ <code>10 &lt; 20 &lt; 30</code>, cha giữ đủ khóa</span><span class="s16-step-ln">L124</span></button>
                </div>
              </div>
              <div class="s16-helper-pane" data-s16-panel="2" hidden>
                ${renderPythonWindow({ title: '_borrow_from_right(parent, index)', startLine: 144, endLine: 150, compact: true, blockId: 's16-h-right', highlightLines: [145, 146, 147] })}
                <div class="s16-step-card">
                  <div class="s16-step-head"><span>Trình tự _borrow_from_right (nhấn từng bước để rọi mã)</span><span>3 pha</span></div>
                  <button type="button" class="s16-step-btn" data-s16-go="2:0"><span class="s16-step-num">1</span><span class="s16-step-txt">Kéo <code>parent.keys[index]</code> (10 ↓) xuống cuối <code>child[0]</code></span><span class="s16-step-ln">L145–147</span></button>
                  <button type="button" class="s16-step-btn" data-s16-go="2:1"><span class="s16-step-num">2</span><span class="s16-step-txt">Đẩy <code>right.keys.pop(0)</code> (12 ↑) lên cha &amp; chuyển con đầu</span><span class="s16-step-ln">L148–150</span></button>
                  <button type="button" class="s16-step-btn" data-s16-go="2:2"><span class="s16-step-num">3</span><span class="s16-step-txt"><code>return</code> ngay — cây hợp lệ <code>[10] &lt; 12 &lt; [17]</code></span><span class="s16-step-ln">L130</span></button>
                </div>
              </div>
              <div class="s16-helper-pane" data-s16-panel="3" hidden>
                ${renderPythonWindow({ title: '_merge(parent, index)', startLine: 152, endLine: 160, compact: true, blockId: 's16-h-merge', highlightLines: [153, 154, 155, 156] })}
                <div class="s16-step-card">
                  <div class="s16-step-head"><span>Trình tự _merge (nhấn từng bước để rọi mã)</span><span>3 pha</span></div>
                  <button type="button" class="s16-step-btn" data-s16-go="3:0"><span class="s16-step-num">1</span><span class="s16-step-txt">Rút <code>separator = keys.pop(index)</code> (10 ↓) &amp; bỏ con phải</span><span class="s16-step-ln">L153–156</span></button>
                  <button type="button" class="s16-step-btn" data-s16-go="3:1"><span class="s16-step-num">2</span><span class="s16-step-txt">Nối <code>left + separator + right</code> (<code>[10 | 12]</code>) &amp; nối <code>children</code></span><span class="s16-step-ln">L157–160</span></button>
                  <button type="button" class="s16-step-btn" data-s16-go="3:2"><span class="s16-step-num">3</span><span class="s16-step-txt">Hoàn tất gộp — trả quyền kiểm tra cha lên <code>_delete()</code></span><span class="s16-step-ln">L131–134</span></button>
                </div>
              </div>
            </div>
          </div>

          <div class="s16-right">
            <div class="s16-tabs" data-role="s16-tabs">
              <button type="button" class="s16-tab" data-b16="0">0. Điều phối</button>
              <button type="button" class="s16-tab" data-b16="1">1. Mượn trái</button>
              <button type="button" class="s16-tab" data-b16="2">2. Mượn phải</button>
              <button type="button" class="s16-tab" data-b16="3">3. Gộp nút</button>
            </div>
            <div class="s16-branch-pill" data-role="branch">Bộ điều phối: <code>_fix_underflow(parent, index)</code></div>
            <div class="s16-tree" data-role="tree" title="Nhấn để chuyển sang pha tiếp theo"></div>
            <div class="canva-card s16-note" data-role="note"></div>
          </div>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-b16]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderSlide16State(Number(btn.dataset.b16), ctx.slideEl, ctx.getReducedMotion());
      });
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-b16-jump]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderSlide16State(Number(btn.dataset.b16Jump), ctx.slideEl, ctx.getReducedMotion());
      });
    });

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('[data-s16-go]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const [stStr, phStr] = (btn.dataset.s16Go ?? '1:0').split(':');
        renderSlide16State(Number(stStr), ctx.slideEl, ctx.getReducedMotion(), Number(phStr));
      });
    });

    const stepNextPhase = () => {
      const activeStep = Number(ctx.slideEl.dataset.s16Step ?? '0');
      if (activeStep === 0) {
        renderSlide16State(1, ctx.slideEl, ctx.getReducedMotion(), 0);
        return;
      }
      const curPhase = Number(ctx.slideEl.dataset.s16Phase ?? '0');
      const nextPhase = (curPhase + 1) % 3;
      renderSlide16State(activeStep, ctx.slideEl, ctx.getReducedMotion(), nextPhase);
    };

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="s16-next-phase"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stepNextPhase();
    });

    ctx.slideEl.querySelector<HTMLElement>('[data-role="tree"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stepNextPhase();
    });

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="s16-replay"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const activeStep = Number(ctx.slideEl.dataset.s16Step ?? '1');
      renderSlide16State(activeStep === 0 ? 1 : activeStep, ctx.slideEl, ctx.getReducedMotion());
    });

    ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="s16-zoom-all"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.openCodeZoom('BTree._fix_underflow + _borrow_from_left / _right / _merge', 118, 160);
    });
  },
  renderStep(step, _prev, ctx) {
    renderSlide16State(step, ctx.slideEl, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    clearSlide16Timers(slideEl);
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

interface S16PhaseSpec {
  branchHtml: string;
  noteHtml: string;
  mainHl: number[];
  helperHl: number[];
  scene: TreeSceneSpec;
  sfx?: 'borrow' | 'merge' | 'done';
  holdMs?: number;
}

function buildSlide16Phases(step: number): S16PhaseSpec[] {
  if (step === 1) {
    // 1. _borrow_from_left(parent, index): 3 phases (Prepare -> Keys + Child rotate -> Valid complete)
    return [
      {
        branchHtml: 'Nhánh 1 · Pha 1/3: <code>left</code> dư khóa → chuẩn bị xoay <code>20 ↑</code> &amp; <code>30 ↓</code>',
        noteHtml: '<strong>Bước 1 — Chèn khóa cha xuống đầu <code>child</code>:</strong> kiểm tra <code>len(left.keys) &gt; min_keys</code> đạt → chuẩn bị kéo <code>30 ↓</code> và đẩy <code>20 ↑</code>.',
        mainHl: [122, 123],
        helperHl: [137, 138, 139],
        holdMs: 900,
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 46, cellW: 64, cellH: 38, keys: [{ id: 'fk-30', label: '30', tone: 'active' }] },
            { id: 'f-left', x: 132, y: 146, cellW: 50, cellH: 38, state: 'success', showPorts: true, tag: 'left dư (đưa c2 sang)', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'fk-10', label: '10' }, { id: 'fk-20', label: '20', tone: 'active' }] },
            { id: 'f-child', x: 422, y: 146, cellW: 56, cellH: 38, state: 'underflow', showPorts: true, tag: 'child[index] thiếu khóa', tagPos: 'bottom', tagTone: 'error', keys: [] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-left' },
            { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-child', state: 'error' },
          ],
          transfers: [
            { id: 'ft-l1', fromX: 162, fromY: 122, toX: 256, toY: 52, ctrlX: 185, ctrlY: 52, label: '20 ↑ cha', tone: 'success' },
            { id: 'ft-l2', fromX: 312, fromY: 56, toX: 404, toY: 120, ctrlX: 388, ctrlY: 66, label: '30 ↓ đầu child', tone: 'warn' },
            { id: 'ft-lc', fromX: 170, fromY: 210, toX: 392, toY: 210, ctrlX: 280, ctrlY: 282, label: 'left.children.pop() → đầu child', tone: 'cobalt' },
          ],
        },
      },
      {
        branchHtml: 'Nhánh 1 · Pha 2/3: <code>20 ↑ cha</code>, <code>30 ↓ đầu child</code> &amp; chuyển nhánh con <code>c2</code>',
        noteHtml: '<strong>Bước 2 — Đổi khóa &amp; chuyển con:</strong> <code>parent.keys[index-1] = left.keys.pop()</code> (20 lên cha), <code>30</code> vào đầu <code>child</code> và chuyển <code>left.children.pop()</code> sang đầu <code>child.children</code>.',
        mainHl: [123],
        helperHl: [139, 140, 141, 142],
        sfx: 'borrow',
        holdMs: 900,
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 46, cellW: 64, cellH: 38, state: 'active', tag: 'parent.keys[index-1] = 20', tagPos: 'top', tagTone: 'cobalt', keys: [{ id: 'fk-20', label: '20', tone: 'active' }] },
            { id: 'f-left', x: 132, y: 152, cellW: 54, cellH: 38, showPorts: true, tag: 'left còn [10] (≥ min)', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'fk-10', label: '10' }] },
            { id: 'f-child', x: 422, y: 152, cellW: 56, cellH: 38, state: 'active', showPorts: true, tag: 'child nhận [30] & nhánh c2', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'fk-30', label: '30', tone: 'active' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-left', state: 'active' },
            { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-child', state: 'active', arrow: true },
          ],
          transfers: [
            { id: 'ft-lc2', fromX: 168, fromY: 214, toX: 392, toY: 214, ctrlX: 280, ctrlY: 278, label: 'c2 đã sang đầu child.children ✓', tone: 'cobalt' },
          ],
        },
      },
      {
        branchHtml: 'Nhánh 1 · Pha 3/3: Hoàn tất <code>_borrow_from_left</code> → <code>return</code> ✓',
        noteHtml: '<strong>Hoàn tất mượn trái:</strong> mọi nút đều đạt <code>≥ min_keys</code> và thứ tự <code>10 &lt; 20 &lt; 30</code> giữ nguyên; lệnh <code>return</code> kết thúc ngay vì cha không mất khóa.',
        mainHl: [122, 123, 124],
        helperHl: [136, 137, 138, 139, 140, 141, 142],
        sfx: 'done',
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 48, cellW: 64, cellH: 38, state: 'success', tag: 'Cha giữ nguyên số khóa ✓', tagPos: 'top', tagTone: 'success', keys: [{ id: 'fk-20', label: '20', tone: 'success' }] },
            { id: 'f-left', x: 132, y: 162, cellW: 54, cellH: 38, state: 'success', tag: 'left = [10] · hợp lệ ✓', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'fk-10', label: '10', tone: 'success' }] },
            { id: 'f-child', x: 422, y: 162, cellW: 56, cellH: 38, state: 'success', tag: 'child = [30] · hợp lệ ✓', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'fk-30', label: '30', tone: 'success' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-left', state: 'active' },
            { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-child', state: 'active' },
          ],
        },
      },
    ];
  }

  if (step === 2) {
    // 2. _borrow_from_right(parent, index): 3 phases (Prepare -> Rotate 10 down & 12 up -> Valid complete)
    return [
      {
        branchHtml: 'Nhánh 2 · Pha 1/3: <code>right</code> dư khóa → chuẩn bị xoay <code>10 ↓</code> &amp; <code>12 ↑</code>',
        noteHtml: '<strong>Bước 1 — Chọn anh em phải dư khóa:</strong> <code>right = [12, 17]</code> dư khóa → chuẩn bị đưa <code>10 ↓</code> cuối <code>child[0]</code> và đẩy <code>12 ↑</code> thay vào cha.',
        mainHl: [125, 126, 127, 128, 129],
        helperHl: [145, 146, 147],
        holdMs: 900,
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 48, cellW: 58, cellH: 38, keys: [{ id: 'fk-10', label: '10', tone: 'active' }, { id: 'fk-20', label: '20' }] },
            { id: 'f-child', x: 118, y: 174, cellW: 56, cellH: 38, state: 'underflow', tag: 'child[0] thiếu khóa', tagPos: 'bottom', tagTone: 'error', keys: [] },
            { id: 'f-right', x: 295, y: 174, cellW: 52, cellH: 38, state: 'success', tag: 'right dư → đẩy 12 ↑', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'fk-12', label: '12', tone: 'active' }, { id: 'fk-17', label: '17' }] },
            { id: 'f-r2', x: 465, y: 174, cellW: 48, cellH: 38, keys: [{ id: 'fk-25', label: '25' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-child', state: 'error' },
            { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-right' },
            { id: 'fe2', fromNode: 'f-par', portIndex: 2, toNode: 'f-r2' },
          ],
          transfers: [
            { id: 'ft-r1', fromX: 244, fromY: 60, toX: 132, toY: 146, ctrlX: 158, ctrlY: 66, label: '10 ↓ cuối child', tone: 'warn' },
            { id: 'ft-r2', fromX: 266, fromY: 148, toX: 256, toY: 70, ctrlX: 308, ctrlY: 110, label: '12 ↑ cha', tone: 'success' },
          ],
        },
      },
      {
        branchHtml: 'Nhánh 2 · Pha 2/3: <code>10 ↓ cuối child[0]</code> &amp; <code>parent.keys[0] = 12</code>',
        noteHtml: '<strong>Bước 2 — Cập nhật 3 nút:</strong> <code>child.keys.append(10)</code>, <code>parent.keys[0] = right.keys.pop(0)</code> (đưa 12 lên cha); nếu là nút trong thì chuyển thêm <code>right.children.pop(0)</code>.',
        mainHl: [129],
        helperHl: [147, 148, 149, 150],
        sfx: 'borrow',
        holdMs: 900,
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 48, cellW: 58, cellH: 38, state: 'active', tag: 'parent.keys[0] = 12', tagPos: 'top', tagTone: 'cobalt', keys: [{ id: 'fk-12', label: '12', tone: 'active' }, { id: 'fk-20', label: '20' }] },
            { id: 'f-child', x: 118, y: 174, cellW: 56, cellH: 38, state: 'active', tag: 'child[0] = [10]', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'fk-10', label: '10', tone: 'active' }] },
            { id: 'f-right', x: 295, y: 174, cellW: 54, cellH: 38, tag: 'right còn [17] (≥ min)', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'fk-17', label: '17' }] },
            { id: 'f-r2', x: 465, y: 174, cellW: 48, cellH: 38, keys: [{ id: 'fk-25', label: '25' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-child', state: 'active', arrow: true },
            { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-right', state: 'active' },
            { id: 'fe2', fromNode: 'f-par', portIndex: 2, toNode: 'f-r2' },
          ],
        },
      },
      {
        branchHtml: 'Nhánh 2 · Pha 3/3: Hoàn tất <code>_borrow_from_right</code> → <code>return</code> ✓',
        noteHtml: '<strong>Hoàn tất mượn phải:</strong> cây mới <code>[10] &lt; 12 &lt; [17] &lt; 20 &lt; [25]</code> hoàn toàn hợp lệ; <code>return</code> kết thúc ngay mà không lan lên tầng trên.',
        mainHl: [125, 126, 127, 128, 129, 130],
        helperHl: [144, 145, 146, 147, 148, 149, 150],
        sfx: 'done',
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 48, cellW: 58, cellH: 38, state: 'success', tag: 'Cha giữ nguyên 2 khóa ✓', tagPos: 'top', tagTone: 'success', keys: [{ id: 'fk-12', label: '12', tone: 'success' }, { id: 'fk-20', label: '20' }] },
            { id: 'f-child', x: 118, y: 174, cellW: 56, cellH: 38, state: 'success', tag: 'child[0] = [10] ✓', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'fk-10', label: '10', tone: 'success' }] },
            { id: 'f-right', x: 295, y: 174, cellW: 54, cellH: 38, state: 'success', tag: 'right = [17] ✓', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'fk-17', label: '17', tone: 'success' }] },
            { id: 'f-r2', x: 465, y: 174, cellW: 48, cellH: 38, keys: [{ id: 'fk-25', label: '25' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-child', state: 'active' },
            { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-right', state: 'active' },
            { id: 'fe2', fromNode: 'f-par', portIndex: 2, toNode: 'f-r2' },
          ],
        },
      },
    ];
  }

  if (step === 3) {
    // 3. _merge(parent, index): 3 phases (Underflow + min sibling -> Pull separator 10 & extend -> Final merged tree)
    return [
      {
        branchHtml: 'Nhánh 3 · Pha 1/3: Không mượn được → rút <code>separator = 10</code> từ cha',
        noteHtml: '<strong>Bước 1 — Chuẩn bị gộp:</strong> anh em phải <code>[12]</code> chỉ có <code>1 == min_keys</code> (không thể cho mượn) → gọi <code>_merge(parent, 0)</code>, rút <code>separator = parent.keys.pop(0)</code>.',
        mainHl: [131, 132],
        helperHl: [153, 154, 155, 156],
        holdMs: 900,
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 48, cellW: 58, cellH: 38, keys: [{ id: 'fk-10', label: '10', tone: 'error' }, { id: 'fk-20', label: '20' }] },
            { id: 'f-left', x: 118, y: 178, cellW: 56, cellH: 38, state: 'underflow', tag: 'left thiếu khóa (∅)', tagPos: 'bottom', tagTone: 'error', keys: [] },
            { id: 'f-right', x: 295, y: 178, cellW: 54, cellH: 38, state: 'active', tag: 'right = [12] (không dư)', tagPos: 'bottom', tagTone: 'warn', keys: [{ id: 'fk-12', label: '12', tone: 'active' }] },
            { id: 'f-r2', x: 465, y: 178, cellW: 48, cellH: 38, keys: [{ id: 'fk-25', label: '25' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-left', state: 'error' },
            { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-right', state: 'active' },
            { id: 'fe2', fromNode: 'f-par', portIndex: 2, toNode: 'f-r2' },
          ],
          transfers: [
            { id: 'ft-m1', fromX: 244, fromY: 66, toX: 166, toY: 152, ctrlX: 176, ctrlY: 96, label: 'separator = 10 ↓', tone: 'error' },
            { id: 'ft-m2', fromX: 264, fromY: 178, toX: 154, toY: 178, ctrlX: 210, ctrlY: 146, label: 'extend([12]) ←', tone: 'warn' },
          ],
        },
      },
      {
        branchHtml: 'Nhánh 3 · Pha 2/3: Nối <code>left + separator(10) + right([12])</code> &amp; bỏ con phải',
        noteHtml: '<strong>Bước 2 — Gộp hai nút làm một:</strong> <code>left.keys.append(10)</code>, <code>left.keys.extend([12])</code>, nối <code>children</code> (nếu nút trong) và bỏ tham chiếu <code>right</code> khỏi <code>parent.children</code>.',
        mainHl: [132],
        helperHl: [155, 156, 157, 158, 159, 160],
        sfx: 'merge',
        holdMs: 900,
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 50, cellW: 58, cellH: 38, state: 'active', tag: 'parent.keys.pop(0) & children.pop(1)', tagPos: 'top', tagTone: 'cobalt', keys: [{ id: 'fk-20', label: '20' }] },
            { id: 'f-merged', x: 205, y: 184, cellW: 66, cellH: 42, state: 'active', tag: 'Đang gộp: left + 10 + 12', tagPos: 'bottom', tagTone: 'cobalt', keys: [{ id: 'fk-10', label: '10', tone: 'active' }, { id: 'fk-12', label: '12', tone: 'active' }] },
            { id: 'f-r2', x: 430, y: 184, cellW: 54, cellH: 40, keys: [{ id: 'fk-25', label: '25' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-merged', state: 'active', arrow: true },
            { id: 'fe2', fromNode: 'f-par', portIndex: 1, toNode: 'f-r2' },
          ],
        },
      },
      {
        branchHtml: 'Nhánh 3 · Pha 3/3: Hoàn tất <code>_merge</code> · 2 nút thành <code>[10 | 12]</code> ✓',
        noteHtml: '<strong>Hoàn tất gộp nút:</strong> nếu <code>index</code> là con cuối thì gọi <code>_merge(parent, index - 1)</code>. Cha mất 1 khóa nên <code>_delete()</code> sẽ tiếp tục kiểm tra cha khi quay lui lên tầng trên.',
        mainHl: [131, 132, 133, 134],
        helperHl: [152, 153, 154, 155, 156, 157, 158, 159, 160],
        sfx: 'done',
        scene: {
          viewBox: [0, 0, 560, 290],
          nodes: [
            { id: 'f-par', x: 280, y: 50, cellW: 58, cellH: 38, state: 'success', tag: 'Cha còn [20] (1 ≥ min_keys) ✓', tagPos: 'top', tagTone: 'success', keys: [{ id: 'fk-20', label: '20', tone: 'success' }] },
            { id: 'f-merged', x: 205, y: 184, cellW: 66, cellH: 42, state: 'success', tag: 'left = [10 | 12] · hợp lệ ✓', tagPos: 'bottom', tagTone: 'success', keys: [{ id: 'fk-10', label: '10', tone: 'success' }, { id: 'fk-12', label: '12', tone: 'success' }] },
            { id: 'f-r2', x: 430, y: 184, cellW: 54, cellH: 40, state: 'success', keys: [{ id: 'fk-25', label: '25' }] },
          ],
          edges: [
            { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-merged', state: 'active' },
            { id: 'fe2', fromNode: 'f-par', portIndex: 1, toNode: 'f-r2' },
          ],
        },
      },
    ];
  }

  // Step 0: Điều phối
  return [
    {
      branchHtml: 'Điều phối: <code>left ← parent.children[index] → right</code>',
      noteHtml: 'Nhận <code>(parent, index)</code> nên không cần con trỏ ngược về cha. Nếu <code>len(child.keys) &ge; min_keys</code> thì <code>return</code> ngay; ngược lại chọn 1 trong 3 hàm xử lý.',
      mainHl: [118, 119, 120, 121],
      helperHl: [],
      scene: {
        viewBox: [0, 0, 560, 290],
        nodes: [
          { id: 'f-par', x: 280, y: 54, cellW: 78, cellH: 40, keys: [{ id: 'fk-p0', label: 'k[idx-1]' }, { id: 'fk-p1', label: 'k[idx]' }] },
          { id: 'f-left', x: 100, y: 184, cellW: 54, cellH: 38, tag: 'left', tagPos: 'bottom', keys: [{ id: 'fk-l', label: '…' }] },
          { id: 'f-child', x: 280, y: 184, cellW: 68, cellH: 38, state: 'underflow', tag: 'child[index] thiếu', tagPos: 'bottom', tagTone: 'error', keys: [] },
          { id: 'f-right', x: 460, y: 184, cellW: 54, cellH: 38, tag: 'right', tagPos: 'bottom', keys: [{ id: 'fk-r', label: '…' }] },
        ],
        edges: [
          { id: 'fe0', fromNode: 'f-par', portIndex: 0, toNode: 'f-left' },
          { id: 'fe1', fromNode: 'f-par', portIndex: 1, toNode: 'f-child', state: 'error' },
          { id: 'fe2', fromNode: 'f-par', portIndex: 2, toNode: 'f-right' },
        ],
      },
    },
  ];
}

function renderSlide16State(
  step: number,
  slideEl: HTMLElement,
  reducedMotion: boolean,
  manualPhase?: number,
): void {
  clearSlide16Timers(slideEl);
  slideEl.dataset.s16Step = String(step);

  const codeMain = slideEl.querySelector('#s16-code-main');
  const helperIds = ['', '#s16-h-left', '#s16-h-right', '#s16-h-merge'];
  const codeHelper = helperIds[step] ? slideEl.querySelector(helperIds[step]) : null;
  const branch = slideEl.querySelector<HTMLElement>('[data-role="branch"]')!;
  const treeBox = slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
  const note = slideEl.querySelector<HTMLElement>('[data-role="note"]')!;

  slideEl.querySelectorAll<HTMLElement>('[data-b16]').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.b16) === step);
  });

  slideEl.querySelectorAll<HTMLElement>('[data-s16-panel]').forEach((panel) => {
    panel.hidden = Number(panel.dataset.s16Panel) !== step;
  });

  const phases = buildSlide16Phases(step);

  const applyPhase = (idx: number, animateTransition: boolean) => {
    slideEl.dataset.s16Phase = String(idx);
    const p = phases[idx];
    updateCodeHighlight(codeMain, p.mainHl);
    if (codeHelper) updateCodeHighlight(codeHelper, p.helperHl);
    branch.innerHTML = p.branchHtml;
    note.innerHTML = p.noteHtml;
    slideEl.querySelectorAll<HTMLElement>(`[data-s16-go^="${step}:"]`).forEach((btn) => {
      const ph = Number((btn.dataset.s16Go ?? '0:0').split(':')[1]);
      btn.classList.toggle('is-now', ph === idx);
      btn.classList.toggle('is-done', ph < idx);
    });
    triggerStepPulse(branch, reducedMotion || !animateTransition);
    renderTreeScene(treeBox, p.scene, {
      reducedMotion: reducedMotion || !animateTransition,
      durationMs: 350,
    });
    if (animateTransition && !reducedMotion) {
      if (p.sfx === 'borrow') soundFx.playBorrowRotate();
      else if (p.sfx === 'merge') soundFx.playMergeFold();
      else if (p.sfx === 'done') soundFx.playSuccess();
    }
  };

  if (manualPhase !== undefined) {
    const clamped = Math.max(0, Math.min(phases.length - 1, manualPhase));
    applyPhase(clamped, true);
    return;
  }

  if (reducedMotion || phases.length <= 1) {
    applyPhase(phases.length - 1, false);
    return;
  }

  // Play Phase 0 immediately, then auto-advance briskly through Phase 1 -> Phase 2 to completion
  applyPhase(0, false);
  const timers: number[] = [];
  let elapsed = 0;
  for (let i = 1; i < phases.length; i++) {
    elapsed += phases[i - 1].holdMs ?? 900;
    const targetIdx = i;
    const tid = window.setTimeout(() => {
      if (slideEl.dataset.s16Step !== String(step)) return;
      applyPhase(targetIdx, true);
    }, elapsed);
    timers.push(tid);
  }
  s16Timers.set(slideEl, timers);
}

// ============================================================================
// SLIDE 17 — Chạy thử B-tree bằng Python (Hiệu ứng gõ code + Console + Cây trực tiếp)
// ============================================================================
interface PyDemoBlock {
  lines: string[];
  stdout: string[];
  cmdBadge: string;
  meta: string;
  note: string;
  scene: TreeSceneSpec;
}

const PY_DEMO_BLOCKS: PyDemoBlock[] = [
  {
    lines: ['# Demo chạy trực tiếp lớp BTree(M=3)', 'from btree import BTree'],
    stdout: [],
    cmdBadge: 'Sẵn sàng chạy demo_btree.py',
    meta: 'M = 3 · 0 khóa · h = 0',
    note: 'Nhấn <strong>→</strong> để gõ từng khối lệnh Python hoặc nhấn <strong>Chạy tự động</strong> để xem toàn bộ quá trình gõ và chạy.',
    scene: {
      viewBox: [0, 0, 560, 270],
      nodes: [
        {
          id: 'py-r',
          x: 280,
          y: 124,
          cellW: 96,
          cellH: 46,
          tag: 'self.root = BTreeNode(leaf=True)',
          tagTone: 'cobalt',
          keys: [{ id: 'py-empty', label: '[]', tone: 'muted' }],
        },
      ],
      edges: [],
    },
  },
  {
    lines: [
      'tree = BTree(M=3)',
      'for k in [10, 20, 5, 6, 12]:',
      '    tree.insert(k)',
      'print("root:", tree.root.keys)',
      'print("traverse:", tree.traverse())',
    ],
    stdout: ['root: [10]', 'traverse: [5, 6, 10, 12, 20]'],
    cmdBadge: 'insert([10, 20, 5, 6, 12]) → _split() gốc',
    meta: 'M = 3 · 5 khóa · h = 1',
    note: '<strong>Chèn 5 khóa đầu:</strong> khi chèn <code>5</code>, nút gốc <code>[5, 10, 20]</code> tràn (&gt; 2 khóa) → đẩy <code>10</code> lên làm gốc mới, tách thành 2 lá.',
    scene: {
      viewBox: [0, 0, 560, 270],
      nodes: [
        {
          id: 'py-r',
          x: 280,
          y: 58,
          cellW: 60,
          cellH: 42,
          state: 'active',
          tag: 'root.keys = [10]',
          tagTone: 'cobalt',
          keys: [{ id: 'pk-10', label: '10', tone: 'active' }],
        },
        {
          id: 'py-l0',
          x: 156,
          y: 192,
          cellW: 54,
          cellH: 40,
          keys: [
            { id: 'pk-5', label: '5', tone: 'success' },
            { id: 'pk-6', label: '6', tone: 'success' },
          ],
        },
        {
          id: 'py-l1',
          x: 404,
          y: 192,
          cellW: 54,
          cellH: 40,
          keys: [
            { id: 'pk-12', label: '12', tone: 'success' },
            { id: 'pk-20', label: '20', tone: 'success' },
          ],
        },
      ],
      edges: [
        { id: 'pye0', fromNode: 'py-r', portIndex: 0, toNode: 'py-l0', state: 'active', arrow: true },
        { id: 'pye1', fromNode: 'py-r', portIndex: 1, toNode: 'py-l1', state: 'active', arrow: true },
      ],
      baselineY: { y: 234, x1: 62, x2: 498, label: 'Mọi lá cùng độ sâu h = 1' },
    },
  },
  {
    lines: [
      'for k in [30, 17]:',
      '    tree.insert(k)',
      'print("root:", tree.root.keys)',
      'print("traverse:", tree.traverse())',
    ],
    stdout: ['root: [10, 20]', 'traverse: [5, 6, 10, 12, 17, 20, 30]'],
    cmdBadge: 'insert(30, 17) → _split() & traverse()',
    meta: 'M = 3 · 7 khóa · h = 1',
    note: '<strong>Chèn 30 &amp; 17:</strong> lá <code>[12, 20, 30]</code> tràn → <code>_split()</code> trả <code>(20, [30])</code> lên gốc thành <code>[10 | 20]</code>; gọi <code>traverse()</code> trả đúng danh sách tăng dần.',
    scene: {
      viewBox: [0, 0, 560, 270],
      nodes: [
        {
          id: 'py-r',
          x: 280,
          y: 58,
          cellW: 60,
          cellH: 42,
          state: 'active',
          tag: 'root.keys = [10, 20]',
          tagTone: 'cobalt',
          keys: [
            { id: 'pk-10', label: '10' },
            { id: 'pk-20', label: '20', tone: 'active' },
          ],
        },
        {
          id: 'py-l0',
          x: 102,
          y: 192,
          cellW: 52,
          cellH: 40,
          keys: [
            { id: 'pk-5', label: '5' },
            { id: 'pk-6', label: '6' },
          ],
        },
        {
          id: 'py-l1',
          x: 280,
          y: 192,
          cellW: 52,
          cellH: 40,
          state: 'success',
          keys: [
            { id: 'pk-12', label: '12' },
            { id: 'pk-17', label: '17', tone: 'success' },
          ],
        },
        {
          id: 'py-l2',
          x: 458,
          y: 192,
          cellW: 52,
          cellH: 40,
          state: 'success',
          keys: [{ id: 'pk-30', label: '30', tone: 'success' }],
        },
      ],
      edges: [
        { id: 'pye0', fromNode: 'py-r', portIndex: 0, toNode: 'py-l0' },
        { id: 'pye1', fromNode: 'py-r', portIndex: 1, toNode: 'py-l1', state: 'active', arrow: true },
        { id: 'pye2', fromNode: 'py-r', portIndex: 2, toNode: 'py-l2', state: 'active', arrow: true },
      ],
      baselineY: { y: 234, x1: 42, x2: 518, label: 'Khớp đúng cây B-tree ở Trang bìa!' },
    },
  },
  {
    lines: [
      'res = tree.search(17)',
      'print("search(17) ->", res[0].keys, "idx =", res[1])',
      'print("search(16) ->", tree.search(16))',
    ],
    stdout: ['search(17) -> [12, 17] idx = 1', 'search(16) -> None'],
    cmdBadge: 'search(17) → (node, 1) · search(16) → None',
    meta: 'M = 3 · 7 khóa · 2 mức duyệt',
    note: '<strong>Tìm kiếm với <code>bisect_left</code>:</strong> <code>17</code> rẽ nhánh <code>i = 1</code> xuống <code>[12 | 17]</code> khớp chỉ số <code>1</code>; còn <code>16</code> không khớp ở lá nên trả <code>None</code>.',
    scene: {
      viewBox: [0, 0, 560, 270],
      nodes: [
        {
          id: 'py-r',
          x: 280,
          y: 58,
          cellW: 60,
          cellH: 42,
          state: 'active',
          tag: 'bisect_left(17) → i = 1',
          tagTone: 'cobalt',
          keys: [
            { id: 'pk-10', label: '10' },
            { id: 'pk-20', label: '20', tone: 'active' },
          ],
        },
        {
          id: 'py-l0',
          x: 102,
          y: 192,
          cellW: 52,
          cellH: 40,
          state: 'muted',
          keys: [
            { id: 'pk-5', label: '5', tone: 'muted' },
            { id: 'pk-6', label: '6', tone: 'muted' },
          ],
        },
        {
          id: 'py-l1',
          x: 280,
          y: 192,
          cellW: 54,
          cellH: 42,
          state: 'success',
          tag: 'Trả (node, idx=1)',
          tagPos: 'bottom',
          tagTone: 'success',
          keys: [
            { id: 'pk-12', label: '12', sublabel: '0' },
            { id: 'pk-17', label: '17', sublabel: '1', tone: 'success' },
          ],
        },
        {
          id: 'py-l2',
          x: 458,
          y: 192,
          cellW: 52,
          cellH: 40,
          state: 'muted',
          keys: [{ id: 'pk-30', label: '30', tone: 'muted' }],
        },
      ],
      edges: [
        { id: 'pye0', fromNode: 'py-r', portIndex: 0, toNode: 'py-l0', state: 'muted' },
        { id: 'pye1', fromNode: 'py-r', portIndex: 1, toNode: 'py-l1', state: 'active', arrow: true, label: '10 < 17 < 20' },
        { id: 'pye2', fromNode: 'py-r', portIndex: 2, toNode: 'py-l2', state: 'muted' },
      ],
    },
  },
  {
    lines: [
      'ok = tree.delete(30)',
      'print("delete(30) ->", ok)',
      'print("root:", tree.root.keys)',
    ],
    stdout: ['delete(30) -> True', 'root: [10, 17]'],
    cmdBadge: 'delete(30) → _fix_underflow → _borrow_from_left',
    meta: 'M = 3 · 6 khóa · h = 1',
    note: '<strong>Xóa 30 kích hoạt <code>_fix_underflow → _borrow_from_left</code>:</strong> lá phải rỗng, anh em trái <code>[12, 17]</code> dư khóa → đẩy <code>17 ↑</code> gốc và kéo <code>20 ↓</code> lấp lá phải.',
    scene: {
      viewBox: [0, 0, 560, 270],
      nodes: [
        {
          id: 'py-r',
          x: 280,
          y: 58,
          cellW: 60,
          cellH: 42,
          state: 'success',
          tag: 'root.keys = [10, 17]',
          tagTone: 'success',
          keys: [
            { id: 'pk-10', label: '10' },
            { id: 'pk-17', label: '17', tone: 'success' },
          ],
        },
        {
          id: 'py-l0',
          x: 102,
          y: 192,
          cellW: 52,
          cellH: 40,
          keys: [
            { id: 'pk-5', label: '5' },
            { id: 'pk-6', label: '6' },
          ],
        },
        {
          id: 'py-l1',
          x: 280,
          y: 192,
          cellW: 52,
          cellH: 40,
          state: 'active',
          tag: 'Cho mượn 17',
          tagPos: 'bottom',
          tagTone: 'cobalt',
          keys: [{ id: 'pk-12', label: '12' }],
        },
        {
          id: 'py-l2',
          x: 458,
          y: 192,
          cellW: 52,
          cellH: 40,
          state: 'success',
          tag: 'Nhận 20 từ cha',
          tagPos: 'bottom',
          tagTone: 'success',
          keys: [{ id: 'pk-20', label: '20', tone: 'success' }],
        },
      ],
      edges: [
        { id: 'pye0', fromNode: 'py-r', portIndex: 0, toNode: 'py-l0' },
        { id: 'pye1', fromNode: 'py-r', portIndex: 1, toNode: 'py-l1', state: 'active' },
        { id: 'pye2', fromNode: 'py-r', portIndex: 2, toNode: 'py-l2', state: 'active', arrow: true },
      ],
      transfers: [
        { id: 'pytr-17', fromX: 304, fromY: 168, toX: 308, toY: 80, ctrlX: 256, ctrlY: 118, label: '17 ↑', tone: 'success' },
        { id: 'pytr-20', fromX: 334, fromY: 72, toX: 438, toY: 168, ctrlX: 422, ctrlY: 96, label: '20 ↓', tone: 'warn' },
      ],
    },
  },
];

interface PyDemoRuntime {
  timerId: number | null;
  autoTimerId: number | null;
  autoRunning: boolean;
  currentStep: number;
}

const pyDemoState = new WeakMap<HTMLElement, PyDemoRuntime>();

function stopPyDemoTimers(slideEl: HTMLElement): void {
  const rt = pyDemoState.get(slideEl);
  if (!rt) return;
  if (rt.timerId !== null) {
    window.clearTimeout(rt.timerId);
    rt.timerId = null;
  }
  if (rt.autoTimerId !== null) {
    window.clearTimeout(rt.autoTimerId);
    rt.autoTimerId = null;
  }
  rt.autoRunning = false;
  const autoBtn = slideEl.querySelector<HTMLButtonElement>('[data-role="py-autoplay"]');
  if (autoBtn) {
    autoBtn.textContent = '▶ Chạy tự động';
    autoBtn.classList.remove('inline-action-btn--primary');
  }
}

function renderPyEditorSnapshot(
  editorBody: HTMLElement,
  completedStep: number,
  activeLines?: string[],
  typingLineIdx?: number,
  typedCharCount?: number,
): void {
  const html: string[] = [];
  let ln = 1;

  for (let s = 0; s <= completedStep; s++) {
    for (const raw of PY_DEMO_BLOCKS[s].lines) {
      html.push(
        `<div class="code-line">` +
          `<span class="code-ln">${ln}</span>` +
          `<span class="code-txt">${highlightPythonLine(raw)}</span>` +
        `</div>`,
      );
      ln++;
    }
  }

  if (activeLines && typingLineIdx !== undefined && typedCharCount !== undefined) {
    for (let i = 0; i <= typingLineIdx && i < activeLines.length; i++) {
      const fullLine = activeLines[i];
      const isCurrent = i === typingLineIdx;
      const partial = isCurrent ? fullLine.slice(0, typedCharCount) : fullLine;
      const rendered = partial.length > 0 ? highlightPythonLine(partial) : '';
      html.push(
        `<div class="code-line is-hl${isCurrent ? ' is-typing-line' : ''}">` +
          `<span class="code-ln">${ln}</span>` +
          `<span class="code-txt">${rendered}${isCurrent ? '<span class="py-caret" aria-hidden="true"></span>' : ''}</span>` +
        `</div>`,
      );
      ln++;
    }
  } else {
    // Resting blinking cursor on the last line
    html.push(
      `<div class="code-line is-idle-cursor">` +
        `<span class="code-ln">${ln}</span>` +
        `<span class="code-txt"><span class="py-caret" aria-hidden="true"></span></span>` +
      `</div>`,
    );
  }

  editorBody.innerHTML = html.join('');
}

function renderPyTerminal(termBody: HTMLElement, upToStep: number, statusText: string, isRunning: boolean): void {
  const rows: string[] = [
    `<div class="term-cmd"><span class="term-prompt">$</span> python demo_btree.py <span class="term-state${isRunning ? ' is-running' : ''}">${statusText}</span></div>`,
  ];
  for (let s = 1; s <= upToStep; s++) {
    const isNewest = s === upToStep;
    for (const out of PY_DEMO_BLOCKS[s].stdout) {
      rows.push(
        `<div class="term-out${isNewest ? ' is-new-out' : ''}"><span class="term-arrow">›</span> ${out}</div>`,
      );
    }
  }
  termBody.innerHTML = rows.join('');
}

function playPyDemoStep(
  slideEl: HTMLElement,
  step: number,
  animateTyping: boolean,
  reducedMotion: boolean,
  onDone?: () => void,
): void {
  const rt = pyDemoState.get(slideEl);
  if (!rt) return;
  if (rt.timerId !== null) {
    window.clearTimeout(rt.timerId);
    rt.timerId = null;
  }
  rt.currentStep = step;

  const editorBody = slideEl.querySelector<HTMLElement>('[data-role="py-editor"]')!;
  const termBody = slideEl.querySelector<HTMLElement>('[data-role="py-term"]')!;
  const treeBox = slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
  const badge = slideEl.querySelector<HTMLElement>('[data-role="py-badge"]')!;
  const meta = slideEl.querySelector<HTMLElement>('[data-role="py-meta"]')!;
  const note = slideEl.querySelector<HTMLElement>('[data-role="py-note"]')!;
  const block = PY_DEMO_BLOCKS[step];

  const finishStep = () => {
    renderPyEditorSnapshot(editorBody, step);
    renderPyTerminal(termBody, step, step === 0 ? 'ready' : 'exit 0', false);
    badge.textContent = block.cmdBadge;
    meta.textContent = block.meta;
    note.innerHTML = block.note;
    renderTreeScene(treeBox, block.scene, { reducedMotion, durationMs: 480 });
    triggerStepPulse(badge, reducedMotion);
    onDone?.();
  };

  if (!animateTyping || reducedMotion) {
    finishStep();
    return;
  }

  // Show previous tree state while typing the new Python lines
  const prevIdx = Math.max(0, step - 1);
  if (step > 0) {
    renderTreeScene(treeBox, PY_DEMO_BLOCKS[prevIdx].scene, { reducedMotion: true });
  } else {
    renderTreeScene(treeBox, block.scene, { reducedMotion: true });
  }
  renderPyTerminal(termBody, prevIdx, 'typing…', true);
  badge.textContent = `Đang gõ nhịp ${step}/${PY_DEMO_BLOCKS.length - 1}…`;
  meta.textContent = PY_DEMO_BLOCKS[prevIdx].meta;
  note.innerHTML = block.note;

  const linesToType = block.lines;
  let lineIdx = 0;
  let charIdx = 0;

  const tick = () => {
    renderPyEditorSnapshot(editorBody, step - 1, linesToType, lineIdx, charIdx);
    const curLine = linesToType[lineIdx];
    if (charIdx < curLine.length) {
      const ch = curLine[charIdx];
      const colRatio = curLine.length > 1 ? charIdx / (curLine.length - 1) : 0.5;
      charIdx++;
      soundFx.playKeystroke(ch, colRatio);
      const isPunct = /[\[\](){}=:,.'"\+\-\*\/]/.test(ch);
      const base = ch === ' ' ? 32 : isPunct ? 36 : 27;
      const jitter = Math.floor(Math.random() * 12);
      rt.timerId = window.setTimeout(tick, base + jitter);
    } else if (lineIdx < linesToType.length - 1) {
      soundFx.playKeystroke('\n');
      lineIdx++;
      charIdx = 0;
      rt.timerId = window.setTimeout(tick, 155);
    } else {
      if (step > 0) {
        soundFx.playKeystroke('\n');
        soundFx.playPythonExecHum();
      }
      rt.timerId = window.setTimeout(() => {
        rt.timerId = null;
        if (step === 1) soundFx.playCascadeSplit(1);
        else if (step === 2) soundFx.playCascadeSplit(2);
        else if (step === 3) soundFx.playTerminalRun();
        else if (step === 4) soundFx.playBorrowRotate();
        finishStep();
      }, 175);
    }
  };

  tick();
}

const slide17PyDemo: SlideDef = {
  number: 17,
  title: 'Chạy thử B-tree bằng Python',
  chapter: '3. Cài đặt Python và trực quan hóa',
  theme: 'blue',
  stepCount: 4,
  leadIn: '“Bây giờ mình chạy trực tiếp lớp BTree(M=3) vừa cài đặt: chèn 7 khóa dựng lại đúng cây bìa, thử search(17)/search(16), rồi gọi delete(30) để thấy _fix_underflow tự mượn khóa.”',
  fullScript:
    'Để kiểm chứng toàn bộ mã Python vừa trình bày, ta chạy kịch bản demo_btree.py với M = 3. Nhịp 1: khởi tạo BTree(3) và chèn 10, 20, 5, 6, 12 — gốc tràn và tự tách thành [10] với hai lá [5, 6] và [12, 20]. Nhịp 2: chèn tiếp 30 và 17 — lá phải tách đẩy 20 lên gốc, thu được đúng cây bìa [10, 20] với ba lá [5, 6], [12, 17], [30]. Nhịp 3: gọi search(17) trả về nút [12, 17] tại chỉ số 1, còn search(16) trả None. Nhịp 4: gọi delete(30) làm lá phải rỗng, kích hoạt _fix_underflow mượn 17 từ anh em trái qua cha, cập nhật gốc thành [10, 17].',
  fullView: {
    summary: 'Mô phỏng gõ mã và chạy trực tiếp lớp BTree(M=3) bằng Python với 4 nhịp: insert + split gốc, tách lá, search(17)/search(16) và delete(30) kích hoạt Borrow.',
    sections: [
      {
        heading: 'Kịch bản thực thi demo_btree.py (M = 3)',
        bodyHtml:
          '<ol>' +
          '<li><code>insert([10, 20, 5, 6, 12])</code> → tách gốc thành <code>[10]</code> và 2 lá <code>[5, 6]</code>, <code>[12, 20]</code>.</li>' +
          '<li><code>insert([30, 17])</code> → tách lá phải đẩy <code>20</code> lên gốc thành <code>[10, 20]</code>; dựng lại đúng cây bìa.</li>' +
          '<li><code>search(17)</code> → <code>([12, 17], 1)</code>; <code>search(16)</code> → <code>None</code>.</li>' +
          '<li><code>delete(30)</code> → <code>_fix_underflow</code> mượn <code>17 ↑</code> cha, hạ <code>20 ↓</code> lá phải → <code>root = [10, 17]</code>.</li>' +
          '</ol>',
      },
    ],
  },
  mount(ctx) {
    pyDemoState.set(ctx.slideEl, {
      timerId: null,
      autoTimerId: null,
      autoRunning: false,
      currentStep: 0,
    });

    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header slide-header--split">
          <div>
            <h1 class="slide-title">Chạy thử <span>B-tree</span> bằng <span>Python</span></h1>
          </div>
          <div class="btn-row">
            <button type="button" class="inline-action-btn" data-role="py-replay">↺ Gõ lại nhịp</button>
            <button type="button" class="inline-action-btn" data-role="py-autoplay">▶ Chạy tự động</button>
          </div>
        </header>

        <div class="s17py-grid">
          <div class="s17py-left">
            <div class="code-window s17py-editor">
              <div class="code-window__bar">
                <span class="cw-dots"><i></i><i></i><i></i></span>
                <span class="cw-title">demo_btree.py · Python 3.12</span>
                <span class="s17py-live-pill">LIVE</span>
              </div>
              <div class="code-window__body s17py-editor-body" data-role="py-editor"></div>
            </div>

            <div class="s17py-terminal">
              <div class="s17py-term-head">TERMINAL · STDOUT</div>
              <div class="s17py-term-body" data-role="py-term"></div>
            </div>
          </div>

          <div class="s17py-right">
            <div class="s17py-status-strip">
              <span class="s17py-cmd-badge" data-role="py-badge">Sẵn sàng chạy demo_btree.py</span>
              <span class="s17py-meta-pill" data-role="py-meta">M = 3 · 0 khóa · h = 0</span>
            </div>
            <div class="s17py-tree" data-role="tree"></div>
            <div class="canva-card note-strip s17py-note" data-role="py-note"></div>
          </div>
        </div>
      </div>
    `;

    const replayBtn = ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="py-replay"]')!;
    const autoBtn = ctx.slideEl.querySelector<HTMLButtonElement>('[data-role="py-autoplay"]')!;

    replayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rt = pyDemoState.get(ctx.slideEl);
      if (!rt) return;
      stopPyDemoTimers(ctx.slideEl);
      playPyDemoStep(ctx.slideEl, rt.currentStep, true, ctx.getReducedMotion());
    });

    autoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rt = pyDemoState.get(ctx.slideEl);
      if (!rt) return;
      if (rt.autoRunning) {
        stopPyDemoTimers(ctx.slideEl);
        return;
      }
      stopPyDemoTimers(ctx.slideEl);
      rt.autoRunning = true;
      autoBtn.textContent = '■ Dừng tự động';
      autoBtn.classList.add('inline-action-btn--primary');

      const runSeq = (s: number) => {
        if (!rt.autoRunning) return;
        playPyDemoStep(ctx.slideEl, s, true, ctx.getReducedMotion(), () => {
          if (!rt.autoRunning) return;
          if (s < PY_DEMO_BLOCKS.length - 1) {
            rt.autoTimerId = window.setTimeout(() => runSeq(s + 1), 1250);
          } else {
            stopPyDemoTimers(ctx.slideEl);
          }
        });
      };
      runSeq(1);
    });
  },
  renderStep(step, prev, ctx) {
    stopPyDemoTimers(ctx.slideEl);
    const prevStep = prev ?? -1;
    const shouldType = step > prevStep;
    playPyDemoStep(ctx.slideEl, step, shouldType, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    stopPyDemoTimers(slideEl);
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

export const PART3_SLIDES: SlideDef[] = [slide13, slide14, slide15, slide16, slide17PyDemo];
