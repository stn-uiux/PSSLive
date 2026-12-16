# STN Design System — AI Standalone Styling & Redesign Spec (SSOT · Type 9: Executive Flow Board — Type 4 × Type 6 Fusion)

> **문서 목적:** 사내 익명 투표 1위 **Type 4 (미니멀 플로우 보드)**의 오픈 공간형 캔버스·좌측 즐겨찾기 레일·접이식 노드-그래프 토폴로지 & 통합 미니맵·하단 접이식 분석 드로어에, 2위 **Type 6 (이그제큐티브 히어로)**의 **딥 네이비(`#051D39`) 이그제큐티브 히어로 건전성 카드(발광 시안 링 + 광선 아크)**와 **상단 플로팅 캡슐 필 탭 네비게이션**을 결합한 **Type 9 최종 융합 시안** AI 실행 스펙입니다.
> **추출 기준:** STN Design System 4대 표준 규격 + Type 4 Spatial Flow + Type 6 Executive Hero (`css/type9.css` 오버레이) + PSS Live 실데이터 100% 보존

---

## 0. AI 실행 지침 (전면 UI 리디자인 & 데이터 계약 보존 규칙 — 최우선 준수)

이 문서를 전달받아 화면을 리디자인하는 AI는 반드시 아래 규칙을 따르세요.

### 절대 원칙 (Full UI Redesign with Data-Contract Guardrails)
1. **API·데이터 계약·핵심 액션 보존 / UI 전면 재작성 허용:**
   - **보존 영역:** 기존 API 호출, 데이터 스키마·모델, 비즈니스 로직, 핵심 상태 관리, 라우팅 파라미터, 우클릭 컨텍스트 메뉴·Routing Display 모달·새로고침 등 핵심 운영 액션은 손상 없이 유지하세요.
   - **재작성 허용 영역:** 대상 화면의 **UI 마크업(HTML/JSX), 레이아웃 구조, 차트·토폴로지 시각화 방식, 렌더링 로직**은 Section 4 블루프린트에 맞게 **전면 재작성을 허용**합니다.
2. **없는 데이터 임의 생성 금지 & 제안 지표 투명 표기:** 기존 데이터에 없는 백엔드 필드나 가짜 시계열을 임의로 지어내지 마세요. 기존 데이터에서 파생 계산 가능한 지표(비율·필터·정렬·그룹핑)를 우선 활용하고, 기획 제안용 신규 집계 항목(예: `Optical Ports` 전체 수량)은 반드시 **`API` 확인 배지**와 **`집계 기준 · API` 확인 모달**로 구분 표기하세요.
3. **패키지 설치/import 금지:** 이 프로젝트에는 `@stn-uiux/pub-ui`, ECharts, Chart.js 등 외부 UI/차트 패키지가 설치되어 있지 않습니다. 도넛 차트·토폴로지·스파크라인 등은 모두 **순수 SVG/HTML/CSS**로 구현하세요.
4. **토큰 우선 주입 & 하드코딩 색상 전면 금지:** 먼저 Section 2의 CSS 변수 블록을 `css/stn-tokens.css`에 그대로 주입하고, `css/stn-theme.css`에는 `#fff`, `#121212`, `rgb(...)`, `rgba(...)` 같은 원시 색상을 **단 1건도 직접 쓰지 말고** 반드시 `var(--stn-*)` 시멘틱 토큰만 사용하세요.
5. **`data-theme` 기반 Light(기본) ↔ Dark(전환) 제어:** 최상위 `<html>`의 `data-theme="light"`(기본: Soft-Mist Lavender) ↔ `data-theme="dark"`(Deep Obsidian-Indigo) 전환만으로 모든 캔버스, 글래스 카드, 레일, 독, 차트, 토폴로지, 모달, 인라인 SVG가 즉시 전환되어야 합니다. (`[data-mode]` 호환 유지)
6. **인터랙티브 캔버스 & 반응형 웹 필수 구현:** Section 4.6의 마우스 휠 확대/축소·드래그 팬·더블클릭 맞춤과 Section 5의 3단계 브레이크포인트(Desktop `>=1200px` · Tablet `768~1199px` · Mobile `<=767px`)를 빠짐없이 구현하세요.

### 권장 작업 순서
1. **데이터 계약 분석:** 기존 화면의 데이터 모델(`PSS_MOCK` 또는 API 응답), 핵심 액션(우클릭·드릴다운·모달), 기존 스킨 선택자 우선순위를 파악한다.
2. **토큰 주입:** Section 2의 Type 4 CSS 블록(Pretendard 폰트 + Mist-Lavender / Obsidian / Royal Indigo / Coral / Mint / Blue Warning 토큰)을 `css/stn-tokens.css`에 주입한다.
3. **공간형 셸 구성:** 상단 글로벌 헤더 + 캡슐형 세그먼트 탭(`.deck-pills`), 좌측 원형 플로팅 아이콘 레일(`.t4-rail`), 하단 중앙 플로팅 독(`.mbar`) 및 상향 4열 메가메뉴(`#mega`)를 구성한다.
4. **화면 전면 리디자인 구현:** Section 4 블루프린트에 따라 중앙 인터랙티브 토폴로지 캔버스, 좌측 플로팅 Network Health 패널, 하단 접이식 3열 분석 드로어(도넛↔장애 목록 연동), 카드 전체보기·빈 작업판 프리뷰·탭 우클릭 분할 뷰를 구현한다.
5. **자가 검증:** Section 7 체크리스트로 하드코딩 색상 0건, Light/Dark 대비, Desktop/Tablet/Mobile 반응형, 휠 줌/드래그 팬, 기존 핵심 기능 무손상, 콘솔 에러 0건을 점검한다.

---

## 1. STN 4대 표준 규격 (Strict Rules)

클래스명·prop·CSS 변수를 새로 추가하거나 정리할 때 아래 4가지 규격을 예외 없이 준수합니다.

| 규격 | 표준 값 | 금지 표기 |
|---|---|---|
| **1. Size** | `xs` · `sm` · `md` · `lg` · `xl` (소문자 2글자) | `s`, `m`, `l`, `small`, `medium`, `large`, `XL`, `MD` |
| **2. Severity (등급)** | `critical` · `major` · `minor` · `warning` (기본 상태: `primary`, `secondary`, `success`, `error`, `info`) | `cr`, `mj`, `mn`, `wr`, `warn`, `red`, `alert` |
| **3. Width 프리셋** | `w80` · `w100` · `w120` · `w140` · `w160` · `w180` · `w200` · `full` (`100%`) | `.width-80`, `.width-full`, `.w-200` |
| **4. Semantic Token** | `--stn-*` 시멘틱 토큰만 사용 (미정의 시 `--stn-[도메인]-[속성]-[상태]` 규칙으로 선언 후 사용) | 원시 Hex/RGB/HSL 하드코딩, 출처 불명 변수(`var(--font)` 등) |

---

## 2. 즉시 복붙용 CSS 토큰 블록 (Standalone SSOT — Type 4 Spatial Mist / Obsidian)

> 아래 CSS 블록을 그대로 `stn-tokens.css`에 붙여 넣으면 외부 패키지 없이 모든 `--stn-*` 변수가 `data-theme="light"`(기본) / `data-theme="dark"` 양방향으로 완전히 해석됩니다.

```css
/* ==========================================================================
   STN Design System — Standalone Tokens
   Type 4: Spatial Topology Command OS (Soft-Mist Lavender · Obsidian · Royal Indigo)
   ========================================================================== */
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css');

/* 1. Color Primitives */
:root {
  --stn-static-white: #ffffff;
  --stn-static-black: #000000;

  /* Architectural Mist-Lavender Neutral Ramp */
  --stn-gray-25: #f8f9fd;
  --stn-gray-50: #f3f5fb;
  --stn-gray-75: #eceff8;
  --stn-gray-100: #e3e7f3;
  --stn-gray-150: #d6dceb;
  --stn-gray-200: #c7cee0;
  --stn-gray-250: #b5bdd3;
  --stn-gray-300: #9da6bf;
  --stn-gray-350: #8790aa;
  --stn-gray-400: #727b94;
  --stn-gray-450: #5f677f;
  --stn-gray-500: #4e566c;
  --stn-gray-550: #41485c;
  --stn-gray-600: #293b52;
  --stn-gray-650: #1f3148;
  --stn-gray-700: #16283e;
  --stn-gray-750: #10233a;
  --stn-gray-800: #0b2038;
  --stn-gray-850: #071e38;
  --stn-gray-900: #051d39;
  --stn-gray-950: #031224;

  /* STN Brand Deep Navy Obsidian Ramp (#051D39 Anchored at 800 — Hue 212°) */
  --stn-obsidian-700: #0c3059;
  --stn-obsidian-800: #051d39;
  --stn-obsidian-900: #031326;
  --stn-obsidian-950: #020b17;

  /* Deep Marine Navy Surfaces (Dark Mode Ramp — Harmonized to #051D39 Hue 212°) */
  --stn-navy-600: #143861;
  --stn-navy-650: #0e2c4f;
  --stn-navy-700: #092342;
  --stn-navy-750: #071e39;
  --stn-navy-800: #051d39;
  --stn-navy-850: #04152b;
  --stn-navy-900: #031021;
  --stn-navy-950: #020a16;
  --stn-ice-rim: #7cc4f8;

  /* Royal Indigo / Electric Periwinkle (Type 4 Signature Brand) */
  --stn-blue-50: #eef2ff;
  --stn-blue-100: #dce4ff;
  --stn-blue-200: #b7c6fe;
  --stn-blue-250: #91a6fc;
  --stn-blue-300: #6c85fa;
  --stn-blue-350: #536ef8;
  --stn-blue-400: #3e5af2;
  --stn-blue-450: #314be0;
  --stn-blue-500: #253dc7;
  --stn-blue-550: #1e32a8;
  --stn-blue-600: #18288a;
  --stn-blue-700: #13206b;

  /* Soft Lavender & Cobalt Ambient Accent */
  --stn-cobalt-75: #e4e1fc;
  --stn-cobalt-250: #6e86fa;
  --stn-cobalt-350: #4c66f5;
  --stn-cobalt-400: #3851e3;
  --stn-cobalt-450: #2940c7;
  --stn-cobalt-500: #1e33ad;
  --stn-cobalt-550: #16278a;

  /* Violet (PANTONE Violet C #440099 Base — Cool Royal Violet, Hue 267°) */
  --stn-violet-50: #f4ecff;
  --stn-violet-250: #b888ff;
  --stn-violet-300: #9c5cff;
  --stn-violet-350: #8338f5;
  --stn-violet-400: #6b1ce0;
  --stn-violet-500: #560cc2;
  --stn-violet-600: #440099;

  /* Purple (PANTONE Purple C #BB29BA Base — Warm Magenta-Purple, Hue 300° · Protection Path) */
  --stn-purple-50: #fceefa;
  --stn-purple-250: #efa1ee;
  --stn-purple-300: #df69de;
  --stn-purple-350: #ce48cd;
  --stn-purple-400: #bb29ba;
  --stn-purple-500: #991e98;
  --stn-purple-600: #781577;

  /* Coral Rose (Critical / Alert Pill — Reference Image 1 Signature) */
  --stn-red-50: #fff0f4;
  --stn-red-300: #f76d94;
  --stn-red-350: #f45381;
  --stn-red-400: #eb3d6f;
  --stn-red-500: #cf2858;
  --stn-red-550: #b31d48;
  --stn-red-600: #911438;

  /* Warm Amber Gold (Major / Warn Pill — Reference Image 1 Signature) */
  --stn-orange-50: #fff7e6;
  --stn-orange-250: #ffb648;
  --stn-orange-300: #f8a427;
  --stn-orange-350: #ef9213;
  --stn-orange-400: #db7d06;
  --stn-orange-500: #b86204;
  --stn-orange-550: #944d04;

  /* Soft Sunshine Yellow (Minor) */
  --stn-yellow-50: #fffce8;
  --stn-yellow-250: #ffe46b;
  --stn-yellow-300: #fbd53d;
  --stn-yellow-350: #f2c318;
  --stn-yellow-400: #e0af06;
  --stn-yellow-500: #be9102;
  --stn-yellow-600: #997300;

  /* Mint Emerald & Aqua (Healthy / Active Nodes — Reference Image 1 & 2 Signature) */
  --stn-teal-50: #e8fbf5;
  --stn-teal-250: #36d9a8;
  --stn-teal-300: #22c796;
  --stn-teal-350: #16b082;
  --stn-teal-400: #119870;
  --stn-teal-500: #0d7d5c;
  --stn-teal-600: #0a6349;

  /* Cyan (STN Brand Cyan #00AEEF Base — Hue 196°) */
  --stn-cyan-50: #e6f8ff;
  --stn-cyan-250: #7cd8fb;
  --stn-cyan-300: #4cc9f8;
  --stn-cyan-350: #22bcf4;
  --stn-cyan-400: #00aeef;
  --stn-cyan-500: #008ec4;
  --stn-cyan-600: #006f99;
  --stn-green-50: #ecfdf3;
  --stn-green-300: #4ade80;
  --stn-green-350: #2dd178;
  --stn-green-400: #22be6a;
  --stn-green-500: #159952;

  /* Opacity Primitives */
  --stn-opacity-black-0: rgba(0, 0, 0, 0);
  --stn-opacity-black-5: rgba(20, 24, 52, 0.045);
  --stn-opacity-black-10: rgba(20, 24, 52, 0.08);
  --stn-opacity-black-15: rgba(20, 24, 52, 0.12);
  --stn-opacity-black-20: rgba(20, 24, 52, 0.18);
  --stn-opacity-black-25: rgba(20, 24, 52, 0.24);
  --stn-opacity-black-35: rgba(12, 15, 34, 0.36);
  --stn-opacity-black-45: rgba(12, 15, 34, 0.48);
  --stn-opacity-black-60: rgba(10, 12, 26, 0.64);

  --stn-opacity-white-5: rgba(255, 255, 255, 0.05);
  --stn-opacity-white-10: rgba(255, 255, 255, 0.1);
  --stn-opacity-white-15: rgba(255, 255, 255, 0.15);
  --stn-opacity-white-25: rgba(255, 255, 255, 0.25);
  --stn-opacity-white-45: rgba(255, 255, 255, 0.48);
  --stn-opacity-white-65: rgba(255, 255, 255, 0.72);
  --stn-opacity-white-80: rgba(255, 255, 255, 0.86);
  --stn-opacity-white-90: rgba(255, 255, 255, 0.95);

  /* 2. Typography */
  --stn-font-family-pretendard: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif;
  --stn-font-display: var(--stn-font-family-pretendard);
  --stn-font-body: var(--stn-font-family-pretendard);
  --stn-font-number: var(--stn-font-family-pretendard);

  --stn-font-size-base: 16px;
  --stn-font-size-base-lg: 15px;
  --stn-font-size-base-md: 14px;
  --stn-font-size-10: calc(var(--stn-font-size-base) * 10 / 16);
  --stn-font-size-11: calc(var(--stn-font-size-base) * 11 / 16);
  --stn-font-size-12: calc(var(--stn-font-size-base) * 12 / 16);
  --stn-font-size-13: calc(var(--stn-font-size-base) * 13 / 16);
  --stn-font-size-14: calc(var(--stn-font-size-base) * 14 / 16);
  --stn-font-size-15: calc(var(--stn-font-size-base) * 15 / 16);
  --stn-font-size-16: var(--stn-font-size-base);
  --stn-font-size-18: calc(var(--stn-font-size-base) * 18 / 16);
  --stn-font-size-20: calc(var(--stn-font-size-base) * 20 / 16);
  --stn-font-size-24: calc(var(--stn-font-size-base) * 24 / 16);
  --stn-font-size-28: calc(var(--stn-font-size-base) * 28 / 16);
  --stn-font-size-32: calc(var(--stn-font-size-base) * 32 / 16);

  --stn-font-weight-regular: 400;
  --stn-font-weight-medium: 500;
  --stn-font-weight-semibold: 600;
  --stn-font-weight-bold: 700;
  --stn-font-weight-extrabold: 800;

  --stn-line-height-tight: 1;
  --stn-line-height-snug: 1.25;
  --stn-line-height-reading-3: 1.35;
  --stn-line-height-default: 1.48;

  /* Semantic Typography */
  --stn-text-heading-lg-size: var(--stn-font-size-28);
  --stn-text-heading-md-size: var(--stn-font-size-24);
  --stn-text-title-lg-size: var(--stn-font-size-18);
  --stn-text-title-md-size: var(--stn-font-size-16);
  --stn-text-title-sm-size: var(--stn-font-size-15);
  --stn-text-body-md-size: var(--stn-font-size-14);
  --stn-text-body-sm-size: var(--stn-font-size-13);
  --stn-text-caption-md-size: var(--stn-font-size-12);
  --stn-text-caption-sm-size: var(--stn-font-size-11);
  --stn-text-label-xs-size: var(--stn-font-size-10);

  /* 3. Spacing, Size & Radius */
  --stn-space-0: 0px;
  --stn-space-2: 2px;
  --stn-space-4: 4px;
  --stn-space-6: 6px;
  --stn-space-8: 8px;
  --stn-space-10: 10px;
  --stn-space-12: 12px;
  --stn-space-14: 14px;
  --stn-space-16: 16px;
  --stn-space-20: 20px;
  --stn-space-24: 24px;
  --stn-space-32: 32px;

  --stn-size-1: 1px;
  --stn-size-2: 2px;
  --stn-size-16: 16px;
  --stn-size-18: 18px;
  --stn-size-20: 20px;
  --stn-size-24: 24px;
  --stn-size-28: 28px;
  --stn-size-32: 32px;
  --stn-size-34: 34px;
  --stn-size-36: 36px;
  --stn-size-38: 38px;
  --stn-size-40: 40px;
  --stn-size-44: 44px;
  --stn-size-56: 56px;

  --stn-radius-0: 0;
  --stn-radius-2: 2px;
  --stn-radius-4: 4px;
  --stn-radius-6: 6px;
  --stn-radius-8: 8px;
  --stn-radius-10: 10px;
  --stn-radius-12: 12px;
  --stn-radius-16: 16px;
  --stn-radius-20: 20px;
  --stn-radius-24: 24px;
  --stn-radius-circle: 999px;

  /* 4. Elevation, Blur & Motion */
  --stn-elevation-z-0: 0;
  --stn-elevation-z-1: 100;
  --stn-elevation-z-dock: 140;
  --stn-elevation-z-dropdown: 160;
  --stn-elevation-z-2: 200;
  --stn-elevation-z-popover: 250;
  --stn-elevation-z-toast: 300;

  --stn-blur-glass: 22px;
  --stn-blur-mega: 28px;

  --stn-motion-duration-fast: 160ms;
  --stn-motion-duration-normal: 240ms;
  --stn-motion-ease-standard: cubic-bezier(0.22, 1, 0.36, 1);

  --stn-bp-sm: 768px;
  --stn-bp-md: 1024px;
  --stn-bp-lg: 1200px;
  --stn-bp-xl: 1440px;
}

@media (max-width: 1439px) {
  :root {
    --stn-font-size-base: var(--stn-font-size-base-lg);
  }
}

@media (max-width: 1199px) {
  :root {
    --stn-font-size-base: var(--stn-font-size-base-md);
  }
}

/* ==========================================================================
   5. Semantic Tokens — LIGHT OPEN SPATIAL MODE (STN Deep Navy · Sky Cyan · Blue)
   ========================================================================== */
:root,
[data-theme='light'],
[data-mode='light'] {
  color-scheme: light;

  --stn-primary: var(--stn-obsidian-800);
  --stn-secondary: var(--stn-cyan-400);
  --stn-accent-blue: var(--stn-blue-400);
  --stn-on-color: var(--stn-static-white);
  --stn-on-primary: var(--stn-static-white);
  --stn-obsidian: var(--stn-obsidian-800);
  --stn-obsidian-hover: var(--stn-obsidian-700);
  --stn-obsidian-fg: var(--stn-static-white);
  --stn-focus-ring: var(--stn-cyan-400);
  --stn-focus-ring-width: 2px;
  --stn-focus-ring-offset: 2px;

  /* Soft-Mist Lavender Architectural Ambient Canvas */
  --stn-gradient-l0-background:
    radial-gradient(circle at 14% 10%, color-mix(in srgb, var(--stn-blue-100) 56%, transparent) 0%, transparent 46%),
    radial-gradient(circle at 86% 84%, color-mix(in srgb, var(--stn-cobalt-75) 68%, transparent) 0%, transparent 50%),
    radial-gradient(circle at 52% 48%, color-mix(in srgb, var(--stn-static-white) 72%, transparent) 0%, transparent 62%),
    linear-gradient(155deg, var(--stn-gray-25) 0%, var(--stn-gray-50) 48%, var(--stn-gray-75) 100%);

  --stn-canvas-dot: color-mix(in srgb, var(--stn-gray-300) 42%, transparent);
  --stn-canvas-wire: color-mix(in srgb, var(--stn-gray-300) 68%, transparent);

  /* Severity & Status (Coral Alert · Amber Warn · Yellow Minor · Blue Warning · Mint Healthy) */
  --stn-critical: var(--stn-red-400);
  --stn-major: var(--stn-orange-350);
  --stn-minor: var(--stn-yellow-350);
  --stn-warning: var(--stn-blue-400);
  --stn-grade-normal: var(--stn-green-400);
  --stn-grade-neutral: var(--stn-gray-350);

  --stn-feedback-success: var(--stn-green-400);
  --stn-feedback-info: var(--stn-blue-400);
  --stn-feedback-warning: var(--stn-orange-350);
  --stn-feedback-error: var(--stn-red-400);

  --stn-severity-fg: var(--stn-gray-800);
  --stn-severity-critical-bg: var(--stn-red-50);
  --stn-severity-critical-border: var(--stn-red-300);
  --stn-severity-major-bg: var(--stn-orange-50);
  --stn-severity-major-border: var(--stn-orange-300);
  --stn-severity-minor-bg: var(--stn-yellow-50);
  --stn-severity-minor-border: var(--stn-yellow-400);
  --stn-severity-warning-bg: var(--stn-blue-50);
  --stn-severity-warning-border: var(--stn-blue-300);

  --stn-text-primary: var(--stn-gray-900);
  --stn-text-secondary: var(--stn-gray-550);
  --stn-text-tertiary: var(--stn-gray-400);
  --stn-text-muted: var(--stn-gray-350);
  --stn-icon-fg: var(--stn-gray-600);
  --stn-icon-fg-muted: var(--stn-gray-350);

  --stn-border-subtle: color-mix(in srgb, var(--stn-gray-200) 62%, transparent);
  --stn-border-strong: var(--stn-gray-200);
  --stn-divider-border: color-mix(in srgb, var(--stn-gray-200) 52%, transparent);

  --stn-elevation-surface-0: var(--stn-gray-50);
  --stn-elevation-surface-widget: var(--stn-opacity-white-80);
  --stn-elevation-surface-2: var(--stn-static-white);

  /* Authentic Frosted Glassmorphism Surfaces (Light Mode — High Clarity + Specular Rim) */
  --stn-glass-header-bg: color-mix(in srgb, var(--stn-static-white) 48%, transparent);
  --stn-glass-sheet-bg: color-mix(in srgb, var(--stn-static-white) 50%, transparent);
  --stn-glass-card-bg: color-mix(in srgb, var(--stn-static-white) 64%, transparent);
  --stn-glass-card-hover-bg: color-mix(in srgb, var(--stn-static-white) 82%, transparent);
  --stn-glass-pill-bg: color-mix(in srgb, var(--stn-static-white) 62%, transparent);
  --stn-glass-border: color-mix(in srgb, var(--stn-static-white) 84%, transparent);
  --stn-glass-border-outer: color-mix(in srgb, var(--stn-gray-200) 48%, transparent);
  --stn-glass-rim: inset 0 1px 0 var(--stn-opacity-white-90), inset 0 0 0 1px color-mix(in srgb, var(--stn-static-white) 44%, transparent);
  --stn-glass-sheen: linear-gradient(145deg, color-mix(in srgb, var(--stn-static-white) 38%, transparent) 0%, color-mix(in srgb, var(--stn-static-white) 6%, transparent) 55%, color-mix(in srgb, var(--stn-cyan-50) 16%, transparent) 100%);

  --stn-tab-bg: color-mix(in srgb, var(--stn-gray-100) 64%, var(--stn-static-white));
  --stn-tab-hover-bg: var(--stn-static-white);
  --stn-tab-sheet-merge: var(--stn-static-white);
  --stn-tab-active-bg: var(--stn-static-white);
  --stn-tab-border-top: var(--stn-cyan-400);
  --stn-tab-border-mid: color-mix(in srgb, var(--stn-cyan-300) 48%, var(--stn-glass-border));
  --stn-tab-active-border: var(--stn-glass-border-outer);
  --stn-tab-active-border-grad: linear-gradient(180deg, var(--stn-glass-border-outer) 0%, var(--stn-glass-border) 100%);
  --stn-tab-fillet-border-grad: linear-gradient(180deg, var(--stn-glass-border) 0%, var(--stn-glass-border) 100%);
  --stn-tab-glow: color-mix(in srgb, var(--stn-cyan-400) 24%, transparent);
  --stn-tab-glow-soft: color-mix(in srgb, var(--stn-cyan-300) 14%, transparent);
  --stn-tab-recess-shadow: inset 0 -4px 8px -5px var(--stn-opacity-black-10);

  /* STN Deep Navy Active Dock & Frosted Glass Mega-Menu */
  --stn-dock-bg: color-mix(in srgb, var(--stn-static-white) 58%, transparent);
  --stn-dock-shadow: 0 12px 34px var(--stn-opacity-black-15), 0 2px 6px var(--stn-opacity-black-5);
  --stn-dock-active-bg: var(--stn-obsidian);
  --stn-dock-active-glow: 0 6px 18px color-mix(in srgb, var(--stn-obsidian-800) 28%, transparent);

  --stn-mega-glass-bg: color-mix(in srgb, var(--stn-static-white) 68%, transparent);
  --stn-mega-shadow: 0 24px 56px var(--stn-opacity-black-15), 0 4px 12px var(--stn-opacity-black-5);
  --stn-mega-item-bg: color-mix(in srgb, var(--stn-static-white) 62%, transparent);
  --stn-mega-item-border: color-mix(in srgb, var(--stn-static-white) 76%, var(--stn-gray-200));
  --stn-mega-item-hover-bg: color-mix(in srgb, var(--stn-static-white) 86%, transparent);
  --stn-mega-item-active-bg: color-mix(in srgb, var(--stn-cyan-50) 76%, transparent);
  --stn-mega-item-active-fg: var(--stn-obsidian-800);

  --stn-chip-bg: color-mix(in srgb, var(--stn-gray-50) 84%, var(--stn-static-white));
  --stn-chip-border: color-mix(in srgb, var(--stn-gray-200) 58%, transparent);

  --stn-dim-bg: color-mix(in srgb, var(--stn-gray-900) 22%, transparent);
  --stn-dim-blur: 6px;
  --stn-shadow-1: 0 4px 14px var(--stn-opacity-black-5);
  --stn-shadow-2: 0 12px 30px var(--stn-opacity-black-10), 0 2px 6px var(--stn-opacity-black-5);
  --stn-shadow-3: 0 18px 44px var(--stn-opacity-black-10);
  --stn-shadow-4: 0 26px 60px var(--stn-opacity-black-15);

  /* Deep Navy Primary & Sky Cyan Outlined Buttons */
  --stn-btn-primary-bg: var(--stn-obsidian);
  --stn-btn-primary-bg-hover: var(--stn-obsidian-hover);
  --stn-btn-primary-bg-pressed: var(--stn-obsidian-900);
  --stn-btn-outlined-border: color-mix(in srgb, var(--stn-cyan-400) 44%, transparent);
  --stn-btn-outlined-border-hover: var(--stn-cyan-400);
  --stn-btn-outlined-bg: color-mix(in srgb, var(--stn-cyan-50) 82%, var(--stn-static-white));
  --stn-btn-outlined-fg: var(--stn-obsidian-800);
  --stn-btn-ghost-bg: color-mix(in srgb, var(--stn-static-white) 90%, transparent);
  --stn-btn-ghost-bg-hover: var(--stn-static-white);
  --stn-btn-ghost-bg-pressed: var(--stn-gray-50);
  --stn-btn-ghost-fg: var(--stn-gray-750);
  --stn-btn-disabled-bg: var(--stn-gray-100);
  --stn-btn-disabled-fg: var(--stn-gray-350);

  --stn-input-bg: var(--stn-static-white);
  --stn-input-border: color-mix(in srgb, var(--stn-gray-200) 72%, transparent);
  --stn-input-fg: var(--stn-gray-850);
  --stn-input-placeholder: var(--stn-gray-350);
  --stn-input-focus: 1px solid var(--stn-cyan-400);
  --stn-input-focus-bg: var(--stn-static-white);
  --stn-input-focus-fg: var(--stn-gray-900);

  --stn-dropdown-menu-bg: color-mix(in srgb, var(--stn-static-white) 94%, transparent);
  --stn-dropdown-menu-border: color-mix(in srgb, var(--stn-gray-200) 64%, transparent);
  --stn-dropdown-menu-hover-bg: var(--stn-cyan-50);
  --stn-dropdown-menu-shadow: 0 16px 40px var(--stn-opacity-black-15);

  --stn-table-th-bg: color-mix(in srgb, var(--stn-gray-50) 86%, var(--stn-static-white));
  --stn-table-th-fg: var(--stn-gray-550);
  --stn-table-th-border: color-mix(in srgb, var(--stn-gray-200) 45%, transparent);
  --stn-table-td-fg: var(--stn-gray-800);
  --stn-table-border: color-mix(in srgb, var(--stn-gray-150) 65%, transparent);
  --stn-table-row-hover: color-mix(in srgb, var(--stn-cyan-50) 58%, var(--stn-static-white));
  --stn-table-row-selected: var(--stn-cyan-400);

  --stn-pop-surface: color-mix(in srgb, var(--stn-static-white) 76%, transparent);
  --stn-pop-border: var(--stn-glass-border);
  --stn-pop-divider: var(--stn-gray-100);
  --stn-pop-title: var(--stn-gray-900);
  --stn-pop-shadow: 0 28px 68px var(--stn-opacity-black-20);
  --stn-toast-bg: var(--stn-obsidian);
  --stn-toast-color: var(--stn-static-white);
  --stn-toast-border: var(--stn-obsidian-700);
  --stn-tooltip-bg-neutral: var(--stn-obsidian);
  --stn-tooltip-fg-neutral: var(--stn-static-white);

  --stn-badge-subtle-bg: var(--stn-opacity-black-5);
  --stn-scroll-track: transparent;
  --stn-scroll-thumb: color-mix(in srgb, var(--stn-gray-300) 55%, transparent);
  --stn-scroll-thumb-hover: color-mix(in srgb, var(--stn-gray-450) 75%, transparent);

  /* Chart & Spatial Topology Semantic Tokens (Light) */
  --stn-chart-series-1: var(--stn-blue-400);
  --stn-chart-series-2: var(--stn-cyan-350);
  --stn-chart-series-3: var(--stn-violet-350);
  --stn-chart-series-4: var(--stn-green-400);
  --stn-chart-series-5: var(--stn-orange-300);
  --stn-chart-series-6: var(--stn-red-350);
  --stn-chart-series-7: var(--stn-gray-350);

  --stn-routing-canvas-bg: var(--stn-gray-25);
  --stn-routing-node-bg: color-mix(in srgb, var(--stn-static-white) 94%, var(--stn-blue-50));
  --stn-routing-node-border: color-mix(in srgb, var(--stn-blue-250) 68%, transparent);
  --stn-routing-card-bg: var(--stn-static-white);
  --stn-routing-card-passive-bg: var(--stn-gray-50);
  --stn-routing-card-border: var(--stn-gray-150);
  --stn-routing-working-stroke: var(--stn-blue-400);
  --stn-routing-protection-stroke: var(--stn-purple-400);
  --stn-routing-fiber-stroke: var(--stn-green-400);
  --stn-routing-port-bg: var(--stn-green-400);
  --stn-routing-port-border: var(--stn-static-white);
  --stn-routing-meta-fg: var(--stn-gray-500);
}

/* ==========================================================================
   6. Semantic Tokens — DARK FLOWTUNE NAVY-CYAN MODE (data-theme="dark")
   ========================================================================== */
[data-theme='dark'],
[data-mode='dark'] {
  color-scheme: dark;

  --stn-primary: var(--stn-cyan-300);
  --stn-secondary: var(--stn-blue-300);
  --stn-accent-blue: var(--stn-blue-300);
  --stn-on-primary: var(--stn-obsidian-950);
  --stn-obsidian: var(--stn-cyan-400);
  --stn-obsidian-hover: var(--stn-cyan-350);
  --stn-obsidian-fg: var(--stn-obsidian-950);
  --stn-focus-ring: var(--stn-cyan-300);

  /* Deep Midnight Navy Spatial Canvas (Zero Dots, FlowTune Dark Depth) */
  --stn-gradient-l0-background:
    radial-gradient(circle at 14% 8%, color-mix(in srgb, var(--stn-cyan-600) 24%, transparent) 0%, transparent 44%),
    radial-gradient(circle at 86% 88%, color-mix(in srgb, var(--stn-blue-600) 28%, transparent) 0%, transparent 48%),
    linear-gradient(155deg, var(--stn-obsidian-950) 0%, var(--stn-navy-850) 48%, var(--stn-obsidian-900) 100%);

  --stn-canvas-dot: color-mix(in srgb, var(--stn-ice-rim) 20%, transparent);
  --stn-canvas-wire: color-mix(in srgb, var(--stn-ice-rim) 30%, transparent);

  --stn-critical: var(--stn-red-350);
  --stn-major: var(--stn-orange-300);
  --stn-minor: var(--stn-yellow-350);
  --stn-warning: var(--stn-blue-300);
  --stn-grade-normal: var(--stn-green-350);
  --stn-grade-neutral: var(--stn-gray-350);

  --stn-severity-fg: var(--stn-static-white);
  --stn-severity-critical-bg: color-mix(in srgb, var(--stn-red-400) 18%, var(--stn-navy-850));
  --stn-severity-critical-border: var(--stn-red-350);
  --stn-severity-major-bg: color-mix(in srgb, var(--stn-orange-350) 18%, var(--stn-navy-850));
  --stn-severity-major-border: var(--stn-orange-300);
  --stn-severity-minor-bg: color-mix(in srgb, var(--stn-yellow-350) 18%, var(--stn-navy-850));
  --stn-severity-minor-border: var(--stn-yellow-300);
  --stn-severity-warning-bg: color-mix(in srgb, var(--stn-blue-400) 20%, var(--stn-navy-850));
  --stn-severity-warning-border: var(--stn-blue-300);

  --stn-text-primary: var(--stn-gray-25);
  --stn-text-secondary: color-mix(in srgb, var(--stn-blue-100) 36%, var(--stn-gray-250));
  --stn-text-tertiary: color-mix(in srgb, var(--stn-blue-200) 28%, var(--stn-gray-350));
  --stn-text-muted: var(--stn-gray-400);
  --stn-icon-fg: color-mix(in srgb, var(--stn-blue-100) 36%, var(--stn-gray-200));
  --stn-icon-fg-muted: var(--stn-gray-400);

  --stn-border-subtle: color-mix(in srgb, var(--stn-ice-rim) 16%, transparent);
  --stn-border-strong: color-mix(in srgb, var(--stn-ice-rim) 30%, transparent);
  --stn-divider-border: color-mix(in srgb, var(--stn-ice-rim) 14%, transparent);

  --stn-elevation-surface-0: var(--stn-navy-900);
  --stn-elevation-surface-widget: color-mix(in srgb, var(--stn-navy-750) 84%, transparent);
  --stn-elevation-surface-2: var(--stn-navy-700);

  /* Authentic Smoked-Navy Frosted Glassmorphism Surfaces (Dark Mode) */
  --stn-glass-header-bg: color-mix(in srgb, var(--stn-navy-800) 52%, transparent);
  --stn-glass-sheet-bg: color-mix(in srgb, var(--stn-navy-800) 48%, transparent);
  --stn-glass-card-bg: color-mix(in srgb, var(--stn-navy-700) 56%, transparent);
  --stn-glass-card-hover-bg: color-mix(in srgb, var(--stn-navy-650) 74%, transparent);
  --stn-glass-pill-bg: color-mix(in srgb, var(--stn-navy-700) 56%, transparent);
  --stn-glass-border: color-mix(in srgb, var(--stn-ice-rim) 28%, transparent);
  --stn-glass-border-outer: color-mix(in srgb, var(--stn-ice-rim) 18%, transparent);
  --stn-glass-rim: inset 0 1px 0 color-mix(in srgb, var(--stn-ice-rim) 34%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--stn-static-white) 6%, transparent);
  --stn-glass-sheen: linear-gradient(145deg, color-mix(in srgb, var(--stn-ice-rim) 13%, transparent) 0%, color-mix(in srgb, var(--stn-static-white) 2%, transparent) 55%, color-mix(in srgb, var(--stn-cyan-400) 7%, transparent) 100%);

  --stn-tab-bg: color-mix(in srgb, var(--stn-navy-850) 80%, transparent);
  --stn-tab-hover-bg: color-mix(in srgb, var(--stn-navy-650) 90%, transparent);
  --stn-tab-sheet-merge: var(--stn-navy-750);
  --stn-tab-active-bg: color-mix(in srgb, var(--stn-obsidian-700) 92%, var(--stn-cyan-600));
  --stn-tab-border-top: var(--stn-cyan-300);
  --stn-tab-border-mid: color-mix(in srgb, var(--stn-cyan-400) 50%, var(--stn-glass-border));
  --stn-tab-active-border: var(--stn-cyan-300);
  --stn-tab-active-border-grad: linear-gradient(180deg, var(--stn-cyan-300) 0%, var(--stn-glass-border) 100%);
  --stn-tab-fillet-border-grad: linear-gradient(180deg, var(--stn-glass-border) 0%, var(--stn-glass-border) 100%);
  --stn-tab-glow: color-mix(in srgb, var(--stn-cyan-400) 38%, transparent);
  --stn-tab-glow-soft: color-mix(in srgb, var(--stn-cyan-300) 20%, transparent);
  --stn-tab-recess-shadow: inset 0 -5px 10px -5px var(--stn-opacity-black-45);

  --stn-dock-bg: color-mix(in srgb, var(--stn-obsidian-800) 56%, transparent);
  --stn-dock-shadow: 0 14px 38px var(--stn-opacity-black-60), 0 0 0 1px color-mix(in srgb, var(--stn-cyan-300) 18%, transparent);
  --stn-dock-active-bg: var(--stn-cyan-400);
  --stn-dock-active-glow: 0 6px 22px color-mix(in srgb, var(--stn-cyan-400) 42%, transparent);

  --stn-mega-glass-bg: color-mix(in srgb, var(--stn-obsidian-800) 64%, transparent);
  --stn-mega-shadow: 0 26px 64px var(--stn-opacity-black-60), 0 0 0 1px color-mix(in srgb, var(--stn-cyan-300) 20%, transparent);
  --stn-mega-item-bg: color-mix(in srgb, var(--stn-obsidian-700) 48%, transparent);
  --stn-mega-item-border: color-mix(in srgb, var(--stn-ice-rim) 22%, transparent);
  --stn-mega-item-hover-bg: color-mix(in srgb, var(--stn-navy-600) 68%, transparent);
  --stn-mega-item-active-bg: color-mix(in srgb, var(--stn-cyan-400) 24%, color-mix(in srgb, var(--stn-obsidian-700) 58%, transparent));
  --stn-mega-item-active-fg: var(--stn-static-white);

  --stn-chip-bg: color-mix(in srgb, var(--stn-obsidian-900) 76%, transparent);
  --stn-chip-border: color-mix(in srgb, var(--stn-ice-rim) 18%, transparent);

  --stn-dim-bg: color-mix(in srgb, var(--stn-obsidian-950) 68%, transparent);
  --stn-dim-blur: 8px;
  --stn-shadow-1: 0 4px 14px var(--stn-opacity-black-25);
  --stn-shadow-2: 0 12px 30px var(--stn-opacity-black-35);
  --stn-shadow-3: 0 18px 46px var(--stn-opacity-black-45);
  --stn-shadow-4: 0 26px 60px var(--stn-opacity-black-60);

  --stn-btn-primary-bg: var(--stn-cyan-400);
  --stn-btn-primary-bg-hover: var(--stn-cyan-350);
  --stn-btn-primary-bg-pressed: var(--stn-cyan-500);
  --stn-btn-outlined-border: color-mix(in srgb, var(--stn-cyan-300) 42%, transparent);
  --stn-btn-outlined-border-hover: var(--stn-cyan-250);
  --stn-btn-outlined-bg: color-mix(in srgb, var(--stn-cyan-500) 20%, var(--stn-obsidian-800));
  --stn-btn-outlined-fg: var(--stn-cyan-250);
  --stn-btn-ghost-bg: color-mix(in srgb, var(--stn-obsidian-700) 74%, transparent);
  --stn-btn-ghost-bg-hover: color-mix(in srgb, var(--stn-navy-600) 88%, transparent);
  --stn-btn-ghost-bg-pressed: var(--stn-obsidian-800);
  --stn-btn-ghost-fg: var(--stn-gray-25);
  --stn-btn-disabled-bg: var(--stn-navy-800);
  --stn-btn-disabled-fg: var(--stn-gray-400);

  --stn-input-bg: var(--stn-obsidian-900);
  --stn-input-border: color-mix(in srgb, var(--stn-ice-rim) 22%, transparent);
  --stn-input-fg: var(--stn-gray-25);
  --stn-input-placeholder: var(--stn-gray-350);
  --stn-input-focus: 1px solid var(--stn-cyan-300);
  --stn-input-focus-bg: color-mix(in srgb, var(--stn-cyan-400) 14%, var(--stn-obsidian-900));
  --stn-input-focus-fg: var(--stn-static-white);

  --stn-dropdown-menu-bg: color-mix(in srgb, var(--stn-obsidian-800) 95%, transparent);
  --stn-dropdown-menu-border: color-mix(in srgb, var(--stn-cyan-300) 22%, transparent);
  --stn-dropdown-menu-hover-bg: var(--stn-obsidian-700);
  --stn-dropdown-menu-shadow: 0 18px 42px var(--stn-opacity-black-60);

  --stn-table-th-bg: var(--stn-obsidian-700);
  --stn-table-th-fg: var(--stn-gray-100);
  --stn-table-th-border: color-mix(in srgb, var(--stn-ice-rim) 18%, transparent);
  --stn-table-td-fg: var(--stn-gray-50);
  --stn-table-border: color-mix(in srgb, var(--stn-ice-rim) 12%, transparent);
  --stn-table-row-hover: color-mix(in srgb, var(--stn-cyan-500) 16%, transparent);
  --stn-table-row-selected: var(--stn-cyan-400);

  --stn-pop-surface: color-mix(in srgb, var(--stn-obsidian-800) 72%, transparent);
  --stn-pop-border: color-mix(in srgb, var(--stn-cyan-300) 22%, transparent);
  --stn-pop-divider: color-mix(in srgb, var(--stn-ice-rim) 14%, transparent);
  --stn-pop-title: var(--stn-static-white);
  --stn-pop-shadow: 0 28px 68px var(--stn-opacity-black-60);
  --stn-toast-bg: var(--stn-obsidian-700);
  --stn-toast-color: var(--stn-static-white);
  --stn-toast-border: color-mix(in srgb, var(--stn-cyan-300) 28%, transparent);
  --stn-tooltip-bg-neutral: var(--stn-obsidian-700);
  --stn-tooltip-fg-neutral: var(--stn-static-white);

  --stn-badge-subtle-bg: color-mix(in srgb, var(--stn-ice-rim) 14%, transparent);
  --stn-scroll-track: transparent;
  --stn-scroll-thumb: color-mix(in srgb, var(--stn-ice-rim) 28%, transparent);
  --stn-scroll-thumb-hover: color-mix(in srgb, var(--stn-ice-rim) 48%, transparent);

  --stn-chart-series-1: var(--stn-blue-300);
  --stn-chart-series-2: var(--stn-cyan-350);
  --stn-chart-series-3: var(--stn-violet-300);
  --stn-chart-series-4: var(--stn-green-350);
  --stn-chart-series-5: var(--stn-orange-300);
  --stn-chart-series-6: var(--stn-red-350);
  --stn-chart-series-7: var(--stn-gray-350);

  --stn-routing-canvas-bg: var(--stn-navy-900);
  --stn-routing-node-bg: color-mix(in srgb, var(--stn-navy-700) 92%, var(--stn-blue-700));
  --stn-routing-node-border: color-mix(in srgb, var(--stn-ice-rim) 30%, transparent);
  --stn-routing-card-bg: var(--stn-navy-750);
  --stn-routing-card-passive-bg: var(--stn-navy-800);
  --stn-routing-card-border: color-mix(in srgb, var(--stn-ice-rim) 22%, transparent);
  --stn-routing-working-stroke: var(--stn-blue-300);
  --stn-routing-protection-stroke: var(--stn-purple-300);
  --stn-routing-fiber-stroke: var(--stn-green-350);
  --stn-routing-port-bg: var(--stn-green-350);
  --stn-routing-port-border: var(--stn-navy-900);
  --stn-routing-meta-fg: color-mix(in srgb, var(--stn-blue-100) 34%, var(--stn-gray-300));
}
```

---

## 3. Type 4 시각 정체성 & 공간형 관제 OS 아키텍처

### 3.1 Look & Feel (Soft-Mist Lavender Glass · Obsidian · Royal Indigo)
- **핵심 인상 (FlowTune Open Spatial OS):** 헤더와 바디를 가르는 불투명 상단 바·경계선을 완전히 제거해 **도트 없는 매끄러운 앰비언트 배경이 화면 최상단부터 끝까지 하나로 탁 트이게 이어지며**, 그 위에 **STN 브랜드 딥 네이비(`#051d39`) Primary + 하늘색(`#00aeef`) Secondary + 보조 블루(`#3e5af2`)** · PANTONE Purple C(`#bb29ba`) · 민트 에메랄드(`#22be6a`) 팔레트의 반투명 글래스 카드가 떠 있는 오픈 캔버스 관제 OS.
- **브랜드 심볼 & 타이포그래피:** 좌측 상단 로고 심볼(`header.top h1::before`)은 Express 광 간선 + 중앙 WSS 프리즘 + Add/Drop 파장 분기를 형상화한 **미니멀 ROADM 기하학 엠블럼**(딥 네이비→하늘색 그라데이션)을 사용하며, 전역 기본 폰트(`body`, `button`, `input`, `table`, `.m`)는 **`Pretendard Variable`**(`tabular-nums` 병행)로 통일합니다.
- **뷰포트 고정 & 그림자 무클리핑 유동 풀하이트 탭 원칙 (Desktop `>= 1200px`):**
  - 외부 페이지(`html`, `body`, `.app`)는 `height: 100vh; overflow: hidden;`으로 **브라우저 전체 스크롤을 원천 차단**하되, 중간 래퍼(`main.grid`, `section.card`, `#view.view`, `.deck-stage`)는 **`overflow: visible`**을 유지해 `.deck-card` 외곽 그림자가 모서리에서 잘리지 않도록 합니다.
  - 상단 탭 카드(`.deck-card`)는 `flex: 1 1 0; height: 100%;`로 **브라우저·모니터 해상도에 따라 유동적으로 남는 높이를 100% 꽉 채웁니다**.
  - **Dashboard**는 표준 데스크톱 해상도(1080p/900p/1440p/4K)에서 **스크롤 없이 한 화면에 완성**되며, 저해상도 창이거나 다른 메뉴(Services, Fault Management, Hardware Inventory 등)의 내용이 길어질 경우 **오직 탭 내부(`.deck-card-body`)에서만 독립 스크롤**됩니다.
- **3단 공간 레이어:**
  - **L0 앰비언트 토폴로지 캔버스:** Light는 도트 패턴 없이 매끄러운 소프트 라벤더-미스트(`#f8f9fd → #eceff8`), Dark는 **딥 옵시디언 인디고(`#080912 → #121526`)**.
  - **L1 프로스트 글래스모피즘 카드 & 플로팅 패널:** 전 카드·패널·레일·메가메뉴·모달·필에 실제 반투명 투과(`50%~68%` Light / `48%~64%` Dark) + 고채도 프로스트 블러(`backdrop-filter: blur(28px) saturate(185%)`) + 대각 유리 반사광(`--stn-glass-sheen`) + 상단·내부 스페큘러 림 하이라이트(`--stn-glass-rim`) + `1px` 글래스 보더(`--stn-glass-border`)와 확산 소프트 섀도우(`--stn-shadow-2`)를 적용.
  - **L2 좌측 원형 아이콘 레일 & 세그먼트 필 탭 & 접이식 드로어:** 좌측 `40×40px` 원형 플로팅 레일(`.t4-rail`, 활성 옵시디언 서클), 상단 캡슐형 세그먼트 탭(`.deck-pills`), 하단 접이식 분석 드로어(`.t4-drawer`).
- **8px 컨트롤 정렬 원칙:** 헤더 캡슐(`34px`), 버튼·입력창·툴바 아이콘(`md: 32px`), 좌측 원형 레일(`40px`), 하단 독 버튼(`36px`), 테이블 행(`36px`)을 일관된 높이 규격으로 정렬.

---

## 4. 핵심 UI 컴포넌트 시각 레시피 (Type 2 기준)

### 4.1 상단 글로벌 헤더 (Single-Row Glass Topbar)
- **구조:** 기존 2단 헤더에서 상단 `.nav`만 높이 `56px`의 투명/반투명 글래스 헤더로 노출하고, 하단 `.crumb` 행은 공간을 차지하지 않도록 처리(내부 `.mbar`만 하단 플로팅 독으로 고정 배치).
- **좌측 브랜드:** 솔리드 파란 박스 대신 **투명 배경 + 시안-블루 네트워크 도트 아이콘(`::before`) + 볼드 워드마크(`18px / 800`)**.
- **우측 상태 캡슐 2종:**
  - **계정 칩 (`#usrChip`):** `height: 34px`, `border-radius: 999px`, `background: var(--stn-glass-pill-bg)`, 얇은 글래스 테두리 + 소프트 섀도우.
  - **경보 요약 칩 (`#bLive`):** `height: 34px`, `border-radius: 999px`, `background: var(--stn-glass-pill-bg)`. 각 등급 카운트(`.ac`)는 무거운 원형 박스 대신 **8px 컬러 원형 도트(`::before`) + 선명한 숫자** 조합으로 컴팩트하게 표시(`● 19  ● 7  ● 3  ● 42`).

### 4.2 심리스 오목 필렛(Concave Fillet) 폴더형 탭 & 메인 글래스 작업판 (`#vtabs` + `#view`)
- **외곽 카드 (`section.card`):** 배경·보더를 투명 처리하여 탭과 작업판 시트가 자연스럽게 분리·결합되도록 구성.
- **탭 바 (`#vtabs`):** `position: static`, 좌측 `24px` 들여쓰기(첫 탭 좌측 오목 곡면 공간 확보), `gap: 8px`, `align-items: flex-end`, 상단 `8px` 패딩(시안 글로우 잘림 방지).
  - **활성 탭 (`aria-selected="true"`):**
    - 상단 `13px` 라운드 + 하단 직결(`height: 41px; margin: 0 3px -1.5px 3px; z-index: 3`), `border: 1.5px solid transparent; border-bottom: 0;`.
    - **연속 그라데이션 발광 보더 & 오목 필렛 일체화:** 탭 본체는 `--stn-tab-active-border-grad`로 상단 선명한 시안(`--stn-tab-border-top`) → `70%` 지점 `--stn-tab-border-mid`로 페이드되고, 좌·우 `12×12px` 오목 필렛(`::before`/`::after`)이 `mask-image` + `--stn-tab-fillet-border-grad`로 `--stn-tab-border-mid`에서 `#view`의 `--stn-glass-border`까지 **단차 없이 하나의 연속 그라데이션 선**으로 이어짐. 하단은 `clip-path: inset(-20px -16px 0px -16px)`로 그림자 번짐을 차단.
    - 텍스트는 선명한 `--stn-text-primary`, 그리드 아이콘과 닫기 `×`는 `--stn-primary`.
  - **비활성 탭:** 공중에 떠 보이지 않도록 `#view` 상단 레일에 밀착(`height: 35px`, `margin: 0`, `border-radius: 12px 12px 0 0`, `border-bottom: 0`, `z-index: 1`)하고 하단 음각 섀도우(`--stn-tab-recess-shadow`)로 시트 뒤쪽에 자연스럽게 안착된 탭 바 형태를 유지.
- **메인 글래스 시트 (`#view`):** 4면 모두 `border-radius: 16px`, `border: 1.5px solid var(--stn-glass-border)`, 상단은 `--stn-tab-sheet-merge`에서 시작해 `--stn-glass-sheet-bg`로 이어지는 그라데이션을 적용해 활성 탭 하단과 색상 단차 없이 일체화.

### 4.3 Type 4 공간형 토폴로지 관제 OS 대시보드 블루프린트 (`.t4-dash`)
> **설계 원칙:** 데이터 카드만 나열하는 정적 대시보드에서 한 단계 진화해, **중앙 대형 인터랙티브 광 네트워크 토폴로지 캔버스**를 중심으로 **상단 텔레메트리·필터 리본**, **좌측 플로팅 Network Health 패널**, **하단 접이식 3열 분석 드로어**를 배치합니다.

#### 4.3.1 상단 텔레메트리 & 필터 리본 (`.t4-topstrip`)
- **좌측 필터:** 빠른 노드·모듈 검색 필(`.t4-search-pill`) + 광 경로 세그먼트 필터(`전체 경로` / `Working` / `Protection` / `광파워 주의`).
- **중앙 인라인 스파크라인 KPI (`.t4-inline-kpis`):** 미니 수직 스파크라인 바와 함께 `1,280 Monitored Objects` · `97.81% Healthy Rate` · `71 Active Alarms`를 한눈에 노출.
- **우측 글로벌 유틸리티 (`#topLive`):** **전역 라이트/다크 테마 전환 원형 버튼(`#bThemeToggle`, `☾/☀`)** + 사용자 필(`#usrChip`) + 알람 요약 필(`#bLive`)을 배치해 어느 화면에서든 즉시 모드를 전환할 수 있습니다.
- **우측 액션 필 (`.t4-ts-right`):** `Routing Display ↗` 1클릭 모달 버튼 + **딥 네이비 `집계 기준 · API` 버튼** + 새로고침 버튼.

#### 4.3.2 중앙 풀블리드 인터랙티브 광 네트워크 토폴로지 캔버스 (`.t4-canvas-wrap` + `.t4-topo-scene`)
- **아키텍처 노드-그래프 카드 (`.t4-node`):** 실장비 5개 ROADM 노드(`TEST-A`, `ILA-A`, `ILA-B`, `ILA-C`, `TEST-B`)를 스모크 프로스트 글래스 카드(`border-radius: 14px`) + **좌상단 밀착 시멘틱 아이콘 코너 배지(`server` 종단 딥네이비/시안 · `play` Working 블루 · `play` Protection 퍼플, 클릭 시 접기/펼치기)** + **내부 상단 방사형 아우라 글로우(`::before`)** + 중앙 정렬 헤더로 표현합니다.
- **중첩 서브 모듈 카드 (`.t4-mod-chip`):** 펼쳐진 노드 내부의 장착 모듈(`OPSB5`, `S6AD600E`, `IR9`, `AHPHG`)을 **좌상단 미니 상태 코너 탭(정상 민트·주의 앰버·장애 코랄)**이 부착된 중첩 서브 카드로 배치합니다.
- **1px 비확대 직교 광선로 · 발광 포트 도트 · 무테두리 인라인 텍스트:** Working/Protection 선로를 확대해도 두꺼워지지 않는 `1px` 비확대 직교 헤어라인(`.t4-span-path`), 노드 양 끝단 발광 포트 도트(`.t4-port-dot`), 박스 없는 미니멀 인라인 텍스트 라벨(`.t4-span-pill`)로 연결합니다(클릭 시 End-to-End Routing Display 오픈).
- **통합 미니맵 + 줌 제어 위젯 (`.t4-minimap.is-docked` + `.t4-mm-zoom`):** 캔버스 우하단에 미니맵 프리뷰와 하단 부착형 `[ −  100%  + ]` 줌 바를 단일 글래스 카드로 통합 배치해 마우스 휠 확대/축소, 드래그 팬, 미니맵 클릭/드래그 이동, 퍼센트 클릭·더블클릭 화면 맞춤을 제공합니다.

#### 4.3.3 좌측 상시 플로팅 반투명 Network Health 패널 (`.t4-float-health`)
- 캔버스 좌측에 접기 버튼 없이 상시 고정 배치되어 핵심 건전성 지표를 항상 한눈에 파악할 수 있으며, 하단 분석 드로어(`.t4-drawer`)와 절대 겹치지 않도록 `.t4-canvas-wrap` 내부에 종속 배치됩니다.
- `전체 관제 대상(1,280)` · `정상 대상 비율(97.81%)` · `유지보수/미사용 제외 표기` · 4상태 클릭 필터(`정상 / 주의 / 장애 / 미확인`) · 비율 리본 · 6종 `By Resource Type`(`Optical Ports [API]` 포함) · `알람 71건 ≠ 장애 대상 9개 (고유 ID 중복제거)` 안내를 수납.

#### 4.3.4 하단 접이식 프로스트 글래스 분석 드로어 (`.t4-drawer`)
- 상단 중앙 쉐브론 핸들(`⌄ / ⌃`)로 드로어를 접어 토폴로지 캔버스를 전체 높이로 확장 가능.
- **3열 구성 (`.t4-drawer-grid`):**
  1. **Alarm Overview (좌열):** `112px` 인터랙티브 SVG 도넛(`Critical` 코랄 / `Major` 앰버 / `Minor` 옐로 / `Warning` 블루) + 4등급 클릭 필터 리스트.
  2. **실시간 장애 ↔ Network & Service Status 탭 패널 (중열):** 테두리 없는 깔끔한 장애 테이블(코랄 `Alert` / 앰버 `Warn` / 블루 `Info` 알약 배지, 도넛·노드 선택과 실시간 연동 필터)과 `Network & Service Status` 2×2 미니 카드(`Routing ↗` 포함) 전환.
  3. **Hardware Inventory (우열):** `56개` 총합 + 세그먼트 프로포션 바 + 2열 범례(양방향 호버 하이라이트).

#### 4.3.5 관제 대상 상태 집계 기준 & 개발팀 데이터 계약 (Data Contract)
- **`집계 기준 · API` 모달 (`openSpecModal()`):** 6종 상태 분류표(`Healthy / Warning / Fault / Unknown` + 제외 `Maintenance / Unused`) 및 개발팀 확인용 API 체크리스트 5개 항목을 내장.

### 4.4 좌측 통합 세로 네비게이션 레일 & 우측 펼침 글래스 메가메뉴 (`#t4Rail` + `#mega`)
- **Desktop (`>= 1200px`) — 좌측 통합 세로 플로팅 레일 (`#t4Rail.t4-rail`):**
  - 기존 하단 플로팅 독(`.mbar`)을 Desktop에서 숨기고(`display: none`), 하단 분석 드로어 가림 없이 전체 뷰포트 높이를 확보합니다(`main.grid { padding-bottom: 14px; padding-left: 76px; }`, `.t4-spatial-shell { height: calc(100vh - 168px); }`).
  - `position: fixed; left: 12px; top: 50%; transform: translateY(-50%); padding: 8px 6px; border-radius: 24px; background: var(--stn-dock-bg); backdrop-filter: blur(var(--stn-blur-glass)) saturate(160%); border: 1px solid var(--stn-glass-border); box-shadow: var(--stn-dock-shadow);`
  - **3단 세로 그룹 구성 (구분선 `.t4-rail-sep` 분리):**
    1. **주 메뉴 팝오버 (`DEP` / `OPS` / `ADM`, `data-rail-mb`):** `42×40px` 라운드 스쿼클(`border-radius: 12px`), 아이콘 + 축약 캡션, 현재 메뉴(.cur) 아웃라인 강조 / 열림(`[aria-expanded="true"]`) 시 브랜드 딥 네이비(`--stn-obsidian`) 활성.
    2. **사용자 커스텀 즐겨찾기 빠른 화면 (`#t4RailViews`, 최대 7개 고정 · `localStorage` 영속 저장):**
       - 기본 5개(`Dashboard` · `Services` · `Fault Management` · `Nodes` · `Physical Connections`)가 고정되며, 메가메뉴 각 항목 우측의 **`★` 별 버튼(`.mi-pin`) 클릭으로 원하는 화면을 자유롭게 고정/해제**할 수 있습니다(고정 아이콘 우클릭으로 즉시 해제, 하단 `기본값 복원` 버튼 제공, 모두 해제 시 `+` 추가 버튼으로 메가메뉴 자동 안내).
       - `38×38px` 원형 아이콘 버튼, 활성 화면은 브랜드 딥 네이비 서클.
    3. **카드 전체보기 (`__overview__`):** `lucide:layout-grid` + 우상단 실시간 열린 카드 수 배지(`.t4-rail-cnt`).
  - 모든 레일 버튼 호버 시 우측으로 플로팅 툴팁 필(`.t4-rail-btn::after`)이 즉시 표시됩니다(**중복 툴팁 방지:** 전역 `#tipbox`가 감지하는 `data-tip` / `title` 대신 전용 `data-rail-tip` 속성만 사용).
- **클릭 버튼 정밀 앵커링 우측 펼침 글래스 메가메뉴 (`#mega`):**
  - Desktop에서는 클릭한 레일 메뉴 버튼(`DEP` / `OPS` / `ADM`)의 실제 화면 좌표(`getBoundingClientRect()`)를 계산해 **바로 우측(`--mega-left`, `--mega-top`)에 밀착해 열리고, 좌측 화살표 노치(`--mega-notch-y`)가 클릭한 아이콘 정중앙을 가리키도록** 동적 정렬합니다(화면 상·하단 경계 자동 클램핑).
  - 단일 컬럼인 `DEPLOY`는 슬림 팝오버(`width: min(440px, calc(100vw - 104px))`), 4열인 `OPERATE`/`ADMINISTER`는 `min(980px, calc(100vw - 104px))`로 콘텐츠 분량에 맞게 자동 조절됩니다.
  - `background: var(--stn-mega-glass-bg); backdrop-filter: blur(var(--stn-blur-mega)) saturate(170%); border: 1px solid var(--stn-glass-border); border-radius: 20px; box-shadow: var(--stn-mega-shadow); z-index: var(--stn-elevation-z-dropdown);`
  - **섹션별 가로 흐르는 그리드 (`.mpane` → `section` 수직 스택 + `.mgrid` 가로 4열):** 기존 세로 다단(항목 수가 적은 열 하단에 빈 여백이 크게 남는 구조)을 폐기하고, 섹션은 수직으로 구분선 배치하고 각 섹션 내부 메뉴 카드는 **가로 4열(`DEPLOY`는 `2×2` 슬림 `580px`)**로 채워 불필요한 여백과 스크롤 없이 모든 메뉴를 한 박스 안에서 한눈에 볼 수 있게 구성합니다.
  - **섹션 제목(`.mpane h5`) & 개별 메뉴 카드(`.mi`) 1:1 시맨틱 아이콘:** 공통 4칸 격자 아이콘 대신 8개 섹션 제목(`.mega-h-ico`)과 34개 전체 메뉴 항목(`.mi-ico`)에 각각 고유한 의미의 `STNIcon`(`lucide:*`)을 부여하며, `★`로 좌측 레일에 고정할 때 **메가메뉴와 동일한 아이콘**이 그대로 표시되어 아이콘 중복·혼동을 방지합니다.
  - **메뉴 미니 카드 (`.mi`):** `border-radius: 12px`, 한 줄 말줄임 설명 + 좌측 `24×24px` 중앙 정렬 아이콘 배지(`.mi-ico`) + 우측 `★` 즐겨찾기 버튼(`.mi-pin`), Hover / 현재 페이지(`[aria-current="page"]`) 시 좌측 `3px` 포인트 바 + `--stn-mega-item-active-bg`.
- **Tablet & Mobile (`<= 1199px`) 자동 적응:**
  - 좌측 레일(`.t4-rail`)을 숨기고 하단 안전 플로팅 독(`.mbar`, `display: flex`)으로 전환되며, `#mega`는 하단에서 상향 바텀 시트로 열립니다.

### 4.5 Services 데이터 테이블 & Routing Display 모달/SVG
- **Services (`.cn`):**
  - 필터 바(`.ndsv`): 글래스 카드(`border-radius: 12px`, `--stn-glass-card-bg`).
  - 상태 탭(`.ndtabs`): 라운드 글래스 세그먼트 바, 활성 탭 하단 `2px solid var(--stn-primary)`.
  - 툴바(`.cnbtn`): `32×32px`, `border-radius: 8px`, 글래스 버튼.
  - **STN 시그니처 테이블 (`table.cnt`):** `border-collapse: separate;`, 둥근 `thead` 알약 바(`36px`, 좌우 `8px` radius, `::after` 세로 구분선), 바디 셀 `36px`, 선택 행(`.on`) 좌측 3px 포인트 + 0%→15% 수직 그라데이션 오버레이.
  - 컨텍스트 메뉴(`.cnmenu`, `.cnsub`): 글래스 플로팅 메뉴(`border-radius: 12px`, `backdrop-filter: blur(18px)`).
- **Routing Display 모달 (`#modal`) & End-To-End SVG (`#rdCv svg`):**
  - Dim Scrim: `background: var(--stn-dim-bg); backdrop-filter: blur(var(--stn-dim-blur));`
  - 모달 패널(`.box`): `background: var(--stn-pop-surface); backdrop-filter: blur(22px); border: 1px solid var(--stn-pop-border); border-radius: 18px; box-shadow: var(--stn-pop-shadow);`
  - 헤더(`.mhead`): `min-height: 56px`, `padding: 12px 20px`, 타이틀 `16~18px / 700`.
  - 상태 칩(`#rdTb .pill`): 4등급 심각도 틴트 + 보더 + `border-radius: 999px` (Pill).
  - 제어 버튼(`[data-rd]`): 모두 `height: 32px` 정렬 (`ref`/`in`/`out`/`fit`은 `8px` radius 글래스 버튼, `Power Monitoring`은 Outlined Pill, `닫기`는 Primary Gradient Pill).
  - **아키텍처 노드-카드형 End-To-End SVG (`#rdCv svg.rd-arch-svg`):**
    - `#rdCv` 배경은 도트 패턴 없이 매끄러운 소프트 미스트 라벤더 앰비언트(`--stn-gradient-l0-background`), 툴바에는 실시간 배율 표시 줌 필(`.rd-zoom-group`, `－ 100% ＋`)을 제공.
    - 각 노드(`.rd-arch-node`)는 확산 섀도우(`#rdNodeShadow`)가 적용된 `rx="18"` 반투명 글래스 카드로 구성하고, 장식용 `−`/`+` 대신 **장비 역할·경로에 대응하는 광전송 벡터 아이콘 배지**(종단 ROADM=옵시디언+셸프 랙 아이콘, Working Amp=로얄 인디고+ITU-T 광증폭기 `▷` 아이콘, Protection Amp=퍼플+광증폭기 `▷` 아이콘) + TID + 우상단 셸프 역할 라벨을 배치해 정상 노드를 주의/장애로 오해하지 않도록 함.
    - 내부 장비 카드(`.rd-arch-card`, `CH=72`, 포트 간격 `SD=8`)는 `rx="12"` 플로팅 미니 카드(`#rdCardShadow`)로 표현하며, 상단에 카드 기능별 벡터 아이콘(`AHPHG` 광증폭기 `▷`, `IR9` WSS 교차스위치, `S6AD600E`/`S8AD600E` DSP 칩, `OPS` 1:2 보호 절체 스위치, `P421-6` 패시브 먹스 사다리꼴)·카드명, 하단에 `Slot` 번호·실측 광파워(`dBm`)를 배치해 중앙 여유 통로로 **초록 점선 노드 내부 Fiber(`.rd-link-fiber`)가 아이콘·텍스트와 겹치지 않고 선명하게 통과**하도록 구성.
    - 광선로는 `--stn-routing-working-stroke`(Working, 로얄 인디고), `--stn-routing-protection-stroke`(Protection, 자홍/퍼플), `--stn-routing-fiber-stroke`(내부 Fiber, 민트 점선)으로 구분하고, 각 구간 파장(`9550 GHz`)과 AZ·ZA 손실 정보는 별도 박스·배경 없이 선 주변에 깔끔한 텍스트(`.rd-freq-txt`, `.rd-loss-top`, `.rd-loss-sub`)로만 표출하며 좌·우 벡터 Client 엔드포인트 배지(`.rd-client-node`)를 배치.
  - **시각화 선 범례 바 & 약어 안내 (`.rd-legend`):** 하단 텍스트 나열 대신 실제 SVG와 동일한 선 두께(`2px` / `1.3px`), 색상 토큰, 점선(`4 3`), 화살표·`✕` 마크를 인라인 SVG 샘플로 표시하는 알약형 범례 칩(`Working`, `Protection`, `노드 내부 Fiber`, `선로 절단 / 구간 이상`, `포트 점`)과 하단 구분선 아래 약어 기준(`Calc 계산 손실 · Meas 실측 손실(LINE 전체 파워) · Comm 개통 손실`, 구간 텍스트 호버 시 원본 전체 문구 툴팁) 및 캔버스 조작 힌트를 함께 제공.

### 4.6 인터랙티브 다이어그램 / 토폴로지 캔버스 UX 표준 (Wheel Zoom · Drag Pan · Double-Click Fit)
> **AI 자동 적용 대상:** Routing Display(`#rdCv`), Network Map, 광경로·토폴로지·셸프 다이어그램 등 **SVG 또는 Canvas 기반의 확대/축소 가능 뷰어 컨테이너**(`＋`/`－`/`맞춤` 줌 컨트롤이 존재하거나 `overflow: auto`로 감싼 SVG/Canvas 영역).

기존 비즈니스 로직이나 SVG 생성 함수는 건드리지 않고, 캔버스 컨테이너에 아래 **3가지 비침습 인터랙션**을 반드시 보강합니다:

1. **커서 앵커 마우스 휠 확대/축소 (`wheel`, `{ passive: false }`):**
   - 캔버스 위에서 휠을 굴리면 `e.preventDefault()`로 페이지/모달 스크롤을 막고 즉시 확대/축소합니다.
   - 1회 틱 배율은 `×1.12` / `÷1.12` (범위 `0.3 ~ 3.5`), **기존 `＋`/`－`/`맞춤` 버튼이 사용하는 단일 줌 상태(예: `RD.z`)를 그대로 공유**합니다.
   - **커서 기준 앵커링:** 줌 전·후 마우스 커서 아래의 SVG 좌표가 같은 화면 위치에 머물도록 `scrollLeft` / `scrollTop`을 자동 보정합니다.
   - **60fps 무깜빡임 갱신:** 휠 이벤트마다 SVG 전체 `innerHTML`을 재생성하지 않고, `<svg>`의 `width`/`height` 속성(`viewBoxWidth * z`, `viewBoxHeight * z`)만 직접 갱신합니다.
2. **좌클릭 드래그 이동 (Drag-to-Pan):**
   - `pointerdown` / `pointermove` / `pointerup` + `setPointerCapture`로 확대된 다이어그램을 자유롭게 패닝합니다.
   - CSS 상태 클래스: 기본 `cursor: grab`, 드래그 중 `.is-panning { cursor: grabbing; user-select: none; }`.
3. **더블클릭 화면 맞춤 (`dblclick`):**
   - 캔버스 더블클릭 시 기존 `맞춤(fit)` 함수와 연동해 한 번에 초기 맞춤 배율로 복귀합니다.
4. **확대 시 1px 일정 선 두께 유지 (Zoom-Invariant 1px Non-Scaling Hairlines):**
   - 토폴로지를 확대(150%~350%)해도 Working, Protection, 노드 내부 Fiber, Client 선이 두꺼워지지 않고 세련된 **`1px` 고정 헤어라인**을 유지하도록 `vector-effect: non-scaling-stroke; stroke-width: 1px;`를 필수 적용합니다(`.rd-link-leg`, `.rd-link-fiber`, `.rd-client-wire`, `.t4-span-path`).
   - 화살표 마커(`#rdAW`, `#rdAP`, `#rdA`)는 `markerUnits="userSpaceOnUse"` + 줌 배율 역보정(`6.2 / Math.max(0.85, z)`)으로 확대 시에도 `1px` 선과 균형 잡힌 크기를 유지합니다.
5. **자동 표시 인터랙티브 전체 미니맵 (Overview Minimap — `.rd-minimap` / `.t4-minimap`):**
   - 전체 토폴로지가 화면에 다 들어올 때는 숨겨 깔끔함을 유지하고, 확대·이동으로 **일부만 화면에 보일 때 우하단에 프로스트 글래스 미니맵을 자동 표시(`.is-visible`)**합니다.
   - 미니맵 안에 전체 노드·Working/Protection 개략도와 현재 보고 있는 영역을 표시하는 **하늘색(`--stn-secondary`) 반투명 뷰포트 박스(`.rd-mm-vp`)**를 실시간 동기화합니다.
   - 미니맵 **클릭 또는 드래그**로 메인 토폴로지 시점을 60fps로 즉시 이동할 수 있습니다.
6. **중복 바인딩 방지:** 모달이 반복 열려도 리스너가 중첩되지 않도록 `container.dataset.stnZoomBound = '1'` 가드를 적용합니다.

#### 표준 구현 레퍼런스 패턴 (AI 적용 기준)
```js
// 기존 줌 상태(예: state.z)와 공유하는 커서 앵커 줌 + 드래그 팬 + 더블클릭 맞춤
function applyCanvasZoom(cv, state, nextZ, clientX, clientY) {
  const sv = cv && cv.querySelector('svg');
  if (!cv || !sv) return;
  const vb = (sv.getAttribute('viewBox') || '').split(' ').map(Number);
  const vbW = vb[2], vbH = vb[3];
  if (!vbW || !vbH) return;

  const prevZ = state.z || 1;
  const clamped = Math.max(0.3, Math.min(3.5, nextZ));
  if (Math.abs(clamped - prevZ) < 0.001) return;

  const rect = cv.getBoundingClientRect();
  const svRect = sv.getBoundingClientRect();
  const viewX = clientX != null ? clientX - rect.left : cv.clientWidth / 2;
  const viewY = clientY != null ? clientY - rect.top : cv.clientHeight / 2;
  const svgX = (clientX != null ? clientX - svRect.left : svRect.width / 2) / prevZ;
  const svgY = (clientY != null ? clientY - svRect.top : svRect.height / 2) / prevZ;

  state.z = clamped;
  sv.setAttribute('width', String(vbW * state.z));
  sv.setAttribute('height', String(vbH * state.z));

  const nextSvRect = sv.getBoundingClientRect();
  const offL = nextSvRect.left - rect.left + cv.scrollLeft;
  const offT = nextSvRect.top - rect.top + cv.scrollTop;
  cv.scrollLeft = Math.max(0, offL + svgX * state.z - viewX);
  cv.scrollTop = Math.max(0, offT + svgY * state.z - viewY);
}

function bindCanvasZoomPan(cv, state, onFit) {
  if (!cv || cv.dataset.stnZoomBound) return;
  cv.dataset.stnZoomBound = '1';

  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    applyCanvasZoom(cv, state, state.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX, e.clientY);
  }, { passive: false });

  let drag = null;
  cv.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, sl: cv.scrollLeft, st: cv.scrollTop, id: e.pointerId };
    cv.classList.add('is-panning');
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    cv.scrollLeft = drag.sl - (e.clientX - drag.x);
    cv.scrollTop = drag.st - (e.clientY - drag.y);
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    cv.classList.remove('is-panning');
    try { cv.releasePointerCapture(e.pointerId); } catch (_) {}
    drag = null;
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('dblclick', () => onFit && onFit());
}
```
```css
/* 표준 캔버스 인터랙션 커서 */
#rdCv, [data-zoom-canvas] { cursor: grab; touch-action: pan-x pan-y; }
#rdCv.is-panning, [data-zoom-canvas].is-panning { cursor: grabbing; user-select: none; }
```

### 4.7 풀폭 카드 덱 탭(Card Deck) · 카드 전체보기(Win+Tab Grid / Radial Burst) · 분할 뷰
1. **풀폭 카드 덱 (`.deck-stage` + `.deck-card` + `.t4-rail`):**
   - 열린 각 화면을 좌·우 피킹 바 없이 **가로 전체를 사용하는 라운드 글래스 카드(`border-radius: 24px`)**로 표현하며, 상단 카드 헤더(`.deck-card-head`)에 타이틀·경로 칩·전체보기(`⊞`)·닫기(`×`)를 배치합니다.
   - 상단 캡슐형 세그먼트 탭 바(`.deck-pills`)에 숫자 번호 대신 **화면별 고유 시맨틱 아이콘 칩(`.vidx`, `STNIcon` 연동 — 좌측 레일·메가메뉴와 동일 아이콘)**, 현재 위치(`1 / 4`), 좌/우 화살표(`‹`/`›`)를 제공하고, 좌측 플로팅 원형 아이콘 레일(`.t4-rail`), **카드 헤더 가로 스와이프**, **키보드 `Alt+←` / `Alt+→`**로 카드를 전환합니다.
2. **하단 플로팅 독 `전체보기` 버튼 (`#bOverview.dock-overview`):**
   - 하단 중앙 플로팅 독(`.mbar`) 우측에 구분선(`.dock-sep`) + **`전체보기` 버튼 + 열린 카드 수 배지(`#dockCnt`)**를 추가합니다.
   - 클릭 시 메인 작업판을 블러·축소(`body.overview-open`)하고 풀스크린 글래스 오버레이(`#cardOverview`)를 엽니다.
3. **카드 전체보기 2가지 배치 모드 (상단 세그먼트 스위처 `.ov-modes`):**
   - **`바둑판 (Win+Tab)` (`data-layout="grid"`):** Windows `Win+Tab` 태스크 뷰처럼 반응형 그리드(`repeat(auto-fit, minmax(290px, 340px))`)로 모든 열린 카드의 **실시간 축소 프리뷰(`.ov-thumb-scale`)**를 정렬합니다.
   - **`중심 확산` (`data-layout="radial"`):** 현재 활성 카드를 중앙에 두고 나머지 열린 카드들이 중심으로부터 방사형 타원 궤도(`--ov-x`, `--ov-y`, `--ov-rot`)로 퍼져 배치되며, 호버 시 해당 카드가 전경(`z-index: 20`, `scale(1.1)`)으로 떠오릅니다.
   - 각 축소 카드 클릭 시 즉시 해당 카드로 확대 복귀, `×` 클릭 시 실시간 카드 닫기 및 재배치, `ESC` 또는 배경 클릭으로 전체보기 종료.
   - 모바일(`<=767px`)에서는 좌·우 피킹 엣지를 숨기고 전체보기 두 모드 모두 터치 친화적인 1열 카드 리스트로 자동 전환합니다.
4. **빈 작업판 & 실시간 화면 미리보기 추천 갤러리 (Empty Workspace — `.empty-workspace`):**
   - **마지막 카드까지 모두 닫기 허용:** 마지막 열린 카드의 `×`를 눌러도 차단하지 않고 모든 카드를 닫으며(`openTabs = []`), 상단 덱 바에 안내 문구(`열린 화면이 없습니다 — 하단 메뉴 또는 아래 추천 미리보기에서 여세요`)와 `기본 4개 카드 열기` 버튼을 제공합니다.
   - **실제 화면 라이브 프리뷰 추천 카드 (`.empty-rec-grid`, 4×2 그리드):** 기존 텍스트 버튼 나열 대신 주요 8개 화면(`Dashboard`, `Services`, `Fault Management`, `Nodes`, `Physical Connections`, `Infrastructure Connections`, `Hardware Inventory`, `Optical Power Trend`)의 **실제 렌더링 축소 미리보기(`.rec-thumb-scale`)**를 카드 갤러리로 표시합니다.
   - **분류 필터 & 원클릭 열기:** `전체 / 관제 핵심 / 연결·서비스 / 장비·도구` 탭 필터와 호버 시 `화면 열기 ↗` 오버레이를 제공하며, 하단 칩 영역에서 기타 메뉴(`Map`, `Subnetworks`, `Equipment Manager` 등)도 바로 열 수 있습니다.
5. **탭 우클릭 컨텍스트 메뉴 & 크롬 스타일 분할 뷰 (`.tab-ctx-menu` + `.deck-stage.is-split`):**
   - **우클릭 메뉴 항목 (4종):** 상단 카드 탭(`.deck-pills [role="tab"]`) 우클릭 시 글래스 컨텍스트 메뉴로 **`새 분할 뷰에 탭 추가`(분할 중일 때 `분할 뷰에서 제거`)**, 구분선, **`닫기 (Ctrl+W)`**, **`다른 탭 닫기`**, **`우측 탭 닫기`**를 제공합니다(대상이 없을 시 자동 비활성화).
   - **분할 뷰 (Split View):**
     - 비활성 탭에서 `새 분할 뷰에 탭 추가` 클릭 시 `현재 탭(좌) | 선택 탭(우)`으로 즉시 2분할 렌더링합니다.
     - 활성 탭에서 클릭 시 좌측에 현재 화면을 유지하고, 우측에 **크롬 분할 뷰 스타일 화면 선택 카드(`.sp-box`)**를 띄워 열려 있는 탭 또는 추천 화면을 선택해 바로 결합할 수 있습니다.
     - 중앙 **드래그 분할 핸들(`.split-resizer`)**로 `28% ~ 72%` 비율 자유 조절(더블클릭 시 `50:50` 복귀), 패널 헤더의 **좌·우 전환(`⇄`) / 오른쪽 화면 변경(`☰`) / 분할 해제(`×`)** 및 상단 탭의 `좌`/`우` 배지를 제공합니다.
     - 분할 뷰 내부의 대시보드 등 콘텐츠는 반폭 카드에 맞춰 자동으로 1열/2열 반응형 적응합니다.

### 4.8 폐쇄망 대응 로컬 Lucide 아이콘 컴포넌트 (`components/stn-icons/` · `<stn-icon>`)
> **100% Iconify Lucide · 폐쇄망 필수 원칙:** 관제/EMS 시스템은 외부 인터넷이 차단된 폐쇄망에서 운영되므로, 외부 CDN 아이콘 API(`<iconify-icon>` 원격 fetch)나 OS 이모지(`👤`, `▾`) 사용을 금지합니다. 모든 아이콘은 **Iconify `lucide` (`https://icon-sets.iconify.design/lucide/`, ISC License)** 단일 세트로 통일하고, SVG 지오메트리를 **`components/stn-icons/` 로컬 독립 컴포넌트 패키지**에 내장해 오프라인으로 관리합니다.

1. **로컬 독립 컴포넌트 파일 구조 (`components/stn-icons/`):**
   - `components/stn-icons/lucide-registry.js` — Iconify Lucide 24×24 SVG 지오메트리 로컬 레지스트리 (64종 내장, Zero Network)
   - `components/stn-icons/stn-icon.js` — `<stn-icon name="lucide:..." size="16">` 웹 컴포넌트 + `window.STNIcon` (`html`, `svg`, `register`, `list`) API
   - `components/stn-icons/README.md` — 폐쇄망 신규 아이콘 추가·사용 가이드
2. **단일 공용 컴포넌트 API (`window.STNIcon` + `<stn-icon>`):**
   - **HTML / 헤더 UI 호출:** `<stn-icon name="lucide:user" size="15"></stn-icon>` 또는 `STNIcon.html('lucide:sun', { size: 16 })` (헤더 사용자 `lucide:user`·`lucide:chevron-down`, 테마 `lucide:sun`/`lucide:moon`, 탭·레일·메가메뉴·툴바 전체 통일).
   - **SVG 다이어그램 내부 호출:** `STNIcon.svg('lucide:play', { cx, cy, size: 13, className: 'rd-node-sym' })` — Routing Display 내부에서도 HTML과 **동일한 로컬 Lucide 레지스트리를 중복 없이 재사용**.
   - **광전송 도메인 Lucide 표준 매핑:** 종단 ROADM `lucide:server` · 광증폭기(ILA/AHPHG) `lucide:play` · 광 보호절체(OPS) `lucide:git-branch` · 패시브 먹스(PSC1-6/P421-6) `lucide:filter` · ROADM WSS(IR9) `lucide:shuffle` · 트랜스폰더(S6AD600E) `lucide:cpu`.
   - **React/Vue 적용 시 대응:** `<StnIcon name="lucide:server" size={16} />` 단일 컴포넌트 + 로컬 JSON/TS 맵(`@iconify-json/lucide` 빌드 타임 번들링)으로 동일하게 구현.
3. **도메인 표준 아이콘 매핑표 (AI 적용 기준):**
   | 용도 / 도메인 | 표준 아이콘 키 | 적용 위치 |
   |---|---|---|
   | Dashboard / 홈 | `lucide:home` | 좌측 레일, 네비게이션 |
   | Services (400GbE) | `lucide:box` | 좌측 레일, Resource Health |
   | Fault Management / 주의 | `lucide:alert-triangle` | 좌측 레일, 알람 상태 |
   | Terminal ROADM / Node (PSS-32) | `lucide:server` | 좌측 레일, Dashboard·Routing Display 노드 배지 |
   | In-Line Optical Amp (ILA / AHPHG) | `stn-optical:edfa` | Dashboard·Routing Display 광증폭기 노드/카드 |
   | Optical Protection Switch (OPS) | `stn-optical:ops-switch` | Routing Display OPS 카드 |
   | ROADM WSS (IR9) | `lucide:shuffle` | Routing Display WSS 카드 |
   | Coherent Transponder (S6AD600E) | `lucide:cpu` | Routing Display 트랜스폰더 카드 |
   | Passive Mux/Demux (PSC1-6 / P421-6) | `stn-optical:mux` | Routing Display 패시브 카드 |
   | Physical / Optical Ports / Infra / Conn | `lucide:git-fork` · `lucide:cable` · `lucide:layers` · `lucide:network` | Resource Health, 좌측 레일 |
   | 상태(정상 · 주의 · 장애) | `lucide:check` · `lucide:alert-mark` · `lucide:x` | 모듈 칩 상태 배지 |
   | 검색 · 새로고침 · 테마 · 전체보기 · 분할 뷰 · 클라이언트 | `lucide:search` · `lucide:refresh-cw` · `lucide:sun`/`moon` · `lucide:layout-grid` · `lucide:columns-2` · `lucide:monitor` | 툴바, 카드 덱, 컨텍스트 메뉴, Routing Display |
   | 메가메뉴 섹션 8종 | `activity`(Status) · `git-fork`(Connections) · `server`(Equipment) · `wrench`(Tools) · `sliders-horizontal`(Config) · `shield`(Security) · `terminal`(Commands) · `help-circle`(Help) | 메가메뉴 8개 섹션 헤더(`.mega-h-ico`) |
   | DEPLOY 4종 | `cable`(Physical) · `route`(Infra) · `package-plus`(Service) · `blocks`(L2) | DEPLOY 메뉴 및 즐겨찾기 레일 |
   | OPERATE 확장 (Map · Subnetworks · Eq · Tools 5종) | `map` · `cloud` · `hard-drive` · `gauge`(CPB) · `trending-up`(Trend) · `clipboard-check`(Audit) · `bar-chart-3`(Capacity) · `file-text`(Report) | OPERATE 메뉴 및 즐겨찾기 레일 |
   | ADMINISTER (Config 3 · Security 8 · CLI 2 · Help 1) | `clock`(NTP) · `bell-ring`(Trap) · `globe`(TZ) · `shield-check`(SysAdm) · `webhook`(API) · `users` · `user-check`(Session) · `scroll-text`(Log) · `archive-restore`(NE Backup) · `key-round`(License) · `database`(DB) · `terminal` · `terminal-square` · `book-open`(Help) | ADMINISTER 메뉴 및 즐겨찾기 레일 |

---

## 5. 반응형 웹 규격 (Responsive Web Breakpoints — 필수 적용)

| 구간 | 브레이크포인트 | 주요 레이아웃 변화 |
|---|---|---|
| **Desktop** | `>= 1200px` | **좌측 통합 세로 플로팅 레일(`.t4-rail`, 주 메뉴 DEP/OPS/ADM + 빠른 화면 + 전체보기, 우측 펼침 4열 메가메뉴)** + 풀폭 공간형 토폴로지 캔버스(`.t4-canvas-wrap`) + 좌측 접이식 Network Health 패널(`.t4-float-health`) + 가림 없는 하단 3열 분석 드로어(`.t4-drawer`), 캡슐형 세그먼트 탭 |
| **Tablet** | `768px ~ 1199px` | 좌측 레일 숨김 → **하단 플로팅 독(`.mbar`) 자동 전환**, 토폴로지 캔버스(`400px`) → Network Health 패널 → 1열 분석 드로어 순차 스택, 메가메뉴 **2열 그리드**, Routing Display 모달 `calc(100vw - 24px)` |
| **Mobile** | `<= 767px` | 헤더 컴팩트 래핑, 상단 인라인 KPI 숨김, 토폴로지 캔버스 터치 핀치/줌, 분석 드로어 장애 테이블 3열 컴팩트(`Node · Description · Status`), 카드 전체보기 1열 리스트, **하단 독 전체 폭 안전 바(`calc(100vw - 24px)`)**, **메가메뉴 1열 바텀 시트(`max-height: 70vh`)** |

---

## 6. 기존 프로젝트 기술 스택별 최소 수정 매핑 팁

- **Plain HTML/CSS/JS:** `css/stn-tokens.css`를 최상단에, `css/stn-theme.css`를 최하단에 연결하고 `<html>`에 `data-theme="light"`(또는 `"dark"`)만 설정. 기존 스킨 선택자 우선순위를 이기기 위해 `:is(html[data-theme], html[data-mode], html[data-skin][data-theme][data-tone])` 패턴 사용.
- **JS 인라인 스타일 대응:** 기존 JS가 `style.top`/`style.left` 또는 인라인 색상을 찍는 경우, 가능하면 CSS 토큰 규칙으로 덮어쓰고 불가피한 SVG 경로 구분 등에만 최소 `data-*` 속성(`data-leg`, `aria-current`)을 추가함.

---

## 7. AI 적용 완료 후 자가 검증 체크리스트

- [ ] **데이터 계약·핵심 액션 보존:** 기존 API·데이터 스키마·핵심 액션(탭 전환, 우클릭 컨텍스트 메뉴, Routing Display, 새로고침)이 손상 없이 유지되면서 Section 4 블루프린트에 맞게 UI가 전면 재작성되었는가?
- [ ] **토큰 100% 준수:** `stn-theme.css`에 하드코딩 Hex/RGB/RGBA 색상이 0건이며 모두 `var(--stn-*)`를 사용하는가?
- [ ] **Type 4 비주얼 & 공간형 셸 재현:** 소프트 미스트 라벤더 앰비언트 캔버스, 브랜드 딥 네이비(`#051d39`)/로얄 인디고/PANTONE Purple C 팔레트, 장비 역할·상태 기반 광전송 벡터 아이콘, 캡슐형 세그먼트 탭, **좌측 통합 세로 레일(DEP/OPS/ADM + 사용자 `★` 즐겨찾기 고정 최대 7개·`localStorage` 저장 + 전체보기) 및 우측 펼침 4열 메가메뉴**가 정확히 구현되었는가?
- [ ] **Light/Dark 전환 (`data-theme`):** `data-theme="light"`(기본) ↔ `data-theme="dark"` 전환 시 모든 글래스 패널, 텍스트, 테이블, 모달, 토폴로지 SVG 대비가 자연스러운가?
- [ ] **반응형 웹 3구간 검증:** Desktop(`1440px`) · Tablet(`900px`) · Mobile(`390px`)에서 가로 오버플로우, 요소 겹침, 터치 타겟 깨짐 없이 자연스럽게 적응하는가?
- [ ] **인터랙티브 캔버스 UX (Section 4.6):** SVG/토폴로지 뷰어(`#rdCv`, `.t4-topo-viewport` 등)에서 마우스 휠 확대/축소, 좌클릭 드래그 팬(`grab`/`grabbing`), 더블클릭 화면 맞춤, **확대 시 일정 선 두께 유지(`non-scaling-stroke`)**, **확대 시 자동 표시되는 클릭·드래그 연동 미니맵**이 정상 동작하는가?
- [ ] **Type 4 공간형 토폴로지 관제 OS (Section 4.3):** 상단 검색·경로 필터·스파크라인 KPI·옵시디언 액션 필, 5개 ROADM 노드·광선로 인터랙션, 좌측 접이식 Network Health 패널, 하단 접이식 3열 분석 드로어(도넛↔장애 테이블 연동, `집계 기준 · API` 모달)가 정상 동작하는가?
- [ ] **풀폭 카드 덱 · 전체보기 · 빈 작업판 · 탭 우클릭 분할 뷰 (Section 4.7):** 상단 탭·좌측 레일·화살표·헤더 스와이프·`Alt+←/→`로 카드 전환, 하단 독 `전체보기`의 **바둑판(Grid)**·**중심 확산(Radial)** 전환, 마지막 카드 닫기 시 **안내 문구 + 8종 실제 화면 미리보기**, **탭 우클릭 메뉴(`새 분할 뷰에 탭 추가` / `닫기` / `다른 탭 닫기` / `우측 탭 닫기`) 및 드래그 분할 뷰**가 정상 동작하는가?
- [ ] **오프라인 아이콘 컴포넌트 (Section 4.8):** 외부 CDN 의존성 없이 로컬 `STNIcon`(`lucide:*` + `stn-optical:*`) 컴포넌트로 HTML과 SVG 다이어그램 아이콘을 일원화해 재사용하고 있는가?
- [ ] **런타임 무결성:** 콘솔 에러 0건, 리소스 로드 실패 0건으로 동작하는가?
