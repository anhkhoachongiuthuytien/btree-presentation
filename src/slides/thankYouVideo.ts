// ============================================================================
// Slide 39 — 60fps Retina Canvas Full 29-Letter Vietnamese Alphabet B-Tree
// Key = numeric index (1..29), Value = Vietnamese letter ('A'..'Y')
// Phase 1: Real B-Tree (M = 5) INSERT of all 29 (key, value) pairs + live Splits
// Phase 2: Real B-Tree SEARCH(key) -> value with glowing laser path, particle
//          bursts & comet-tail parabolic flight -> "CẢM ƠN ĐÃ LẮNG NGHE!"
// ============================================================================

import { soundFx } from '../soundEffects';

export interface AlphaEntry {
  key: number; // 1..29
  val: string; // 'A'..'Y'
}

// Full 29-letter Vietnamese alphabet numbered 1..29 (key = number, value = letter)
const ALPHABET_ENTRIES: readonly AlphaEntry[] = [
  'A', 'Ă', 'Â', 'B', 'C', 'D', 'Đ', 'E', 'Ê', 'G',
  'H', 'I', 'K', 'L', 'M', 'N', 'O', 'Ô', 'Ơ', 'P',
  'Q', 'R', 'S', 'T', 'U', 'Ư', 'V', 'X', 'Y',
].map((val, idx) => ({ key: idx + 1, val }));

const VAL_TO_KEY = new Map<string, number>(ALPHABET_ENTRIES.map((e) => [e.val, e.key]));
const KEY_TO_VAL = new Map<number, string>(ALPHABET_ENTRIES.map((e) => [e.key, e.val]));

// Balanced insertion order of numeric keys (1..29) so the M=5 B-tree grows symmetrically
const INSERT_ORDER_VALS: string[] = [
  'M', 'G', 'T', 'C', 'I', 'O', 'X', 'A', 'Đ', 'H',
  'L', 'Ơ', 'R', 'U', 'Y', 'Ă', 'B', 'E', 'K', 'N',
  'P', 'S', 'V', 'Â', 'D', 'Ê', 'Ô', 'Q', 'Ư',
];
const INSERT_ORDER: AlphaEntry[] = INSERT_ORDER_VALS.map((val) => ({
  key: VAL_TO_KEY.get(val)!,
  val,
}));

interface TargetSlot {
  display: string;
  baseVal: string;
  searchKey: number;
  wordGapBefore?: boolean;
}

const RAW_SLOTS: Array<{ display: string; baseVal: string; wordGapBefore?: boolean }> = [
  { display: 'C', baseVal: 'C' },
  { display: 'Ả', baseVal: 'A' },
  { display: 'M', baseVal: 'M' },
  { display: 'Ơ', baseVal: 'Ơ', wordGapBefore: true },
  { display: 'N', baseVal: 'N' },
  { display: 'Đ', baseVal: 'Đ', wordGapBefore: true },
  { display: 'Ã', baseVal: 'A' },
  { display: 'L', baseVal: 'L', wordGapBefore: true },
  { display: 'Ắ', baseVal: 'Ă' },
  { display: 'N', baseVal: 'N' },
  { display: 'G', baseVal: 'G' },
  { display: 'N', baseVal: 'N', wordGapBefore: true },
  { display: 'G', baseVal: 'G' },
  { display: 'H', baseVal: 'H' },
  { display: 'E', baseVal: 'E' },
];

const MESSAGE_SLOTS: TargetSlot[] = RAW_SLOTS.map((s) => ({
  ...s,
  searchKey: VAL_TO_KEY.get(s.baseVal)!,
}));

function padKey(k: number): string {
  return String(k).padStart(2, '0');
}

// --- Real B-Tree (Order M = 5, max 4 entries/node; split when reaching 5) ---
interface BNode {
  id: number;
  entries: AlphaEntry[];
  children: BNode[];
  leaf: boolean;
}

interface NodeSnap {
  id: number;
  entries: AlphaEntry[];
  children: NodeSnap[];
  leaf: boolean;
}

let nextNodeId = 1;

function cloneTree(n: BNode): NodeSnap {
  return {
    id: n.id,
    entries: n.entries.map((e) => ({ ...e })),
    leaf: n.leaf,
    children: n.children.map(cloneTree),
  };
}

class KeyValBTreeM5 {
  root: BNode = { id: nextNodeId++, entries: [], children: [], leaf: true };

  insert(entry: AlphaEntry): { didSplit: boolean; promoted: AlphaEntry | null } {
    const res = this.insertRec(this.root, entry);
    if (res.overflow) {
      const newRoot: BNode = {
        id: nextNodeId++,
        entries: [res.overflow.mid],
        children: [this.root, res.overflow.right],
        leaf: false,
      };
      this.root = newRoot;
      return { didSplit: true, promoted: res.overflow.mid };
    }
    return { didSplit: res.didSplit, promoted: res.promoted };
  }

  private insertRec(
    node: BNode,
    entry: AlphaEntry,
  ): { didSplit: boolean; promoted: AlphaEntry | null; overflow?: { mid: AlphaEntry; right: BNode } } {
    let i = 0;
    while (i < node.entries.length && entry.key > node.entries[i].key) i++;

    if (node.leaf) {
      node.entries.splice(i, 0, entry);
      if (node.entries.length === 5) return this.splitNode(node);
      return { didSplit: false, promoted: null };
    }

    const childRes = this.insertRec(node.children[i], entry);
    if (childRes.overflow) {
      node.entries.splice(i, 0, childRes.overflow.mid);
      node.children.splice(i + 1, 0, childRes.overflow.right);
      if (node.entries.length === 5) return this.splitNode(node);
      return { didSplit: true, promoted: childRes.overflow.mid };
    }
    return { didSplit: childRes.didSplit, promoted: childRes.promoted };
  }

  private splitNode(node: BNode): { didSplit: boolean; promoted: AlphaEntry; overflow: { mid: AlphaEntry; right: BNode } } {
    const mid = node.entries[2];
    const right: BNode = {
      id: nextNodeId++,
      entries: node.entries.slice(3),
      children: node.leaf ? [] : node.children.slice(3),
      leaf: node.leaf,
    };
    node.entries = node.entries.slice(0, 2);
    if (!node.leaf) {
      node.children = node.children.slice(0, 3);
    }
    return { didSplit: true, promoted: mid, overflow: { mid, right } };
  }

  searchPath(key: number): { nodeIds: number[]; foundNodeId: number; keyIndex: number } {
    const nodeIds: number[] = [];
    let cur: BNode | undefined = this.root;
    while (cur) {
      nodeIds.push(cur.id);
      let i = 0;
      while (i < cur.entries.length && key > cur.entries[i].key) i++;
      if (i < cur.entries.length && cur.entries[i].key === key) {
        return { nodeIds, foundNodeId: cur.id, keyIndex: i };
      }
      if (cur.leaf) break;
      cur = cur.children[i];
    }
    return { nodeIds, foundNodeId: this.root.id, keyIndex: 0 };
  }
}

// --- Precomputed crisp & brisk video timeline (~5.9s to Grand Finale) ---
interface InsertEvent {
  entry: AlphaEntry;
  didSplit: boolean;
  promoted: AlphaEntry | null;
  snapshot: NodeSnap;
  insertedKeys: Set<number>;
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
  searchStartMs: number;
  finaleStartMs: number;
  totalDurationMs: number;
}

function buildTimeline(): TimelineData {
  nextNodeId = 1;
  const tree = new KeyValBTreeM5();
  const inserts: InsertEvent[] = [];
  const runningSet = new Set<number>();
  let t = 140;

  for (const entry of INSERT_ORDER) {
    const res = tree.insert(entry);
    runningSet.add(entry.key);
    const durMs = res.didSplit ? 205 : 96;
    inserts.push({
      entry,
      didSplit: res.didSplit,
      promoted: res.promoted,
      snapshot: cloneTree(tree.root),
      insertedKeys: new Set(runningSet),
      startMs: t,
      durMs,
    });
    t += durMs;
  }

  const finalTree = cloneTree(tree.root);
  const searchStartMs = t + 420;

  const searches: SearchEvent[] = [];
  let st = searchStartMs;
  MESSAGE_SLOTS.forEach((slot, slotIdx) => {
    const path = tree.searchPath(slot.searchKey);
    const probeDurMs = path.nodeIds.length >= 3 ? 235 : path.nodeIds.length === 2 ? 195 : 150;
    const flyDurMs = 300;
    searches.push({
      slotIdx,
      slot,
      path,
      startMs: st,
      probeDurMs,
      flyDurMs,
    });
    st += probeDurMs + (slot.wordGapBefore ? 170 : 125);
  });

  const finaleStartMs = st + 320;
  const totalDurationMs = finaleStartMs + 3200;

  return {
    inserts,
    finalTree,
    searches,
    searchStartMs,
    finaleStartMs,
    totalDurationMs,
  };
}

// --- Tree Geometry Layout (Canvas logical space: 1140 x 580) ---
const W = 1140;
const H = 580;
const CELL_H = 44;

interface LaidNode {
  id: number;
  entries: AlphaEntry[];
  x: number;
  y: number;
  w: number;
  h: number;
  cellW: number;
  depth: number;
  children: LaidNode[];
  entryPos: { entry: AlphaEntry; cx: number; cy: number }[];
}

function layoutTree(root: NodeSnap): Map<number, LaidNode> {
  const map = new Map<number, LaidNode>();

  const maxDepth = (n: NodeSnap): number =>
    n.children.length === 0 ? 0 : 1 + Math.max(...n.children.map(maxDepth));
  const depthCount = maxDepth(root);

  const leafEntryCount = (n: NodeSnap): number =>
    n.children.length === 0 ? Math.max(n.entries.length, 1) : n.children.reduce((a, c) => a + leafEntryCount(c), 0);
  const leafNodeCount = (n: NodeSnap): number =>
    n.children.length === 0 ? 1 : n.children.reduce((a, c) => a + leafNodeCount(c), 0);

  const totalLeafEntries = leafEntryCount(root);
  const numLeaves = leafNodeCount(root);
  const gap = numLeaves > 7 ? 9 : 15;
  const maxAvail = W - 54 - Math.max(0, numLeaves - 1) * gap;
  const cellW = Math.min(44, Math.max(32, Math.floor(maxAvail / Math.max(totalLeafEntries, 1))));

  const measureWidth = (n: NodeSnap): number => {
    const ownW = Math.max(n.entries.length, 1) * cellW + 4;
    if (n.children.length === 0) return ownW;
    const childSum = n.children.reduce((acc, c) => acc + measureWidth(c), 0) + (n.children.length - 1) * gap;
    return Math.max(ownW, childSum);
  };

  const topY = depthCount === 0 ? 350 : depthCount === 1 ? 286 : 232;
  const levelGap = depthCount <= 1 ? 132 : 114;

  const place = (n: NodeSnap, xMin: number, xMax: number, depth: number): LaidNode => {
    const cx = (xMin + xMax) / 2;
    const cy = topY + depth * levelGap;
    const w = Math.max(n.entries.length, 1) * cellW;
    const left = cx - w / 2;
    const entryPos = n.entries.map((entry, idx) => ({
      entry,
      cx: left + idx * cellW + cellW / 2,
      cy,
    }));

    const laidChildren: LaidNode[] = [];
    if (n.children.length > 0) {
      const widths = n.children.map(measureWidth);
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (n.children.length - 1);
      const scale = Math.min(1, (W - 48) / Math.max(totalW, 1));
      let cursor = cx - (totalW * scale) / 2;
      n.children.forEach((child, idx) => {
        const span = widths[idx] * scale;
        laidChildren.push(place(child, cursor, cursor + span, depth + 1));
        cursor += span + gap * scale;
      });
    }

    const laid: LaidNode = {
      id: n.id,
      entries: n.entries,
      x: cx,
      y: cy,
      w,
      h: CELL_H,
      cellW,
      depth,
      children: laidChildren,
      entryPos,
    };
    map.set(n.id, laid);
    return laid;
  };

  place(root, 24, W - 24, 0);
  return map;
}

function computeBannerSlots(): { x: number; y: number; w: number; h: number }[] {
  const slotW = 54;
  const slotH = 66;
  const gap = 7;
  const wordExtra = 20;
  let totalW = 0;
  MESSAGE_SLOTS.forEach((s, idx) => {
    if (idx > 0) totalW += gap + (s.wordGapBefore ? wordExtra : 0);
    totalW += slotW;
  });
  const bangReserve = 36;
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

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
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
  showStaticEnd: () => void;
  destroy: () => void;
}

export function mountThankYouCanvas(
  canvas: HTMLCanvasElement,
  ui: {
    logEl: HTMLElement;
    phaseBadgeEl: HTMLElement;
  },
  getReducedMotion: () => boolean,
): ThankYouController {
  const timeline = buildTimeline();
  const bannerSlots = computeBannerSlots();
  const ctx = canvas.getContext('2d')!;

  let rafId: number | null = null;
  let elapsedMs = 0;
  let lastTs = 0;
  let lastSoundInsert = -1;
  let lastSoundSearch = -1;
  let lastSparkInsert = -1;
  let lastSparkSearch = -1;
  let playedFinaleSound = false;
  let sparks: SparkParticle[] = [];
  let confetti: ConfettiDot[] = [];

  const emitSparks = (x: number, y: number, count: number, colors: string[]) => {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 1.6 + Math.random() * 3.4;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        life: 0,
        maxLife: 24 + Math.random() * 18,
        size: 2.2 + Math.random() * 2.4,
        color: colors[i % colors.length],
      });
    }
  };

  const spawnConfetti = () => {
    const palette = ['#004AAD', '#2563EB', '#0EA5E9', '#16A34A', '#F59E0B', '#FACC15'];
    confetti = Array.from({ length: 76 }, () => ({
      x: W * 0.06 + Math.random() * W * 0.88,
      y: 26 + Math.random() * 96,
      vx: (Math.random() - 0.5) * 4.4,
      vy: -2.6 - Math.random() * 3.4,
      size: 5 + Math.random() * 4.8,
      color: palette[Math.floor(Math.random() * palette.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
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

  const drawFrame = (ms: number, dtFrames = 1) => {
    ensureDpi();
    ctx.clearRect(0, 0, W, H);

    const inInsert = ms < timeline.searchStartMs;
    const inFinale = ms >= timeline.finaleStartMs;
    const finaleElapsed = inFinale ? ms - timeline.finaleStartMs : 0;

    // ---- 0. COHESIVE SKY-BLUEPRINT CANVAS BACKDROP (matches cover blue theme!) ----
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#DCEEFF');
    bgGrad.addColorStop(0.55, '#CEE6FF');
    bgGrad.addColorStop(1, '#C1DEFF');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle luminous radial aura behind banner & root
    const aura = ctx.createRadialGradient(W / 2, inFinale ? 110 : 250, 30, W / 2, 240, 520);
    aura.addColorStop(0, inFinale ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.48)');
    aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Crisp blueprint grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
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

    let activeTree: NodeSnap = timeline.finalTree;
    let activeInsert: InsertEvent | null = null;
    let insertedKeys = new Set<number>(ALPHABET_ENTRIES.map((e) => e.key));

    if (inInsert) {
      let curIdx = -1;
      for (let i = 0; i < timeline.inserts.length; i++) {
        if (ms >= timeline.inserts[i].startMs) curIdx = i;
      }
      if (curIdx >= 0) {
        activeInsert = timeline.inserts[curIdx];
        activeTree = activeInsert.snapshot;
        insertedKeys = activeInsert.insertedKeys;
        if (curIdx > lastSoundInsert) {
          lastSoundInsert = curIdx;
          if (activeInsert.didSplit) soundFx.playBStarSplit2to3();
          else soundFx.playStepTick(curIdx + 1, INSERT_ORDER.length, 'ch2');
        }
      } else {
        activeTree = { id: 0, entries: [], children: [], leaf: true };
        insertedKeys = new Set<number>();
      }
    }

    const laidMap = layoutTree(activeTree);
    const rootLaid = laidMap.get(activeTree.id);

    // Emit crisp golden sparks on Split promotion
    if (inInsert && activeInsert && activeInsert.didSplit && lastSoundInsert > lastSparkInsert) {
      lastSparkInsert = lastSoundInsert;
      if (rootLaid) {
        emitSparks(rootLaid.x, rootLaid.y, 12, ['#FACC15', '#F59E0B', '#38BDF8', '#FFFFFF']);
      }
    }

    let activeSearch: SearchEvent | null = null;
    const hitKeySet = new Set<number>();

    if (!inInsert) {
      for (let i = 0; i < timeline.searches.length; i++) {
        const ev = timeline.searches[i];
        const hitTime = ev.startMs + ev.probeDurMs;
        if (ms >= ev.startMs && ms < hitTime + ev.flyDurMs) {
          activeSearch = ev;
        }
        if (ms >= hitTime) {
          hitKeySet.add(ev.slot.searchKey);
          if (i > lastSoundSearch) {
            lastSoundSearch = i;
            soundFx.playStepTick(i + 1, MESSAGE_SLOTS.length, 'ch5');
          }
          if (i > lastSparkSearch) {
            lastSparkSearch = i;
            const srcNode = laidMap.get(ev.path.foundNodeId);
            const srcPos = srcNode?.entryPos[ev.path.keyIndex];
            if (srcPos) {
              emitSparks(srcPos.cx, srcPos.cy, 10, ['#FACC15', '#38BDF8', '#2563EB', '#FFFFFF']);
            }
          }
        }
      }
    }

    if (inFinale && !playedFinaleSound) {
      playedFinaleSound = true;
      soundFx.playSparkleChime();
      spawnConfetti();
      const midSlot = bannerSlots[Math.floor(bannerSlots.length / 2)];
      emitSparks(midSlot.x, midSlot.y, 24, ['#FACC15', '#38BDF8', '#22C55E', '#FFFFFF']);
    }

    // ---- 1. TOP MESSAGE BANNER (Frosted Blueprint Glass) ----
    ctx.save();
    roundRect(ctx, 24, 16, W - 48, 158, 12);
    const banGrad = ctx.createLinearGradient(0, 16, 0, 174);
    banGrad.addColorStop(0, inFinale ? 'rgba(235, 246, 255, 0.96)' : 'rgba(235, 246, 255, 0.88)');
    banGrad.addColorStop(1, inFinale ? 'rgba(213, 235, 255, 0.94)' : 'rgba(219, 238, 255, 0.84)');
    ctx.fillStyle = banGrad;
    ctx.fill();
    ctx.strokeStyle = inFinale ? '#004AAD' : '#3B82F6';
    ctx.lineWidth = inFinale ? 2.4 : 1.6;
    ctx.stroke();

    ctx.font = '800 11.8px "IBM Plex Mono", monospace';
    ctx.fillStyle = inInsert ? '#1D4ED8' : inFinale ? '#15803D' : '#004AAD';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bannerLabel = inInsert
      ? 'PHA 1 · INSERT 29 CẶP (KEY = 1..29, VALUE = A..Y) VÀO B-TREE BẬC M = 5'
      : inFinale
        ? '★ HOÀN TẤT · TRUY XUẤT B-TREE THEO KEY SỐ (1..29) → VALUE CHỮ CÁI'
        : 'PHA 2 · SEARCH(KEY SỐ) → LẤY VALUE CHỮ CÁI BAY LÊN GHÉP LỜI KẾT';
    ctx.fillText(bannerLabel, W / 2, 36);

    MESSAGE_SLOTS.forEach((slot, idx) => {
      const box = bannerSlots[idx];
      const ev = timeline.searches[idx];
      const arriveMs = ev.startMs + ev.probeDurMs + ev.flyDurMs;
      const landed = ms >= arriveMs;
      const settleT = landed ? Math.min(1, (ms - arriveMs) / 240) : 0;
      const scale = landed ? 1 + (1 - easeOutBack(settleT)) * 0.16 : 1;

      ctx.save();
      ctx.translate(box.x, box.y);
      ctx.scale(scale, scale);

      // Landing shockwave ring
      if (landed && settleT < 0.85) {
        ctx.beginPath();
        ctx.arc(0, 0, 26 + settleT * 20, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(250, 204, 21, ${(1 - settleT / 0.85) * 0.75})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      roundRect(ctx, -box.w / 2, -box.h / 2, box.w, box.h, 8);
      if (landed) {
        const tileGrad = ctx.createLinearGradient(0, -box.h / 2, 0, box.h / 2);
        tileGrad.addColorStop(0, inFinale ? '#0B3DA8' : '#1D4ED8');
        tileGrad.addColorStop(1, inFinale ? '#002E8A' : '#004AAD');
        ctx.fillStyle = tileGrad;
        ctx.fill();
        ctx.strokeStyle = inFinale ? '#FACC15' : '#0B1B59';
        ctx.lineWidth = inFinale ? 2 : 1.7;
        ctx.stroke();

        // Key number pill on top of tile
        ctx.font = '800 9.2px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#FEF08A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`#${padKey(slot.searchKey)}`, 0, -23);

        // Bold Vietnamese letter value (roomy clearance for stacked diacritics like Ắ, Ả, Ã)
        ctx.font = '800 27.5px "Be Vietnam Pro", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(slot.display, 0, 10);
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#64748B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`#${padKey(slot.searchKey)}`, 0, -10);
        ctx.font = '700 14px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#94A3B8';
        ctx.fillText('?', 0, 10);
      }
      ctx.restore();
    });

    // Diagonal golden sheen sweep across the banner on Finale!
    if (inFinale && finaleElapsed < 920) {
      const sp = finaleElapsed / 920;
      const sx = -160 + sp * (W + 320);
      ctx.save();
      roundRect(ctx, 24, 16, W - 48, 158, 12);
      ctx.clip();
      const sheen = ctx.createLinearGradient(sx - 90, 16, sx + 90, 174);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.5, 'rgba(254, 240, 138, 0.52)');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(24, 16, W - 48, 158);
      ctx.restore();
    }

    if (inFinale) {
      const bangT = easeOutBack(Math.min(1, finaleElapsed / 320));
      const lastBox = bannerSlots[bannerSlots.length - 1];
      ctx.save();
      ctx.translate(lastBox.x + 48, lastBox.y - 2);
      ctx.scale(bangT, bangT);
      ctx.font = '900 46px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#F59E0B';
      ctx.shadowColor = 'rgba(245, 158, 11, 0.45)';
      ctx.shadowBlur = 12;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 0);
      ctx.restore();

      const subOp = easeOutCubic(Math.min(1, (finaleElapsed - 90) / 340));
      ctx.save();
      ctx.globalAlpha = subOp;
      roundRect(ctx, W / 2 - 365, 141, 730, 26, 13);
      ctx.fillStyle = '#004AAD';
      ctx.fill();
      ctx.font = '800 12.6px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#FEF08A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('NHÓM 10 · CẤU TRÚC DỮ LIỆU & GIẢI THUẬT · MỜI THẦY CÔ & CÁC BẠN ĐẶT CÂU HỎI (Q&A)', W / 2, 154);
      ctx.restore();
    } else {
      ctx.font = '700 12.5px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = '#1E3A8A';
      ctx.textAlign = 'center';
      ctx.fillText(
        inInsert
          ? 'Đang chèn 29 cặp (key 1→29, value A→Y) · tự động tách nút Split mỗi khi đầy 4 khóa...'
          : 'Định tuyến bằng khóa số (key < node.key) → truy xuất value chữ cái bay lên vị trí lời kết!',
        W / 2,
        154,
      );
    }
    ctx.restore();

    // ---- 2. DRAW EDGES (with Glowing Dual-Layer Laser Beam during Search!) ----
    const drawEdges = (n: LaidNode) => {
      const kCount = Math.max(n.entries.length, 1);
      n.children.forEach((child, ci) => {
        const portX = n.x - n.w / 2 + (ci / kCount) * n.w;
        const portY = n.y + n.h / 2;
        const targetX = child.x;
        const targetY = child.y - child.h / 2;
        const midY = (portY + targetY) / 2;

        const isActiveEdge =
          activeSearch !== null &&
          activeSearch.path.nodeIds.includes(n.id) &&
          activeSearch.path.nodeIds.includes(child.id);

        if (isActiveEdge) {
          ctx.beginPath();
          ctx.moveTo(portX, portY);
          ctx.bezierCurveTo(portX, midY, targetX, midY, targetX, targetY);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 7.5;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.moveTo(portX, portY);
        ctx.bezierCurveTo(portX, midY, targetX, midY, targetX, targetY);
        ctx.strokeStyle = isActiveEdge ? '#004AAD' : inFinale ? '#2563EB' : '#4772B8';
        ctx.lineWidth = isActiveEdge ? 3.2 : 1.75;
        ctx.stroke();

        drawEdges(child);
      });
    };
    if (rootLaid && rootLaid.entries.length > 0) drawEdges(rootLaid);

    // ---- 3. DRAW NODES (2-tier Key:Value cells — Key=01..29 top, Value=A..Y bold) ----
    const drawNodes = (n: LaidNode) => {
      const left = n.x - n.w / 2;
      const top = n.y - n.h / 2;
      const onSearchPath = activeSearch !== null && activeSearch.path.nodeIds.includes(n.id);

      // Finale synchronized depth wave glow
      const wavePhase = inFinale ? Math.max(0, 1 - Math.abs(finaleElapsed - (180 + n.depth * 240)) / 360) : 0;

      if (onSearchPath || wavePhase > 0.05) {
        ctx.save();
        roundRect(ctx, left - 3, top - 3, n.w + 6, n.h + 6, 8);
        ctx.fillStyle = onSearchPath
          ? 'rgba(56, 189, 248, 0.34)'
          : `rgba(34, 197, 94, ${wavePhase * 0.36})`;
        ctx.fill();
        ctx.restore();
      }

      // Crisp 3D offset shadow
      roundRect(ctx, left + 2.5, top + 3.5, n.w, n.h, 6);
      ctx.fillStyle = 'rgba(0, 74, 173, 0.18)';
      ctx.fill();

      roundRect(ctx, left, top, n.w, n.h, 6);
      ctx.fillStyle = '#F0F7FF';
      ctx.fill();
      ctx.strokeStyle = onSearchPath ? '#0284C7' : n.depth === 0 ? '#004AAD' : '#2563EB';
      ctx.lineWidth = onSearchPath || n.depth === 0 ? 2.4 : 1.75;
      ctx.stroke();

      const valFont = n.cellW <= 34 ? 14.5 : 16.5;
      const keyFont = n.cellW <= 34 ? 8.8 : 9.6;

      n.entryPos.forEach((ep, idx) => {
        const cxLeft = left + idx * n.cellW;
        const isJustInserted = inInsert && activeInsert !== null && activeInsert.entry.key === ep.entry.key;
        const isSplitPromoted =
          inInsert && activeInsert !== null && activeInsert.didSplit && activeInsert.promoted?.key === ep.entry.key;
        const isSearchHit =
          activeSearch !== null &&
          activeSearch.path.foundNodeId === n.id &&
          activeSearch.path.keyIndex === idx &&
          ms >= activeSearch.startMs + activeSearch.probeDurMs * 0.68;
        const wasUsed = hitKeySet.has(ep.entry.key);

        if (isSearchHit || isSplitPromoted) {
          roundRect(ctx, cxLeft + 1.5, top + 1.8, n.cellW - 3, n.h - 3.6, 4);
          ctx.fillStyle = '#FEF08A';
          ctx.fill();
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else if (isJustInserted) {
          roundRect(ctx, cxLeft + 1.5, top + 1.8, n.cellW - 3, n.h - 3.6, 4);
          ctx.fillStyle = '#BBF7D0';
          ctx.fill();
          ctx.strokeStyle = '#16A34A';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (wasUsed) {
          roundRect(ctx, cxLeft + 1.5, top + 1.8, n.cellW - 3, n.h - 3.6, 4);
          ctx.fillStyle = '#DBEAFE';
          ctx.fill();
        }

        if (idx > 0) {
          ctx.beginPath();
          ctx.moveTo(cxLeft, top + 3);
          ctx.lineTo(cxLeft, top + n.h - 3);
          ctx.strokeStyle = '#93C5FD';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        // Top numeric KEY badge (01..29)
        ctx.font = `800 ${keyFont}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = isSearchHit || isSplitPromoted ? '#B45309' : isJustInserted ? '#15803D' : '#2563EB';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(padKey(ep.entry.key), ep.cx, top + 11.5);

        // Subtle horizontal divider inside cell
        ctx.beginPath();
        ctx.moveTo(cxLeft + 4, top + 18.5);
        ctx.lineTo(cxLeft + n.cellW - 4, top + 18.5);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Main Vietnamese letter VALUE
        ctx.font = `800 ${valFont}px "Be Vietnam Pro", sans-serif`;
        ctx.fillStyle = isSearchHit || isSplitPromoted ? '#78350F' : isJustInserted ? '#14532D' : '#0F1D3A';
        ctx.fillText(ep.entry.val, ep.cx, top + 31.5);
      });

      if (n.depth === 0) {
        ctx.font = '800 10.6px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#004AAD';
        ctx.textAlign = 'center';
        ctx.fillText('ROOT · B-TREE (KEY: 01→29 · VALUE: A→Y · M = 5)', n.x, top - 12);
      }

      n.children.forEach(drawNodes);
    };

    if (rootLaid && rootLaid.entries.length > 0) drawNodes(rootLaid);

    // ---- 4. SPLIT CALLOUT BADGE ----
    if (inInsert && activeInsert && activeInsert.didSplit && activeInsert.promoted) {
      const splitProgress = Math.min(1, (ms - activeInsert.startMs) / activeInsert.durMs);
      ctx.save();
      ctx.globalAlpha = 1 - Math.max(0, splitProgress - 0.65) / 0.35;
      roundRect(ctx, W / 2 - 156, 180, 312, 26, 6);
      ctx.fillStyle = '#FEF3C7';
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = '800 11.8px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#92400E';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `SPLIT! Đẩy (${padKey(activeInsert.promoted.key)}:'${activeInsert.promoted.val}') lên cha ↑`,
        W / 2,
        193,
      );
      ctx.restore();
    }

    // ---- 5. SEARCH PROBE BEAD + COMET-TAIL PARABOLIC FLYING LETTERS ----
    if (!inInsert) {
      for (const ev of timeline.searches) {
        const hitTime = ev.startMs + ev.probeDurMs;
        const arriveTime = hitTime + ev.flyDurMs;

        if (ms >= ev.startMs && ms < hitTime) {
          const p = easeOutCubic((ms - ev.startMs) / ev.probeDurMs);
          const pts: { x: number; y: number }[] = [];
          ev.path.nodeIds.forEach((nid, idx) => {
            const ln = laidMap.get(nid);
            if (!ln) return;
            if (idx === ev.path.nodeIds.length - 1 && ln.entryPos[ev.path.keyIndex]) {
              pts.push({ x: ln.entryPos[ev.path.keyIndex].cx, y: ln.entryPos[ev.path.keyIndex].cy });
            } else {
              pts.push({ x: ln.x, y: ln.y });
            }
          });
          if (pts.length === 1) pts.unshift({ x: pts[0].x, y: pts[0].y - 44 });
          const segCount = Math.max(1, pts.length - 1);
          const scaled = p * segCount;
          const si = Math.min(segCount - 1, Math.floor(scaled));
          const lt = scaled - si;
          const bx = pts[si].x + (pts[si + 1].x - pts[si].x) * lt;
          const by = pts[si].y + (pts[si + 1].y - pts[si].y) * lt;

          ctx.beginPath();
          ctx.arc(bx, by, 15, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = '#004AAD';
          ctx.fill();
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Live search pill above probe
          roundRect(ctx, bx - 44, by - 31, 88, 19, 9.5);
          ctx.fillStyle = '#0F1D3A';
          ctx.fill();
          ctx.font = '800 10px "IBM Plex Mono", monospace';
          ctx.fillStyle = '#FEF08A';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`key=${padKey(ev.slot.searchKey)}`, bx, by - 21.5);
        }

        if (ms >= hitTime && ms < arriveTime) {
          const fp = (ms - hitTime) / ev.flyDurMs;
          const e = easeOutCubic(fp);
          const srcNode = laidMap.get(ev.path.foundNodeId);
          const srcKey = srcNode?.entryPos[ev.path.keyIndex];
          const dst = bannerSlots[ev.slotIdx];

          if (srcKey && dst) {
            // Golden hit shockwave at source node
            if (fp < 0.7) {
              const rp = fp / 0.7;
              ctx.beginPath();
              ctx.arc(srcKey.cx, srcKey.cy, 12 + rp * 28, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(245, 158, 11, ${1 - rp})`;
              ctx.lineWidth = 2.8;
              ctx.stroke();
            }

            const ctrlX = (srcKey.cx + dst.x) / 2 + (srcKey.cx < dst.x ? -52 : 52);
            const ctrlY = Math.min(srcKey.cy, dst.y) - 62;
            const evalArc = (tVal: number) => {
              const u = 1 - tVal;
              return {
                x: u * u * srcKey.cx + 2 * u * tVal * ctrlX + tVal * tVal * dst.x,
                y: u * u * srcKey.cy + 2 * u * tVal * ctrlY + tVal * tVal * dst.y,
              };
            };

            const curPt = evalArc(e);

            // Luminous comet-tail dots trailing behind the flying tile
            for (let k = 1; k <= 6; k++) {
              const tt = Math.max(0, e - k * 0.055);
              const tp = evalArc(tt);
              ctx.beginPath();
              ctx.arc(tp.x, tp.y, Math.max(2, 7.5 - k * 1.05), 0, Math.PI * 2);
              ctx.fillStyle = `rgba(56, 189, 248, ${(1 - k / 7) * 0.65})`;
              ctx.fill();
            }

            const tileScale = 0.76 + e * 0.34;
            ctx.save();
            ctx.translate(curPt.x, curPt.y);
            ctx.scale(tileScale, tileScale);
            roundRect(ctx, -24, -29, 48, 58, 8);
            ctx.fillStyle = '#004AAD';
            ctx.fill();
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 2.4;
            ctx.stroke();

            ctx.font = '800 9.5px "IBM Plex Mono", monospace';
            ctx.fillStyle = '#FEF08A';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`#${padKey(ev.slot.searchKey)}`, 0, -18);

            ctx.font = '800 28px "Be Vietnam Pro", sans-serif';
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(fp > 0.5 ? ev.slot.display : ev.slot.baseVal, 0, 7);
            ctx.restore();
          }
        }
      }
    }

    // ---- 6. BOTTOM 29-KEY DICTIONARY RIBBON (01:A → 29:Y) ----
    const ribY = H - 40;
    const ribX0 = 24;
    const ribW = W - 48;
    const itemW = ribW / 29;
    roundRect(ctx, ribX0 - 2, ribY - 4, ribW + 4, 34, 6);
    ctx.fillStyle = 'rgba(235, 246, 255, 0.86)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.38)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ALPHABET_ENTRIES.forEach((e, i) => {
      const ix = ribX0 + i * itemW + itemW / 2;
      const isIns = insertedKeys.has(e.key);
      const isHit = hitKeySet.has(e.key);
      const isNow =
        (inInsert && activeInsert?.entry.key === e.key) ||
        (!inInsert && activeSearch?.slot.searchKey === e.key);

      if (isNow || isHit || isIns) {
        roundRect(ctx, ribX0 + i * itemW + 1.5, ribY - 1, itemW - 3, 28, 4);
        ctx.fillStyle = isNow
          ? '#FACC15'
          : isHit
            ? '#004AAD'
            : 'rgba(187, 247, 208, 0.85)';
        ctx.fill();
      }

      ctx.font = '800 8px "IBM Plex Mono", monospace';
      ctx.fillStyle = isNow ? '#78350F' : isHit ? '#FEF08A' : isIns ? '#15803D' : '#94A3B8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(padKey(e.key), ix, ribY + 6.5);

      ctx.font = '800 11px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = isNow ? '#0F1D3A' : isHit ? '#FFFFFF' : isIns ? '#14532D' : '#94A3B8';
      ctx.fillText(e.val, ix, ribY + 19.5);
    });

    // ---- 7. SPARK PARTICLES & FINALE CONFETTI ----
    if (sparks.length > 0) {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dtFrames;
        s.y += s.vy * dtFrames;
        s.vy += 0.08 * dtFrames;
        s.life += dtFrames;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const a = 1 - s.life / s.maxLife;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * a, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = a;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (inFinale && confetti.length > 0) {
      for (const c of confetti) {
        c.x += c.vx * dtFrames;
        c.y += c.vy * dtFrames;
        c.vy += 0.085 * dtFrames;
        c.rot += c.vrot * dtFrames;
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

    // ---- 8. TOP STATUS HUD ----
    if (inInsert) {
      ui.phaseBadgeEl.textContent = 'PHA 1 · INSERT (KEY 1..29)';
      ui.phaseBadgeEl.className = 'ty2-phase is-insert';
      const idx = timeline.inserts.filter((e) => ms >= e.startMs).length;
      ui.logEl.textContent = activeInsert
        ? activeInsert.didSplit && activeInsert.promoted
          ? `[${padKey(idx)}/29] insert(${padKey(activeInsert.entry.key)}, '${activeInsert.entry.val}') → SPLIT! Đẩy (${padKey(activeInsert.promoted.key)}:'${activeInsert.promoted.val}')`
          : `[${padKey(idx)}/29] insert(${padKey(activeInsert.entry.key)}, '${activeInsert.entry.val}')`
        : 'Khởi tạo B-tree Key→Value (1..29 → A..Y · M = 5)...';
    } else if (inFinale) {
      ui.phaseBadgeEl.textContent = 'HOÀN TẤT ✓';
      ui.phaseBadgeEl.className = 'ty2-phase is-done';
      ui.logEl.textContent = '29 cặp (1..29 → A..Y) · 15 phép search(key) → "CẢM ƠN ĐÃ LẮNG NGHE!" (Nhấp sân khấu phát lại)';
    } else {
      ui.phaseBadgeEl.textContent = 'PHA 2 · SEARCH(KEY)';
      ui.phaseBadgeEl.className = 'ty2-phase is-search';
      if (activeSearch) {
        const val = KEY_TO_VAL.get(activeSearch.slot.searchKey) ?? activeSearch.slot.baseVal;
        const extra = activeSearch.slot.display !== val ? ` → '${activeSearch.slot.display}'` : '';
        ui.logEl.textContent = `search(key=${padKey(activeSearch.slot.searchKey)}) → val='${val}' (${activeSearch.path.nodeIds.length} tầng${extra})`;
      }
    }
  };

  const loop = (ts: number) => {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(45, ts - lastTs);
    lastTs = ts;
    elapsedMs += dt;
    drawFrame(elapsedMs, dt / 16.67);
    if (elapsedMs < timeline.totalDurationMs) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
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
    lastSoundInsert = ms >= timeline.searchStartMs ? INSERT_ORDER.length : -1;
    lastSoundSearch = -1;
    lastSparkInsert = -1;
    lastSparkSearch = -1;
    playedFinaleSound = ms >= timeline.finaleStartMs;
    sparks = [];
    confetti = [];
    rafId = requestAnimationFrame(loop);
  };

  const showStaticEnd = () => {
    stop();
    elapsedMs = timeline.finaleStartMs + 600;
    playedFinaleSound = true;
    sparks = [];
    confetti = [];
    drawFrame(elapsedMs, 0);
  };

  return {
    playFrom,
    showStaticEnd,
    destroy: stop,
  };
}
