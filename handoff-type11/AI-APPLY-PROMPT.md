# 실무 개발팀 AI 적용용 프롬프트 (Copy & Paste)

실서버 코드베이스(`v0.124` 등)에 `handoff-type11/` 폴더를 두고, 사용 중인 AI 코딩 도구(Cursor / Antigravity / GitHub Copilot / Claude Code)에 아래 프롬프트를 그대로 붙여넣어 실행하세요.

---

## 프롬프트 1: Type 11 UX/UI 실데이터 기반 전체 적용 (추천)

```text
@handoff-type11/TYPE11-UXUI-SPEC.md 와 @handoff-type11/STN-Design-System-AI-Spec.md 를 기준으로,
현재 실서버 PSS Live 코드베이스에 Type 11 UX/UI를 적용해줘.

[절대 원칙 — 실데이터 보존]
1. 목업 데이터(가상 23개 사업 등)를 절대 추가하거나 하드코딩하지 마. 현재 코드베이스에서 실제로 동작 중인 API, WebSocket/SNMP Trap, Subnetworks, 미소속 노드, Physical Connections(OSC 실측/설계 손실 포함), Services, 로그인/비밀번호 변경 인증 로직을 100% 그대로 연결해.
2. 기존 실서버 핵심 기능(토폴로지 저장, 저장한 배치로 복원, 노드/선로 드래그, 우클릭 컨텍스트 메뉴, 메뉴 권한, 세션/로그아웃)은 하나도 누락하지 말고 그대로 유지해.
3. handoff-type11/css/(stn-tokens.css, stn-theme.css, type10.css, type11.css) 와 handoff-type11/components/stn-icons/ 는 그대로 도입하고, 기존 base.css / dashboard.css / services.css / skin.css 는 수정하지 마.
4. handoff-type11/reference/ 아래 HTML/JS 파일은 "UI 구조·클래스·인터랙션 참고본"이야. 기존 파일에 통째로 덮어쓰지 말고, 필요한 DOM 훅과 UI 핸들러만 현재 코드의 실데이터 바인딩에 맞춰 이식해.
5. 새로 작성·수정하는 CSS에는 원시 색상(#hex, rgb, rgba, hsl)을 쓰지 말고 반드시 stn-tokens.css의 var(--stn-*) 토큰만 사용해. 모든 위젯·카드·네비·모달 곡률은 12px(var(--stn-radius-12))로 통일해.
6. 아이콘은 외부 CDN 없이 <stn-icon name="lucide:..."> 또는 window.STNIcon.html('lucide:...') 오프라인 컴포넌트만 사용하고, 닫기 버튼(×)도 lucide:x 아이콘으로 통일해.

[실데이터 매핑 및 적용 순서]
1단계 (기반 레이어):
- css/stn-tokens.css, stn-theme.css, type10.css, type11.css 및 components/stn-icons/ 도입.
- HTML <link>/<script> 로드 순서와 <html data-skin="console" data-theme="light" data-tone="slate">, <body class="live t10-shell t11-shell" data-variant="type11"> 반영.

2단계 (셸·헤더·좌측 레일·모바일 독):
- 상단 헤더: 좌측 PSS Live 로고 고정 + 인라인 탭(#vtabs, 좁은 화면 가로 스크롤) + 우측 통합검색(#t10SearchWrap) → 갱신시각(#t11TopClock) → 전체 글로벌 알람(#bLive, 항상 ROOT 전체 기준 고정) → 새로고침(#t11TopRefresh).
- 좌측 레일(.t4-rail) 및 메가메뉴(#mega): 기존 실서버 메뉴(CREATE 또는 DEPLOY / OPERATE / ADMINISTER) 라벨·권한을 유지한 채 글래스 레이어 + 이동 호버 필 + 즐겨찾기(★, localStorage 임시 저장) 적용.
- 서브 탭(Services, Fault Management, Nodes 등) 오픈 캔버스화 + 유동 높이 테이블 내부 스크롤 + 배경 있는 sticky 고정 헤더 적용.
- 모바일(<=640px) 하단 독(#mbar) 5열 그리드 및 헤더 시각/새로고침 숨김 적용.

3단계 (대시보드 — 실데이터 트리·히어로·토폴로지·드로어):
- 좌측 320px Executive Hero: 정상 비율(%) 및 Hardware Inventory 제거 → Monitored Objects + Alarm Overview 도넛(Critical/Major/Minor/Warning 4등급, 실제 alm 단일 집계) + By Resource Type 4행 바인딩.
- 좌측 220px 네트워크/사업 트리(.t11-tree-pane, 항상 노출): 기존 Network 트리 실데이터(ROOT → Subnetworks + 미소속 단일 노드)를 그대로 바인딩.
  * ROOT(전체) 선택 시: 등록된 전체 Subnetworks 및 미소속 노드 요약 카드 표출(상태 필터·정렬 포함).
  * 개별 Subnetwork(예: TEST) 선택 시: 해당 Subnetwork 소속 노드·선로·OSC 손실 토폴로지 + 좌측 히어로 + 하단 실시간 장애 동기화(최상단 #bLive만 전체 유지).
- 중앙 토폴로지: 기존 실서버 노드(IP, UP/DOWN, 경보), 선로/포트, OSC 손실 상태, 토폴로지 저장/저장한 배치로/우클릭 메뉴를 보존하면서 Type 11 노드 클릭 탄성 확장, 전체 확장/접기, Critical LED 펄스, 선로 3회 깜빡임 적용.
- 하단 실시간 장애 드로어: 드래그 높이 조절(<=240px 리플로우 / >240px 오버레이), 등급 복수(OR) + Condition: LOS(AND) + 검색(AND) 복합 필터 및 건수 표기(기본 N건 / 필터 시 X / Y건 + 초기화) 적용.

4단계 (로그인 & 비밀번호 변경 화면):
- 기존 #loginOv DOM ID 계약 및 실제 인증/PW_RULES 로직은 그대로 유지하고, @handoff-type11/reference/login.html 의 Type 11 스타일(대시보드와 동일한 ROADM 프리즘 심볼, 12px 곡률, 다크 모드 가독성, 상단 연속 림) 적용.

5단계 (검증):
- @handoff-type11/TYPE11-UXUI-SPEC.md 의 "4. 최종 QA 체크리스트" 항목을 전부 점검하고, 백엔드 API 필드가 추가로 필요한 부분이 있으면 fallback 처리 후 "백엔드 확인 필요 항목"으로 정리해줘.

먼저 현재 실서버 프로젝트의 파일 구조와 Subnetwork/Node/Alarm 데이터 흐름을 파악한 뒤, 짧은 적용 계획을 공유하고 1단계부터 순차적으로 진행해줘.
```

---

## 프롬프트 2: 단계별 부분 적용이 필요할 때 (선택)

### A. CSS·오프라인 아이콘·상단 헤더·좌측 레일 셸만 먼저 적용
```text
@handoff-type11/TYPE11-UXUI-SPEC.md 와 @handoff-type11/reference/index.html 을 참고해,
기존 실서버 비즈니스 로직과 API는 건드리지 말고 CSS 레이어(stn-tokens, stn-theme, type10, type11), 오프라인 아이콘(components/stn-icons/), 상단 단일 헤더, 좌측 레일, 서브 페이지 오픈 캔버스 + 고정 테이블 헤더만 먼저 적용해줘.
```

### B. 로그인 & 비밀번호 변경 화면만 적용
```text
@handoff-type11/reference/login.html 을 참고해 현재 실서버의 로그인/비밀번호 변경 화면(#loginOv)에 Type 11 디자인을 적용해줘.
기존 ID(#loginOv, #lUser, #lPw, #lGo, #lErr, #lOld, #lNew, #lNew2, #lReq, #lOut), PW_RULES 8가지 검증, 실제 로그인/비밀번호 변경 API 호출은 절대 변경하지 말고 스타일·심볼(ROADM 프리즘 SVG)·다크 모드 가독성·반응형만 이식해줘.
```

---

## 프롬프트 3: 적용 완료 후 검증용 프롬프트
```text
방금 적용한 Type 11 변경사항을 @handoff-type11/TYPE11-UXUI-SPEC.md 의 "4. 최종 QA 체크리스트" 기준으로 검증해줘:
1. 목업/하드코딩 데이터가 남아있지 않고 실서버 Subnetwork·미소속 노드·alm/SNMP·OSC 데이터와 100% 일치하는지
2. 토폴로지 저장, 저장한 배치로, 우클릭 메뉴, 메뉴 권한, 로그인/비밀번호 변경 등 기존 기능이 모두 동작하는지
3. 신규/수정 CSS에 원시 색상(#hex/rgb/rgba/hsl) 0건 및 var(--stn-*) 토큰 누락 여부
4. 사용 중인 모든 <stn-icon>이 components/stn-icons/lucide-registry.js 에 등록되어 있는지
5. 라이트/다크 모드, 데스크톱, 좁은 창(탭 가로 스크롤), 모바일(295~430px)에서 깨짐/콘솔 에러 여부
```
