# PSS Live — Type 10 UX/UI 리팩토링 개발 전달 패키지

PSS Live 실무 코드베이스에 **Type 10 (Executive Command Flow)** 디자인·UX/UI를 바로 적용할 수 있도록 **변경·신규 파일만 추출**해 정리한 패키지입니다.  
**기존 베이스 파일(`base.css`, `dashboard.css`, `services.css`, `skin.css`, `services.js`)은 수정하지 않고 그대로 유지**합니다. (npm 의존성 0개, 100% 폐쇄망/오프라인 아이콘 지원)

---

## 1. 폴더 구성

```text
handoff-type10/
├── README.md                          # 이 문서 (빠른 적용 가이드)
├── AI-APPLY-PROMPT.md                 # 실무 AI 에이전트(Cursor/Copilot/Antigravity)에 복사해 쓰는 프롬프트
├── TYPE10-UXUI-SPEC.md                # Type 10 UX/UI 상세 명세 (HTML 훅·인터랙션·API 스키마·반응형·QA)
├── STN-Design-System-AI-Spec.md       # STN 디자인 시스템 공식 토큰/컴포넌트 AI 스펙
├── css/                               # [신규 추가] 기존 CSS 뒤에 로드하는 오버라이드 레이어
│   ├── stn-tokens.css                 # STN 컬러·타이포·여백·글래스 시맨틱 토큰 (라이트/다크)
│   ├── stn-theme.css                  # STN 공통 테마 & Spatial 셸 베이스
│   └── type10.css                     # Type 10 최종 레이아웃·히어로 오로라·반응형
├── js/                                # [UX/UI 수정본] 실무 API/비즈니스 로직은 유지하고 UI 패턴만 이식
│   ├── app.js                         # 셸·좌측 레일·즐겨찾기·Ctrl+K 검색·탭 덱·대메뉴 동기화·모바일 독
│   ├── dashboard.js                   # 히어로 4등급 도넛·리소스·토폴로지(맞춤/패닝/핀치줌/경계)·드로어
│   ├── routing-display.js             # 광경로 확대/축소·이동·미니맵·STN 스타일
│   └── mock-data.example.js           # [참고용] 4등급 networkHealth.sev 데이터 스키마 예시
├── components/
│   └── stn-icons/                     # [신규 추가] 100% 오프라인 Lucide SVG 웹 컴포넌트
│       ├── lucide-registry.js
│       ├── stn-icon.js
│       └── README.md
└── reference/                         # [참고용] Type 10 완성 HTML 마크업 (비교·검증용)
    ├── index.html
    └── routing-display.html
```

---

## 2. 빠른 적용 3단계

### Step 1. 신규 정적 파일 복사 (충돌 없음)
실제 프로젝트에 아래 2개 폴더를 그대로 복사합니다.
- `css/stn-tokens.css`, `css/stn-theme.css`, `css/type10.css`
- `components/stn-icons/`

### Step 2. HTML 속성 및 로드 순서 반영
`index.html`(및 `routing-display.html`)에 `data-*` 속성과 `<link>`/`<script>` 순서를 맞춥니다.  
**CSS 로드 순서가 중요합니다** (`stn-tokens` → 기존 CSS → `stn-theme` → `type10`).

```html
<html lang="ko" data-skin="console" data-theme="light" data-tone="slate">
<head>
  <!-- 1. 토큰 먼저 로드 -->
  <link rel="stylesheet" href="css/stn-tokens.css">

  <!-- 2. 기존 베이스 CSS (수정 없이 유지) -->
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/dashboard.css">
  <link rel="stylesheet" href="css/services.css">
  <link rel="stylesheet" href="css/skin.css">

  <!-- 3. STN 테마 & Type 10 최종 오버라이드 -->
  <link rel="stylesheet" href="css/stn-theme.css">
  <link rel="stylesheet" href="css/type10.css">
</head>
<body class="live t10-shell" data-initial-view="dashboard" data-variant="type10">
  ...
  <!-- 4. 오프라인 아이콘 컴포넌트 (다른 JS보다 먼저 로드) -->
  <script src="components/stn-icons/lucide-registry.js"></script>
  <script src="components/stn-icons/stn-icon.js"></script>
  <!-- 이후 기존/이식 JS 로드 -->
</body>
```

> **필수 HTML 훅**: 상세 마크업은 [`TYPE10-UXUI-SPEC.md`](./TYPE10-UXUI-SPEC.md#2-필수-html-속성-및-마크업-훅)와 `reference/index.html`을 참고하세요.

### Step 3. JS 및 AI 일괄 이식
실무 프로젝트에는 실제 API 호출·웹소켓/SNMP·인증 로직이 들어 있으므로, `js/*.js` 파일을 통째로 덮어쓰기보다 **[`AI-APPLY-PROMPT.md`](./AI-APPLY-PROMPT.md)**의 프롬프트를 실무 AI 코딩 도구(Cursor, Copilot, Antigravity 등)에 전달해 **기존 API/데이터 바인딩을 보존하면서 UI/인터랙션만 안전하게 이식**하는 것을 권장합니다.

---

## 3. 폐쇄망(오프라인) 배포 시 참고
- `reference/index.html` 상단의 `cdn.jsdelivr.net` Pretendard 폰트 `<link>`는 온라인 미리보기용입니다. 폐쇄망 환경에서는 사내 호스팅 `PretendardVariable.woff2`로 교체하거나 제거해도 시스템 한글 폰트로 안전하게 폴백됩니다.
- 모든 아이콘은 `components/stn-icons/lucide-registry.js`에 인라인 SVG로 내장되어 있어 외부 네트워크 요청이 **0건**입니다.
