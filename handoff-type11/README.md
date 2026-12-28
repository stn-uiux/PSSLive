# PSS Live — Type 11 UX/UI 개발 전달 패키지 (실데이터 적용용)

PSS Live 실서버(`v0.124` 기준) 코드베이스에 **Type 11 (Multi-Project Spatial Topology & Minimal Flow)** 디자인·UX/UI를 적용하기 위해 **실무 전달에 필요한 파일만 추출**한 패키지입니다.

> **목업 데이터 미포함 원칙**  
> 이 패키지에는 `mock-data.js`, `projects-data.js` 같은 목업 파일이 **포함되어 있지 않습니다.**  
> 개발팀 AI 에이전트가 기존 실서버의 **실제 동작 데이터(Subnetwork·Node·Span/OSC·`alm`+SNMP Trap·로그인 API)**를 그대로 바인딩하면서 UI/UX 레이어만 안전하게 이식하도록 설계되었습니다.

---

## 1. 전달 폴더 구성 (`handoff-type11/`)

```text
handoff-type11/
├── README.md                          # 전달 파일 구성 및 빠른 적용 가이드 (이 문서)
├── AI-APPLY-PROMPT.md                 # 개발팀 AI 에이전트(Cursor/Antigravity/Copilot/Claude Code) 복사·실행 프롬프트
├── TYPE11-UXUI-SPEC.md                # Type 11 상세 명세 & 실서버(v0.124) 실데이터 매핑 기준서
├── STN-Design-System-AI-Spec.md       # STN 디자인 시스템 공식 토큰/컴포넌트 AI 스펙
│
├── css/                               # [그대로 복사 도입] 기존 베이스 CSS 수정 금지
│   ├── stn-tokens.css                 # STN 시맨틱 토큰 (라이트/다크, 원시 색상 0건)
│   ├── stn-theme.css                  # STN 공통 테마·Spatial 셸·ROADM 프리즘 로고
│   ├── type10.css                     # Type 10 오픈 캔버스·단일 헤더·좌측 레일 베이스
│   └── type11.css                     # Type 11 최종 오버라이드 (히어로·트리·토폴로지·드로어·글래스·모바일)
│
├── components/
│   └── stn-icons/                     # [그대로 복사 도입] 100% 오프라인/폐쇄망 Lucide SVG 웹 컴포넌트
│       ├── lucide-registry.js         # 오프라인 내장 SVG 레지스트리 (외부 CDN 0건)
│       ├── stn-icon.js                # <stn-icon> 웹 컴포넌트 & window.STNIcon.html()
│       └── README.md
│
└── reference/                         # [UX/UI 구조 참고본 — 기존 파일에 통째 덮어쓰기 금지]
    ├── index.html                     # 필수 HTML 속성·CSS/JS 로드 순서·헤더/모달 마크업 훅 참고본
    ├── login.html                     # 실서버 #loginOv DOM 계약 기반 로그인/비밀번호 변경 참고본
    ├── routing-display.html           # Routing Display HTML 훅 참고본
    └── js/
        ├── app.js                     # 좌측 레일·이동 호버 필·즐겨찾기·Ctrl+K·탭 덱·Overview UI 참고본
        ├── dashboard.js               # 320px 히어로·좌측 트리·토폴로지 인터랙션·하단 드로어 참고본
        └── routing-display.js         # 광경로 휠 줌·드래그·미니맵·STN 스타일 참고본
```

---

## 2. 적용 방식 (3단계)

### Step 1. 정적 파일 그대로 복사 (충돌 없음)
실무 프로젝트에 아래 2개 폴더를 그대로 복사합니다. **기존 베이스 CSS(`base.css`, `dashboard.css`, `services.css`, `skin.css`)는 수정하지 않습니다.**
- `handoff-type11/css/` → `css/stn-tokens.css`, `css/stn-theme.css`, `css/type10.css`, `css/type11.css`
- `handoff-type11/components/stn-icons/` → `components/stn-icons/`

### Step 2. HTML 로드 순서 및 루트 속성 반영
CSS는 반드시 아래 샌드위치 순서로 로드합니다 (`stn-tokens` → 기존 베이스 CSS → `stn-theme` → `type10` → `type11`).

```html
<html lang="ko" data-skin="console" data-theme="light" data-tone="slate">
<head>
  <!-- 1. STN 토큰 -->
  <link rel="stylesheet" href="css/stn-tokens.css">

  <!-- 2. 기존 베이스 CSS (수정 없이 유지) -->
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/dashboard.css">
  <link rel="stylesheet" href="css/services.css">
  <link rel="stylesheet" href="css/skin.css">

  <!-- 3. STN 테마 + Type 10 베이스 + Type 11 최종 오버라이드 -->
  <link rel="stylesheet" href="css/stn-theme.css">
  <link rel="stylesheet" href="css/type10.css">
  <link rel="stylesheet" href="css/type11.css">
</head>
<body class="live t10-shell t11-shell" data-initial-view="dashboard" data-variant="type11">
  ...
  <!-- 4. 오프라인 아이콘 컴포넌트 (다른 JS보다 먼저 로드) -->
  <script src="components/stn-icons/lucide-registry.js"></script>
  <script src="components/stn-icons/stn-icon.js"></script>
  <!-- 이후 기존 실서버 JS 로드 -->
</body>
</html>
```

### Step 3. 개발팀 AI 에이전트로 실데이터 바인딩 이식
[`AI-APPLY-PROMPT.md`](./AI-APPLY-PROMPT.md)의 프롬프트를 실무 프로젝트 AI 코딩 도구에 붙여넣어 실행합니다.
- `reference/js/*.js`는 **기존 실서버 JS에 덮어쓰지 않고**, UI 렌더링 구조·클래스명·인터랙션만 참고해 **실서버의 실제 API/WebSocket/SNMP/Subnetwork/토폴로지 저장 로직에 연결**합니다.

---

## 3. 폐쇄망(오프라인) 배포 안내
- 모든 아이콘은 `components/stn-icons/lucide-registry.js`에 인라인 SVG로 내장되어 외부 네트워크 요청이 **0건**입니다.
- `reference/index.html`의 Pretendard CDN 링크는 온라인 미리보기용이며, 폐쇄망에서는 사내 호스팅 폰트로 교체하거나 제거해도 시스템 한글 폰트로 안전하게 폴백됩니다.
