// ============================================================================
// Slide 39 — 60fps Retina Canvas B-Tree Alphabet Video Engine
// Phase 1: Real B-Tree (M = 4) INSERT of Vietnamese alphabet letters with Splits
// Phase 2: Real B-Tree SEARCH retrieving letters -> flying parabolically to
//          assemble "CẢM ƠN ĐÃ LẮNG NGHE!" in Group 10 Light Blueprint style
// ============================================================================

import { soundFx } from '../soundEffects';

// Canonical Vietnamese alphabet ordering for our 15-letter B-tree
const ALPHABET_ORDER = ['A', 'Ă', 'B', 'C', 'Đ', 'E', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'Ơ', 'T'] as const;
const RANK = new Map<string, number>(ALPHABET_ORDER.map((ch, i) => [ch, i]));

// Insertion sequence chosen so splits happen dramatically and evenly across the tree
const INSERT_ORDER: string[] = [
  'G', 'C', 'N', 'A', 'L', 'E', 'M', 'Đ', 'H', 'Ơ', 'Ă', 'B', 'I', 'K', 'T',
];

interface TargetSlot {
  display: string; // Final character in "CẢM ƠN ĐÃ LẮNG NGHE"
  searchKey: string; // Base alphabet key stored in the B-tree
  wordGapBefore?: boolean;
}

const MESSAGE_SLOTS: TargetSlot[] = [
  { display: 'C', searchKey: 'C' },
  { display: 'Ả', searchKey: 'A' },
  { display: 'M', searchKey: 'M' },
  { display: 'Ơ', searchKey: 'Ơ', wordGapBefore: true },
  { display: 'N', searchKey: 'N' },
  { display: 'Đ', searchKey: 'Đ', wordGapBefore: true },
  { display: 'Ã', searchKey: 'A' },
  { display: 'L', searchKey: 'L', wordGapBefore: true },
  { display: 'Ắ', searchKey: 'Ă' },
  { display: 'N', searchKey: 'N' },
  { display: 'G', searchKey: 'G' },
  { display: 'N', searchKey: 'N', wordGapBefore: true },
  { display: 'G', searchKey: 'G' },
  { display: 'H', searchKey: 'H' },
  { display: 'E', searchKey: 'E' },
];

// --- Real B-Tree (Order M = 4, max 3 keys/node) ---
interface BNode {
  id: number;
  keys: string[];
  children: BNode[];
  leaf: boolean;
}

interface NodeSnap {
  id: number;
  keys: string[];
  children: NodeSnap[];
  leaf: boolean;
}

let nextNodeId = 1;

function cloneTree(n: BNode): NodeSnap {
  return {
    id: n.id,
    keys: n.keys.slice(),
    leaf: n.leaf,
    children: n.children.map(cloneTree),
  };
}

function cmpKey(a: string, b: string): number {
  return (RANK.get(a) ?? 99) - (RANK.get(b) ?? 99);
}

class AlphaBTree {
  root: BNode = { id: nextNodeId++, keys: [], children: [], leaf: true };

  insert(k: string): { didSplit: boolean; promotedKey: string | null } {
    let didSplit = false;
    let promotedKey: string | null = null;
    const r = this.root;
    if (r.keys.length === 3) {
      const s: BNode = { id: nextNodeId++, keys: [], children: [r], leaf: false };
      this.root = s;
      promotedKey = this.splitChild(s, 0);
      didSplit = true;
      const sub = this.insertNonFull(s, k);
      if (sub.didSplit) {
        didSplit = true;
        promotedKey = sub.promotedKey;
      }
    } else {
      const sub = this.insertNonFull(r, k);
      didSplit = sub.didSplit;
      promotedKey = sub.promotedKey;
    }
    return { didSplit, promotedKey };
  }

  private splitChild(parent: BNode, i: number): string {
    const full = parent.children[i];
    const right: BNode = {
      id: nextNodeId++,
      keys: [full.keys[2]],
      children: full.leaf ? [] : [full.children[2], full.children[3]],
      leaf: full.leaf,
    };
    const mid = full.keys[1];
    full.keys = [full.keys[0]];
    if (!full.leaf) {
      full.children = [full.children[0], full.children[1]];
    }
    parent.children.splice(i + 1, 0, right);
    parent.keys.splice(i, 0, mid);
    return mid;
  }

  private insertNonFull(node: BNode, k: string): { didSplit: boolean; promotedKey: string | null } {
    let i = node.keys.length - 1;
    if (node.leaf) {
      while (i >= 0 && cmpKey(k, node.keys[i]) < 0) i--;
      node.keys.splice(i + 1, 0, k);
      return { didSplit: false, promotedKey: null };
    }
    while (i >= 0 && cmpKey(k, node.keys[i]) < 0) i--;
    i++;
    let didSplit = false;
    let promotedKey: string | null = null;
    if (node.children[i].keys.length === 3) {
      promotedKey = this.splitChild(node, i);
      didSplit = true;
      if (cmpKey(k, node.keys[i]) > 0) i++;
    }
    const sub = this.insertNonFull(node.children[i], k);
    return {
      didSplit: didSplit || sub.didSplit,
      promotedKey: sub.promotedKey ?? promotedKey,
    };
  }

  /** Returns the real search path of node IDs and target key index */
  searchPath(k: string): { nodeIds: number[]; foundNodeId: number; keyIndex: number } {
    const nodeIds: number[] = [];
    let cur: BNode | undefined = this.root;
    while (cur) {
      nodeIds.push(cur.id);
      let i = 0;
      while (i < cur.keys.length && cmpKey(k, cur.keys[i]) > 0) i++;
      if (i < cur.keys.length && cur.keys[i] === k) {
        return { nodeIds, foundNodeId: cur.id, keyIndex: i };
      }
      if (cur.leaf) break;
      cur = cur.children[i];
    }
    return { nodeIds, foundNodeId: this.root.id, keyIndex: 0 };
  }
}

// --- Precomputed deterministic video timeline ---
interface InsertEvent {
  key: string;
  didSplit: boolean;
  promotedKey: string | null;
  snapshot: NodeSnap;
  startMs: number;
  durMs: number;
}

interface SearchEvent {
  slotIdx: number;
  slot: TargetSlot;
  path: { nodeIds: number[]; foundNodeId: number; keyIndex: number };
  startMs: number;
  probeDurMs: number;
  flyDurMs: number;
}

interface TimelineData {
  inserts: InsertEvent[];
  finalTree: NodeSnap;
  searches: SearchEvent[];
  insertEndMs: number;
  searchStartMs: number;
  finaleStartMs: number;
  totalDurationMs: number;
}

function buildTimeline(): TimelineData {
  nextNodeId = 1;
  const tree = new AlphaBTree();
  const inserts: InsertEvent[] = [];
  let t = 280;

  for (const key of INSERT_ORDER) {
    const res = tree.insert(key);
    const durMs = res.didSplit ? 340 : 190;
    inserts.push({
      key,
      didSplit: res.didSplit,
      promotedKey: res.promotedKey,
      snapshot: cloneTree(tree.root),
      startMs: t,
      durMs,
    });
    t += durMs;
  }

  const finalTree = cloneTree(tree.root);
  const insertEndMs = t;
  const searchStartMs = insertEndMs + 520;

  const searches: SearchEvent[] = [];
  let st = searchStartMs;
  MESSAGE_SLOTS.forEach((slot, slotIdx) => {
    const path = tree.searchPath(slot.searchKey);
    const probeDurMs = path.nodeIds.length > 1 ? 260 : 180;
    const flyDurMs = 340;
    searches.push({
      slotIdx,
      slot,
      path,
      startMs: st,
      probeDurMs,
      flyDurMs,
    });
    st += probeDurMs + (slot.wordGapBefore ? 200 : 145);
  });

  const finaleStartMs = st + 360;
  const totalDurationMs = finaleStartMs + 2200;

  return {
    inserts,
    finalTree,
    searches,
    insertEndMs,
    searchStartMs,
    finaleStartMs,
    totalDurationMs,
  };
}

// --- Tree Geometry Layout (Canvas logical space: 1080 x 520) ---
const W = 1080;
const H = 520;
const CELL_W = 42;
const CELL_H = 40;

interface LaidNode {
  id: number;
  keys: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  children: LaidNode[];
  keyPos: { key: string; cx: number; cy: number }[];
}

function layoutTree(root: NodeSnap): Map<number, LaidNode> {
  const map = new Map<number, LaidNode>();
  // Count leaves per subtree to assign clean horizontal spans
  const measureWidth = (n: NodeSnap): number => {
    const ownW = Math.max(n.keys.length, 1) * CELL_W + 20;
    if (n.children.length === 0) return ownW;
    const childSum = n.children.reduce((acc, c) => acc + measureWidth(c), 0) + (n.children.length - 1) * 18;
    return Math.max(ownW, childSum);
  };

  const maxDepth = (n: NodeSnap): number =>
    n.children.length === 0 ? 0 : 1 + Math.max(...n.children.map(maxDepth));

  const depthCount = maxDepth(root);
  const topY = depthCount === 0 ? 350 : depthCount === 1 ? 290 : 252;
  const levelGap = depthCount <= 1 ? 128 : 96;

  const place = (n: NodeSnap, xMin: number, xMax: number, depth: number): LaidNode => {
    const cx = (xMin + xMax) / 2;
    const cy = topY + depth * levelGap;
    const w = Math.max(n.keys.length, 1) * CELL_W;
    const left = cx - w / 2;
    const keyPos = n.keys.map((k, idx) => ({
      key: k,
      cx: left + idx * CELL_W + CELL_W / 2,
      cy,
    }));

    const laidChildren: LaidNode[] = [];
    if (n.children.length > 0) {
      const widths = n.children.map(measureWidth);
      const gap = 18;
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (n.children.length - 1);
      const scale = Math.min(1, (W - 76) / Math.max(totalW, 1));
      let cursor = cx - (totalW * scale) / 2;
      n.children.forEach((child, idx) => {
        const span = widths[idx] * scale;
        laidChildren.push(place(child, cursor, cursor + span, depth + 1));
        cursor += span + gap * scale;
      });
    }

    const laid: LaidNode = {
      id: n.id,
      keys: n.keys,
      x: cx,
      y: cy,
      w,
      h: CELL_H,
      depth,
      children: laidChildren,
      keyPos,
    };
    map.set(n.id, laid);
    return laid;
  };

  place(root, 40, W - 40, 0);
  return map;
}

// Compute exact target coordinates for "CẢM ƠN ĐÃ LẮNG NGHE!" along the top banner
function computeBannerSlots(): { x: number; y: number; w: number; h: number }[] {
  const slotW = 50;
  const slotH = 60;
  const gap = 7;
  const wordExtra = 18;
  let totalW = 0;
  MESSAGE_SLOTS.forEach((s, idx) => {
    if (idx > 0) totalW += gap + (s.wordGapBefore ? wordExtra : 0);
    totalW += slotW;
  });
  // Reserve room for "!" at right
  const bangReserve = 30;
  let x = (W - (totalW + bangReserve)) / 2;
  const y = 94;
  return MESSAGE_SLOTS.map((s, idx) => {
    if (idx > 0) x += gap + (s.wordGapBefore ? wordExtra : 0);
    const out = { x: x + slotW / 2, y, w: slotW, h: slotH };
    x += slotW;
    return out;
  });
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const u = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

interface ConfettiDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
}

export interface ThankYouController {
  playFrom: (ms?: number) => void;
  togglePause: () => boolean;
  jumpToPhase: (phase: 'insert' | 'search') => void;
  showStaticEnd: () => void;
  destroy: () => void;
}

export function mountThankYouCanvas(
  canvas: HTMLCanvasElement,
  ui: {
    logEl: HTMLElement;
    phaseBadgeEl: HTMLElement;
    progEl: HTMLElement;
    timeEl: HTMLElement;
    toggleBtn: HTMLButtonElement;
  },
  getReducedMotion: () => boolean,
): ThankYouController {
  const timeline = buildTimeline();
  const bannerSlots = computeBannerSlots();
  const ctx = canvas.getContext('2d')!;

  let rafId: number | null = null;
  let elapsedMs = 0;
  let lastTs = 0;
  let paused = false;
  let lastSoundInsert = -1;
  let lastSoundSearch = -1;
  let playedFinaleSound = false;
  let confetti: ConfettiDot[] = [];

  const spawnConfetti = () => {
    const palette = ['#004AAD', '#2563EB', '#16A34A', '#F59E0B', '#0EA5E9'];
    confetti = Array.from({ length: 48 }, () => ({
      x: W * 0.12 + Math.random() * W * 0.76,
      y: 36 + Math.random() * 70,
      vx: (Math.random() - 0.5) * 3.4,
      vy: -2.2 - Math.random() * 2.6,
      size: 5 + Math.random() * 4,
      color: palette[Math.floor(Math.random() * palette.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.16,
    }));
  };

  const ensureDpi = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawFrame = (ms: number) => {
    ensureDpi();
    ctx.clearRect(0, 0, W, H);

    // Subtle light architectural grid inside white stage
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0, 74, 173, 0.055)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= W; gx += 36) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy <= H; gy += 36) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // Determine phase & active tree snapshot
    const inInsert = ms < timeline.searchStartMs;
    const inFinale = ms >= timeline.finaleStartMs;

    let activeTree: NodeSnap = timeline.finalTree;
    let activeInsert: InsertEvent | null = null;
    if (inInsert) {
      let curIdx = -1;
      for (let i = 0; i < timeline.inserts.length; i++) {
        if (ms >= timeline.inserts[i].startMs) curIdx = i;
      }
      if (curIdx >= 0) {
        activeInsert = timeline.inserts[curIdx];
        activeTree = activeInsert.snapshot;
        if (curIdx > lastSoundInsert && !paused) {
          lastSoundInsert = curIdx;
          if (activeInsert.didSplit) soundFx.playBStarSplit2to3();
          else soundFx.playStepTick(curIdx + 1, INSERT_ORDER.length, 'ch2');
        }
      } else {
        activeTree = { id: 0, keys: [], children: [], leaf: true };
      }
    }

    const laidMap = layoutTree(activeTree);
    const rootLaid = laidMap.get(activeTree.id);

    // Track active search & revealed slots
    let activeSearch: SearchEvent | null = null;
    const hitKeysCount = new Map<string, number>();

    if (!inInsert) {
      for (let i = 0; i < timeline.searches.length; i++) {
        const ev = timeline.searches[i];
        const hitTime = ev.startMs + ev.probeDurMs;
        if (ms >= ev.startMs && ms < hitTime + ev.flyDurMs) {
          activeSearch = ev;
        }
        if (ms >= hitTime) {
          hitKeysCount.set(ev.slot.searchKey, (hitKeysCount.get(ev.slot.searchKey) ?? 0) + 1);
          if (i > lastSoundSearch && !paused) {
            lastSoundSearch = i;
            soundFx.playStepTick(i + 1, MESSAGE_SLOTS.length, 'ch5');
          }
        }
      }
    }

    if (inFinale && !playedFinaleSound && !paused) {
      playedFinaleSound = true;
      soundFx.playSparkleChime();
      spawnConfetti();
    }

    // ---- 1. DRAW TOP MESSAGE BANNER SLOTS ----
    ctx.save();
    roundRect(ctx, 28, 22, W - 56, 152, 12);
    ctx.fillStyle = inFinale ? '#EFF6FF' : '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = inFinale ? '#004AAD' : '#CBD5E1';
    ctx.lineWidth = inFinale ? 2.2 : 1.4;
    ctx.stroke();

    // Small section kicker above letter slots
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inInsert ? '#1D4ED8' : inFinale ? '#15803D' : '#004AAD';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bannerLabel = inInsert
      ? 'PHA 1 · INSERT 15 CHỮ CÁI VÀO CÂY B-TREE BẢNG CHỮ CÁI (M = 4)'
      : inFinale
        ? '✓ HOÀN TẤT · 15 PHÉP INSERT + 15 PHÉP SEARCH B-TREE TRẢ VỀ LỜI KẾT'
        : 'PHA 2 · SEARCH(CHỮ CÁI) TRÊN B-TREE BẢNG CHỮ CÁI ĐỂ GHÉP LỜI CẢM ƠN';
    ctx.fillText(bannerLabel, W / 2, 43);

    // Draw each target letter slot
    MESSAGE_SLOTS.forEach((slot, idx) => {
      const box = bannerSlots[idx];
      const ev = timeline.searches[idx];
      const arriveMs = ev.startMs + ev.probeDurMs + ev.flyDurMs;
      const landed = ms >= arriveMs;
      const settleT = landed ? Math.min(1, (ms - arriveMs) / 280) : 0;
      const scale = landed ? 1 + (1 - easeOutBack(settleT)) * 0.14 : 1;

      ctx.save();
      ctx.translate(box.x, box.y);
      ctx.scale(scale, scale);

      roundRect(ctx, -box.w / 2, -box.h / 2, box.w, box.h, 8);
      if (landed) {
        ctx.fillStyle = inFinale ? '#004AAD' : '#1D4ED8';
        ctx.fill();
        ctx.strokeStyle = '#0B1B59';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.font = '800 30px "Be Vietnam Pro", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slot.display, 0, -2);

        // tiny base key tag
        ctx.font = '700 9px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#BFDBFE';
        ctx.fillText(slot.searchKey, 0, 21);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#CBD5E1';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', 0, 0);
      }
      ctx.restore();
    });

    // Draw exclamation mark "!" in finale
    if (inFinale) {
      const bangT = easeOutBack(Math.min(1, (ms - timeline.finaleStartMs) / 360));
      const lastBox = bannerSlots[bannerSlots.length - 1];
      ctx.save();
      ctx.translate(lastBox.x + 44, lastBox.y - 2);
      ctx.scale(bangT, bangT);
      ctx.font = '900 40px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#F59E0B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 0);
      ctx.restore();

      // Subtitle inside banner
      const subOp = easeOutCubic(Math.min(1, (ms - timeline.finaleStartMs - 140) / 400));
      ctx.save();
      ctx.globalAlpha = subOp;
      ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#1E3A8A';
      ctx.textAlign = 'center';
      ctx.fillText('NHÓM 10 · CẤU TRÚC DỮ LIỆU & GIẢI THUẬT · MỜI THẦY CÔ & CÁC BẠN ĐẶT CÂU HỎI (Q&A)', W / 2, 152);
      ctx.restore();
    } else {
      ctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#64748B';
      ctx.textAlign = 'center';
      ctx.fillText(
        inInsert
          ? 'Mỗi khi nút đầy 3 chữ cái, B-tree tự động Split đẩy chữ cái giữa lên gốc...'
          : 'Mỗi chữ cái được tìm đúng theo thứ tự bảng chữ cái (A < Ă < B < C < ... < T) rồi bay lên ghép lời kết.',
        W / 2,
        152,
      );
    }
    ctx.restore();

    // ---- 2. DRAW B-TREE EDGES ----
    const drawEdges = (n: LaidNode) => {
      const kCount = Math.max(n.keys.length, 1);
      n.children.forEach((child, ci) => {
        const portX = n.x - n.w / 2 + (ci / kCount) * n.w;
        const portY = n.y + n.h / 2;
        const targetX = child.x;
        const targetY = child.y - child.h / 2;

        const isActiveEdge =
          activeSearch !== null &&
          activeSearch.path.nodeIds.includes(n.id) &&
          activeSearch.path.nodeIds.includes(child.id);

        ctx.beginPath();
        ctx.moveTo(portX, portY);
        const midY = (portY + targetY) / 2;
        ctx.bezierCurveTo(portX, midY, targetX, midY, targetX, targetY);
        ctx.strokeStyle = isActiveEdge ? '#2563EB' : '#94A3B8';
        ctx.lineWidth = isActiveEdge ? 3.2 : 1.9;
        ctx.stroke();

        drawEdges(child);
      });
    };
    if (rootLaid && rootLaid.keys.length > 0) {
      drawEdges(rootLaid);
    }

    // ---- 3. DRAW B-TREE NODES (Group 10 Clean Blueprint Card Style) ----
    const drawNodes = (n: LaidNode) => {
      const left = n.x - n.w / 2;
      const top = n.y - n.h / 2;

      // Crisp offset shadow matching deck's canva-card aesthetic
      roundRect(ctx, left + 3, top + 4, n.w, n.h, 6);
      ctx.fillStyle = 'rgba(0, 74, 173, 0.14)';
      ctx.fill();

      // Node container
      roundRect(ctx, left, top, n.w, n.h, 6);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = n.depth === 0 ? '#004AAD' : '#2563EB';
      ctx.lineWidth = n.depth === 0 ? 2.4 : 2;
      ctx.stroke();

      // Individual key cells
      n.keyPos.forEach((kp, idx) => {
        const cxLeft = left + idx * CELL_W;
        const isJustInserted = inInsert && activeInsert !== null && activeInsert.key === kp.key;
        const isSplitPromoted = inInsert && activeInsert !== null && activeInsert.didSplit && activeInsert.promotedKey === kp.key;
        const isSearchHit =
          activeSearch !== null &&
          activeSearch.path.foundNodeId === n.id &&
          activeSearch.path.keyIndex === idx &&
          ms >= activeSearch.startMs + activeSearch.probeDurMs * 0.72;
        const wasUsed = (hitKeysCount.get(kp.key) ?? 0) > 0;

        if (isSearchHit || isSplitPromoted) {
          roundRect(ctx, cxLeft + 2, top + 2, CELL_W - 4, n.h - 4, 4);
          ctx.fillStyle = '#FEF08A';
          ctx.fill();
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else if (isJustInserted) {
          roundRect(ctx, cxLeft + 2, top + 2, CELL_W - 4, n.h - 4, 4);
          ctx.fillStyle = '#BBF7D0';
          ctx.fill();
          ctx.strokeStyle = '#16A34A';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else if (wasUsed) {
          roundRect(ctx, cxLeft + 2, top + 2, CELL_W - 4, n.h - 4, 4);
          ctx.fillStyle = '#DBEAFE';
          ctx.fill();
        }

        if (idx > 0) {
          ctx.beginPath();
          ctx.moveTo(cxLeft, top + 4);
          ctx.lineTo(cxLeft, top + n.h - 4);
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.font = '800 17px "Be Vietnam Pro", sans-serif';
        ctx.fillStyle = isSearchHit || isSplitPromoted ? '#92400E' : isJustInserted ? '#14532D' : '#0F1D3A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(kp.key, kp.cx, kp.cy + 1);
      });

      // Tiny role badge on Root
      if (n.depth === 0) {
        ctx.font = '800 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#004AAD';
        ctx.textAlign = 'center';
        ctx.fillText('ROOT · B-TREE BẢNG CHỮ CÁI (M = 4)', n.x, top - 12);
      }

      n.children.forEach(drawNodes);
    };

    if (rootLaid && rootLaid.keys.length > 0) {
      drawNodes(rootLaid);
    }

    // ---- 4. SPLIT CALLOUT BADGE IN PHASE 1 ----
    if (inInsert && activeInsert && activeInsert.didSplit) {
      const splitProgress = Math.min(1, (ms - activeInsert.startMs) / activeInsert.durMs);
      ctx.save();
      ctx.globalAlpha = 1 - Math.max(0, splitProgress - 0.65) / 0.35;
      roundRect(ctx, W / 2 - 126, 192, 252, 28, 6);
      ctx.fillStyle = '#FEF3C7';
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = '800 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#92400E';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`SPLIT! Đẩy khóa '${activeInsert.promotedKey}' lên trên`, W / 2, 206);
      ctx.restore();
    }

    // ---- 5. SEARCH PROBE BEAD + FLYING PARABOLIC LETTERS (PHASE 2) ----
    if (!inInsert) {
      for (const ev of timeline.searches) {
        const hitTime = ev.startMs + ev.probeDurMs;
        const arriveTime = hitTime + ev.flyDurMs;

        // 5a. Probe bead gliding down the B-tree path
        if (ms >= ev.startMs && ms < hitTime) {
          const p = easeOutCubic((ms - ev.startMs) / ev.probeDurMs);
          const pts: { x: number; y: number }[] = [];
          ev.path.nodeIds.forEach((nid, idx) => {
            const ln = laidMap.get(nid);
            if (!ln) return;
            if (idx === ev.path.nodeIds.length - 1 && ln.keyPos[ev.path.keyIndex]) {
              pts.push({ x: ln.keyPos[ev.path.keyIndex].cx, y: ln.keyPos[ev.path.keyIndex].cy });
            } else {
              pts.push({ x: ln.x, y: ln.y });
            }
          });
          if (pts.length === 1) {
            pts.unshift({ x: pts[0].x, y: pts[0].y - 44 });
          }
          const segCount = Math.max(1, pts.length - 1);
          const scaled = p * segCount;
          const si = Math.min(segCount - 1, Math.floor(scaled));
          const lt = scaled - si;
          const bx = pts[si].x + (pts[si + 1].x - pts[si].x) * lt;
          const by = pts[si].y + (pts[si + 1].y - pts[si].y) * lt;

          // Comet halo
          ctx.beginPath();
          ctx.arc(bx, by, 13, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(bx, by, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#004AAD';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }

        // 5b. Ripple ring + Letter physically flying along parabolic curve from B-tree key to Banner Slot!
        if (ms >= hitTime && ms < arriveTime) {
          const fp = (ms - hitTime) / ev.flyDurMs;
          const e = easeOutCubic(fp);
          const srcNode = laidMap.get(ev.path.foundNodeId);
          const srcKey = srcNode?.keyPos[ev.path.keyIndex];
          const dst = bannerSlots[ev.slotIdx];

          if (srcKey && dst) {
            // Expanding ripple at source cell
            if (fp < 0.65) {
              const rp = fp / 0.65;
              ctx.beginPath();
              ctx.arc(srcKey.cx, srcKey.cy, 10 + rp * 26, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(245, 158, 11, ${1 - rp})`;
              ctx.lineWidth = 2.6;
              ctx.stroke();
            }

            // Quadratic Bezier flight arc
            const ctrlX = (srcKey.cx + dst.x) / 2 + (srcKey.cx < dst.x ? -45 : 45);
            const ctrlY = Math.min(srcKey.cy, dst.y) - 55;
            const u = 1 - e;
            const fx = u * u * srcKey.cx + 2 * u * e * ctrlX + e * e * dst.x;
            const fy = u * u * srcKey.cy + 2 * u * e * ctrlY + e * e * dst.y;

            // Subtle luminous flight trail
            ctx.beginPath();
            ctx.moveTo(srcKey.cx, srcKey.cy);
            ctx.quadraticCurveTo(ctrlX, ctrlY, fx, fy);
            ctx.strokeStyle = `rgba(29, 78, 216, ${0.42 * (1 - fp * 0.5)})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Flying glowing letter tile
            const tileScale = 0.72 + e * 0.36;
            ctx.save();
            ctx.translate(fx, fy);
            ctx.scale(tileScale, tileScale);
            roundRect(ctx, -22, -25, 44, 50, 8);
            ctx.fillStyle = '#004AAD';
            ctx.fill();
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 2.2;
            ctx.stroke();

            ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
            ctx.fillStyle = '#FFFFFF';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(fp > 0.55 ? ev.slot.display : ev.slot.searchKey, 0, 1);
            ctx.restore();
          }
        }
      }
    }

    // ---- 6. SUBTLE GROUP-10 CONFETTI IN FINALE ----
    if (inFinale && confetti.length > 0) {
      for (const c of confetti) {
        if (!paused) {
          c.x += c.vx;
          c.y += c.vy;
          c.vy += 0.08;
          c.rot += c.vrot;
        }
        if (c.y < H + 20) {
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.fillStyle = c.color;
          ctx.globalAlpha = Math.max(0, 1 - c.y / (H + 20));
          ctx.fillRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
          ctx.restore();
        }
      }
    }

    // ---- 7. UPDATE PLAYER HUD ----
    const pct = Math.min(100, (ms / timeline.finaleStartMs) * 100);
    ui.progEl.style.width = `${pct.toFixed(1)}%`;

    if (inInsert) {
      ui.phaseBadgeEl.textContent = 'PHA 1 · INSERT';
      ui.phaseBadgeEl.className = 'ty2-phase is-insert';
      const idx = timeline.inserts.filter((e) => ms >= e.startMs).length;
      ui.timeEl.textContent = `Insert ${String(idx).padStart(2, '0')}/15`;
      ui.logEl.textContent = activeInsert
        ? activeInsert.didSplit
          ? `insert('${activeInsert.key}') → SPLIT! Đẩy '${activeInsert.promotedKey}' lên cha`
          : `insert('${activeInsert.key}') → chèn theo thứ tự bảng chữ cái`
        : 'Khởi tạo B-tree bảng chữ cái rỗng (M = 4)...';
    } else if (inFinale) {
      ui.phaseBadgeEl.textContent = 'HOÀN TẤT ✓';
      ui.phaseBadgeEl.className = 'ty2-phase is-done';
      ui.timeEl.textContent = '15 / 15 chữ cái';
      ui.logEl.textContent = 'BTree.insert(15) + BTree.search(15) → "CẢM ƠN ĐÃ LẮNG NGHE!"';
    } else {
      ui.phaseBadgeEl.textContent = 'PHA 2 · SEARCH';
      ui.phaseBadgeEl.className = 'ty2-phase is-search';
      const foundCount = timeline.searches.filter((e) => ms >= e.startMs + e.probeDurMs).length;
      ui.timeEl.textContent = `Search ${String(foundCount).padStart(2, '0')}/15`;
      if (activeSearch) {
        const extra = activeSearch.slot.display !== activeSearch.slot.searchKey
          ? ` → '${activeSearch.slot.display}'`
          : '';
        ui.logEl.textContent = `search('${activeSearch.slot.searchKey}') → bước ${activeSearch.path.nodeIds.length} tầng${extra}`;
      }
    }
  };

  const loop = (ts: number) => {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(50, ts - lastTs);
    lastTs = ts;

    if (!paused) {
      elapsedMs += dt;
    }

    drawFrame(elapsedMs);

    if (elapsedMs < timeline.totalDurationMs && !paused) {
      rafId = requestAnimationFrame(loop);
    } else if (elapsedMs >= timeline.totalDurationMs) {
      rafId = null;
      ui.toggleBtn.textContent = '▶ Phát lại';
    }
  };

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const playFrom = (ms = 0) => {
    stop();
    if (getReducedMotion()) {
      showStaticEnd();
      return;
    }
    elapsedMs = ms;
    lastTs = 0;
    paused = false;
    lastSoundInsert = ms >= timeline.searchStartMs ? INSERT_ORDER.length : -1;
    lastSoundSearch = -1;
    playedFinaleSound = ms >= timeline.finaleStartMs;
    confetti = [];
    ui.toggleBtn.textContent = '⏸ Tạm dừng';
    rafId = requestAnimationFrame(loop);
  };

  const showStaticEnd = () => {
    stop();
    elapsedMs = timeline.finaleStartMs + 500;
    paused = true;
    playedFinaleSound = true;
    confetti = [];
    drawFrame(elapsedMs);
    ui.toggleBtn.textContent = '▶ Phát lại';
  };

  const togglePause = (): boolean => {
    if (elapsedMs >= timeline.totalDurationMs) {
      playFrom(0);
      return false;
    }
    paused = !paused;
    ui.toggleBtn.textContent = paused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
    if (!paused) {
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    } else {
      stop();
    }
    return paused;
  };

  const jumpToPhase = (phase: 'insert' | 'search') => {
    playFrom(phase === 'insert' ? 0 : timeline.searchStartMs);
  };

  return {
    playFrom,
    togglePause,
    jumpToPhase,
    showStaticEnd,
    destroy: stop,
  };
}
