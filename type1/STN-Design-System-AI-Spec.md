# STN Design System — AI Standalone Styling Spec (SSOT)

> **문서 목적:** 이미 개발된 기존 화면(HTML / React / Vue / Next.js 등)에 **`@stn-uiux/pub-ui` 패키지 설치 없이** 이 MD 파일 하나만으로 STN 디자인 시스템의 룩앤필(Dark 기본 + Light 전환)을 즉시 적용하기 위한 AI 실행 스펙입니다.
> **추출 기준:** STN Design System (`tokens/*.json` · `packages/stn-pub-ui/styles/*` · `GEMINI.md` 4대 표준 규격)

---

## 0. AI 실행 지침 (최소 침습 적용 규칙 — 최우선 준수)

이 문서를 전달받아 기존 화면에 디자인을 적용하는 AI는 반드시 아래 규칙을 따르세요.

### 절대 원칙 (Minimal-Diff Retrofit)
1. **마크업·로직 수정 최소화:** 기존 컴포넌트 구조, 비즈니스 로직, 상태(`useState`/Store), 이벤트 핸들러, API 호출, 폼 `name`/`id`, 라우팅, 테스트 속성(`data-testid`)은 **건드리지 마세요.**
2. **패키지 설치/import 금지:** 이 프로젝트에는 `@stn-uiux/pub-ui` 또는 `@stn-uiux/pub-ui-react`가 설치되어 있지 않습니다. 존재하지 않는 패키지를 import하거나 설치하지 마세요.
3. **토큰 우선 주입:** 먼저 Section 2의 CSS 변수 블록을 전역 스타일(예: 신규 `stn-tokens.css` 1개 추가 후 진입점에서 import, 또는 기존 `global.css`/`index.css` 상단)에 그대로 삽입하세요.
4. **기존 스타일 레이어 치환:** DOM 태그를 갈아엎는 대신, 기존 CSS / SCSS / CSS Modules / Tailwind 유틸리티 / Styled-Components의 색상·배경·보더·폰트·높이·패딩·라운딩·그림자를 `--stn-*` 시멘틱 토큰과 Section 4의 시각 레시피로 교체하세요.
5. **하드코딩 색상 전면 금지:** 새로 작성하거나 수정하는 모든 CSS에 `#fff`, `#121212`, `rgb(...)`, `rgba(...)` 같은 원시 색상을 직접 쓰지 말고 반드시 `var(--stn-*)` 시멘틱 토큰을 사용하세요.
6. **Dark(기본) + Light(전환) 자동 대응:** `:root`는 **Dark 모드**가 기본이며, 최상위 요소(`html` 또는 루트 컨테이너)에 `data-mode="light"`가 붙으면 Light 모드로 즉시 전환되어야 합니다. 기존 화면이 Light 기본이라면 최상위에 `data-mode="light"`를 지정하거나, 사용자 요청에 따라 Dark 기본(`data-mode="dark"`)으로 전환하세요.

### 권장 작업 순서
1. **진단:** 기존 화면의 스타일 방식(CSS / Tailwind / CSS-in-JS)과 UI 요소 목록(헤더, 사이드바, 검색바, 테이블, 카드, 버튼, 입력창, 모달 등)을 파악한다.
2. **토큰 주입:** Section 2의 CSS 블록(Pretendard 폰트 + Primitives + Dark/Light Semantic Tokens)을 전역에 1회 주입한다.
3. **베이스 적용:** `body` 배경(`var(--stn-elevation-surface-0)`), 기본 글꼴(`var(--stn-font-body)`), 기본 텍스트 색(`var(--stn-text-primary)`), 커스텀 스크롤바를 적용한다.
4. **컴포넌트별 스타일 매핑:** Section 4의 레시피에 따라 기존 선택자/클래스의 스타일을 STN 규격(높이·패딩·반경·색상·Hover/Focus/Disabled 상태)으로 치환한다.
5. **자가 검증:** Section 6 체크리스트로 하드코딩 값 누락, Dark/Light 대비, 8px 높이 정렬, 기존 기능 무손상을 점검한다.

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

## 2. 즉시 복붙용 CSS 토큰 블록 (Standalone SSOT)

> 아래 CSS 블록을 그대로 `stn-tokens.css`(또는 전역 스타일 최상단)에 붙여 넣으면 외부 패키지 없이 모든 `--stn-*` 변수가 Dark/Light 양방향으로 완전히 해석됩니다.

```css
/* ==========================================================================
   STN Design System — Standalone Tokens (Dark Default + Light Mode)
   ========================================================================== */
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css');

/* 1. Color Primitives */
:root {
  --stn-static-white: #ffffff;
  --stn-static-black: #000000;

  /* Cool Slate Gray */
  --stn-gray-25: #f7f9fb;
  --stn-gray-50: #f2f5f8;
  --stn-gray-75: #edf1f5;
  --stn-gray-100: #e6ebf0;
  --stn-gray-150: #d8dee6;
  --stn-gray-200: #c8d0d9;
  --stn-gray-250: #b8c1cc;
  --stn-gray-300: #a8b2be;
  --stn-gray-350: #98a3af;
  --stn-gray-400: #87929e;
  --stn-gray-450: #77818d;
  --stn-gray-500: #66707b;
  --stn-gray-550: #59626d;
  --stn-gray-600: #4c545e;
  --stn-gray-650: #40474f;
  --stn-gray-700: #353b42;
  --stn-gray-750: #2a2f35;
  --stn-gray-800: #21252a;
  --stn-gray-850: #191d21;
  --stn-gray-900: #121518;
  --stn-gray-950: #0b0e11;

  /* Blue (Primary Brand) */
  --stn-blue-50: #e8f3fa;
  --stn-blue-100: #c2e1f5;
  --stn-blue-200: #87c6ef;
  --stn-blue-250: #66b8ec;
  --stn-blue-300: #45a9ed;
  --stn-blue-350: #229bec;
  --stn-blue-400: #0091ef;
  --stn-blue-450: #0088da;
  --stn-blue-500: #007fc5;
  --stn-blue-550: #0b70b0;
  --stn-blue-600: #126398;
  --stn-blue-700: #16476b;

  /* Cobalt (Primary Gradient Pair) */
  --stn-cobalt-75: #d9e5ff;
  --stn-cobalt-250: #6d91ff;
  --stn-cobalt-350: #2a58e6;
  --stn-cobalt-400: #003bd2;
  --stn-cobalt-450: #0035c2;
  --stn-cobalt-500: #002fb0;
  --stn-cobalt-550: #00299c;

  /* Purple (Secondary) */
  --stn-purple-50: #f5f3ff;
  --stn-purple-250: #b5a2fc;
  --stn-purple-300: #a78bfa;
  --stn-purple-350: #9974f8;
  --stn-purple-400: #8b5cf6;
  --stn-purple-500: #6d28d9;
  --stn-purple-600: #5b21b6;

  /* Red (Critical / Error) */
  --stn-red-50: #ffedee;
  --stn-red-300: #f14d5f;
  --stn-red-350: #e6374c;
  --stn-red-400: #d61f3a;
  --stn-red-500: #bf1d33;
  --stn-red-550: #b6172c;
  --stn-red-600: #931222;

  /* Orange (Major) */
  --stn-orange-50: #fff3e8;
  --stn-orange-250: #ff922b;
  --stn-orange-300: #f97316;
  --stn-orange-350: #f76707;
  --stn-orange-400: #ea580c;
  --stn-orange-500: #c2410c;
  --stn-orange-550: #a9380a;

  /* Yellow (Minor / Feedback Warning) */
  --stn-yellow-50: #fffdf0;
  --stn-yellow-250: #ffe372;
  --stn-yellow-300: #ffdc53;
  --stn-yellow-350: #ffd633;
  --stn-yellow-400: #ffcf1a;
  --stn-yellow-500: #e8b800;
  --stn-yellow-600: #c79800;

  /* Teal (Severity Warning / Accent) */
  --stn-teal-50: #e6fbf8;
  --stn-teal-250: #26c7a8;
  --stn-teal-300: #14b8a6;
  --stn-teal-350: #0fa899;
  --stn-teal-400: #0d9488;
  --stn-teal-500: #0f766e;
  --stn-teal-600: #115850;

  /* Cyan & Green (Success / Normal) */
  --stn-cyan-350: #00a9c7;
  --stn-cyan-400: #0891b2;
  --stn-green-50: #ecfdf3;
  --stn-green-300: #3ab76a;
  --stn-green-350: #2cb15c;
  --stn-green-400: #1fa550;
  --stn-green-500: #0f7a37;

  /* Opacity Primitives */
  --stn-opacity-black-0: rgba(0, 0, 0, 0);
  --stn-opacity-black-5: rgba(0, 0, 0, 0.05);
  --stn-opacity-black-10: rgba(0, 0, 0, 0.1);
  --stn-opacity-black-15: rgba(0, 0, 0, 0.15);
  --stn-opacity-black-20: rgba(0, 0, 0, 0.2);
  --stn-opacity-black-25: rgba(0, 0, 0, 0.25);
  --stn-opacity-black-30: rgba(0, 0, 0, 0.3);
  --stn-opacity-black-35: rgba(0, 0, 0, 0.35);
  --stn-opacity-black-40: rgba(0, 0, 0, 0.4);
  --stn-opacity-black-45: rgba(0, 0, 0, 0.45);
  --stn-opacity-black-50: rgba(0, 0, 0, 0.5);
  --stn-opacity-black-60: rgba(0, 0, 0, 0.6);
  --stn-opacity-black-70: rgba(0, 0, 0, 0.7);
  --stn-opacity-black-100: rgba(0, 0, 0, 1);

  --stn-opacity-white-0: rgba(255, 255, 255, 0);
  --stn-opacity-white-5: rgba(255, 255, 255, 0.05);
  --stn-opacity-white-10: rgba(255, 255, 255, 0.1);
  --stn-opacity-white-15: rgba(255, 255, 255, 0.15);
  --stn-opacity-white-20: rgba(255, 255, 255, 0.2);
  --stn-opacity-white-25: rgba(255, 255, 255, 0.25);
  --stn-opacity-white-40: rgba(255, 255, 255, 0.4);
  --stn-opacity-white-50: rgba(255, 255, 255, 0.5);
  --stn-opacity-white-60: rgba(255, 255, 255, 0.6);
  --stn-opacity-white-65: rgba(255, 255, 255, 0.65);
  --stn-opacity-white-90: rgba(255, 255, 255, 0.9);
  --stn-opacity-white-95: rgba(255, 255, 255, 0.95);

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
  --stn-font-size-22: calc(var(--stn-font-size-base) * 22 / 16);
  --stn-font-size-24: calc(var(--stn-font-size-base) * 24 / 16);
  --stn-font-size-32: calc(var(--stn-font-size-base) * 32 / 16);
  --stn-font-size-40: calc(var(--stn-font-size-base) * 40 / 16);

  --stn-font-weight-regular: 400;
  --stn-font-weight-medium: 500;
  --stn-font-weight-semibold: 600;
  --stn-font-weight-bold: 700;

  --stn-line-height-tight: 1;
  --stn-line-height-snug: 1.25;
  --stn-line-height-reading-3: 1.3;
  --stn-line-height-default: 1.48;
  --stn-line-height-reading-2: 1.58;
  --stn-line-height-reading-1: 1.7;

  /* Semantic Typography */
  --stn-text-heading-lg-size: var(--stn-font-size-32);
  --stn-text-heading-md-size: var(--stn-font-size-24);
  --stn-text-heading-sm-size: var(--stn-font-size-22);
  --stn-text-title-lg-size: var(--stn-font-size-20);
  --stn-text-title-md-size: var(--stn-font-size-18);
  --stn-text-title-sm-size: var(--stn-font-size-16);
  --stn-text-body-xl-size: var(--stn-font-size-16);
  --stn-text-body-lg-size: var(--stn-font-size-15);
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
  --stn-space-40: 40px;
  --stn-space-48: 48px;

  --stn-size-1: 1px;
  --stn-size-2: 2px;
  --stn-size-16: 16px;
  --stn-size-18: 18px;
  --stn-size-20: 20px;
  --stn-size-24: 24px;
  --stn-size-28: 28px;
  --stn-size-32: 32px;
  --stn-size-36: 36px;
  --stn-size-38: 38px;
  --stn-size-40: 40px;
  --stn-size-44: 44px;
  --stn-size-56: 56px;
  --stn-size-64: 64px;
  --stn-size-80: 80px;
  --stn-size-100: 100px;
  --stn-size-120: 120px;
  --stn-size-140: 140px;
  --stn-size-160: 160px;
  --stn-size-180: 180px;
  --stn-size-200: 200px;
  --stn-size-240: 240px;

  --stn-radius-0: 0;
  --stn-radius-2: 2px;
  --stn-radius-4: 4px;
  --stn-radius-6: 6px;
  --stn-radius-8: 8px;
  --stn-radius-10: 10px;
  --stn-radius-12: 12px;
  --stn-radius-16: 16px;
  --stn-radius-circle: 999px;

  /* 4. Elevation (z-index) & Motion & Breakpoints */
  --stn-elevation-z-0: 0;
  --stn-elevation-z-1: 100;
  --stn-elevation-z-banner: 120;
  --stn-elevation-z-dropdown: 150;
  --stn-elevation-z-drawer: 180;
  --stn-elevation-z-2: 200;
  --stn-elevation-z-popover: 250;
  --stn-elevation-z-toast: 300;

  --stn-motion-duration-fast: 150ms;
  --stn-motion-duration-normal: 250ms;
  --stn-motion-duration-slow: 400ms;
  --stn-motion-ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
  --stn-motion-ease-enter: cubic-bezier(0, 0, 0.2, 1);
  --stn-motion-ease-exit: cubic-bezier(0.4, 0, 1, 1);

  --stn-bp-sm: 768px;
  --stn-bp-md: 1024px;
  --stn-bp-lg: 1280px;
  --stn-bp-xl: 1440px;
}

/* Responsive Font Scale */
@media (max-width: 1439px) {
  :root { --stn-font-size-base: var(--stn-font-size-base-lg); }
}
@media (max-width: 1279px) {
  :root { --stn-font-size-base: var(--stn-font-size-base-md); }
}

/* ==========================================================================
   5. Semantic Tokens — DARK MODE (Default)
   ========================================================================== */
:root,
[data-mode='dark'] {
  color-scheme: dark;

  /* Brand & Accent */
  --stn-primary: var(--stn-blue-400);
  --stn-secondary: var(--stn-purple-400);
  --stn-on-color: var(--stn-static-white);
  --stn-shade: var(--stn-gray-950);
  --stn-focus-ring: var(--stn-blue-350);
  --stn-focus-ring-width: 2px;
  --stn-focus-ring-offset: 2px;

  /* Gradients */
  --stn-gradient-l0-background: linear-gradient(135deg, var(--stn-gray-750) 0%, var(--stn-gray-900) 100%);
  --stn-gradient-main: linear-gradient(135deg, var(--stn-blue-300) 0%, var(--stn-purple-250) 100%);
  --stn-gradient-primary: linear-gradient(135deg, var(--stn-blue-500) 0%, var(--stn-blue-350) 100%);
  --stn-gradient-secondary: linear-gradient(135deg, var(--stn-purple-500) 0%, var(--stn-purple-300) 100%);

  /* Severity & Feedback */
  --stn-critical: var(--stn-red-400);
  --stn-major: var(--stn-orange-250);
  --stn-minor: var(--stn-yellow-300);
  --stn-warning: var(--stn-teal-400);
  --stn-grade-normal: var(--stn-green-400);
  --stn-grade-neutral: var(--stn-gray-450);

  --stn-feedback-success: var(--stn-green-400);
  --stn-feedback-info: var(--stn-blue-400);
  --stn-feedback-warning: var(--stn-yellow-400);
  --stn-feedback-error: var(--stn-red-400);
  --stn-feedback-discovery: var(--stn-purple-400);

  --stn-severity-fg: var(--stn-static-white);
  --stn-severity-critical-bg: color-mix(in srgb, var(--stn-red-400) 10%, transparent);
  --stn-severity-critical-border: var(--stn-red-350);
  --stn-severity-major-bg: color-mix(in srgb, var(--stn-orange-400) 10%, transparent);
  --stn-severity-major-border: var(--stn-orange-350);
  --stn-severity-minor-bg: color-mix(in srgb, var(--stn-yellow-350) 10%, transparent);
  --stn-severity-minor-border: var(--stn-yellow-350);
  --stn-severity-warning-bg: color-mix(in srgb, var(--stn-teal-400) 10%, transparent);
  --stn-severity-warning-border: var(--stn-teal-350);

  /* Text & Icon */
  --stn-text-primary: var(--stn-gray-100);
  --stn-text-secondary: var(--stn-gray-200);
  --stn-text-tertiary: var(--stn-gray-400);
  --stn-text-muted: var(--stn-gray-500);
  --stn-text-re-primary: var(--stn-gray-850);
  --stn-text-re-secondary: var(--stn-gray-750);
  --stn-icon-fg: var(--stn-gray-200);
  --stn-icon-fg-muted: var(--stn-gray-400);

  /* Borders & Dividers */
  --stn-border-subtle: var(--stn-gray-800);
  --stn-border-strong: var(--stn-gray-700);
  --stn-divider-border: var(--stn-gray-750);

  /* Elevation Surfaces (L0 -> L1 -> L2) */
  --stn-elevation-surface-0: var(--stn-gray-950);
  --stn-elevation-surface-1: var(--stn-opacity-black-0);
  --stn-elevation-surface-widget: var(--stn-gray-850);
  --stn-elevation-surface-2: var(--stn-gray-800);
  --stn-dim-bg: color-mix(in srgb, var(--stn-gray-950) 50%, transparent);
  --stn-dim-blur: 4px;

  /* Shadows */
  --stn-shadow-1: 0 2px 4px 0 color-mix(in srgb, var(--stn-gray-900) 10%, transparent), 0 0 2px 0 color-mix(in srgb, var(--stn-gray-900) 5%, transparent);
  --stn-shadow-2: 0 4px 8px 0 color-mix(in srgb, var(--stn-gray-900) 10%, transparent), 0 0 4px 0 color-mix(in srgb, var(--stn-gray-900) 5%, transparent);
  --stn-shadow-3: 0 8px 12px 0 color-mix(in srgb, var(--stn-gray-900) 20%, transparent), 0 0 8px 0 color-mix(in srgb, var(--stn-gray-900) 5%, transparent);
  --stn-shadow-4: 0 8px 28px 0 color-mix(in srgb, var(--stn-gray-900) 18%, transparent), 0 0 8px 0 color-mix(in srgb, var(--stn-gray-900) 8%, transparent);
  --stn-widget-neumo-shadow: -2px -2px 4px 0 var(--stn-gray-750), 2px 2px 4px 0 var(--stn-gray-850);

  /* Common Surface 5-Set */
  --stn-surface-solid-bg: color-mix(in srgb, var(--stn-gray-850) 92%, transparent);
  --stn-surface-solid-border: var(--stn-border-subtle);
  --stn-surface-solid-shadow: var(--stn-widget-neumo-shadow);
  --stn-surface-line-bg: transparent;
  --stn-surface-line-border: var(--stn-gray-700);
  --stn-surface-translucent-bg: color-mix(in srgb, var(--stn-gray-850) 28%, transparent);
  --stn-surface-translucent-border: var(--stn-opacity-white-10);
  --stn-surface-overlay-bg: var(--stn-opacity-black-45);
  --stn-surface-overlay-border: color-mix(in srgb, var(--stn-static-white) 14%, transparent);
  --stn-surface-overlay-shadow: 0 4px 20px 0 var(--stn-opacity-black-40);

  /* Button */
  --stn-btn-primary-bg: linear-gradient(90deg, var(--stn-blue-350) 0%, var(--stn-cobalt-350) 100%);
  --stn-btn-primary-bg-hover: linear-gradient(90deg, var(--stn-blue-400) 0%, var(--stn-cobalt-400) 100%);
  --stn-btn-primary-bg-pressed: linear-gradient(90deg, var(--stn-blue-450) 0%, var(--stn-cobalt-450) 100%);
  --stn-btn-outlined-border: var(--stn-blue-250);
  --stn-btn-outlined-border-hover: var(--stn-blue-350);
  --stn-btn-outlined-bg: var(--stn-opacity-white-10);
  --stn-btn-outlined-fg: var(--stn-blue-350);
  --stn-btn-ghost-bg: var(--stn-opacity-white-5);
  --stn-btn-ghost-bg-hover: var(--stn-opacity-white-10);
  --stn-btn-ghost-bg-pressed: var(--stn-opacity-white-15);
  --stn-btn-ghost-fg: var(--stn-gray-100);
  --stn-btn-text-fg: var(--stn-text-secondary);
  --stn-btn-text-fg-hover: var(--stn-primary);
  --stn-btn-disabled-bg: var(--stn-gray-750);
  --stn-btn-disabled-fg: var(--stn-gray-400);

  /* Inputs & Form Controls */
  --stn-input-bg: var(--stn-gray-900);
  --stn-input-border: var(--stn-gray-600);
  --stn-input-fg: var(--stn-gray-150);
  --stn-input-placeholder: var(--stn-gray-400);
  --stn-input-focus: 1px solid var(--stn-blue-300);
  --stn-input-focus-bg: color-mix(in srgb, var(--stn-blue-250) 10%, transparent);
  --stn-input-focus-fg: var(--stn-blue-300);
  --stn-input-filled-bg: var(--stn-gray-900);
  --stn-input-filled-border: transparent;
  --stn-input-disabled-opacity: 0.55;

  --stn-dropdown-menu-bg: var(--stn-gray-850);
  --stn-dropdown-menu-border: var(--stn-gray-700);
  --stn-dropdown-menu-hover-bg: var(--stn-gray-800);
  --stn-dropdown-menu-shadow: 0 4px 12px var(--stn-opacity-black-25);

  --stn-checkbox-bg: var(--stn-gray-900);
  --stn-checkbox-border: var(--stn-gray-650);
  --stn-checkbox-check: var(--stn-blue-350);
  --stn-checkbox-label: var(--stn-gray-150);
  --stn-radio-border: var(--stn-gray-650);
  --stn-radio-checked-border: var(--stn-blue-250);
  --stn-radio-dot: var(--stn-cyan-350);
  --stn-switch-track: var(--stn-gray-600);
  --stn-switch-track-checked: var(--stn-blue-400);
  --stn-switch-thumb-bg: var(--stn-static-white);

  /* Data Table */
  --stn-table-th-bg: var(--stn-gray-750);
  --stn-table-th-fg: var(--stn-gray-150);
  --stn-table-th-border: var(--stn-gray-650);
  --stn-table-td-fg: var(--stn-gray-50);
  --stn-table-border: var(--stn-gray-700);
  --stn-table-row-hover: var(--stn-gray-900);
  --stn-table-row-selected: var(--stn-blue-400);
  --stn-table-row-visited: var(--stn-purple-500);
  --stn-table-row-highlighted: var(--stn-teal-250);

  /* Card & Overlays */
  --stn-card-bg-flat: var(--stn-gray-850);
  --stn-card-bg-flat-hover: var(--stn-gray-800);
  --stn-card-bg-elevated: var(--stn-gray-800);
  --stn-card-bg-floating: color-mix(in srgb, var(--stn-gray-750) 90%, transparent);
  --stn-card-border-color: var(--stn-gray-700);
  --stn-card-border-hover: var(--stn-gray-600);
  --stn-card-shadow: var(--stn-shadow-2);
  --stn-card-shadow-hover: var(--stn-shadow-3);

  --stn-pop-surface: var(--stn-gray-850);
  --stn-pop-border: var(--stn-gray-700);
  --stn-pop-divider: var(--stn-gray-700);
  --stn-pop-title: var(--stn-static-white);
  --stn-pop-shadow: 0 0 10px var(--stn-opacity-black-100);
  --stn-drawer-bg: var(--stn-gray-850);
  --stn-drawer-border: var(--stn-gray-600);
  --stn-toast-bg: var(--stn-gray-850);
  --stn-toast-color: var(--stn-static-white);
  --stn-toast-border: var(--stn-gray-650);
  --stn-tooltip-bg-neutral: var(--stn-gray-700);
  --stn-tooltip-fg-neutral: var(--stn-static-white);

  /* Navigation, Pagination, Badge & Scrollbar */
  --stn-side-nav-bg: var(--stn-gray-900);
  --stn-side-nav-border: var(--stn-gray-800);
  --stn-side-nav-shadow: 1px 1px 10px 0 var(--stn-gray-850);
  --stn-nav-menu-fg: var(--stn-gray-250);
  --stn-nav-menu-hover-bg: color-mix(in srgb, var(--stn-gray-700) 16%, transparent);
  --stn-nav-menu-active-bg: var(--stn-opacity-black-10);
  --stn-nav-menu-active-border: var(--stn-blue-350);
  --stn-side-nav-item-active-fg: var(--stn-blue-350);

  --stn-pagination-color: var(--stn-gray-50);
  --stn-pagination-active-bg: var(--stn-opacity-white-10);
  --stn-pagination-active-color: var(--stn-gray-50);
  --stn-badge-subtle-bg: var(--stn-opacity-white-10);
  --stn-scroll-track: var(--stn-opacity-white-5);
  --stn-scroll-thumb: var(--stn-gray-650);
  --stn-scroll-thumb-hover: var(--stn-gray-550);
}

/* ==========================================================================
   6. Semantic Tokens — LIGHT MODE ([data-mode='light'])
   ========================================================================== */
[data-mode='light'] {
  color-scheme: light;

  /* Brand & Accent */
  --stn-primary: var(--stn-blue-500);
  --stn-secondary: var(--stn-purple-500);
  --stn-focus-ring: var(--stn-blue-500);

  /* Gradients */
  --stn-gradient-l0-background: linear-gradient(224.38deg, color-mix(in srgb, var(--stn-gray-50) 50%, transparent) 0%, color-mix(in srgb, var(--stn-gray-25) 50%, transparent) 67.15%), linear-gradient(90deg, var(--stn-gray-25) 0%, var(--stn-gray-25) 100%);
  --stn-gradient-main: linear-gradient(135deg, var(--stn-blue-400) 0%, var(--stn-purple-400) 100%);
  --stn-gradient-primary: linear-gradient(135deg, var(--stn-blue-600) 0%, var(--stn-blue-400) 100%);
  --stn-gradient-secondary: linear-gradient(135deg, var(--stn-purple-600) 0%, var(--stn-purple-400) 100%);

  /* Severity & Feedback */
  --stn-critical: var(--stn-red-500);
  --stn-major: var(--stn-orange-400);
  --stn-minor: var(--stn-yellow-400);
  --stn-warning: var(--stn-teal-500);
  --stn-grade-normal: var(--stn-green-500);

  --stn-feedback-success: var(--stn-green-500);
  --stn-feedback-info: var(--stn-blue-500);
  --stn-feedback-warning: var(--stn-yellow-400);
  --stn-feedback-error: var(--stn-red-500);
  --stn-feedback-discovery: var(--stn-purple-500);

  --stn-severity-fg: var(--stn-gray-750);
  --stn-severity-critical-bg: var(--stn-red-50);
  --stn-severity-critical-border: var(--stn-red-300);
  --stn-severity-major-bg: var(--stn-orange-50);
  --stn-severity-major-border: var(--stn-orange-300);
  --stn-severity-minor-bg: var(--stn-yellow-50);
  --stn-severity-minor-border: var(--stn-yellow-500);
  --stn-severity-warning-bg: var(--stn-teal-50);
  --stn-severity-warning-border: var(--stn-teal-300);

  /* Text & Icon */
  --stn-text-primary: var(--stn-gray-900);
  --stn-text-secondary: var(--stn-gray-500);
  --stn-text-tertiary: var(--stn-gray-500);
  --stn-text-muted: var(--stn-gray-400);
  --stn-text-re-primary: var(--stn-static-white);
  --stn-text-re-secondary: var(--stn-gray-100);
  --stn-icon-fg: var(--stn-gray-600);
  --stn-icon-fg-muted: var(--stn-gray-400);

  /* Borders & Dividers */
  --stn-border-subtle: var(--stn-gray-200);
  --stn-border-strong: var(--stn-gray-300);
  --stn-divider-border: var(--stn-gray-200);

  /* Elevation Surfaces */
  --stn-elevation-surface-0: var(--stn-gray-25);
  --stn-elevation-surface-widget: var(--stn-static-white);
  --stn-elevation-surface-2: var(--stn-static-white);
  --stn-dim-bg: color-mix(in srgb, var(--stn-gray-900) 20%, transparent);
  --stn-dim-blur: 2px;
  --stn-widget-neumo-shadow: -2px -2px 4px 0 var(--stn-gray-75), 2px 2px 4px 0 var(--stn-gray-100);

  /* Common Surface 5-Set */
  --stn-surface-solid-bg: color-mix(in srgb, var(--stn-static-white) 92%, transparent);
  --stn-surface-solid-border: var(--stn-border-subtle);
  --stn-surface-solid-shadow: var(--stn-widget-neumo-shadow);
  --stn-surface-line-border: var(--stn-gray-150);
  --stn-surface-translucent-bg: color-mix(in srgb, var(--stn-static-white) 24%, transparent);
  --stn-surface-translucent-border: color-mix(in srgb, var(--stn-gray-400) 35%, transparent);
  --stn-surface-overlay-bg: var(--stn-opacity-white-40);
  --stn-surface-overlay-border: var(--stn-static-white);
  --stn-surface-overlay-shadow: var(--stn-widget-neumo-shadow);

  /* Button */
  --stn-btn-primary-bg: linear-gradient(90deg, var(--stn-blue-500) 0%, var(--stn-cobalt-450) 100%);
  --stn-btn-primary-bg-hover: linear-gradient(90deg, var(--stn-blue-550) 0%, var(--stn-cobalt-500) 100%);
  --stn-btn-primary-bg-pressed: linear-gradient(90deg, var(--stn-blue-600) 0%, var(--stn-cobalt-550) 100%);
  --stn-btn-ghost-bg: var(--stn-gray-25);
  --stn-btn-ghost-bg-hover: var(--stn-gray-50);
  --stn-btn-ghost-bg-pressed: var(--stn-gray-75);
  --stn-btn-ghost-fg: var(--stn-gray-650);
  --stn-btn-disabled-bg: var(--stn-gray-100);
  --stn-btn-disabled-fg: var(--stn-gray-400);

  /* Inputs & Form Controls */
  --stn-input-bg: var(--stn-static-white);
  --stn-input-border: var(--stn-gray-200);
  --stn-input-fg: var(--stn-gray-600);
  --stn-input-focus: 2px solid var(--stn-gray-200);
  --stn-input-focus-bg: var(--stn-static-white);
  --stn-input-focus-fg: var(--stn-gray-600);
  --stn-input-filled-bg: var(--stn-gray-50);

  --stn-dropdown-menu-bg: var(--stn-static-white);
  --stn-dropdown-menu-border: var(--stn-gray-200);
  --stn-dropdown-menu-hover-bg: var(--stn-gray-100);
  --stn-dropdown-menu-shadow: 0 4px 12px var(--stn-opacity-black-15);

  --stn-checkbox-bg: var(--stn-static-white);
  --stn-checkbox-border: var(--stn-gray-200);
  --stn-checkbox-label: var(--stn-gray-650);
  --stn-radio-border: var(--stn-gray-200);
  --stn-switch-track: var(--stn-gray-300);

  /* Data Table */
  --stn-table-th-bg: var(--stn-gray-75);
  --stn-table-th-fg: var(--stn-gray-700);
  --stn-table-th-border: color-mix(in srgb, var(--stn-gray-250) 30%, transparent);
  --stn-table-td-fg: var(--stn-gray-750);
  --stn-table-border: var(--stn-gray-100);
  --stn-table-row-hover: var(--stn-gray-25);

  /* Card & Overlays */
  --stn-card-bg-flat: var(--stn-gray-75);
  --stn-card-bg-flat-hover: var(--stn-gray-100);
  --stn-card-bg-elevated: var(--stn-static-white);
  --stn-card-bg-floating: var(--stn-static-white);
  --stn-card-border-color: var(--stn-border-subtle);
  --stn-card-border-hover: var(--stn-gray-300);

  --stn-pop-surface: var(--stn-static-white);
  --stn-pop-border: var(--stn-gray-150);
  --stn-pop-divider: var(--stn-gray-200);
  --stn-pop-title: var(--stn-gray-900);
  --stn-pop-shadow: 0 0 12px color-mix(in srgb, var(--stn-static-black) 12%, transparent);
  --stn-drawer-bg: var(--stn-static-white);
  --stn-drawer-border: var(--stn-border-subtle);
  --stn-toast-bg: var(--stn-static-white);
  --stn-toast-color: var(--stn-gray-900);
  --stn-toast-border: var(--stn-gray-200);
  --stn-tooltip-bg-neutral: var(--stn-gray-600);

  /* Navigation, Pagination, Badge & Scrollbar */
  --stn-side-nav-bg: var(--stn-opacity-white-95);
  --stn-side-nav-border: var(--stn-gray-150);
  --stn-side-nav-shadow: 1px 1px 10px 0 var(--stn-gray-150);
  --stn-nav-menu-fg: var(--stn-gray-700);
  --stn-nav-menu-hover-bg: color-mix(in srgb, var(--stn-gray-200) 16%, transparent);
  --stn-nav-menu-active-bg: var(--stn-opacity-white-65);
  --stn-side-nav-item-active-fg: var(--stn-blue-500);

  --stn-pagination-color: var(--stn-gray-700);
  --stn-pagination-active-bg: var(--stn-opacity-black-5);
  --stn-pagination-active-color: var(--stn-gray-900);
  --stn-badge-subtle-bg: var(--stn-opacity-black-5);
  --stn-scroll-track: var(--stn-opacity-black-5);
  --stn-scroll-thumb: var(--stn-gray-400);
  --stn-scroll-thumb-hover: var(--stn-gray-500);
}
```

---

## 3. 디자인 톤앤매너 & Foundations 요약

### 3.1 시각 정체성 (Look & Feel)
- **성격:** 엔터프라이즈 모니터링·관제·데이터 관리 UI에 최적화된 **Cool Slate(차가운 슬레이트 그레이) + 선명한 Blue/Cobalt 그라데이션** 시스템.
- **레이어 계층 (3-Layer Depth):**
  - **L0 캔버스 (`z: 0`):** Dark `#0b0e11` (또는 `#2a2f35 → #121518` 대각 그라데이션) / Light `#f7f9fb`
  - **L1 콘텐츠·카드·위젯 (`z: 100`):** Dark `#191d21`~`#21252a` + 미세 보더 `#21252a`/`#353b42` / Light `#ffffff` + `#e6ebf0` 보더
  - **L2 오버레이·모달·드로어 (`z: 150~300`):** Dark `#191d21` + 블러 Dim(`4px`) / Light `#ffffff` + 소프트 섀도우
- **8px 컨트롤 정렬 원칙 (핵심):** 버튼 · 입력창 · 드롭다운 · 세그먼트 컨트롤은 **동일한 높이 스케일**을 공유합니다.
  - `sm = 24px` · **`md = 32px` (기본값)** · `lg = 40px` · `xl = 56px`
  - 한 행(예: 검색바, 툴바, 폼)에 놓인 요소들은 모두 같은 `size` 높이(`md: 32px` 권장)로 맞춥니다.

### 3.2 타이포그래피 스케일 (`Pretendard`, 1440px+ 기준)
| 역할 | 크기 토큰 (기준 px) | Weight | Line-Height | 사용처 |
|---|---|---|---|---|
| Page Heading | `--stn-text-heading-md-size` (24px) | `700` | `1.48` | 페이지 대제목 |
| Section / Modal Title | `--stn-text-title-md-size` (18px) | `600~700` | `1.25~1.48` | 모달 헤더, 주요 섹션 제목 |
| Card / Widget Title | `--stn-text-title-sm-size` (16px) | `600` | `1.2` | 카드·위젯 헤더 제목 |
| Body Default | `--stn-text-body-md-size` (14px) | `400` | `1.48` | 일반 본문, 검색바 라벨(`600`) |
| Compact Body / Table / Form | `--stn-text-body-sm-size` (13px) | `400` (`500` 입력/라벨, `600` `th`) | `1.48` / `1` | 테이블 셀·헤더, `md` 입력창·드롭다운 |
| Caption / Helper / Chip | `--stn-text-caption-md-size` (12px) | `400~600` | `1.3` | 보조 설명, 칩(`md`), 툴팁 |
| Micro Badge / Severity | `--stn-text-caption-sm-size` (11px) / `10px` | `600~700` | `1~1.2` | 심각도 뱃지(`md: 11px`), 카운트 뱃지(`10px`) |

---

## 4. 핵심 UI 컴포넌트 시각 레시피 (기존 마크업 적용용)

> 기존 HTML/JSX 요소에 클래스를 새로 바꾸지 않고, **기존 스타일 규칙에 아래 속성을 그대로 입혀** STN 디자인을 구현하세요.

### 4.1 페이지 베이스 & 커스텀 스크롤바
- **대상:** `html`, `body`, 스크롤 가능한 컨테이너
- **레시피:**
  ```css
  body {
    background-color: var(--stn-elevation-surface-0);
    color: var(--stn-text-primary);
    font-family: var(--stn-font-body);
    font-size: var(--stn-text-body-md-size);
    line-height: var(--stn-line-height-default);
  }
  /* 커스텀 스크롤바 (8px 기본 / 4px thin) */
  ::-webkit-scrollbar { width: 8px; height: 8px; background: var(--stn-scroll-track); }
  ::-webkit-scrollbar-track { background: var(--stn-scroll-track); border-radius: 99px; }
  ::-webkit-scrollbar-thumb { background: var(--stn-scroll-thumb); border-radius: var(--stn-radius-4); }
  ::-webkit-scrollbar-thumb:hover { background: var(--stn-scroll-thumb-hover); }
  ::-webkit-scrollbar-button { display: none; }
  ::-webkit-scrollbar-corner { background: transparent; }
  ```

### 4.2 버튼 (Button)
- **대상:** `<button>`, `.btn`, CTA 링크
- **STN 시그니처:** 기본 Primary 버튼은 **Blue→Cobalt 90deg 그라데이션 + Pill(`999px`) 라운딩** (`square` 변형 시 `4px`/`6px`).
- **크기 규격:**
  - `sm`: `height: 24px`, `min-width: 56px`, `padding: 0 8px`, `font: 13px / 500`
  - `md`(기본): `height: 32px`, `min-width: 60px`, `padding: 0 16px`, `font: 14px / 600`
  - `lg`: `height: 40px`, `min-width: 72px`, `padding: 0 12px`, `font: 14px / 600`
  - `xl`: `height: 56px`, `min-width: 80px`, `padding: 0 16px`, `radius: 16px`, `font: 18px / 700`
  - 아이콘 전용(`icon`): `width = height`, `padding: 0`
- **변형(Variant)별 스타일:**
  - **Contained (Primary 기본):** `border: none; border-radius: var(--stn-radius-circle); background: var(--stn-btn-primary-bg); color: var(--stn-on-color);`
    - Hover: `background: var(--stn-btn-primary-bg-hover);` / Active: `var(--stn-btn-primary-bg-pressed);`
    - Feedback 컬러: `success` / `error` / `info`는 각 `--stn-feedback-*` + 흰 글자, `warning`은 `--stn-feedback-warning` + `--stn-text-re-primary`
  - **Outlined (보조 액션):** `border: 1px solid var(--stn-btn-outlined-border); background: var(--stn-btn-outlined-bg); color: var(--stn-btn-outlined-fg);`
    - Hover: `border-color: var(--stn-btn-outlined-border-hover);`
  - **Ghost (중립 보조/툴바):** `border: none; background: var(--stn-btn-ghost-bg); color: var(--stn-btn-ghost-fg); font-weight: 500;`
    - Hover: `var(--stn-btn-ghost-bg-hover)` / Active: `var(--stn-btn-ghost-bg-pressed)`
  - **Text (링크형):** `height: auto; min-width: 0; padding: 0; background: transparent; color: var(--stn-btn-text-fg);` → Hover `color: var(--stn-btn-text-fg-hover);`
  - **Focus / Disabled:** `:focus-visible { outline: 2px solid var(--stn-focus-ring); outline-offset: 2px; }` · `:disabled { background: var(--stn-btn-disabled-bg); color: var(--stn-btn-disabled-fg); cursor: not-allowed; }`

### 4.3 입력창 & 텍스트영역 (TextField / TextArea)
- **대상:** `<input type="text|search|email|password|number">`, `<textarea>`
- **크기 규격:** `sm: 24px (pad-x 10px, r 4px)` · **`md: 32px (pad-x 10px, r 4px, font 13px/500)`** · `lg: 40px (pad-x 12px, r 8px, font 14px/500)` · `xl: 56px (pad-x 16px, r 16px)`
- **변형 & 상태:**
  - **Outlined(기본):** `background: var(--stn-input-bg); border: 1px solid var(--stn-input-border); color: var(--stn-input-fg); border-radius: var(--stn-radius-4);`
  - **Filled:** `background: var(--stn-input-filled-bg); border: 1px solid var(--stn-input-filled-border);`
  - **Standard(밑줄):** `background: transparent; border: none; border-bottom: 1px solid var(--stn-input-border); border-radius: 0;`
  - **Placeholder:** `color: var(--stn-input-placeholder); font-weight: 500;`
  - **Focus:** `border: var(--stn-input-focus); background-color: var(--stn-input-focus-bg); color: var(--stn-input-focus-fg); outline: none;`
  - **Invalid / Error:** `border-color: var(--stn-feedback-error);`
  - **Disabled:** `opacity: var(--stn-input-disabled-opacity); cursor: not-allowed;`
  - **TextArea:** 위 토큰 100% 동일, `min-height: 80px; padding: 8px 10px; line-height: 22px; resize: vertical;`

### 4.4 드롭다운 / 셀렉트 (Dropdown / Select)
- **대상:** `<select>`, 커스텀 셀렉트/콤보박스
- **Trigger:** TextField와 동일한 `height`(`sm 24 / md 32 / lg 40 / xl 56`), `border: 1px solid var(--stn-input-border)`, `background: var(--stn-input-bg)`, `padding: 0 28px 0 12px`(`md`), 우측 화살표(`12px`, 열림 시 회전).
- **Floating Options Menu:**
  - `margin-top: 4px; padding: 4px; border-radius: var(--stn-radius-8);`
  - `background: var(--stn-dropdown-menu-bg); border: 1px solid var(--stn-dropdown-menu-border); box-shadow: var(--stn-dropdown-menu-shadow); z-index: var(--stn-elevation-z-dropdown); max-height: 220px; overflow-y: auto;`
  - 옵션 아이템: `padding: 6px 8px; border-radius: var(--stn-radius-4); font-size: 13px; color: var(--stn-text-primary);` → Hover/Selected: `background: var(--stn-dropdown-menu-hover-bg);`

### 4.5 체크박스 · 라디오 · 스위치 (Checkbox / Radio / Switch)
- **Checkbox (`md` 기본):** 박스 `18×18px`(`sm 14 / lg 22`), `border: 1.5px solid var(--stn-checkbox-border)`, `border-radius: 4px`, `background: var(--stn-checkbox-bg)`, 체크 마크 색 `var(--stn-checkbox-check)`, 라벨 간격 `8px` (`font: 13px/500`, `color: var(--stn-checkbox-label)`).
- **Radio (`md` 기본):** 원 `18×18px`(`sm 14 / lg 22`), `border: 1.5px solid var(--stn-radio-border)`, 선택 시 테두리 `var(--stn-radio-checked-border)` + 내부 점 `6×6px` `var(--stn-radio-dot)`.
- **Switch (`md` 기본):** 트랙 `36×20px` (`sm 28×16`, `lg 44×24`), `border-radius: 999px`, OFF `var(--stn-switch-track)`, ON `var(--stn-switch-track-checked)`, 노브 `12×12px` 원형 흰색(`var(--stn-switch-thumb-bg)`) + 미세 그림자(`0 1px 3px rgba(0,0,0,0.2~0.35)`).

### 4.6 데이터 테이블 (Data Table — STN 핵심 시그니처)
- **대상:** `<table>`, 데이터 그리드
- **핵심 시각 특징 (반드시 재현):**
  1. **외곽선 없는 투명 컨테이너** (`border-collapse: separate; border-spacing: 0; width: 100%;`).
  2. **둥근 알약 바 형태의 헤더(`thead`):** `position: sticky; top: 0; z-index: 10;`
     - `th`: `height: 36px; padding: 4px 8px; background: var(--stn-table-th-bg); color: var(--stn-table-th-fg); font-size: 13px; font-weight: 600; text-align: center; border: none;`
     - 첫 번째 `th`: `border-top-left-radius: 8px; border-bottom-left-radius: 8px;`
     - 마지막 `th`: `border-top-right-radius: 8px; border-bottom-right-radius: 8px;`
     - 헤더 셀 구분선: 마지막 `th` 제외 우측에 `top: 8px; bottom: 8px; right: 0; border-right: 1px solid var(--stn-table-th-border);` 가상요소(`::after`).
  3. **바디 셀(`tbody td`):** `height: 36px` (`compact: 32px`, `comfortable: 44px`), `padding: 4px 8px`, `border-bottom: 1px solid var(--stn-table-border)`, `background: transparent`, `color: var(--stn-table-td-fg)`, `font-size: 13px; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`
  4. **행 상태:**
     - **Hover:** `background: var(--stn-table-row-hover);`
     - **Selected(체크/선택):** `background-image: linear-gradient(180deg, color-mix(in srgb, var(--stn-table-row-selected) 0%, transparent) 20%, color-mix(in srgb, var(--stn-table-row-selected) 15%, transparent) 100%);`
     - **Highlighted:** `--stn-table-row-highlighted`로 동일 0%→15% 그라데이션 오버레이.
  5. **테이블 푸터:** 3열 그리드(`1fr auto 1fr`) — 좌측 총건수/페이지크기 · 중앙 페이지네이션 · 우측 액션 버튼 (`margin-top: 16px`, `<=768px`에서 2줄 래핑).

### 4.7 카드 & 위젯 (Card / Widget)
- **대상:** `.card`, 대시보드 패널, 섹션 박스
- **Card (`radius: 12px`, `padding: sm 8px / md 16px / lg 24px`):**
  - `flat`: `background: var(--stn-card-bg-flat); border: 1px solid transparent;`
  - `outlined`: `background: transparent; border: 1px solid var(--stn-card-border-color);`
  - `elevated`(기본 추천): `background: var(--stn-card-bg-elevated); box-shadow: var(--stn-card-shadow);`
  - `floating`(글래스): `background: var(--stn-card-bg-floating); border: 1px solid var(--stn-surface-overlay-border); box-shadow: var(--stn-shadow-4); backdrop-filter: blur(16px);`
  - Interactive Hover: `transform: translateY(-2px); box-shadow: var(--stn-card-shadow-hover);`
- **Widget (대시보드 타일):** `background: var(--stn-elevation-surface-widget); border: 1px solid var(--stn-border-subtle); border-radius: var(--stn-radius-10); padding: 12px; box-shadow: var(--stn-shadow-2);` · 타이틀 `16px / 600 / var(--stn-text-primary)`.

### 4.8 탭 (Tabs)
- **대상:** 탭 바, 탭 버튼
- **Line(기본):** 컨테이너 `border-bottom: 1px solid var(--stn-border-subtle);`
  - 크기: `sm (height 32px, pad-x 12px, 12px)` · **`md (height 38px, pad-x 16px, 13px)`** · `lg (height 44px, pad-x 20px, 14px)`
  - 비활성: `color: var(--stn-text-tertiary); font-weight: 500;` → Hover: `color: var(--stn-text-primary);`
  - 활성: `color: var(--stn-primary); font-weight: 600;` + 하단 `2px solid var(--stn-primary)` 인디케이터.

### 4.9 배지 · 칩 · 상태/심각도 (Badge / Chip / Status & Severity)
- **Severity 뱃지 (`critical` · `major` · `minor` · `warning`):**
  - `sm`: `height 18px, pad 2px 4px, font 10px/700` · **`md`(기본): `height 20px, pad 4px 8px, font 11px/700`** · `lg`: `height 24px, pad 4px 10px, font 12px/700`
  - `border-radius: 4px` (알약형 `999px`)
  - Contained(기본): `background: var(--stn-severity-{grade}-bg); border: 1px solid var(--stn-severity-{grade}-border); color: var(--stn-severity-fg);`
  - Outlined: `background: transparent; border: 1px solid var(--stn-severity-{grade}-border); color: var(--stn-{grade});`
- **Chip (태그·필터 라벨):**
  - `sm (20px, pad-x 6px, 11px, r 2px)` · **`md (24px, pad-x 8px, 12px, r 4px)`** · `lg (28px, pad-x 10px, 13px, r 6px)`, `font-weight: 600`, Pill 변형 시 `r 999px`.
- **Count Badge:** `min-width: 16px; height: 16px; padding: 2px 6px; font-size: 10px; font-weight: 600; border-radius: 8px; background: var(--stn-badge-subtle-bg);` (Dot: `6×6px` 원형).
- **Status Dot:** `8px` 원형 점 + `6px` gap + `13px/500` 라벨 (`bordered` 캡슐 시 `height 32px`, `radius 999px`, `border: 1px solid var(--stn-border-strong)`).

### 4.10 페이지네이션 (Pagination)
- **대상:** 페이지 번호 버튼 그룹
- **레시피:**
  - 번호/화살표 버튼: `width: 32px; height: 32px; border-radius: var(--stn-radius-circle); border: none; background: transparent; color: var(--stn-pagination-color); font-size: 13px;` (`sm: 28px`, `lg: 36px`).
  - 번호 간격 `8px`, 화살표↔번호 간격 `16px`.
  - 활성 페이지: `background: var(--stn-pagination-active-bg); color: var(--stn-pagination-active-color);`
  - Disabled 화살표: `opacity: 0.38;`

### 4.11 모달 · 드로어 · 토스트 · 툴팁 (Overlays)
- **Dim Scrim:** `background: var(--stn-dim-bg); backdrop-filter: blur(var(--stn-dim-blur));`
- **Modal (Popup):**
  - 폭 프리셋: `xs 400px / sm 480px / md 640px / lg 960px / xl 1200px` (`max-width: calc(100vw - 40px)`).
  - 패널: `background: var(--stn-pop-surface); border: 1px solid var(--stn-pop-border); border-radius: var(--stn-radius-10); box-shadow: var(--stn-pop-shadow); z-index: var(--stn-elevation-z-2);`
  - 헤더: `min-height: 56px; padding: 12px 20px; border-bottom: 1px solid var(--stn-pop-divider);` · 타이틀 `18px / 600 / var(--stn-pop-title)`.
  - 바디: `padding: 20px;` / 푸터 액션: `padding: 12px 20px; gap: 8px;`
- **Drawer (Side Sheet):** `z-index: var(--stn-elevation-z-drawer); background: var(--stn-drawer-bg); border-left: 1px solid var(--stn-drawer-border); box-shadow: var(--stn-shadow-3); padding: 16px; transition: transform 400ms var(--stn-motion-ease-enter);`
- **Toast:** `width: 360px; min-height: 56px; padding: 12px 36px 12px 14px; border-radius: var(--stn-radius-6); background: var(--stn-toast-bg); color: var(--stn-toast-color); border: 1px solid var(--stn-toast-border); box-shadow: var(--stn-shadow-3); font-size: 14px; gap: 10px;` · 좌측 `20px` 아이콘에 `--stn-feedback-{info|success|warning|error}` 적용.
- **Tooltip:** `min-height: 24px; padding: 4px 8px; border-radius: var(--stn-radius-6); background: var(--stn-tooltip-bg-neutral); color: var(--stn-tooltip-fg-neutral); font-size: 12px; font-weight: 500; box-shadow: var(--stn-shadow-3);`

### 4.12 검색 필터 바 (Search Requirement Bar)
- **대상:** 목록 상단 검색/필터 툴바
- **레시피:**
  - 컨테이너: `display: flex; flex-wrap: wrap; align-items: center; gap: 16px 20px; padding: 12px; border-radius: var(--stn-radius-8); background: var(--stn-surface-solid-bg); border: 1px solid var(--stn-surface-solid-border); box-shadow: var(--stn-surface-solid-shadow);`
  - 각 필드: `display: inline-flex; align-items: center; gap: 8px;` · 라벨 `14px / 600 / var(--stn-text-primary)`.
  - 필드 그룹 구분선: `width: 1px; height: 18px; background: var(--stn-border-subtle);`
  - 우측 보조 액션(엑셀 내보내기 등): `margin-left: auto;`

### 4.13 상단 헤더 · 사이드 내비게이션 · 브레드크럼
- **Header:** `min-height: 64px; padding-inline: 24px; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; column-gap: 16px;` (중앙 타이틀 없을 시 `minmax(0, 1fr) auto`).
- **Side Navigation:**
  - 컨테이너: `width: 240px` (접힘 `64px`), `background: var(--stn-side-nav-bg); border-right: 1px solid var(--stn-side-nav-border); box-shadow: var(--stn-side-nav-shadow);`
  - 메뉴 아이템: `height: 40px; padding: 6px 8px; gap: 10px; border-radius: var(--stn-radius-8); color: var(--stn-nav-menu-fg);`
  - Hover: `background: var(--stn-nav-menu-hover-bg);`
  - Active: `background: var(--stn-nav-menu-active-bg); color: var(--stn-side-nav-item-active-fg); border-left` 또는 포인트 보더 `var(--stn-nav-menu-active-border)`.
  - 서브 메뉴: `height: 36px; border-radius: var(--stn-radius-4);`
- **Breadcrumb:** `font-size: 13px; color: var(--stn-text-tertiary);` · 구분자 `var(--stn-gray-400)` · 현재 페이지 `color: var(--stn-text-primary); font-weight: 600;`.

---

## 5. 기존 프로젝트 기술 스택별 최소 수정 매핑 팁

- **Plain CSS / SCSS / CSS Modules:** `stn-tokens.css`를 최상단 import 후, 기존 클래스의 `color`, `background`, `border`, `border-radius`, `height`, `padding`, `box-shadow` 속성만 교체. HTML/JSX 수정 0줄을 목표로 함.
- **Tailwind CSS (v3/v4):**
  - 기존 유틸리티를 전면 재작성하지 말고, `stn-tokens.css`를 주입한 뒤 전역 레이어 또는 컴포넌트 클래스에서 `bg-[var(--stn-card-bg-elevated)]`, `text-[var(--stn-text-primary)]`, `border-[var(--stn-border-subtle)]` 등으로 점진 치환하거나, `tailwind.config` / `@theme` 색상을 `--stn-*` 변수에 바인딩하여 마크업 수정량을 최소화함.
- **styled-components / Emotion:** `GlobalStyle`에 Section 2 토큰 블록을 주입하고, 기존 스타일드 컴포넌트 내부의 하드코딩된 색상·수치만 `var(--stn-*)`로 교체.

---

## 6. AI 적용 완료 후 자가 검증 체크리스트

디자인 적용을 마친 뒤 아래 항목을 스스로 검증하고 사용자에게 요약 보고하세요.

- [ ] **마크업/로직 보존:** 기존 이벤트 핸들러, 상태, API 연동, 컴포넌트 Props가 변경되거나 손상되지 않았는가?
- [ ] **토큰 100% 준수:** 수정·추가된 CSS에 하드코딩 Hex/RGB/RGBA 색상이 남아있지 않고 모두 `var(--stn-*)`를 사용하는가?
- [ ] **Dark/Light 전환:** `html`의 `data-mode="dark"`(기본) ↔ `data-mode="light"` 전환 시 텍스트 가독성, 테두리, 입력창, 테이블, 카드 대비가 깨지지 않는가?
- [ ] **8px 컨트롤 정렬:** 같은 줄에 배치된 버튼·입력창·드롭다운의 높이가 동일하게(`md: 32px` 등) 정렬되는가?
- [ ] **STN 시그니처 디테일:** Pretendard 폰트, Primary 버튼 그라데이션+Pill, 테이블 둥근 `thead` 헤더(36px)+구분선, 심각도 4등급(`critical`/`major`/`minor`/`warning`) 틴트+보더가 정확히 반영되었는가?
- [ ] **빌드 무결성:** 기존 프로젝트의 타입체크/빌드가 에러 없이 통과하는가?
