# STN Design System — AI Standalone Styling Spec (SSOT · Type 2: Glassmorphic Floating Dock & Responsive)

> **문서 목적:** 이미 개발된 기존 화면(HTML / React / Vue / Next.js 등)에 **`@stn-uiux/pub-ui` 패키지 설치 없이** 이 MD 파일 하나만으로 **STN Type 2 (Airy Glassmorphic Workspace + Floating Bottom Dock + Upward Frosted Mega-Menu + Responsive Web)** 룩앤필을 `data-theme="light"`(기본) / `data-theme="dark"` 양방향으로 즉시 적용하기 위한 AI 실행 스펙입니다.
> **추출 기준:** STN Design System (`tokens/*.json` · `packages/stn-pub-ui/styles/*` · `GEMINI.md` 4대 표준 규격) + Type 2 Glass Dock / Responsive 확장 규격

---

## 0. AI 실행 지침 (최소 침습 적용 규칙 — 최우선 준수)

이 문서를 전달받아 기존 화면에 디자인을 적용하는 AI는 반드시 아래 규칙을 따르세요.

### 절대 원칙 (Minimal-Diff Retrofit)
1. **마크업·로직 수정 최소화:** 기존 컴포넌트 구조, 비즈니스 로직, 상태(`useState`/Store), API 호출, 폼 `name`/`id`, 라우팅, 테스트 속성(`data-testid`)은 **건드리지 마세요.** *(단, Section 4.6에 정의된 **다이어그램/토폴로지 캔버스 UX 보강 — 마우스 휠 줌·드래그 팬·더블클릭 맞춤**은 기존 `＋`/`－`/`맞춤` 버튼의 줌 상태를 공유하는 비침습 인터랙션 보강으로서 필수 적용합니다.)*
2. **패키지 설치/import 금지:** 이 프로젝트에는 `@stn-uiux/pub-ui` 또는 `@stn-uiux/pub-ui-react`가 설치되어 있지 않습니다. 존재하지 않는 패키지를 import하거나 설치하지 마세요.
3. **토큰 우선 주입:** 먼저 Section 2의 CSS 변수 블록을 전역 스타일(`css/stn-tokens.css` 추가 후 진입점에서 import)에 그대로 삽입하세요.
4. **기존 스타일 레이어 치환:** DOM 태그를 갈아엎는 대신, 신규 테마 레이어(`css/stn-theme.css`)에서 기존 선택자/클래스의 배치·색상·배경·보더·폰트·높이·패딩·라운딩·블러·그림자를 `--stn-*` 시멘틱 토큰과 Section 4·5의 시각/반응형 레시피로 교체하세요.
5. **하드코딩 색상 전면 금지:** 새로 작성하거나 수정하는 모든 테마 CSS(`stn-theme.css` 등)에 `#fff`, `#121212`, `rgb(...)`, `rgba(...)` 같은 원시 색상을 직접 쓰지 말고 반드시 `var(--stn-*)` 시멘틱 토큰을 사용하세요.
6. **`data-theme` 기반 Light(기본) ↔ Dark(전환) 제어:** 최상위 `<html>`의 `data-theme="light"`(기본) ↔ `data-theme="dark"` 전환만으로 모든 캔버스, 글래스 시트, 플로팅 독, 메가메뉴, 카드, 테이블, 모달, 인라인 SVG가 즉시 전환되어야 합니다. (`[data-mode]` 호환 유지)
7. **반응형 웹 필수 구현:** Section 5의 3단계 브레이크포인트(Desktop `>=1200px` · Tablet `768~1199px` · Mobile `<=767px`)를 CSS 미디어쿼리로 빠짐없이 구현하여 모든 뷰포트에서 가로 넘침·텍스트 겹침·버튼 잘림이 없어야 합니다.

### 권장 작업 순서
1. **진단:** 기존 화면의 헤더, 탭 바, 메인 작업판, 메가메뉴, 대시보드 카드, 테이블, 모달/SVG 선택자와 기존 스킨 선택자 우선순위를 파악한다.
2. **토큰 주입:** Section 2의 CSS 블록(Pretendard 폰트 + Primitives + Light/Dark Semantic + Glass/Dock/Routing/Chart Tokens)을 `css/stn-tokens.css`에 주입한다.
3. **글래스 셸 & 플로팅 독 구성:** 상단 글로벌 바(단일 행 56px), 폴더형 탭 바 + 라운드 글래스 작업판, 하단 중앙 플로팅 독(`position: fixed`), 상향 프로스트 글래스 4열 메가메뉴를 Section 4 레시피대로 매핑한다.
4. **컴포넌트 & 반응형 적용:** 대시보드 카드·Pill 범례 칩, 데이터 테이블, 모달/SVG를 치환하고 Section 5의 Tablet/Mobile 반응형 규칙을 적용한다.
5. **자가 검증:** Section 7 체크리스트로 하드코딩 값 0건, Light/Dark 대비, Desktop/Tablet/Mobile 반응형, 8px 컨트롤 정렬, 기존 기능 무손상을 점검한다.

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

## 2. 즉시 복붙용 CSS 토큰 블록 (Standalone SSOT — Type 2 Glass)

> 아래 CSS 블록을 그대로 `stn-tokens.css`에 붙여 넣으면 외부 패키지 없이 모든 `--stn-*` 변수가 `data-theme="light"`(기본) / `data-theme="dark"` 양방향으로 완전히 해석됩니다.

```css
/* ==========================================================================
   STN Design System — Standalone Tokens (Type 2: Glassmorphic Dock · Light/Dark)
   ========================================================================== */
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css');

/* 1. Color Primitives */
:root {
  --stn-static-white: #ffffff;
  --stn-static-black: #000000;

  /* Cool Ice Slate Gray */
  --stn-gray-25: #f7f9fc;
  --stn-gray-50: #eff4f9;
  --stn-gray-75: #e8eff6;
  --stn-gray-100: #dfe7f0;
  --stn-gray-150: #d1dce8;
  --stn-gray-200: #c2cedb;
  --stn-gray-250: #b2bfce;
  --stn-gray-300: #9eacb9;
  --stn-gray-350: #8c9aa8;
  --stn-gray-400: #7a8896;
  --stn-gray-450: #697785;
  --stn-gray-500: #596673;
  --stn-gray-550: #4c5864;
  --stn-gray-600: #3f4a55;
  --stn-gray-650: #343e48;
  --stn-gray-700: #2a323b;
  --stn-gray-750: #212830;
  --stn-gray-800: #1a2027;
  --stn-gray-850: #14191f;
  --stn-gray-900: #0f1318;
  --stn-gray-950: #090c10;

  /* Deep Oceanic Midnight Navy (Type 2 Dark Glass Surface Ramp) */
  --stn-navy-600: #2b486b;
  --stn-navy-650: #233c5b;
  --stn-navy-700: #1c324d;
  --stn-navy-750: #172a42;
  --stn-navy-800: #132338;
  --stn-navy-850: #0f1d2f;
  --stn-navy-900: #0c1726;
  --stn-navy-950: #09121e;
  --stn-ice-rim: #78b8f5;

  /* Sky / Cyan Blue (Type 2 Signature Brand) */
  --stn-blue-50: #e8f6fe;
  --stn-blue-100: #c7eafd;
  --stn-blue-200: #8bd4fa;
  --stn-blue-250: #63c5f7;
  --stn-blue-300: #3cb5f4;
  --stn-blue-350: #1ea6ee;
  --stn-blue-400: #0897e8;
  --stn-blue-450: #0085d4;
  --stn-blue-500: #0074bc;
  --stn-blue-550: #06639f;
  --stn-blue-600: #0b5384;
  --stn-blue-700: #123e5e;

  /* Indigo / Cobalt (Gradient & Data Accent) */
  --stn-cobalt-75: #dce6ff;
  --stn-cobalt-250: #6b8cff;
  --stn-cobalt-350: #436cf5;
  --stn-cobalt-400: #2554e8;
  --stn-cobalt-450: #1843d4;
  --stn-cobalt-500: #0e35ba;
  --stn-cobalt-550: #092999;

  /* Purple (Secondary / Protection) */
  --stn-purple-50: #f5f2ff;
  --stn-purple-250: #b79eff;
  --stn-purple-300: #a685fa;
  --stn-purple-350: #956ef5;
  --stn-purple-400: #8557f0;
  --stn-purple-500: #6d3ad9;
  --stn-purple-600: #592ab8;

  /* Red (Critical / Error) */
  --stn-red-50: #ffeff0;
  --stn-red-300: #f25565;
  --stn-red-350: #ea3e51;
  --stn-red-400: #e03146;
  --stn-red-500: #c81e35;
  --stn-red-550: #b0172c;
  --stn-red-600: #8f1223;

  /* Orange (Major) */
  --stn-orange-50: #fff4eb;
  --stn-orange-250: #ff9436;
  --stn-orange-300: #fb7d1d;
  --stn-orange-350: #f36c0f;
  --stn-orange-400: #e35c07;
  --stn-orange-500: #c24508;
  --stn-orange-550: #9f3607;

  /* Yellow / Amber (Minor & Warning Bar) */
  --stn-yellow-50: #fffbe8;
  --stn-yellow-250: #ffe066;
  --stn-yellow-300: #ffd43b;
  --stn-yellow-350: #fcc419;
  --stn-yellow-400: #f5b301;
  --stn-yellow-500: #d99b00;
  --stn-yellow-600: #b57e00;

  /* Teal & Cyan (Accent / Series) */
  --stn-teal-50: #e8fbf7;
  --stn-teal-250: #29cca9;
  --stn-teal-300: #18b89b;
  --stn-teal-350: #0fa38c;
  --stn-teal-400: #0d8f7d;
  --stn-teal-500: #0d7567;
  --stn-teal-600: #0f594f;

  --stn-cyan-350: #17b5d8;
  --stn-cyan-400: #0a9bc0;
  --stn-green-50: #edfbf2;
  --stn-green-300: #3ec472;
  --stn-green-350: #2bb662;
  --stn-green-400: #1ea252;
  --stn-green-500: #117f3c;

  /* Opacity Primitives */
  --stn-opacity-black-0: rgba(0, 0, 0, 0);
  --stn-opacity-black-5: rgba(15, 28, 46, 0.05);
  --stn-opacity-black-10: rgba(15, 28, 46, 0.09);
  --stn-opacity-black-15: rgba(15, 28, 46, 0.14);
  --stn-opacity-black-20: rgba(15, 28, 46, 0.2);
  --stn-opacity-black-25: rgba(15, 28, 46, 0.26);
  --stn-opacity-black-35: rgba(10, 18, 30, 0.36);
  --stn-opacity-black-45: rgba(10, 18, 30, 0.48);
  --stn-opacity-black-60: rgba(10, 18, 30, 0.62);

  --stn-opacity-white-5: rgba(255, 255, 255, 0.05);
  --stn-opacity-white-10: rgba(255, 255, 255, 0.1);
  --stn-opacity-white-15: rgba(255, 255, 255, 0.15);
  --stn-opacity-white-25: rgba(255, 255, 255, 0.25);
  --stn-opacity-white-45: rgba(255, 255, 255, 0.45);
  --stn-opacity-white-65: rgba(255, 255, 255, 0.68);
  --stn-opacity-white-80: rgba(255, 255, 255, 0.82);
  --stn-opacity-white-90: rgba(255, 255, 255, 0.92);

  /* 2. Typography */
  --stn-font-family-pretendard: Pretendard, -apple-system, BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif;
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
  --stn-radius-circle: 999px;

  /* 4. Elevation, Blur & Motion */
  --stn-elevation-z-0: 0;
  --stn-elevation-z-1: 100;
  --stn-elevation-z-dock: 140;
  --stn-elevation-z-dropdown: 160;
  --stn-elevation-z-2: 200;
  --stn-elevation-z-popover: 250;
  --stn-elevation-z-toast: 300;

  --stn-blur-glass: 18px;
  --stn-blur-mega: 26px;

  --stn-motion-duration-fast: 150ms;
  --stn-motion-duration-normal: 220ms;
  --stn-motion-ease-standard: cubic-bezier(0.4, 0, 0.2, 1);

  --stn-bp-sm: 768px;
  --stn-bp-md: 1024px;
  --stn-bp-lg: 1200px;
  --stn-bp-xl: 1440px;
}

@media (max-width: 1439px) {
  :root { --stn-font-size-base: var(--stn-font-size-base-lg); }
}
@media (max-width: 1199px) {
  :root { --stn-font-size-base: var(--stn-font-size-base-md); }
}

/* ==========================================================================
   5. Semantic Tokens — LIGHT GLASS MODE (Type 2 Default: data-theme="light")
   ========================================================================== */
:root,
[data-theme='light'],
[data-mode='light'] {
  color-scheme: light;

  /* Brand & Accent */
  --stn-primary: var(--stn-blue-400);
  --stn-secondary: var(--stn-purple-400);
  --stn-on-color: var(--stn-static-white);
  --stn-focus-ring: var(--stn-blue-350);
  --stn-focus-ring-width: 2px;
  --stn-focus-ring-offset: 2px;

  /* Airy Ice-Slate Canvas Gradient */
  --stn-gradient-l0-background:
    radial-gradient(circle at 12% 8%, color-mix(in srgb, var(--stn-blue-100) 58%, transparent) 0%, transparent 42%),
    radial-gradient(circle at 88% 92%, color-mix(in srgb, var(--stn-cobalt-75) 55%, transparent) 0%, transparent 45%),
    linear-gradient(160deg, var(--stn-gray-50) 0%, var(--stn-gray-75) 52%, var(--stn-gray-100) 100%);

  /* Severity & Feedback */
  --stn-critical: var(--stn-red-400);
  --stn-major: var(--stn-orange-350);
  --stn-minor: var(--stn-yellow-350);
  --stn-warning: var(--stn-yellow-300);
  --stn-grade-normal: var(--stn-green-400);
  --stn-grade-neutral: var(--stn-gray-400);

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
  --stn-severity-warning-bg: var(--stn-teal-50);
  --stn-severity-warning-border: var(--stn-teal-300);

  /* Text & Icon */
  --stn-text-primary: var(--stn-gray-900);
  --stn-text-secondary: var(--stn-gray-600);
  --stn-text-tertiary: var(--stn-gray-450);
  --stn-text-muted: var(--stn-gray-400);
  --stn-icon-fg: var(--stn-gray-600);
  --stn-icon-fg-muted: var(--stn-gray-400);

  /* Borders & Dividers */
  --stn-border-subtle: color-mix(in srgb, var(--stn-gray-200) 72%, transparent);
  --stn-border-strong: var(--stn-gray-250);
  --stn-divider-border: color-mix(in srgb, var(--stn-gray-200) 65%, transparent);

  /* Glass Surfaces (Header, Sheet, Tabs, Dock, Mega-Menu) */
  --stn-elevation-surface-0: var(--stn-gray-50);
  --stn-elevation-surface-widget: var(--stn-opacity-white-80);
  --stn-elevation-surface-2: var(--stn-static-white);

  --stn-glass-header-bg: color-mix(in srgb, var(--stn-static-white) 58%, transparent);
  --stn-glass-sheet-bg: color-mix(in srgb, var(--stn-static-white) 76%, transparent);
  --stn-glass-card-bg: color-mix(in srgb, var(--stn-static-white) 92%, transparent);
  --stn-glass-card-hover-bg: var(--stn-static-white);
  --stn-glass-pill-bg: color-mix(in srgb, var(--stn-static-white) 84%, transparent);
  --stn-glass-border: var(--stn-opacity-white-90);
  --stn-glass-border-outer: color-mix(in srgb, var(--stn-gray-200) 60%, transparent);

  --stn-tab-bg: color-mix(in srgb, var(--stn-gray-100) 76%, var(--stn-static-white));
  --stn-tab-hover-bg: color-mix(in srgb, var(--stn-static-white) 94%, var(--stn-gray-50));
  --stn-tab-sheet-merge: color-mix(in srgb, var(--stn-static-white) 96%, var(--stn-gray-50));
  --stn-tab-active-bg: linear-gradient(180deg, color-mix(in srgb, var(--stn-blue-100) 64%, var(--stn-static-white)) 0%, color-mix(in srgb, var(--stn-blue-50) 40%, var(--stn-static-white)) 48%, var(--stn-tab-sheet-merge) 100%);
  --stn-tab-border-top: var(--stn-blue-350);
  --stn-tab-border-mid: color-mix(in srgb, var(--stn-blue-300) 52%, var(--stn-glass-border));
  --stn-tab-active-border: var(--stn-blue-350);
  --stn-tab-active-border-grad: linear-gradient(180deg, var(--stn-tab-border-top) 0%, var(--stn-tab-border-top) 20%, var(--stn-tab-border-mid) 70%, var(--stn-tab-sheet-merge) 72%);
  --stn-tab-fillet-border-grad: linear-gradient(180deg, var(--stn-tab-border-mid) 0%, color-mix(in srgb, var(--stn-blue-200) 26%, var(--stn-glass-border)) 55%, var(--stn-glass-border) 92%, var(--stn-glass-border) 100%);
  --stn-tab-glow: color-mix(in srgb, var(--stn-blue-350) 36%, transparent);
  --stn-tab-glow-soft: color-mix(in srgb, var(--stn-blue-250) 22%, transparent);
  --stn-tab-recess-shadow: inset 0 -5px 8px -5px var(--stn-opacity-black-15);

  /* Floating Bottom Dock & Upward Glass Mega-Menu */
  --stn-dock-bg: color-mix(in srgb, var(--stn-static-white) 82%, transparent);
  --stn-dock-shadow: 0 10px 30px var(--stn-opacity-black-15), 0 2px 6px var(--stn-opacity-black-5);
  --stn-dock-active-bg: linear-gradient(135deg, var(--stn-blue-300) 0%, var(--stn-blue-400) 100%);
  --stn-dock-active-glow: 0 6px 18px color-mix(in srgb, var(--stn-blue-400) 42%, transparent);

  --stn-mega-glass-bg: color-mix(in srgb, var(--stn-static-white) 74%, transparent);
  --stn-mega-shadow: 0 20px 50px var(--stn-opacity-black-15), 0 4px 12px var(--stn-opacity-black-5);
  --stn-mega-item-bg: color-mix(in srgb, var(--stn-static-white) 86%, transparent);
  --stn-mega-item-border: color-mix(in srgb, var(--stn-gray-150) 80%, transparent);
  --stn-mega-item-hover-bg: var(--stn-static-white);
  --stn-mega-item-active-bg: color-mix(in srgb, var(--stn-blue-100) 45%, var(--stn-static-white));
  --stn-mega-item-active-fg: var(--stn-primary);

  /* Chips & Legend Pills */
  --stn-chip-bg: color-mix(in srgb, var(--stn-gray-50) 88%, var(--stn-static-white));
  --stn-chip-border: color-mix(in srgb, var(--stn-gray-200) 75%, transparent);

  /* Shadows & Dim */
  --stn-dim-bg: color-mix(in srgb, var(--stn-gray-900) 24%, transparent);
  --stn-dim-blur: 5px;
  --stn-shadow-1: 0 2px 8px var(--stn-opacity-black-5);
  --stn-shadow-2: 0 8px 24px var(--stn-opacity-black-5), 0 1px 3px var(--stn-opacity-black-5);
  --stn-shadow-3: 0 12px 32px var(--stn-opacity-black-15);
  --stn-shadow-4: 0 20px 48px var(--stn-opacity-black-15);

  /* Buttons */
  --stn-btn-primary-bg: linear-gradient(135deg, var(--stn-blue-350) 0%, var(--stn-cobalt-400) 100%);
  --stn-btn-primary-bg-hover: linear-gradient(135deg, var(--stn-blue-400) 0%, var(--stn-cobalt-450) 100%);
  --stn-btn-primary-bg-pressed: linear-gradient(135deg, var(--stn-blue-450) 0%, var(--stn-cobalt-500) 100%);
  --stn-btn-outlined-border: var(--stn-blue-300);
  --stn-btn-outlined-border-hover: var(--stn-blue-450);
  --stn-btn-outlined-bg: color-mix(in srgb, var(--stn-blue-50) 70%, var(--stn-static-white));
  --stn-btn-outlined-fg: var(--stn-blue-500);
  --stn-btn-ghost-bg: color-mix(in srgb, var(--stn-static-white) 86%, transparent);
  --stn-btn-ghost-bg-hover: var(--stn-static-white);
  --stn-btn-ghost-bg-pressed: var(--stn-gray-50);
  --stn-btn-ghost-fg: var(--stn-gray-700);
  --stn-btn-disabled-bg: var(--stn-gray-100);
  --stn-btn-disabled-fg: var(--stn-gray-400);

  /* Inputs, Dropdowns & Data Table */
  --stn-input-bg: var(--stn-static-white);
  --stn-input-border: var(--stn-gray-200);
  --stn-input-fg: var(--stn-gray-800);
  --stn-input-placeholder: var(--stn-gray-400);
  --stn-input-focus: 1px solid var(--stn-blue-400);
  --stn-input-focus-bg: var(--stn-static-white);
  --stn-input-focus-fg: var(--stn-gray-900);

  --stn-dropdown-menu-bg: color-mix(in srgb, var(--stn-static-white) 92%, transparent);
  --stn-dropdown-menu-border: var(--stn-gray-150);
  --stn-dropdown-menu-hover-bg: var(--stn-blue-50);
  --stn-dropdown-menu-shadow: 0 12px 32px var(--stn-opacity-black-15);

  --stn-table-th-bg: color-mix(in srgb, var(--stn-gray-75) 90%, var(--stn-static-white));
  --stn-table-th-fg: var(--stn-gray-700);
  --stn-table-th-border: color-mix(in srgb, var(--stn-gray-250) 45%, transparent);
  --stn-table-td-fg: var(--stn-gray-800);
  --stn-table-border: var(--stn-gray-100);
  --stn-table-row-hover: color-mix(in srgb, var(--stn-blue-50) 55%, var(--stn-static-white));
  --stn-table-row-selected: var(--stn-blue-400);

  /* Overlays */
  --stn-pop-surface: color-mix(in srgb, var(--stn-static-white) 94%, transparent);
  --stn-pop-border: var(--stn-glass-border);
  --stn-pop-divider: var(--stn-gray-150);
  --stn-pop-title: var(--stn-gray-900);
  --stn-pop-shadow: 0 24px 60px var(--stn-opacity-black-20);
  --stn-toast-bg: var(--stn-static-white);
  --stn-toast-color: var(--stn-gray-900);
  --stn-toast-border: var(--stn-gray-200);
  --stn-tooltip-bg-neutral: var(--stn-gray-850);
  --stn-tooltip-fg-neutral: var(--stn-static-white);

  --stn-badge-subtle-bg: var(--stn-opacity-black-5);
  --stn-scroll-track: transparent;
  --stn-scroll-thumb: color-mix(in srgb, var(--stn-gray-400) 45%, transparent);
  --stn-scroll-thumb-hover: color-mix(in srgb, var(--stn-gray-500) 70%, transparent);

  /* Chart & Routing SVG Semantic Tokens (Light) */
  --stn-chart-series-1: var(--stn-cobalt-250);
  --stn-chart-series-2: var(--stn-cyan-350);
  --stn-chart-series-3: var(--stn-purple-300);
  --stn-chart-series-4: var(--stn-teal-250);
  --stn-chart-series-5: var(--stn-green-300);
  --stn-chart-series-6: var(--stn-yellow-250);
  --stn-chart-series-7: var(--stn-red-350);

  --stn-routing-canvas-bg: var(--stn-gray-25);
  --stn-routing-node-bg: var(--stn-blue-50);
  --stn-routing-node-border: var(--stn-blue-250);
  --stn-routing-card-bg: var(--stn-static-white);
  --stn-routing-card-passive-bg: var(--stn-gray-50);
  --stn-routing-card-border: var(--stn-gray-200);
  --stn-routing-working-stroke: var(--stn-blue-450);
  --stn-routing-protection-stroke: var(--stn-purple-400);
  --stn-routing-fiber-stroke: var(--stn-green-400);
  --stn-routing-port-bg: var(--stn-green-400);
  --stn-routing-port-border: var(--stn-static-white);
  --stn-routing-meta-fg: var(--stn-gray-550);
}

/* ==========================================================================
   6. Semantic Tokens — DARK GLASS MODE (Deep Midnight Navy · data-theme="dark")
   ========================================================================== */
[data-theme='dark'],
[data-mode='dark'] {
  color-scheme: dark;

  --stn-primary: var(--stn-blue-300);
  --stn-secondary: var(--stn-purple-300);
  --stn-focus-ring: var(--stn-blue-300);

  /* Deep Oceanic Midnight Navy Ambient Canvas */
  --stn-gradient-l0-background:
    radial-gradient(circle at 14% 6%, color-mix(in srgb, var(--stn-blue-600) 36%, transparent) 0%, transparent 44%),
    radial-gradient(circle at 86% 92%, color-mix(in srgb, var(--stn-navy-600) 42%, transparent) 0%, transparent 48%),
    linear-gradient(160deg, var(--stn-navy-900) 0%, var(--stn-navy-800) 52%, var(--stn-navy-850) 100%);

  --stn-critical: var(--stn-red-350);
  --stn-major: var(--stn-orange-300);
  --stn-minor: var(--stn-yellow-350);
  --stn-warning: var(--stn-yellow-300);
  --stn-grade-normal: var(--stn-green-350);
  --stn-grade-neutral: var(--stn-gray-350);

  --stn-severity-fg: var(--stn-static-white);
  --stn-severity-critical-bg: color-mix(in srgb, var(--stn-red-400) 18%, var(--stn-navy-850));
  --stn-severity-critical-border: var(--stn-red-350);
  --stn-severity-major-bg: color-mix(in srgb, var(--stn-orange-350) 18%, var(--stn-navy-850));
  --stn-severity-major-border: var(--stn-orange-300);
  --stn-severity-minor-bg: color-mix(in srgb, var(--stn-yellow-350) 18%, var(--stn-navy-850));
  --stn-severity-minor-border: var(--stn-yellow-300);
  --stn-severity-warning-bg: color-mix(in srgb, var(--stn-teal-350) 18%, var(--stn-navy-850));
  --stn-severity-warning-border: var(--stn-teal-300);

  --stn-text-primary: var(--stn-gray-25);
  --stn-text-secondary: color-mix(in srgb, var(--stn-blue-100) 38%, var(--stn-gray-200));
  --stn-text-tertiary: color-mix(in srgb, var(--stn-blue-200) 30%, var(--stn-gray-350));
  --stn-text-muted: var(--stn-gray-400);
  --stn-icon-fg: color-mix(in srgb, var(--stn-blue-100) 35%, var(--stn-gray-200));
  --stn-icon-fg-muted: color-mix(in srgb, var(--stn-blue-200) 28%, var(--stn-gray-350));

  --stn-border-subtle: color-mix(in srgb, var(--stn-ice-rim) 18%, transparent);
  --stn-border-strong: color-mix(in srgb, var(--stn-ice-rim) 34%, transparent);
  --stn-divider-border: color-mix(in srgb, var(--stn-ice-rim) 16%, transparent);

  --stn-elevation-surface-0: var(--stn-navy-900);
  --stn-elevation-surface-widget: color-mix(in srgb, var(--stn-navy-750) 84%, transparent);
  --stn-elevation-surface-2: var(--stn-navy-700);

  --stn-glass-header-bg: color-mix(in srgb, var(--stn-navy-800) 76%, transparent);
  --stn-glass-sheet-bg: color-mix(in srgb, var(--stn-navy-750) 84%, transparent);
  --stn-glass-card-bg: color-mix(in srgb, var(--stn-navy-700) 74%, transparent);
  --stn-glass-card-hover-bg: color-mix(in srgb, var(--stn-navy-650) 88%, transparent);
  --stn-glass-pill-bg: color-mix(in srgb, var(--stn-navy-650) 72%, transparent);
  --stn-glass-border: color-mix(in srgb, var(--stn-ice-rim) 26%, transparent);
  --stn-glass-border-outer: color-mix(in srgb, var(--stn-ice-rim) 18%, transparent);

  --stn-tab-bg: color-mix(in srgb, var(--stn-navy-850) 84%, transparent);
  --stn-tab-hover-bg: color-mix(in srgb, var(--stn-navy-700) 92%, transparent);
  --stn-tab-sheet-merge: var(--stn-navy-750);
  --stn-tab-active-bg: linear-gradient(180deg, color-mix(in srgb, var(--stn-blue-500) 36%, var(--stn-navy-700)) 0%, color-mix(in srgb, var(--stn-blue-700) 22%, var(--stn-navy-750)) 52%, var(--stn-tab-sheet-merge) 100%);
  --stn-tab-border-top: var(--stn-blue-300);
  --stn-tab-border-mid: color-mix(in srgb, var(--stn-blue-350) 54%, var(--stn-glass-border));
  --stn-tab-active-border: var(--stn-blue-300);
  --stn-tab-active-border-grad: linear-gradient(180deg, var(--stn-tab-border-top) 0%, var(--stn-tab-border-top) 20%, var(--stn-tab-border-mid) 70%, var(--stn-tab-sheet-merge) 72%);
  --stn-tab-fillet-border-grad: linear-gradient(180deg, var(--stn-tab-border-mid) 0%, color-mix(in srgb, var(--stn-blue-350) 28%, var(--stn-glass-border)) 55%, var(--stn-glass-border) 92%, var(--stn-glass-border) 100%);
  --stn-tab-glow: color-mix(in srgb, var(--stn-blue-350) 46%, transparent);
  --stn-tab-glow-soft: color-mix(in srgb, var(--stn-blue-300) 26%, transparent);
  --stn-tab-recess-shadow: inset 0 -6px 10px -5px var(--stn-opacity-black-45);

  --stn-dock-bg: color-mix(in srgb, var(--stn-navy-750) 86%, transparent);
  --stn-dock-shadow: 0 12px 36px var(--stn-opacity-black-60), 0 0 0 1px color-mix(in srgb, var(--stn-ice-rim) 18%, transparent);
  --stn-dock-active-bg: linear-gradient(135deg, var(--stn-blue-300) 0%, var(--stn-blue-400) 100%);
  --stn-dock-active-glow: 0 6px 22px color-mix(in srgb, var(--stn-blue-350) 52%, transparent);

  --stn-mega-glass-bg: color-mix(in srgb, var(--stn-navy-800) 80%, transparent);
  --stn-mega-shadow: 0 24px 60px var(--stn-opacity-black-60), 0 0 0 1px color-mix(in srgb, var(--stn-ice-rim) 14%, transparent);
  --stn-mega-item-bg: color-mix(in srgb, var(--stn-navy-650) 70%, transparent);
  --stn-mega-item-border: color-mix(in srgb, var(--stn-ice-rim) 20%, transparent);
  --stn-mega-item-hover-bg: color-mix(in srgb, var(--stn-navy-600) 86%, transparent);
  --stn-mega-item-active-bg: linear-gradient(135deg, color-mix(in srgb, var(--stn-blue-400) 44%, var(--stn-navy-700)) 0%, color-mix(in srgb, var(--stn-blue-600) 40%, var(--stn-navy-750)) 100%);
  --stn-mega-item-active-fg: var(--stn-static-white);

  --stn-chip-bg: color-mix(in srgb, var(--stn-navy-900) 72%, transparent);
  --stn-chip-border: color-mix(in srgb, var(--stn-ice-rim) 20%, transparent);

  --stn-dim-bg: color-mix(in srgb, var(--stn-navy-950) 62%, transparent);
  --stn-dim-blur: 6px;
  --stn-shadow-1: 0 2px 10px var(--stn-opacity-black-25);
  --stn-shadow-2: 0 10px 28px var(--stn-opacity-black-35);
  --stn-shadow-3: 0 16px 40px var(--stn-opacity-black-45);
  --stn-shadow-4: 0 24px 56px var(--stn-opacity-black-60);

  --stn-btn-primary-bg: linear-gradient(135deg, var(--stn-blue-300) 0%, var(--stn-blue-450) 100%);
  --stn-btn-primary-bg-hover: linear-gradient(135deg, var(--stn-blue-250) 0%, var(--stn-blue-400) 100%);
  --stn-btn-primary-bg-pressed: linear-gradient(135deg, var(--stn-blue-350) 0%, var(--stn-blue-500) 100%);
  --stn-btn-outlined-border: var(--stn-blue-300);
  --stn-btn-outlined-border-hover: var(--stn-blue-200);
  --stn-btn-outlined-bg: color-mix(in srgb, var(--stn-blue-500) 18%, var(--stn-navy-800));
  --stn-btn-outlined-fg: var(--stn-blue-200);
  --stn-btn-ghost-bg: color-mix(in srgb, var(--stn-navy-650) 70%, transparent);
  --stn-btn-ghost-bg-hover: color-mix(in srgb, var(--stn-navy-600) 88%, transparent);
  --stn-btn-ghost-bg-pressed: var(--stn-navy-700);
  --stn-btn-ghost-fg: var(--stn-gray-25);
  --stn-btn-disabled-bg: var(--stn-navy-800);
  --stn-btn-disabled-fg: var(--stn-gray-400);

  --stn-input-bg: var(--stn-navy-900);
  --stn-input-border: color-mix(in srgb, var(--stn-ice-rim) 24%, transparent);
  --stn-input-fg: var(--stn-gray-25);
  --stn-input-placeholder: var(--stn-gray-350);
  --stn-input-focus: 1px solid var(--stn-blue-300);
  --stn-input-focus-bg: color-mix(in srgb, var(--stn-blue-400) 14%, var(--stn-navy-900));
  --stn-input-focus-fg: var(--stn-static-white);

  --stn-dropdown-menu-bg: color-mix(in srgb, var(--stn-navy-800) 94%, transparent);
  --stn-dropdown-menu-border: color-mix(in srgb, var(--stn-ice-rim) 24%, transparent);
  --stn-dropdown-menu-hover-bg: var(--stn-navy-650);
  --stn-dropdown-menu-shadow: 0 14px 36px var(--stn-opacity-black-45);

  --stn-table-th-bg: var(--stn-navy-700);
  --stn-table-th-fg: var(--stn-gray-50);
  --stn-table-th-border: color-mix(in srgb, var(--stn-ice-rim) 22%, transparent);
  --stn-table-td-fg: var(--stn-gray-50);
  --stn-table-border: color-mix(in srgb, var(--stn-ice-rim) 14%, transparent);
  --stn-table-row-hover: color-mix(in srgb, var(--stn-navy-600) 50%, transparent);
  --stn-table-row-selected: var(--stn-blue-350);

  --stn-pop-surface: color-mix(in srgb, var(--stn-navy-800) 92%, transparent);
  --stn-pop-border: color-mix(in srgb, var(--stn-ice-rim) 28%, transparent);
  --stn-pop-divider: color-mix(in srgb, var(--stn-ice-rim) 16%, transparent);
  --stn-pop-title: var(--stn-static-white);
  --stn-pop-shadow: 0 24px 64px var(--stn-opacity-black-60);
  --stn-toast-bg: var(--stn-navy-700);
  --stn-toast-color: var(--stn-static-white);
  --stn-toast-border: color-mix(in srgb, var(--stn-ice-rim) 26%, transparent);
  --stn-tooltip-bg-neutral: var(--stn-navy-650);
  --stn-tooltip-fg-neutral: var(--stn-static-white);

  --stn-badge-subtle-bg: color-mix(in srgb, var(--stn-ice-rim) 14%, transparent);
  --stn-scroll-track: transparent;
  --stn-scroll-thumb: color-mix(in srgb, var(--stn-ice-rim) 30%, transparent);
  --stn-scroll-thumb-hover: color-mix(in srgb, var(--stn-ice-rim) 50%, transparent);

  /* Chart & Routing SVG Semantic Tokens (Dark) */
  --stn-chart-series-1: var(--stn-cobalt-350);
  --stn-chart-series-2: var(--stn-cyan-350);
  --stn-chart-series-3: var(--stn-purple-300);
  --stn-chart-series-4: var(--stn-teal-250);
  --stn-chart-series-5: var(--stn-green-300);
  --stn-chart-series-6: var(--stn-yellow-300);
  --stn-chart-series-7: var(--stn-red-350);

  --stn-routing-canvas-bg: var(--stn-navy-900);
  --stn-routing-node-bg: color-mix(in srgb, var(--stn-blue-700) 30%, var(--stn-navy-800));
  --stn-routing-node-border: color-mix(in srgb, var(--stn-ice-rim) 36%, transparent);
  --stn-routing-card-bg: var(--stn-navy-700);
  --stn-routing-card-passive-bg: var(--stn-navy-750);
  --stn-routing-card-border: color-mix(in srgb, var(--stn-ice-rim) 28%, transparent);
  --stn-routing-working-stroke: var(--stn-blue-300);
  --stn-routing-protection-stroke: var(--stn-purple-300);
  --stn-routing-fiber-stroke: var(--stn-green-350);
  --stn-routing-port-bg: var(--stn-green-350);
  --stn-routing-port-border: var(--stn-navy-900);
  --stn-routing-meta-fg: color-mix(in srgb, var(--stn-blue-100) 35%, var(--stn-gray-300));
}
```

---

## 3. Type 2 시각 정체성 & 레이아웃 아키텍처

### 3.1 Look & Feel (Airy Glassmorphic Console)
- **핵심 인상:** 기존의 딱딱한 직각 2단 콘솔 대신, **부드러운 아이스 슬레이트 배경 + 프로스트 글래스 작업판 + 폴더형 상단 탭 + 하단 중앙 플로팅 독(Dock) + 상향 반투명 메가메뉴**로 구성된 차세대 엔터프라이즈 관제 UX.
- **3단 글래스 레이어:**
  - **L0 앰비언트 캔버스:** Light는 아이스 슬레이트 블루 글로우, Dark는 **딥 미드나잇 오션 네이비(`#0c1726 → #132338 → #172a42`)** 그라데이션(`--stn-gradient-l0-background`).
  - **L1 글래스 작업판 & 카드:** 반투명 블러(`--stn-glass-sheet-bg`, `backdrop-filter: blur(18px)`) + 내부 라운드 카드(`12px`), Light는 화이트 하이라이트 / Dark는 아이스 블루 림(`--stn-ice-rim` 22~26% 틴트) 테두리.
  - **L2 플로팅 독 & 상향 메가메뉴 & 모달:** 고블러 프로스트 글래스(`backdrop-filter: blur(26px) saturate(160%)`), 중앙 정렬 플로팅 독 + 활성 시안-블루 글로우(`--stn-dock-active-glow`).
- **8px 컨트롤 정렬 원칙:** 헤더 캡슐(`34px`), 버튼·입력창·툴바 아이콘(`md: 32px`), 하단 독 버튼(`36px`), 테이블 헤더/행(`36px`)을 일관된 높이 규격으로 정렬.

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

### 4.3 Dashboard KPI 카드 & Pill 범례 칩 (`.dash`, `.dcard`, `.skbar`, `.skl`)
- **서브 헤더 (`.dashh`):** 좌측 `Dashboard` 타이틀(`18px/700`) + 요약 메타(`12px`, `--stn-text-tertiary`), 우측 갱신 시각 + 글래스 라운드 `Refresh` 버튼(`height: 32px`, `border-radius: 8px`, 회전 아이콘 `::before`).
- **KPI 카드 리스트 (`.dashg` -> `.dcard`):**
  - `display: flex; flex-direction: column; gap: 10px; border: none;`
  - 각 `.dcard`: `display: grid; grid-template-columns: minmax(200px, 1.05fr) 110px 3.2fr; align-items: center; gap: 6px 24px; padding: 14px 20px; border-radius: 12px; background: var(--stn-glass-card-bg); border: 1px solid var(--stn-glass-border); box-shadow: var(--stn-shadow-1);`
  - Hover: `background: var(--stn-glass-card-hover-bg); transform: translateY(-1px); box-shadow: var(--stn-shadow-2);`
- **KPI 수치 (`.skn`):** `28px / 800`, `tabular-nums`, 우측 정렬. 분모(`<i>`)는 `16px / 500`, `--stn-text-tertiary`.
- **세그먼트 막대 (`.skbar`):** `height: 12px; gap: 2px; border-radius: 999px; overflow: hidden;`.
  - Alarms 카드: `Critical(--stn-critical)` · `Major(--stn-major)` · `Minor(--stn-minor)` · `Warning(--stn-warning)`
  - 기타 카드: `--stn-chart-series-1` ~ `--stn-chart-series-7`
- **범례 칩 (`.skl > span` — Type 2 핵심 디테일):**
  - 각 범례 항목을 **둥근 알약 칩**(`display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; background: var(--stn-chip-bg); border: 1px solid var(--stn-chip-border); font-size: 11.5px;`)으로 표현하고, 좌측 `8px` 원형 컬러 도트(`<i>`) + 라벨 + 볼드 수치 + 백분율을 표시.

### 4.4 하단 중앙 플로팅 독 & 상향 프로스트 글래스 메가메뉴 (`.mbar` + `#mega`)
- **하단 중앙 플로팅 독 (`.mbar`):**
  - `position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: var(--stn-elevation-z-dock);`
  - `display: inline-flex; align-items: center; gap: 6px; padding: 6px; border-radius: 16px; background: var(--stn-dock-bg); border: 1px solid var(--stn-glass-border); box-shadow: var(--stn-dock-shadow); backdrop-filter: blur(var(--stn-blur-glass));`
  - 각 버튼(`Deploy`, `Operate`, `Administer`): `height: 36px; padding: 0 18px; border-radius: 10px; display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 600;`
  - 화살표(`.cv`): 상향 팝업을 의미하도록 `transform: rotate(180deg)` 적용.
  - 활성/열림 버튼(`.cur`, `[aria-expanded="true"]`): `background: var(--stn-dock-active-bg); color: var(--stn-on-color); box-shadow: var(--stn-dock-active-glow);`
  - 메인 영역(`main.grid`) 하단에 `padding-bottom: 88px`을 확보하여 독이 콘텐츠를 가리지 않도록 함.
- **상향 프로스트 글래스 메가메뉴 (`#mega`):**
  - `position: fixed !important; bottom: 78px !important; top: auto !important; left: 50% !important; transform: translateX(-50%) !important; width: min(1060px, calc(100vw - 32px)); max-height: min(68vh, 560px);`
  - `background: var(--stn-mega-glass-bg); backdrop-filter: blur(var(--stn-blur-mega)) saturate(160%); border: 1px solid var(--stn-glass-border); border-radius: 20px; box-shadow: var(--stn-mega-shadow); z-index: var(--stn-elevation-z-dropdown);`
  - **4열 다단 그리드 (`.mpane`):** `display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; padding: 20px;` (항목이 1개 섹션인 `deploy`는 `1fr` 중앙 정렬).
  - 각 섹션 내부 `.mgrid`: `grid-template-columns: 1fr; gap: 8px;`.
  - **메뉴 미니 카드 (`.mi`):** `background: var(--stn-mega-item-bg); border: 1px solid var(--stn-mega-item-border); border-radius: 12px; padding: 10px 14px; box-shadow: var(--stn-shadow-1);`
  - Hover / 현재 페이지(`[aria-current="page"]`): `background: var(--stn-mega-item-active-bg); border-color: var(--stn-primary); box-shadow: inset 3px 0 0 var(--stn-primary);`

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
  - End-To-End SVG: `--stn-routing-*` 시멘틱 토큰으로 노드·카드·Working(`data-leg="W"`)·Protection(`data-leg="P"`)·내부 Fiber·광손실 텍스트를 Light/Dark 양방향 자동 테마화. `#rdCv`는 가로 패딩 0으로 자동 맞춤 시 불필요한 가로 스크롤바 방지.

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
4. **중복 바인딩 방지:** 모달이 반복 열려도 리스너가 중첩되지 않도록 `container.dataset.stnZoomBound = '1'` 가드를 적용합니다.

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

---

## 5. 반응형 웹 규격 (Responsive Web Breakpoints — 필수 적용)

| 구간 | 브레이크포인트 | 주요 레이아웃 변화 |
|---|---|---|
| **Desktop** | `>= 1200px` | 3열 Dashboard KPI 카드(`Title \| KPI \| Bar+Chips`), 4열 상향 글래스 메가메뉴, 하단 중앙 컴팩트 플로팅 독, 전체 폭 Services 테이블 & Routing Display 모달 |
| **Tablet** | `768px ~ 1199px` | 좌우 여백 `16px`, Dashboard `.dcard` **2행 그리드**(1행: 타이틀+수치 / 2행: 전체 폭 막대+범례 칩), 메가메뉴 **2열 그리드**, Services `.ndsv` 래핑, Routing Display 모달 `calc(100vw - 24px)` |
| **Mobile** | `<= 767px` | 헤더 컴팩트 래핑(브랜드 좌측, 유저·경보 캡슐 우측/2행 정렬), `#vtabs` 가로 터치 스크롤(`overflow-x: auto`, 줄바꿈 금지), Dashboard `.dcard` **모바일 스택**(상단 좌측 타이틀 / 우측 대형 KPI 수치, 하단 전체 폭 막대 + 랩핑 범례 칩), Services `.ndtabs` 가로 스크롤 + 테이블 터치 스크롤, **하단 독 전체 폭 안전 바(`calc(100vw - 24px)`, 3등분 40px 터치 타겟)**, **메가메뉴 1열 바텀 시트(`max-height: 70vh`)**, Routing Display 모달 모바일 풀시트(`calc(100vw - 16px)`, 툴바 2행 래핑) |

---

## 6. 기존 프로젝트 기술 스택별 최소 수정 매핑 팁

- **Plain HTML/CSS/JS:** `css/stn-tokens.css`를 최상단에, `css/stn-theme.css`를 최하단에 연결하고 `<html>`에 `data-theme="light"`(또는 `"dark"`)만 설정. 기존 스킨 선택자 우선순위를 이기기 위해 `:is(html[data-theme], html[data-mode], html[data-skin][data-theme][data-tone])` 패턴 사용.
- **JS 인라인 스타일 대응:** 기존 JS가 `style.top`/`style.left` 또는 인라인 색상을 찍는 경우, 가능하면 CSS 토큰 규칙으로 덮어쓰고 불가피한 SVG 경로 구분 등에만 최소 `data-*` 속성(`data-leg`, `aria-current`)을 추가함.

---

## 7. AI 적용 완료 후 자가 검증 체크리스트

- [ ] **마크업/로직 보존:** 기존 이벤트 핸들러, 상태, 탭 전환, 우클릭 컨텍스트 메뉴, 줌/새로고침 기능이 손상 없이 동작하는가?
- [ ] **토큰 100% 준수:** `stn-theme.css`에 하드코딩 Hex/RGB/RGBA 색상이 0건이며 모두 `var(--stn-*)`를 사용하는가?
- [ ] **Type 2 글래스 & 플로팅 독 재현:** 단일 행 글래스 헤더, 폴더형 탭+글래스 시트 결합, Pill 범례 칩, 하단 중앙 플로팅 독, 상향 프로스트 글래스 4열 메가메뉴가 정확히 구현되었는가?
- [ ] **Light/Dark 전환 (`data-theme`):** `data-theme="light"`(기본) ↔ `data-theme="dark"` 전환 시 모든 글래스 패널, 텍스트, 테이블, 모달, SVG 대비가 자연스러운가?
- [ ] **반응형 웹 3구간 검증:** Desktop(`1440px`) · Tablet(`900px`) · Mobile(`390px`)에서 가로 오버플로우, 요소 겹침, 터치 타겟 깨짐 없이 자연스럽게 적응하는가?
- [ ] **인터랙티브 캔버스 UX (Section 4.6):** SVG/토폴로지 뷰어(`#rdCv` 등)에서 마우스 휠 확대/축소(커서 앵커링·모달 스크롤 방지), 좌클릭 드래그 팬(`grab`/`grabbing`), 더블클릭 화면 맞춤이 기존 `＋`/`－`/`맞춤` 버튼 상태와 동기화되어 동작하는가?
- [ ] **런타임 무결성:** 콘솔 에러 0건, 리소스 로드 실패 0건으로 동작하는가?
