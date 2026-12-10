import type { SlideDef, TreeSceneSpec } from '../types';
import { texInline, texBlock } from '../math';
import { renderTreeScene, cancelTreeAnimations } from '../svg/treeRenderer';
import { iconSvg } from '../svg/illustrations';

// ============================================================================
// SLIDE 01 — B-tree, các cải tiến và ứng dụng (Crisp Light Architectural Cover)
// ============================================================================
function buildCoverHeroSvg(step: number, reducedMotion: boolean): string {
  const anim = !reducedMotion;

  if (step === 0) {
    // 01 · Crisp Light 3D Architectural Disk Page 4 KB rising from SSD Platter
    return `
    <svg class="cov-hero-svg" viewBox="0 0 560 448" role="img" aria-label="Trang đĩa 4 KB nạp từ ổ đĩa lên RAM">
      <defs>
        <linearGradient id="c0-disk-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#EFF6FF"/>
          <stop offset="100%" stop-color="#DBEAFE"/>
        </linearGradient>
        <linearGradient id="c0-disk-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#93C5FD"/>
          <stop offset="50%" stop-color="#BFDBFE"/>
          <stop offset="100%" stop-color="#60A5FA"/>
        </linearGradient>
        <path id="c0-beam-l" d="M 210 312 L 210 232"/>
        <path id="c0-beam-c" d="M 280 312 L 280 232"/>
        <path id="c0-beam-r" d="M 350 312 L 350 232"/>
      </defs>

      <!-- Subtle architectural blueprint reference ticks -->
      <g opacity="0.22" stroke="#2563EB" stroke-width="0.8">
        <line x1="28" y1="26" x2="42" y2="26"/><line x1="28" y1="26" x2="28" y2="40"/>
        <line x1="532" y1="26" x2="518" y2="26"/><line x1="532" y1="26" x2="532" y2="40"/>
        <line x1="28" y1="426" x2="42" y2="426"/><line x1="28" y1="426" x2="28" y2="412"/>
        <line x1="532" y1="426" x2="518" y2="426"/><line x1="532" y1="426" x2="532" y2="412"/>
      </g>

      <!-- Top Status Pill -->
      <rect x="164" y="16" width="232" height="28" rx="14" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.3"/>
      <circle cx="183" cy="30" r="4" fill="#16A34A" class="${anim ? 's26-pulse' : ''}"/>
      <text x="287" y="34" text-anchor="middle" fill="#004AAD" font-size="11.2" font-weight="800" font-family="'IBM Plex Mono', monospace">1 DISK READ · 4–16 KB PAGE</text>

      <!-- Grounded soft shadow on platter -->
      <ellipse cx="280" cy="326" rx="146" ry="20" fill="#1E3A8A" opacity="0.08"/>

      <!-- Levitating Crisp White 3D Page Slab -->
      <g class="${anim ? 'cov-float' : ''}">
        <polygon points="66,72 82,56 494,56 478,72" fill="#DBEAFE" stroke="#004AAD" stroke-width="1.6" stroke-linejoin="round"/>
        <polygon points="478,72 494,56 494,212 478,228" fill="#60A5FA" stroke="#004AAD" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="66" y="72" width="412" height="156" rx="4" fill="#FFFFFF" stroke="#004AAD" stroke-width="2"/>

        <!-- Page Header Strip -->
        <rect x="67" y="73" width="410" height="34" rx="2" fill="#EFF6FF"/>
        <line x1="66" y1="107" x2="478" y2="107" stroke="#BFDBFE" stroke-width="1.2"/>
        <text x="84" y="95" fill="#004AAD" font-size="11.6" font-weight="800" font-family="'IBM Plex Mono', monospace">PAGE #001 · B-TREE NODE</text>
        <rect x="372" y="80" width="90" height="20" rx="10" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.1"/>
        <text x="417" y="94" text-anchor="middle" fill="#15803D" font-size="10" font-weight="800" font-family="'IBM Plex Mono', monospace">RAM READY</text>

        <!-- Key Slots Inside Page -->
        <rect x="86" y="122" width="114" height="58" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8"/>
        <text x="143" y="160" text-anchor="middle" fill="#0A1A4A" font-size="25" font-weight="800" font-family="'IBM Plex Mono', monospace">10</text>
        <rect x="214" y="122" width="114" height="58" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8"/>
        <text x="271" y="160" text-anchor="middle" fill="#0A1A4A" font-size="25" font-weight="800" font-family="'IBM Plex Mono', monospace">20</text>
        <rect x="342" y="122" width="114" height="58" rx="6" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="6 4"/>
        <text x="399" y="156" text-anchor="middle" fill="#64748B" font-size="12.5" font-weight="700" font-family="'IBM Plex Mono', monospace">còn chỗ</text>

        <text x="272" y="208" text-anchor="middle" fill="#334155" font-size="12" font-weight="600" font-family="'Be Vietnam Pro', sans-serif">
          Gom nhiều khóa có thứ tự vào đúng một trang đĩa duy nhất
        </text>
      </g>

      <!-- Rising Crisp Data Conduits from Storage -->
      <line x1="210" y1="312" x2="210" y2="232" stroke="#93C5FD" stroke-width="2" stroke-dasharray="5 5"/>
      <line x1="280" y1="312" x2="280" y2="232" stroke="#2563EB" stroke-width="2.4" stroke-dasharray="6 4"/>
      <line x1="350" y1="312" x2="350" y2="232" stroke="#93C5FD" stroke-width="2" stroke-dasharray="5 5"/>
      ${
        anim
          ? `
        <circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.5"><animateMotion dur="1.15s" repeatCount="indefinite"><mpath href="#c0-beam-c"/></animateMotion></circle>
        <circle r="3.6" fill="#2563EB" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="1.35s" begin="-0.45s" repeatCount="indefinite"><mpath href="#c0-beam-l"/></animateMotion></circle>
        <circle r="3.6" fill="#2563EB" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="1.35s" begin="-0.9s" repeatCount="indefinite"><mpath href="#c0-beam-r"/></animateMotion></circle>
      `
          : ''
      }

      <!-- Crisp Light 3D Isometric External Disk Platter Base -->
      <g>
        <ellipse cx="280" cy="364" rx="184" ry="36" fill="#0F1D3A" opacity="0.06"/>
        <path d="M 96 332 L 96 356 A 184 36 0 0 0 464 356 L 464 332 Z" fill="url(#c0-disk-side)" stroke="#004AAD" stroke-width="1.6"/>
        <ellipse cx="280" cy="332" rx="184" ry="36" fill="url(#c0-disk-top)" stroke="#004AAD" stroke-width="1.9"/>
        <ellipse cx="280" cy="332" rx="132" ry="24" fill="none" stroke="#60A5FA" stroke-width="1.2" stroke-dasharray="7 5"/>
        <ellipse cx="280" cy="332" rx="74" ry="13" fill="none" stroke="#3B82F6" stroke-width="1.2"/>
        <ellipse cx="280" cy="332" rx="20" ry="4.5" fill="#004AAD"/>
        <text x="280" y="422" text-anchor="middle" fill="#1E3A8A" font-size="11.4" font-weight="800" font-family="'IBM Plex Mono', monospace" letter-spacing="1">EXTERNAL STORAGE · SSD / HDD</text>
      </g>
    </svg>`;
  }

  if (step === 1) {
    // 02 · Crisp Light 3D Root Node [10 | 20] with 3 Royal-Blue Partition Conduits
    return `
    <svg class="cov-hero-svg" viewBox="0 0 560 448" role="img" aria-label="Nút gốc [10 | 20] với 3 cổng phân vùng khóa">
      <defs>
        <marker id="c1-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#004AAD"/>
        </marker>
        <path id="c1-p0" d="M 164 206 C 142 256 118 282 102 314"/>
        <path id="c1-p1" d="M 280 206 L 280 314"/>
        <path id="c1-p2" d="M 396 206 C 418 256 442 282 458 314"/>
      </defs>

      <!-- Header Pill -->
      <rect x="130" y="26" width="300" height="30" rx="15" fill="#FFFBEB" stroke="#F59E0B" stroke-width="1.4"/>
      <text x="280" y="45" text-anchor="middle" fill="#92400E" font-size="11.3" font-weight="800" font-family="'IBM Plex Mono', monospace">ROOT NODE · 2 KHÓA → 3 CỔNG RẼ NHÁNH</text>

      <!-- Hero Crisp White 3D Extruded Root Node [10 | 20] -->
      <g class="${anim ? 'cov-float' : ''}">
        <rect x="162" y="132" width="256" height="84" rx="6" fill="#0F1D3A" opacity="0.06"/>
        <polygon points="154,122 170,106 422,106 406,122" fill="#DBEAFE" stroke="#004AAD" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="406,122 422,106 422,190 406,206" fill="#3B82F6" stroke="#004AAD" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="154" y="122" width="252" height="84" rx="4" fill="#FFFFFF" stroke="#004AAD" stroke-width="2.2"/>
        <line x1="280" y1="122" x2="280" y2="206" stroke="#93C5FD" stroke-width="1.8"/>
        <text x="217" y="176" text-anchor="middle" fill="#0A1A4A" font-size="34" font-weight="800" font-family="'IBM Plex Mono', monospace">10</text>
        <text x="343" y="176" text-anchor="middle" fill="#0A1A4A" font-size="34" font-weight="800" font-family="'IBM Plex Mono', monospace">20</text>

        <!-- 3 Crisp Port Sockets -->
        <circle cx="164" cy="206" r="6" fill="#FEF08A" stroke="#004AAD" stroke-width="2"/>
        <circle cx="280" cy="206" r="6" fill="#FEF08A" stroke="#004AAD" stroke-width="2"/>
        <circle cx="396" cy="206" r="6" fill="#FEF08A" stroke="#004AAD" stroke-width="2"/>
      </g>

      <!-- 3 Crisp Partition Conduits -->
      <path d="M 164 206 C 142 256 118 282 102 314" fill="none" stroke="#2563EB" stroke-width="2.6" class="${anim ? 's26-sp-flow' : ''}" marker-end="url(#c1-arr)"/>
      <path d="M 280 206 L 280 314" fill="none" stroke="#2563EB" stroke-width="2.6" class="${anim ? 's26-sp-flow' : ''}" marker-end="url(#c1-arr)"/>
      <path d="M 396 206 C 418 256 442 282 458 314" fill="none" stroke="#2563EB" stroke-width="2.6" class="${anim ? 's26-sp-flow' : ''}" marker-end="url(#c1-arr)"/>
      ${
        anim
          ? `
        <circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.2s" repeatCount="indefinite"><mpath href="#c1-p0"/></animateMotion></circle>
        <circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.2s" begin="-0.4s" repeatCount="indefinite"><mpath href="#c1-p1"/></animateMotion></circle>
        <circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.2s" begin="-0.8s" repeatCount="indefinite"><mpath href="#c1-p2"/></animateMotion></circle>
      `
          : ''
      }

      <!-- 3 Clean Light Interval Cards -->
      <rect x="34" y="328" width="136" height="62" rx="8" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.8"/>
      <text x="102" y="355" text-anchor="middle" fill="#004AAD" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">k &lt; 10</text>
      <text x="102" y="376" text-anchor="middle" fill="#475569" font-size="11.2" font-weight="700">Cây con trái</text>

      <rect x="204" y="328" width="152" height="62" rx="8" fill="#EFF6FF" stroke="#004AAD" stroke-width="2"/>
      <text x="280" y="355" text-anchor="middle" fill="#0A1A4A" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">10 &lt; k &lt; 20</text>
      <text x="280" y="376" text-anchor="middle" fill="#1E40AF" font-size="11.2" font-weight="700">Cây con giữa</text>

      <rect x="390" y="328" width="136" height="62" rx="8" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.8"/>
      <text x="458" y="355" text-anchor="middle" fill="#004AAD" font-size="14.5" font-weight="800" font-family="'IBM Plex Mono', monospace">k &gt; 20</text>
      <text x="458" y="376" text-anchor="middle" fill="#475569" font-size="11.2" font-weight="700">Cây con phải</text>
    </svg>`;
  }

  // 03 · Crisp Light 3D Balanced B-Tree with Emerald Equilibrium Horizon
  return `
  <svg class="cov-hero-svg" viewBox="0 0 560 448" role="img" aria-label="Cây B-tree cân bằng [10 | 20] với 3 nút lá đồng mức">
    <defs>
      <marker id="c2-ag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#16A34A"/>
      </marker>
      <path id="c2-e0" d="M 206 154 C 170 206 124 224 98 268"/>
      <path id="c2-e1" d="M 280 154 L 280 268"/>
      <path id="c2-e2" d="M 354 154 C 390 206 436 224 462 268"/>
    </defs>

    <!-- Level 0 Label -->
    <rect x="172" y="24" width="216" height="26" rx="13" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.2"/>
    <text x="280" y="41" text-anchor="middle" fill="#004AAD" font-size="11" font-weight="800" font-family="'IBM Plex Mono', monospace" letter-spacing="0.8">TẦNG 0 · GỐC B-TREE (M = 3)</text>

    <!-- Root 3D Block [10 | 20] -->
    <g>
      <polygon points="196,84 210,70 378,70 364,84" fill="#DBEAFE" stroke="#004AAD" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="364,84 378,70 378,140 364,154" fill="#3B82F6" stroke="#004AAD" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="196" y="84" width="168" height="70" rx="4" fill="#FFFFFF" stroke="#004AAD" stroke-width="2.1"/>
      <line x1="280" y1="84" x2="280" y2="154" stroke="#93C5FD" stroke-width="1.8"/>
      <text x="238" y="128" text-anchor="middle" fill="#0A1A4A" font-size="26" font-weight="800" font-family="'IBM Plex Mono', monospace">10</text>
      <text x="322" y="128" text-anchor="middle" fill="#0A1A4A" font-size="26" font-weight="800" font-family="'IBM Plex Mono', monospace">20</text>
      <circle cx="206" cy="154" r="4.8" fill="#FEF08A" stroke="#004AAD" stroke-width="1.6"/>
      <circle cx="280" cy="154" r="4.8" fill="#FEF08A" stroke="#004AAD" stroke-width="1.6"/>
      <circle cx="354" cy="154" r="4.8" fill="#FEF08A" stroke="#004AAD" stroke-width="1.6"/>
    </g>

    <!-- Crisp Curved Emerald Edges + Live Data Beads -->
    <path d="M 206 154 C 170 206 124 224 98 268" fill="none" stroke="#16A34A" stroke-width="2.4" class="${anim ? 's26-sp-flow' : ''}" marker-end="url(#c2-ag)"/>
    <path d="M 280 154 L 280 268" fill="none" stroke="#16A34A" stroke-width="2.4" class="${anim ? 's26-sp-flow' : ''}" marker-end="url(#c2-ag)"/>
    <path d="M 354 154 C 390 206 436 224 462 268" fill="none" stroke="#16A34A" stroke-width="2.4" class="${anim ? 's26-sp-flow' : ''}" marker-end="url(#c2-ag)"/>
    ${
      anim
        ? `
      <circle r="4.2" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.3s" repeatCount="indefinite"><mpath href="#c2-e0"/></animateMotion></circle>
      <circle r="4.2" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.3s" begin="-0.43s" repeatCount="indefinite"><mpath href="#c2-e1"/></animateMotion></circle>
      <circle r="4.2" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.4"><animateMotion dur="1.3s" begin="-0.86s" repeatCount="indefinite"><mpath href="#c2-e2"/></animateMotion></circle>
    `
        : ''
    }

    <!-- Leaf 0: [5 | 6] -->
    <g>
      <polygon points="28,278 38,268 178,268 168,278" fill="#DCFCE7" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="168,278 178,268 178,328 168,338" fill="#22C55E" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="28" y="278" width="140" height="60" rx="4" fill="#FFFFFF" stroke="#15803D" stroke-width="2"/>
      <line x1="98" y1="278" x2="98" y2="338" stroke="#86EFAC" stroke-width="1.6"/>
      <text x="63" y="316" text-anchor="middle" fill="#0F1D3A" font-size="22" font-weight="800" font-family="'IBM Plex Mono', monospace">5</text>
      <text x="133" y="316" text-anchor="middle" fill="#0F1D3A" font-size="22" font-weight="800" font-family="'IBM Plex Mono', monospace">6</text>
    </g>

    <!-- Leaf 1: [12 | 17] -->
    <g>
      <polygon points="210,278 220,268 360,268 350,278" fill="#DCFCE7" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="350,278 360,268 360,328 350,338" fill="#22C55E" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="210" y="278" width="140" height="60" rx="4" fill="#FFFFFF" stroke="#15803D" stroke-width="2"/>
      <rect x="281" y="280" width="67" height="56" rx="2" fill="#FEF9C3"/>
      <line x1="280" y1="278" x2="280" y2="338" stroke="#86EFAC" stroke-width="1.6"/>
      <text x="245" y="316" text-anchor="middle" fill="#0F1D3A" font-size="22" font-weight="800" font-family="'IBM Plex Mono', monospace">12</text>
      <text x="315" y="316" text-anchor="middle" fill="#92400E" font-size="22" font-weight="800" font-family="'IBM Plex Mono', monospace">17</text>
    </g>

    <!-- Leaf 2: [30] -->
    <g>
      <polygon points="402,278 412,268 528,268 518,278" fill="#DCFCE7" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="518,278 528,268 528,328 518,338" fill="#22C55E" stroke="#15803D" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="402" y="278" width="116" height="60" rx="4" fill="#FFFFFF" stroke="#15803D" stroke-width="2"/>
      <text x="460" y="316" text-anchor="middle" fill="#0F1D3A" font-size="22" font-weight="800" font-family="'IBM Plex Mono', monospace">30</text>
    </g>

    <!-- Crisp Emerald Equilibrium Horizon -->
    <line x1="22" y1="368" x2="538" y2="368" stroke="#16A34A" stroke-width="1.8" stroke-dasharray="6 5"/>
    <rect x="114" y="384" width="332" height="32" rx="16" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.4"/>
    <text x="280" y="404" text-anchor="middle" fill="#14532D" font-size="12" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">
      ✓ Mọi nút lá luôn cân bằng ở cùng một tầng (h = 1)
    </text>
  </svg>`;
}

const slide01: SlideDef = {
  number: 1,
  title: 'B-tree, các cải tiến và ứng dụng',
  chapter: 'Bìa',
  theme: 'cover',
  stepCount: 2,
  leadIn:
    '“Khi MySQL cần tìm một khóa, liệu nó phải đọc bao nhiêu trang dữ liệu? Chúng mình là nhóm 10. Hôm nay mình sẽ theo một khóa từ gốc xuống lá để trả lời câu hỏi đó.”',
  fullScript:
    'Xin chào thầy cô và các bạn, chúng mình là nhóm 10. Hôm nay chúng mình sẽ cùng tìm hiểu về một cấu trúc dữ liệu cực kỳ quyền lực, được dùng để tổ chức chỉ mục trong cơ sở dữ liệu như MySQL và trong một số hệ thống tệp: đó là B-tree.',
  fullView: {
    summary: 'Trang bìa giới thiệu đề tài “B-tree, các cải tiến và ứng dụng” của Nhóm 10 cùng mô hình 3D trực quan từ trang đĩa 4 KB đến cây B-tree cân bằng.',
    sections: [
      {
        heading: 'Mục tiêu mở đầu',
        bodyHtml:
          '<p>Đặt câu hỏi trung tâm cho toàn bài giảng: <em>khi hệ quản trị cơ sở dữ liệu như MySQL cần tìm một khóa, hệ thống phải đọc bao nhiêu trang dữ liệu từ bộ nhớ ngoài?</em></p>' +
          '<p>Từ một trang dữ liệu 4–16 KB trên đĩa, hệ thống nạp thành nút gốc <code>[10 | 20]</code> với 3 nhánh dẫn xuống 3 nút lá <code>[5 | 6]</code>, <code>[12 | 17]</code>, <code>[30]</code> nằm trên cùng một độ sâu.</p>',
      },
      {
        heading: 'Thông tin nhóm',
        bodyHtml: '<p><strong>Nhóm 10</strong> · Môn Cấu trúc dữ liệu &amp; Giải thuật · Trình bày tương tác 39 trang theo từng nhịp điều khiển.</p>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="cover-layout">
        <!-- Left Hero: Monumental Sapphire Typography -->
        <div class="cover-hero">
          <div class="cover-top-badges">
            <span class="cover-badge-primary"><i></i> NHÓM 10</span>
            <span class="cover-badge-course">CẤU TRÚC DỮ LIỆU &amp; GIẢI THUẬT</span>
          </div>

          <div class="cover-title-block">
            <h1 class="cover-title">B-tree</h1>
            <p class="cover-subtitle">Các cải tiến &amp; Ứng dụng thực tế</p>
            <div class="cover-rule" aria-hidden="true"><span></span></div>
          </div>

          <blockquote class="cover-quote">
            <span class="cover-quote__kicker">CÂU HỎI DẪN NHẬP</span>
            <p>Khi <strong>MySQL</strong> tìm một khóa trong hàng chục triệu bản ghi, hệ thống chỉ phải đọc <strong>bao nhiêu trang đĩa</strong>?</p>
          </blockquote>

          <div class="cover-meta-footer">
            <div class="cover-tech-row">
              <span>MySQL InnoDB</span>
              <span>Apple HFS+</span>
              <span>Linux XFS</span>
              <span>ZFS · CoW</span>
            </div>
            <div class="cover-deck-meta">39 trang tương tác · Python Bottom-Up · Live Demo</div>
          </div>
        </div>

        <!-- Right Showcase: Seamless 3D Sculpture Floating Directly on Canvas -->
        <div class="cover-showcase">
          <div class="cover-sculpture" data-role="tree"></div>
          <div class="cover-dock">
            <div class="cover-step-pills" data-role="cover-pills">
              <button type="button" class="cov-pill is-on" data-cstep="0">01 Trang đĩa</button>
              <button type="button" class="cov-pill" data-cstep="1">02 Nút gốc</button>
              <button type="button" class="cov-pill" data-cstep="2">03 Cây B-tree</button>
            </div>
            <div class="cover-caption" data-role="caption"></div>
          </div>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.cov-pill').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderCoverStep(ctx.slideEl, Number(btn.dataset.cstep), ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderCoverStep(ctx.slideEl, step, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

function renderCoverStep(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const treeBox = slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
  const cap = slideEl.querySelector<HTMLElement>('[data-role="caption"]')!;

  slideEl.querySelectorAll<HTMLElement>('.cov-pill').forEach((p) => {
    p.classList.toggle('is-on', Number(p.dataset.cstep) === step);
  });

  treeBox.innerHTML = buildCoverHeroSvg(step, reducedMotion);
  cap.innerHTML =
    step === 0
      ? '<strong>01 · Trang đĩa:</strong> 1 lần đọc I/O nạp trọn cả trang chứa nhiều khóa lên RAM.'
      : step === 1
        ? '<strong>02 · Nút gốc:</strong> Trang mở thành gốc <code>[10 | 20]</code> chia 3 khoảng tìm kiếm.'
        : '<strong>03 · Cây B-tree:</strong> 3 lá <code>[5|6]</code>, <code>[12|17]</code>, <code>[30]</code> đồng mức chiều sâu.';
}

// ============================================================================
// SLIDE 02 — Nội dung trình bày (5 Vertical Architectural Pillars Roadmap)
// ============================================================================
function tocPillarIcon(idx: number): string {
  const icons = [
    // 01: Disk & Balanced Node
    `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="20" cy="11" rx="12" ry="4.5"/><path d="M8 11v9c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5v-9"/><path d="M8 20v8c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5v-8"/></svg>`,
    // 02: Search / Split / Merge Tree
    `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="6" width="14" height="8" rx="2"/><rect x="4" y="26" width="10" height="8" rx="2"/><rect x="15" y="26" width="10" height="8" rx="2"/><rect x="26" y="26" width="10" height="8" rx="2"/><path d="M16 14 9 26M20 14v12M24 14l7 12"/></svg>`,
    // 03: Python Terminal
    `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="30" height="26" rx="4"/><path d="M12 16l5 4-5 4M20 24h8"/></svg>`,
    // 04: O(log_M N) Curve
    `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 32V8M7 32h26"/><path d="M10 30C14 19 22 14 33 12"/><circle cx="33" cy="12" r="2.2" fill="currentColor"/></svg>`,
    // 05: Storage Engine & CoW Snapshot
    `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="7" width="28" height="10" rx="2.5"/><rect x="6" y="23" width="28" height="10" rx="2.5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="28" r="1.4" fill="currentColor"/><path d="M22 12h7M22 28h7"/></svg>`,
  ];
  return icons[idx] ?? icons[0];
}

const TOC_ITEMS = [
  {
    num: '01',
    title: 'Bài toán & Cơ sở lý thuyết',
    points: [
      'Nút thắt I/O bộ nhớ ngoài',
      'Đầu vào, đầu ra & trang đĩa',
      'Cấu trúc M-way Search Tree',
      '4 tính chất cân bằng B-tree',
    ],
    focus: 't = ⌈M/2⌉ · mọi lá cùng mức',
    target: 3,
    range: '03 – 06',
  },
  {
    num: '02',
    title: 'Các phép toán cốt lõi',
    points: [
      'Tìm kiếm khóa Search(17)',
      'Chèn & tách dây chuyền Split',
      'Xóa khóa, Borrow & Merge',
      'Lưu đồ quyết định & Trace xóa',
    ],
    focus: 'Split lên gốc · Borrow / Merge',
    target: 7,
    range: '07 – 14',
  },
  {
    num: '03',
    title: 'Cài đặt Python & Demo live',
    points: [
      'Cấu trúc BTreeNode & BTree(M)',
      'Tìm kiếm dùng bisect_left',
      'Chèn, tách nút & _fix_underflow',
      'Chạy trực tiếp demo_btree.py',
    ],
    focus: 'Bottom-up · không con trỏ cha',
    target: 15,
    range: '15 – 20',
  },
  {
    num: '04',
    title: 'Độ phức tạp & Bộ nhớ',
    points: [
      'Chứng minh h = O(log_M N)',
      'Thời gian Search · Insert · Delete',
      'Kỳ vọng trung bình & giả thiết',
      'RAM vs Đĩa I/O & Bộ nhớ phụ',
    ],
    focus: 'I/O O(log_M N) · RAM O(log₂ N)',
    target: 21,
    range: '21 – 26',
  },
  {
    num: '05',
    title: 'Biến thể & Ứng dụng thực tế',
    points: [
      'B+ Tree (liên kết lá, copy-up)',
      'B* Tree (phân phối lại, tách 2→3)',
      'InnoDB, Apple HFS+ & Berkeley DB',
      'XFS (cntbt/bnobt) & CoW B-tree',
    ],
    focus: 'B+ / B* · XFS · CoW Snapshot',
    target: 27,
    range: '27 – 39',
    capstone: true,
  },
];

const slide02: SlideDef = {
  number: 2,
  title: 'Nội dung trình bày',
  chapter: 'Mục lục',
  theme: 'toc',
  stepCount: 2,
  leadIn:
    '“Đầu tiên mình dựng cây, sau đó chạy ba phép toán, đọc mã Python và đếm chi phí. Cuối cùng cả lớp sẽ dùng hai chỉ mục để tìm chỗ trống trên đĩa.”',
  fullScript:
    'Vậy thì hôm nay chúng mình sẽ giới thiệu cho các bạn những gì về B-tree? Đầu tiên là bài toán thực tế và lý thuyết đằng sau nó. Tiếp theo, chúng mình sẽ giới thiệu cách nó vận hành qua 3 thao tác cơ bản nhất. Sau đó, chúng mình sẽ giới thiệu một cài đặt cơ bản bằng Python, qua đó phân tích độ phức tạp xem nó tối ưu đến đâu. Và cuối cùng là các phiên bản cải tiến và cách người ta ứng dụng B-tree ngoài thực tế.',
  fullView: {
    summary: 'Mục lục 5 phần chính của bài thuyết trình B-tree, hỗ trợ nhảy thẳng tới bất kỳ chương nào.',
    sections: [
      {
        heading: 'Lộ trình 5 chương (Trang 03 → 39)',
        bodyHtml:
          '<ol>' +
          '<li><strong>Bài toán và cơ sở lý thuyết (Trang 03–06):</strong> Động lực bộ nhớ ngoài, đầu vào/đầu ra, M-way Search Tree và định nghĩa B-tree.</li>' +
          '<li><strong>Tìm kiếm, chèn và xóa trên B-tree (Trang 07–14):</strong> Search(17), Insert + split dây chuyền, minh họa xóa, Borrow/Merge, thu gọn gốc và cây quyết định Delete.</li>' +
          '<li><strong>Cài đặt Python và trực quan hóa (Trang 15–20):</strong> BTreeNode, BTree, search, insert/_insert/_split, delete/_get_predecessor/_delete, _fix_underflow (_borrow_from_left/_right, _merge), traverse và chạy thử trực tiếp bằng Python.</li>' +
          '<li><strong>Độ phức tạp thời gian và không gian (Trang 21–26):</strong> Chiều cao h, chi phí các thao tác, kỳ vọng trung bình, RAM vs I/O và bộ nhớ phụ.</li>' +
          '<li><strong>Các biến thể và ứng dụng (Trang 27–39):</strong> B+ Tree (duyệt khoảng, copy-up), B* Tree (phân phối lại, tách 2 thành 3), InnoDB/HFS+/Berkeley DB, bài toán XFS (cntbt, bnobt), chuỗi 3 trang Copy-on-Write B-tree và trang Cảm ơn hoạt họa B-tree.</li>' +
          '</ol>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="toc-layout">
        <header class="toc-top-header">
          <div class="toc-head-left">
            <span class="toc-kicker__tag">LỘ TRÌNH 5 CHƯƠNG · NHÓM 10</span>
            <h1 class="toc-heading">Nội dung <span>trình bày</span></h1>
          </div>
          <div class="toc-stats">
            <div><strong>05</strong><span>Chương</span></div>
            <div><strong>39</strong><span>Trang</span></div>
            <div><strong>Live</strong><span>Python &amp; CoW</span></div>
          </div>
        </header>

        <!-- Horizontal Connected Journey Spine -->
        <div class="toc-spine" aria-hidden="true">
          <div class="toc-spine__track"><div class="toc-spine__fill" data-role="rail"></div></div>
          <div class="toc-spine__dots">
            ${TOC_ITEMS.map((item, idx) => `<span class="toc-spine__dot" data-sdot="${idx}">${item.num}</span>`).join('')}
          </div>
        </div>

        <!-- 5 Vertical Architectural Pillars -->
        <div class="toc-pillars" data-role="list">
          ${TOC_ITEMS.map(
            (item, idx) => `
            <button type="button" class="toc-pillar${item.capstone ? ' toc-pillar--capstone' : ''}" data-toc-idx="${idx}" data-target-slide="${item.target}">
              <div class="toc-pillar__top">
                <span class="toc-pillar__icon">${tocPillarIcon(idx)}</span>
                <span class="toc-pillar__range">Trang ${item.range}</span>
              </div>

              <div class="toc-pillar__body">
                <div class="toc-pillar__num">PHẦN ${item.num}</div>
                <h2 class="toc-pillar__title">${item.title}</h2>
                <ul class="toc-pillar__list">
                  ${item.points.map((pt) => `<li>${pt}</li>`).join('')}
                </ul>
                <div class="toc-pillar__focus">${item.focus}</div>
              </div>

              <div class="toc-pillar__foot">
                <span>Bắt đầu Phần ${item.num}</span>
                <span class="toc-pillar__arrow">→</span>
              </div>
            </button>
          `,
          ).join('')}
        </div>

        <footer class="toc-bottom-bar">
          <p class="toc-hint">Mỗi cột tương ứng một chương — nhấn trực tiếp vào bất kỳ chương nào để nhảy thẳng tới đầu chương đó.</p>
        </footer>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.toc-pillar').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const target = Number(btn.dataset.targetSlide);
        if (target >= 1 && target <= 39) ctx.goToSlide(target);
      });
    });
  },
  renderStep(step, _prev, ctx) {
    const pillars = ctx.slideEl.querySelectorAll<HTMLElement>('.toc-pillar');
    const dots = ctx.slideEl.querySelectorAll<HTMLElement>('.toc-spine__dot');
    const rail = ctx.slideEl.querySelector<HTMLElement>('[data-role="rail"]')!;
    const dest = ctx.slideEl.querySelector<HTMLElement>('[data-role="xfs-dest"]');

    pillars.forEach((p, idx) => {
      p.classList.remove('is-lit', 'is-focus');
      if (step === 1 && idx <= 2) p.classList.add('is-lit');
      if (step === 2) p.classList.add('is-lit');
      if ((step === 1 && idx === 2) || (step === 2 && idx === 4)) p.classList.add('is-focus');
    });

    dots.forEach((d, idx) => {
      d.classList.toggle('is-on', step === 0 ? idx === 0 : step === 1 ? idx <= 2 : true);
      d.classList.toggle('is-now', (step === 0 && idx === 0) || (step === 1 && idx === 2) || (step === 2 && idx === 4));
    });

    rail.style.width = step === 0 ? '10%' : step === 1 ? '55%' : '100%';
    if (dest) dest.classList.toggle('is-visible', step >= 2);
  },
};

// ============================================================================
// SLIDE 03 — Bài toán, đầu vào và đầu ra
// ============================================================================
const slide03: SlideDef = {
  number: 3,
  title: 'Bài toán, đầu vào và đầu ra',
  chapter: '1. Bài toán và cơ sở lý thuyết',
  theme: 'blue',
  stepCount: 3,
  leadIn:
    '“Trên RAM ta đếm so sánh. Nếu mỗi tầng cần đọc thêm một trang trên đĩa, ta còn quan tâm đến chiều cao. Tăng số nhánh giúp giảm số tầng mà vẫn giữ được thứ tự.”',
  fullScript:
    'OK, vậy để bắt đầu, khi nói đến quản lý các cơ sở dữ liệu, hay một trường hợp cụ thể hơn là đi truy vấn hay tìm kiếm dữ liệu bên trong cơ sở dữ liệu đó, có thể các bạn sẽ nghĩ ngay đến Binary Search Tree hay Red-Black Tree. Điểm chung của các loại cây này là mỗi nút chỉ chứa 1 khóa duy nhất và chia làm 2 nhánh con. Nó làm rất tốt nhiệm vụ tìm kiếm với độ phức tạp O(log N) trên cây cân bằng trong RAM. Nhưng khi đem xuống làm việc với bộ nhớ ngoài chậm như ổ cứng HDD/SSD, cây quá cao khiến số lần đọc/ghi đĩa bị đội lên rất nhiều. Khi trang chưa có trong bộ nhớ đệm, đi xuống thêm một tầng có thể cần thêm một lần đọc đĩa. Gặp vấn đề như vậy, người ta nhồi nhiều khóa hơn vào cùng một nút để giảm độ cao của cây — đó là cách B-tree ra đời. Về đầu vào, ta cần bậc M ≥ 3 (tối đa M nhánh con, M − 1 khóa), tập khóa nguyên phân biệt và chuỗi thao tác search(k), insert(k), delete(k). Sau mỗi thao tác, cây tự cân bằng để giữ tốc độ truy xuất O(log N) khi M cố định.',
  fullView: {
    summary: 'Phát biểu bài toán, mục tiêu bộ nhớ ngoài, đầu vào và hợp đồng đầu ra của 3 thao tác cơ bản trên B-tree (đã chuẩn hóa chính tả từ bản Canva).',
    sections: [
      {
        heading: '1. Phát biểu bài toán',
        bodyHtml:
          '<p>Xây dựng cấu trúc dữ liệu B-tree nhằm xử lý một tập hợp các khóa nguyên có thứ tự, hỗ trợ 3 thao tác cơ bản: <strong>Tìm kiếm (Search)</strong>, <strong>Chèn (Insert)</strong> và <strong>Xóa (Delete)</strong>. Các thao tác phải hiệu quả ngay cả khi số lượng khóa lớn, đồng thời duy trì tính cân bằng của cây.</p>',
      },
      {
        heading: '2. Mục tiêu của bài toán',
        bodyHtml:
          '<ul>' +
          '<li>Tối ưu lưu trữ và truy xuất dữ liệu trên bộ nhớ ngoài (ổ cứng HDD và SSD).</li>' +
          '<li>Giảm số lần truy cập trang dữ liệu bằng cách lưu nhiều khóa trong cùng một nút (“một nút vừa một trang”) thay vì mỗi nút 1 khóa như BST.</li>' +
          '<li>Đảm bảo tìm kiếm, chèn và xóa có độ phức tạp ' + texInline('O(\\log N)') + ' (khi ' + texInline('M') + ' cố định).</li>' +
          '</ul>',
      },
      {
        heading: '3. Đầu vào (Input) & Đầu ra (Output)',
        bodyHtml:
          '<p><strong>Input:</strong> Bậc ' + texInline('M \\ge 3') + ' (tối đa ' + texInline('M') + ' con, ' + texInline('M-1') + ' khóa); tập khóa nguyên phân biệt; chuỗi thao tác <code>search(k)</code>, <code>insert(k)</code>, <code>delete(k)</code>.</p>' +
          '<p><strong>Output:</strong></p>' +
          '<ul>' +
          '<li><code>search(k)</code>: trả về vị trí <code>(node, i)</code> nếu tìm thấy, ngược lại trả về <code>None</code>.</li>' +
          '<li><code>insert(k)</code>: trả về <code>True</code> nếu chèn mới thành công, <code>False</code> nếu khóa đã tồn tại.</li>' +
          '<li><code>delete(k)</code>: trả về <code>True</code> nếu xóa thành công, <code>False</code> nếu không tìm thấy khóa.</li>' +
          '</ul>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title">Bài toán <span>đầu vào và đầu ra</span></h1>
        </header>

        <div class="s03-layout">
          <div class="s03-left">
            <div class="s03-visual" data-role="visual"></div>
            <div class="s03-demo" data-role="demo">
              <div class="s03-demo__head">
                <span>Kiểm chứng nhanh trên cây bìa</span>
                <span class="s03-demo__hint">Nhấn để thử trực tiếp</span>
              </div>
              <div class="s03-call-list" data-role="calls">
                <button type="button" class="s03-call" data-call="0">
                  <code>search(17)</code>
                  <span class="badge-ok">(lá [12|17], 1)</span>
                </button>
                <button type="button" class="s03-call" data-call="1">
                  <code>insert(17)</code>
                  <span class="badge-warn">False · đã có</span>
                </button>
                <button type="button" class="s03-call" data-call="2">
                  <code>delete(99)</code>
                  <span class="badge-err">False · không có</span>
                </button>
              </div>
              <div class="s03-demo__note" data-role="contract">
                Quy ước: tìm hụt → <code>None</code> · thêm mới hoặc xóa khóa có thật → <code>True</code>
              </div>
            </div>
          </div>

          <div class="s03-cols">
            <article class="s03-card" data-col="0">
              <div class="s03-card__head">${iconSvg('tree')}<h3>01. Phát biểu bài toán</h3></div>
              <div class="s03-card__body">
                <p>Xây dựng cấu trúc quản lý tập khóa nguyên có thứ tự, hỗ trợ 3 thao tác cơ bản hiệu quả trên dữ liệu lớn và luôn tự <strong>cân bằng</strong>.</p>
                <div class="s03-chip-row"><span>Search</span><span>Insert</span><span>Delete</span></div>
              </div>
            </article>

            <article class="s03-card" data-col="1">
              <div class="s03-card__head">${iconSvg('disk')}<h3>02. Mục tiêu bộ nhớ ngoài</h3></div>
              <div class="s03-card__body">
                <p>Tối ưu đọc/ghi trên <strong>HDD / SSD</strong>: gom nhiều khóa vào cùng <strong>1 nút = 1 trang đĩa</strong> để nén chiều cao cây, giảm số lần đọc trang.</p>
                <div class="s03-metric-pill">1 nút = 1 trang (4–16 KB) · ${texInline('O(\\log N)')}</div>
              </div>
            </article>

            <article class="s03-card" data-col="2">
              <div class="s03-card__head">${iconSvg('input')}<h3>03. Đầu vào (Input)</h3></div>
              <div class="s03-card__body">
                <ul class="s03-list">
                  <li>Bậc nguyên <strong>${texInline('M \\ge 3')}</strong> (tối đa ${texInline('M')} con, ${texInline('M-1')} khóa)</li>
                  <li>Tập khóa nguyên phân biệt có thứ tự</li>
                  <li>Chuỗi <code>search</code> / <code>insert</code> / <code>delete(k)</code></li>
                </ul>
              </div>
            </article>

            <article class="s03-card s03-card--dark" data-col="3">
              <div class="s03-card__head">${iconSvg('output')}<h3>04. Đầu ra (Output)</h3></div>
              <div class="s03-card__body">
                <div class="s03-out-row"><code>search(k)</code><span>(node, i) / <strong>None</strong></span></div>
                <div class="s03-out-row"><code>insert(k)</code><span><strong>True</strong> / False</span></div>
                <div class="s03-out-row"><code>delete(k)</code><span><strong>True</strong> / False</span></div>
              </div>
            </article>
          </div>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.s03-call').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderS03Probe(ctx.slideEl, Number(btn.dataset.call), ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, _prev, ctx) {
    const visual = ctx.slideEl.querySelector<HTMLElement>('[data-role="visual"]')!;
    const demo = ctx.slideEl.querySelector<HTMLElement>('[data-role="demo"]')!;
    const cols = ctx.slideEl.querySelectorAll<HTMLElement>('.s03-card');

    cols.forEach((c, idx) => {
      const visible =
        (step >= 1 && idx <= 1) ||
        (step >= 2 && idx === 2) ||
        (step >= 3 && idx === 3);
      c.classList.toggle('is-dim', !visible);
      c.classList.toggle('is-active-card', (step === 1 && idx === 1) || (step === 2 && idx === 2) || (step === 3 && idx === 3));
    });

    demo.classList.toggle('is-revealed', step >= 3);
    ctx.slideEl.querySelectorAll<HTMLElement>('.s03-call').forEach((callEl, idx) => {
      callEl.classList.toggle('is-lit', step >= 3);
      callEl.classList.toggle('is-selected', step >= 3 && idx === 0);
    });

    if (step >= 3) {
      renderS03Probe(ctx.slideEl, 0, ctx.getReducedMotion());
      return;
    }

    const scene: TreeSceneSpec =
      step === 0
        ? {
            viewBox: [0, 0, 620, 270],
            nodes: [
              { id: 'bst1', x: 155, y: 46, cellW: 50, cellH: 38, keys: [{ id: 'b1', label: '20' }] },
              { id: 'bst2', x: 100, y: 128, cellW: 50, cellH: 38, keys: [{ id: 'b2', label: '10' }] },
              { id: 'bst3', x: 210, y: 128, cellW: 50, cellH: 38, keys: [{ id: 'b3', label: '30', tone: 'muted' }], state: 'muted' },
              { id: 'bst4', x: 155, y: 212, cellW: 50, cellH: 38, keys: [{ id: 'b4', label: '17' }] },
            ],
            edges: [
              { id: 'be1', fromNode: 'bst1', portIndex: 0, toNode: 'bst2' },
              { id: 'be2', fromNode: 'bst1', portIndex: 1, toNode: 'bst3', state: 'muted' },
              { id: 'be3', fromNode: 'bst2', portIndex: 1, toNode: 'bst4' },
            ],
            overlaySvg: `
              <g transform="translate(290, 46)">
                <rect x="0" y="0" width="308" height="176" rx="6" fill="#EEF7FF" stroke="#004AAD" stroke-width="2" stroke-dasharray="6 4"/>
                <text x="154" y="42" text-anchor="middle" fill="#004AAD" font-size="16.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">Trang đĩa (4 KB – 16 KB)</text>
                <text x="154" y="78" text-anchor="middle" fill="#334155" font-size="13.8" font-family="'Be Vietnam Pro', sans-serif">BST chỉ đặt 1 khóa / nút → cây cao,</text>
                <text x="154" y="102" text-anchor="middle" fill="#334155" font-size="13.8" font-family="'Be Vietnam Pro', sans-serif">mỗi tầng có thể tốn thêm 1 lần đọc đĩa.</text>
                <rect x="44" y="124" width="220" height="32" rx="4" fill="#FEF08A" stroke="#B45309" stroke-width="1.6"/>
                <text x="154" y="145" text-anchor="middle" fill="#0F1D3A" font-size="13.5" font-weight="800" font-family="'Be Vietnam Pro', sans-serif">Nhồi nhiều khóa vào 1 nút?</text>
              </g>
            `,
          }
        : step === 1
          ? {
              viewBox: [0, 0, 620, 270],
              nodes: [
                { id: 'bst1', x: 112, y: 46, cellW: 44, cellH: 36, state: 'active', keys: [{ id: 'b1', label: '20', tone: 'active' }] },
                { id: 'bst2', x: 70, y: 128, cellW: 44, cellH: 36, state: 'active', keys: [{ id: 'b2', label: '10', tone: 'active' }] },
                { id: 'bst4', x: 116, y: 212, cellW: 44, cellH: 36, state: 'active', tag: '3 tầng đọc đĩa', tagPos: 'right', tagTone: 'error', keys: [{ id: 'b4', label: '17', tone: 'active' }] },
                {
                  id: 'page-node',
                  x: 452,
                  y: 136,
                  cellW: 48,
                  cellH: 46,
                  state: 'success',
                  showPorts: true,
                  tag: '1 nút = 1 trang · Giảm số tầng',
                  tagPos: 'top',
                  tagTone: 'success',
                  keys: [
                    { id: 'p5', label: '5' },
                    { id: 'p10', label: '10' },
                    { id: 'p17', label: '17', tone: 'success' },
                    { id: 'p20', label: '20' },
                    { id: 'p30', label: '30' },
                  ],
                },
              ],
              edges: [
                { id: 'be1', fromNode: 'bst1', portIndex: 0, toNode: 'bst2', state: 'active', arrow: true },
                { id: 'be3', fromNode: 'bst2', portIndex: 1, toNode: 'bst4', state: 'active', arrow: true },
              ],
              transfers: [
                { id: 'tr-pack', fromX: 205, fromY: 136, toX: 318, toY: 136, ctrlX: 262, ctrlY: 102, label: 'Gom vào 1 trang', tone: 'cobalt' },
              ],
            }
          : {
              viewBox: [0, 0, 620, 270],
              nodes: [
                {
                  id: 'm-root',
                  x: 310,
                  y: 80,
                  cellW: 66,
                  cellH: 46,
                  showPorts: true,
                  tag: 'Tối đa M − 1 khóa (ở đây M = 3 → 2 khóa)',
                  tagTone: 'cobalt',
                  keys: [
                    { id: 'k10', label: '10', tone: 'active' },
                    { id: 'k20', label: '20', tone: 'active' },
                  ],
                },
                { id: 'ml0', x: 112, y: 206, cellW: 54, cellH: 42, keys: [{ id: 'k5', label: '5' }, { id: 'k6', label: '6' }] },
                { id: 'ml1', x: 310, y: 206, cellW: 54, cellH: 42, keys: [{ id: 'k12', label: '12' }, { id: 'k17', label: '17' }] },
                { id: 'ml2', x: 508, y: 206, cellW: 54, cellH: 42, keys: [{ id: 'k30', label: '30' }] },
              ],
              edges: [
                { id: 'me0', fromNode: 'm-root', portIndex: 0, toNode: 'ml0', label: 'nhánh 1' },
                { id: 'me1', fromNode: 'm-root', portIndex: 1, toNode: 'ml1', label: 'nhánh 2' },
                { id: 'me2', fromNode: 'm-root', portIndex: 2, toNode: 'ml2', label: 'nhánh M' },
              ],
            };

    renderTreeScene(visual, scene, { reducedMotion: ctx.getReducedMotion() });
  },
  cancelAnimations(slideEl) {
    const v = slideEl.querySelector<HTMLElement>('[data-role="visual"]');
    if (v) cancelTreeAnimations(v);
  },
};

function renderS03Probe(slideEl: HTMLElement, callIdx: number, reducedMotion: boolean): void {
  const visual = slideEl.querySelector<HTMLElement>('[data-role="visual"]')!;
  slideEl.querySelectorAll<HTMLElement>('.s03-call').forEach((c, idx) => {
    c.classList.toggle('is-selected', idx === callIdx);
  });

  const isSearch = callIdx === 0;
  const isDup = callIdx === 1;
  const isMiss = callIdx === 2;

  const scene: TreeSceneSpec = {
    viewBox: [0, 0, 620, 270],
    nodes: [
      {
        id: 'm-root',
        x: 310,
        y: 80,
        cellW: 66,
        cellH: 46,
        showPorts: true,
        state: 'active',
        tag: isSearch
          ? 'search(17) → gặp tại (lá [12|17], chỉ số 1)'
          : isDup
            ? 'insert(17) → 17 đã tồn tại trong cây ⇒ False'
            : 'delete(99) → 99 > 20, đi nhánh phải ⇒ không có!',
        tagTone: isSearch ? 'success' : isDup ? 'warn' : 'error',
        keys: [
          { id: 'k10', label: '10', tone: !isMiss ? 'active' : 'default' },
          { id: 'k20', label: '20', tone: 'active' },
        ],
      },
      { id: 'ml0', x: 112, y: 206, cellW: 54, cellH: 42, state: 'muted', keys: [{ id: 'k5', label: '5', tone: 'muted' }, { id: 'k6', label: '6', tone: 'muted' }] },
      {
        id: 'ml1',
        x: 310,
        y: 206,
        cellW: 54,
        cellH: 42,
        state: isSearch ? 'success' : isDup ? 'highlight-box' : 'muted',
        keys: [
          { id: 'k12', label: '12', tone: isMiss ? 'muted' : 'default' },
          { id: 'k17', label: '17', tone: isSearch ? 'success' : isDup ? 'active' : 'muted' },
        ],
      },
      {
        id: 'ml2',
        x: 508,
        y: 206,
        cellW: 54,
        cellH: 42,
        state: isMiss ? 'overflow' : 'muted',
        tag: isMiss ? 'Không thấy 99 → False' : undefined,
        tagPos: 'bottom',
        tagTone: 'error',
        keys: [{ id: 'k30', label: '30', tone: isMiss ? 'error' : 'muted' }],
      },
    ],
    edges: [
      { id: 'me0', fromNode: 'm-root', portIndex: 0, toNode: 'ml0', state: 'muted' },
      { id: 'me1', fromNode: 'm-root', portIndex: 1, toNode: 'ml1', state: !isMiss ? 'active' : 'muted', arrow: !isMiss, label: !isMiss ? '10 < 17 < 20' : undefined },
      { id: 'me2', fromNode: 'm-root', portIndex: 2, toNode: 'ml2', state: isMiss ? 'error' : 'muted', arrow: isMiss, label: isMiss ? '99 > 20' : undefined },
    ],
  };

  renderTreeScene(visual, scene, { reducedMotion });
}

// ============================================================================
// SLIDE 04 — Một nút của cây tìm kiếm M nhánh
// ============================================================================
const slide04: SlideDef = {
  number: 4,
  title: 'Một nút của cây tìm kiếm M nhánh',
  chapter: '1. Bài toán và cơ sở lý thuyết',
  theme: 'white',
  stepCount: 3,
  leadIn: '“Ba khóa chia trục số thành mấy khoảng? Nếu mình đưa 65 vào, hãy chỉ nhánh trước khi mình bấm.”',
  fullScript:
    'Để hiểu rõ hơn về cấu trúc của B-Tree, chúng ta sẽ bắt đầu với tiền thân của nó, gọi là M-way Search Tree. Một M-way search tree là cây tìm kiếm mà mỗi nút chứa tối đa M − 1 khóa có thứ tự và tối đa M nhánh con. Như trên hình minh họa với M = 4, mỗi nút có tối đa 4 nhánh và chứa tối đa 3 khóa. Ba khóa 20, 50 và 80 chia các khóa còn lại thành bốn khoảng tăng dần. Ví dụ 65 thuộc khoảng giữa 50 và 80 nên đi xuống cổng thứ ba; còn nếu khóa cần tìm bằng 50 thì gặp ngay tại nút.',
  fullView: {
    summary: 'Cấu trúc một nút của M-way Search Tree với ví dụ M = 4 ([20 | 50 | 80]) và dạng tổng quát r khóa / r + 1 nhánh con.',
    sections: [
      {
        heading: 'Định nghĩa M-way Search Tree',
        bodyHtml:
          '<p>Mỗi nút có tối đa ' + texInline('M') + ' nhánh con (children) và tối đa ' + texInline('M - 1') + ' khóa (keys) được sắp xếp tăng dần.</p>',
      },
      {
        heading: 'Phân hoạch khoảng tìm kiếm',
        bodyHtml:
          '<p>Nếu một nút trong có ' + texInline('r') + ' khóa ' + texInline('[k_1 \\mid k_2 \\mid \\dots \\mid k_r]') + ' thì nó có ' + texInline('r + 1') + ' nhánh con ' + texInline('P_0, P_1, \\dots, P_r') + ' thỏa mãn:</p>' +
          '<ul>' +
          '<li>Mọi khóa trong ' + texInline('P_0 < k_1') + '</li>' +
          '<li>Mọi khóa trong ' + texInline('P_j') + ' nằm giữa ' + texInline('k_j') + ' và ' + texInline('k_{j+1}') + '</li>' +
          '<li>Mọi khóa trong ' + texInline('P_r > k_r') + '</li>' +
          '</ul>',
      },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title"><span>Thế nào là một</span> M-way Search Tree?</h1>
        </header>

        <div class="def-banner">
          Một <strong>M-way search tree</strong> là cây tìm kiếm mà mỗi nút có tối đa <strong>${texInline('M')} nhánh con</strong> và tối đa <strong>${texInline('M - 1')} khóa</strong> được sắp xếp tăng dần.
        </div>

        <div class="s04-grid">
          <div class="s04-stage" data-role="tree"></div>
          <aside class="s04-side">
            <div class="canva-card s04-box">
              <h3>Ví dụ với ${texInline('M = 4')}</h3>
              <div class="metric-row"><span>Tối đa số nhánh con</span><strong>${texInline('M = 4')}</strong></div>
              <div class="metric-row"><span>Tối đa số khóa</span><strong>${texInline('M - 1 = 3')}</strong></div>
              <div class="s04-probe-bar" data-role="probe-bar">
                <span class="s04-probe-lbl">Thử tìm khóa:</span>
                <div class="s04-probe-btns">
                  <button type="button" class="s04-probe-btn" data-probe="15">15</button>
                  <button type="button" class="s04-probe-btn" data-probe="50">50</button>
                  <button type="button" class="s04-probe-btn is-on" data-probe="65">65</button>
                  <button type="button" class="s04-probe-btn" data-probe="95">95</button>
                </div>
              </div>
              <p class="s04-note" data-role="step-note">3 khóa chia trục số thành 4 khoảng tìm kiếm.</p>
            </div>
            <div class="canva-card s04-box s04-gen" data-role="gen-box">
              <h3>Tổng quát hóa</h3>
              <p>Nút trong có ${texInline('r')} khóa ${texInline('[k_1 \\mid \\dots \\mid k_r]')} sẽ có ${texInline('r + 1')} cổng con ${texInline('P_0 \\dots P_r')}:</p>
              <ul class="s04-conds">
                <li>${texInline('P_0 < k_1')}</li>
                <li>${texInline('k_1 < P_1 < k_2')}</li>
                <li>${texInline('\\dots')}</li>
                <li>${texInline('P_r > k_r')}</li>
              </ul>
              <div class="s04-gen-foot">Nút <strong>r khóa</strong> luôn chia trục số thành <strong>r + 1 khoảng rời nhau</strong>.</div>
            </div>
          </aside>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.s04-probe-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const val = Number(btn.dataset.probe);
        renderS04Scene(ctx.slideEl, 2, val, ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderS04Scene(ctx.slideEl, step, 65, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

function renderS04Scene(slideEl: HTMLElement, step: number, probeKey: number, reducedMotion: boolean): void {
  const treeBox = slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
  const note = slideEl.querySelector<HTMLElement>('[data-role="step-note"]')!;
  const genBox = slideEl.querySelector<HTMLElement>('[data-role="gen-box"]')!;
  const probeBar = slideEl.querySelector<HTMLElement>('[data-role="probe-bar"]')!;

  genBox.classList.toggle('is-dim', step < 3);
  probeBar.classList.toggle('is-dim', step !== 2);
  slideEl.querySelectorAll<HTMLElement>('.s04-probe-btn').forEach((b) => {
    b.classList.toggle('is-on', step === 2 && Number(b.dataset.probe) === probeKey);
  });

  const isGen = step === 3;
  const isProbe = step === 2;
  const isHit50 = isProbe && probeKey === 50;
  const targetPort = !isProbe || isHit50 ? -1 : probeKey < 20 ? 0 : probeKey < 50 ? 1 : probeKey < 80 ? 2 : 3;

  const nodes: TreeSceneSpec['nodes'] = [
    {
      id: 'mway-node',
      x: 370,
      y: 78,
      cellW: 96,
      cellH: 52,
      showPorts: true,
      tag: isGen
        ? 'Nút trong: r khóa → r + 1 con'
        : isHit50
          ? '50 = 50 · Khớp ngay tại nút!'
          : isProbe
            ? `Đang định tuyến khóa ${probeKey} → đi Cổng ${targetPort}`
            : 'M = 4 · Tối đa 3 khóa',
      tagTone: isHit50 ? 'success' : isProbe ? 'warn' : 'cobalt',
      keys: isGen
        ? [
            { id: 'mw-k1', label: 'k₁', tone: 'guide' },
            { id: 'mw-k2', label: 'k₂', tone: 'guide' },
            { id: 'mw-kr', label: '… kᵣ', tone: 'guide' },
          ]
        : [
            { id: 'mw-k1', label: '20' },
            { id: 'mw-k2', label: '50', tone: isHit50 ? 'success' : 'default' },
            { id: 'mw-kr', label: '80' },
          ],
    },
  ];

  const edges: TreeSceneSpec['edges'] = [];

  if (step >= 1) {
    const ranges = isGen
      ? [
          { id: 'p0', x: 105, label: 'P₀', sub: 'x < k₁' },
          { id: 'p1', x: 280, label: 'P₁', sub: 'k₁ < x < k₂' },
          { id: 'p2', x: 460, label: 'P₂', sub: 'k₂ < x < kᵣ' },
          { id: 'p3', x: 635, label: 'Pᵣ', sub: 'x > kᵣ' },
        ]
      : [
          { id: 'p0', x: 105, label: 'x < 20', sub: 'Cổng 0' },
          { id: 'p1', x: 280, label: '20 < x < 50', sub: 'Cổng 1' },
          { id: 'p2', x: 460, label: '50 < x < 80', sub: 'Cổng 2' },
          { id: 'p3', x: 635, label: 'x > 80', sub: 'Cổng 3' },
        ];
    ranges.forEach((r, idx) => {
      const isAct = targetPort === idx;
      nodes.push({
        id: r.id,
        x: r.x,
        y: 214,
        cellW: 136,
        cellH: 48,
        state: isAct ? 'active' : 'normal',
        keys: [{ id: `rng-${idx}`, label: r.label, sublabel: r.sub, tone: isAct ? 'active' : 'guide' }],
      });
      edges.push({
        id: `e-mw-${idx}`,
        fromNode: 'mway-node',
        portIndex: idx,
        toNode: r.id,
        state: isAct ? 'active' : 'normal',
        arrow: true,
      });
    });
  }

  // Clean number-line partition BELOW the 4 portals (ZERO collision with curved arrows!)
  const probeXMap: Record<number, number> = { 15: 98, 50: 320, 65: 400, 95: 558 };
  const segCoords: Record<number, [number, number]> = {
    0: [24, 170],
    1: [170, 320],
    2: [320, 480],
    3: [480, 626],
  };
  const px = probeXMap[probeKey] ?? 400;
  const activeSeg = targetPort >= 0 ? segCoords[targetPort] : null;

  const numberLineSvg =
    step === 1 || step === 2
      ? `
      <g transform="translate(45, 314)">
        <rect x="0" y="-34" width="650" height="62" rx="4" fill="#F8FBFF" stroke="#BFDBFE" stroke-width="1.4"/>
        <text x="16" y="-17" fill="#64748B" font-size="10.5" font-weight="800" font-family="'IBM Plex Mono', monospace">TRỤC SỐ PHÂN HOẠCH</text>
        <line x1="24" y1="4" x2="626" y2="4" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
        ${activeSeg ? `<line class="s04-numline-hl" x1="${activeSeg[0]}" y1="4" x2="${activeSeg[1]}" y2="4" stroke="#5284FF" stroke-width="6.5" stroke-linecap="round"/>` : ''}
        <circle cx="170" cy="4" r="5.5" fill="#004AAD"/><text x="170" y="21" text-anchor="middle" fill="#004AAD" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">20</text>
        <circle cx="320" cy="4" r="5.5" fill="${isHit50 ? '#16A34A' : '#004AAD'}"/><text x="320" y="21" text-anchor="middle" fill="${isHit50 ? '#15803D' : '#004AAD'}" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">50</text>
        <circle cx="480" cy="4" r="5.5" fill="#004AAD"/><text x="480" y="21" text-anchor="middle" fill="#004AAD" font-size="12" font-weight="800" font-family="'IBM Plex Mono', monospace">80</text>
        ${
          isProbe
            ? `<circle class="s04-probe-ring" cx="${px}" cy="4" r="13" fill="none" stroke="${isHit50 ? '#16A34A' : '#F59E0B'}" stroke-width="2"/>
               <circle cx="${px}" cy="4" r="7" fill="${isHit50 ? '#DCFCE7' : '#FEF08A'}" stroke="${isHit50 ? '#15803D' : '#B45309'}" stroke-width="2.4"/>
               <text x="${px}" y="-11" text-anchor="middle" fill="${isHit50 ? '#15803D' : '#B45309'}" font-size="12.5" font-weight="800" font-family="'IBM Plex Mono', monospace">${probeKey}${isHit50 ? ' (Khớp!)' : ''}</text>`
            : ''
        }
      </g>`
      : '';

  renderTreeScene(
    treeBox,
    {
      viewBox: [0, 0, 740, 365],
      nodes,
      edges,
      underlaySvg: numberLineSvg,
    },
    { reducedMotion },
  );

  note.innerHTML =
    step === 0
      ? 'Nút <code>[20 | 50 | 80]</code> có 4 cổng chờ phía dưới.'
      : step === 1
        ? '3 khóa chia trục số thành đúng 4 khoảng ứng với 4 cổng con.'
        : step === 2
          ? isHit50
            ? 'Thử <strong>50</strong>: trùng ngay khóa giữa tại nút → dừng tìm kiếm!'
            : `Thử <strong>${probeKey}</strong>: rơi vào khoảng Cổng ${targetPort} → rẽ xuống nhánh ${targetPort}.`
          : 'Tổng quát: nút trong <em>r</em> khóa có <em>r + 1</em> con (tối đa <em>M</em> con, <em>M − 1</em> khóa).';
}

// ============================================================================
// SLIDE 05 — Từ M-way search tree đến B-tree
// ============================================================================
const slide05: SlideDef = {
  number: 5,
  title: 'Từ M-way search tree đến B-tree',
  chapter: '1. Bài toán và cơ sở lý thuyết',
  theme: 'blue',
  stepCount: 3,
  leadIn: '“Cân bằng ở đây có nghĩa rất cụ thể. Chọn bất kỳ lá nào, số cạnh đi từ gốc đến lá ấy đều bằng nhau.”',
  fullScript:
    'Chỉ M-way search tree là chưa đủ, vì nó chưa có ràng buộc về mức lấp đầy và độ sâu của lá — ta vẫn có thể tạo cây lệch. Để trở thành B-tree hoàn chỉnh, ngoài 2 điều kiện giới hạn trên của M-way search tree (tối đa M nhánh con và M − 1 khóa tăng dần), ta bổ sung 2 ràng buộc quan trọng: thứ nhất là mức độ lấp đầy tối thiểu — đặt t = ⌈M/2⌉, mọi nút trong không phải gốc có ít nhất t nhánh con và mọi nút không phải gốc chứa ít nhất t − 1 khóa (riêng gốc nếu không phải lá có ít nhất 2 con); thứ hai là tính cân bằng tuyệt đối — tất cả nút lá nằm trên cùng một mức nên mọi đường từ gốc đến lá có cùng độ dài.',
  fullView: {
    summary: '4 tính chất định nghĩa B-tree bậc M cùng ngoại lệ của nút gốc và nút lá.',
    sections: [
      {
        heading: 'Bốn tính chất của B-tree bậc M',
        bodyHtml:
          '<ol>' +
          '<li><strong>Số nhánh tối đa:</strong> Mỗi nút có tối đa ' + texInline('M') + ' nhánh con.</li>' +
          '<li><strong>Số khóa tối đa:</strong> Mỗi nút chứa tối đa ' + texInline('M - 1') + ' khóa sắp xếp tăng dần.</li>' +
          '<li><strong>Mức độ lấp đầy tối thiểu:</strong> Đặt ' + texInline('t = \\lceil M/2 \\rceil') + '. Mỗi nút trong khác gốc có ít nhất ' + texInline('t') + ' con; mọi nút khác gốc có ít nhất ' + texInline('t - 1') + ' khóa.</li>' +
          '<li><strong>Tính cân bằng:</strong> Tất cả nút lá nằm cùng một mức — mọi đường từ gốc đến lá đều dài bằng nhau.</li>' +
          '</ol>',
      },
      {
        heading: 'Ngoại lệ của gốc và lá',
        bodyHtml: '<p>Nút gốc có ít nhất <strong>2 nhánh con</strong> nếu không phải nút lá; nút lá không có nhánh con.</p>',
      },
    ],
    formulas: [
      { label: 'Ngưỡng tối thiểu t', tex: 't = \\lceil M/2 \\rceil, \\quad \\text{min\\_keys} = t - 1' },
    ],
  },
  mount(ctx) {
    ctx.slideEl.innerHTML = `
      <div class="slide-frame">
        <header class="slide-header">
          <h1 class="slide-title">Từ <span>M-way Search Tree</span> đến <span>B-tree</span></h1>
        </header>

        <div class="def-banner def-banner--dark">
          B-tree bổ sung <strong>ràng buộc mức độ lấp đầy</strong> và <strong>tính cân bằng tuyệt đối</strong> lên M-way search tree.
        </div>

        <div class="s05-grid">
          <div class="s05-props">
            <button type="button" class="prop-item" data-prop="0" data-s05-step="1">
              <span class="prop-badge">01</span>
              <div class="prop-body">
                <div class="prop-top"><strong>Số nhánh tối đa</strong><span class="prop-kind">Kế thừa M-way</span></div>
                <p>Mỗi nút có tối đa ${texInline('M')} nhánh con ứng với các khoảng tìm kiếm.</p>
              </div>
            </button>
            <button type="button" class="prop-item" data-prop="1" data-s05-step="1">
              <span class="prop-badge">02</span>
              <div class="prop-body">
                <div class="prop-top"><strong>Số khóa tối đa</strong><span class="prop-kind">Kế thừa M-way</span></div>
                <p>Mỗi nút chứa tối đa ${texInline('M - 1')} khóa, sắp xếp tăng dần.</p>
              </div>
            </button>
            <button type="button" class="prop-item" data-prop="2" data-s05-step="2">
              <span class="prop-badge prop-badge--new">03</span>
              <div class="prop-body">
                <div class="prop-top"><strong>Lấp đầy tối thiểu</strong><span class="prop-kind prop-kind--new">Ràng buộc B-tree</span></div>
                <p>Đặt ${texInline('t = \\lceil M/2 \\rceil')}. Nút trong khác gốc có ${texInline('\\ge t')} con; nút khác gốc có ${texInline('\\ge t - 1')} khóa.</p>
              </div>
            </button>
            <button type="button" class="prop-item" data-prop="3" data-s05-step="3">
              <span class="prop-badge prop-badge--new">04</span>
              <div class="prop-body">
                <div class="prop-top"><strong>Tính cân bằng tuyệt đối</strong><span class="prop-kind prop-kind--new">Ràng buộc B-tree</span></div>
                <p>Mọi nút lá nằm cùng một mức — đường từ gốc đến mọi lá đều bằng nhau.</p>
              </div>
            </button>
          </div>

          <div class="s05-right">
            <div class="s05-tree-box" data-role="tree"></div>
            <div class="s05-exception" data-role="exc">
              <strong>Ngoại lệ:</strong> Root có ít nhất <strong>2 nhánh con</strong> nếu không phải nút lá; nút lá không có nhánh con.
            </div>
          </div>
        </div>
      </div>
    `;

    ctx.slideEl.querySelectorAll<HTMLButtonElement>('.prop-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetStep = Number(btn.dataset.s05Step || '1');
        renderS05View(ctx.slideEl, targetStep, ctx.getReducedMotion());
      });
    });
  },
  renderStep(step, _prev, ctx) {
    renderS05View(ctx.slideEl, step, ctx.getReducedMotion());
  },
  cancelAnimations(slideEl) {
    const t = slideEl.querySelector<HTMLElement>('[data-role="tree"]');
    if (t) cancelTreeAnimations(t);
  },
};

function renderS05View(slideEl: HTMLElement, step: number, reducedMotion: boolean): void {
  const treeBox = slideEl.querySelector<HTMLElement>('[data-role="tree"]')!;
  const props = slideEl.querySelectorAll<HTMLElement>('.prop-item');
  const exc = slideEl.querySelector<HTMLElement>('[data-role="exc"]')!;

  props.forEach((p, idx) => {
    const lit =
      (step >= 1 && idx <= 1) ||
      (step >= 2 && idx === 2) ||
      (step >= 3 && idx === 3);
    p.classList.toggle('is-lit', lit);
    p.classList.toggle('is-current', (step === 1 && idx <= 1) || (step === 2 && idx === 2) || (step === 3 && idx === 3));
  });
  exc.classList.toggle('is-lit', step >= 2);

  const leafDefs = [
    { id: 'f0', x: 58, keys: ['5', '10'], parent: 'n0', port: 0 },
    { id: 'f1', x: 158, keys: ['25', '30'], parent: 'n0', port: 1 },
    { id: 'f2', x: 258, keys: ['45', '50'], parent: 'n1', port: 0 },
    { id: 'f3', x: 358, keys: ['65', '70'], parent: 'n1', port: 1 },
    { id: 'f4', x: 458, keys: ['85', '90'], parent: 'n2', port: 0 },
    { id: 'f5', x: 558, keys: ['105', '110'], parent: 'n2', port: 1 },
    { id: 'f6', x: 658, keys: ['125', '130'], parent: 'n2', port: 2 },
  ];

  const nodes: TreeSceneSpec['nodes'] = [
    {
      id: 'r',
      x: 358,
      y: 52,
      cellW: 48,
      cellH: 38,
      state: step === 2 ? 'active' : 'normal',
      tag: step === 2 ? 'Gốc: ≥ 2 con (đang có 3)' : undefined,
      tagTone: 'cobalt',
      keys: [
        { id: 'k40', label: '40', tone: step === 2 ? 'active' : 'default' },
        { id: 'k80', label: '80', tone: step === 2 ? 'active' : 'default' },
      ],
    },
    {
      id: 'n0',
      x: 112,
      y: 148,
      cellW: 46,
      cellH: 36,
      state: step === 2 ? 'highlight-box' : 'normal',
      tag: step === 2 ? '≥ t−1 = 1 khóa · ≥ t = 2 con' : undefined,
      tagPos: 'top',
      tagTone: 'warn',
      keys: [{ id: 'k20', label: '20' }],
    },
    {
      id: 'n1',
      x: 310,
      y: 148,
      cellW: 46,
      cellH: 36,
      keys: [{ id: 'k60', label: '60' }],
    },
    {
      id: 'n2',
      x: 558,
      y: 148,
      cellW: 52,
      cellH: 36,
      state: step === 1 ? 'active' : 'normal',
      tag: step === 1 ? '2 khóa (≤ M−1) · 3 nhánh (≤ M)' : undefined,
      tagTone: 'cobalt',
      keys: [
        { id: 'k100', label: '100', tone: step === 1 ? 'active' : 'default' },
        { id: 'k120', label: '120', tone: step === 1 ? 'active' : 'default' },
      ],
    },
  ];

  const edges: TreeSceneSpec['edges'] = [
    { id: 'er0', fromNode: 'r', portIndex: 0, toNode: 'n0', state: step === 3 ? 'active' : 'normal', arrow: step === 3, label: step === 3 ? 'cạnh 1' : undefined },
    { id: 'er1', fromNode: 'r', portIndex: 1, toNode: 'n1' },
    { id: 'er2', fromNode: 'r', portIndex: 2, toNode: 'n2', state: step === 3 ? 'active' : 'normal', arrow: step === 3, label: step === 3 ? 'cạnh 1' : undefined },
  ];

  for (const lf of leafDefs) {
    const isOuter = lf.id === 'f0' || lf.id === 'f6';
    nodes.push({
      id: lf.id,
      x: lf.x,
      y: 256,
      cellW: 41,
      cellH: 34,
      state: step === 3 && isOuter ? 'success' : 'normal',
      keys: lf.keys.map((v) => ({
        id: `k${v}`,
        label: v,
        tone: step === 3 && isOuter ? 'success' : 'default',
      })),
    });
    edges.push({
      id: `e-${lf.id}`,
      fromNode: lf.parent,
      portIndex: lf.port,
      toNode: lf.id,
      state: step === 3 && isOuter ? 'active' : 'normal',
      arrow: step === 3 && isOuter,
      label: step === 3 && isOuter ? 'cạnh 2' : undefined,
    });
  }

  const chips: TreeSceneSpec['chips'] =
    step === 2 ? [{ id: 's05-mchip', x: 582, y: 26, text: 'M = 3 ⇒ t = ⌈3/2⌉ = 2', tone: 'active' }] : [];

  renderTreeScene(
    treeBox,
    {
      viewBox: [0, 0, 718, 326],
      nodes,
      edges,
      chips,
      baselineY:
        step === 3
          ? { y: 292, x1: 16, x2: 702, label: 'Đường chuẩn 7 lá · cùng độ sâu h = 2 cạnh' }
          : undefined,
    },
    { reducedMotion },
  );
}

export const PART1_SLIDES: SlideDef[] = [slide01, slide02, slide03, slide04, slide05];
