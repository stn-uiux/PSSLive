# 실무 AI 적용용 프롬프트 (Copy & Paste)

Cursor / Antigravity / GitHub Copilot / Claude Code 등에 `handoff-type10/` 폴더를 프로젝트에 둔 상태에서 아래 프롬프트를 그대로 붙여넣어 실행하세요.

---

## 프롬프트 1: 전체 Type 10 UX/UI 일괄 적용 (추천)

```text
@handoff-type10/TYPE10-UXUI-SPEC.md 와 @handoff-type10/STN-Design-System-AI-Spec.md 를 기준으로,
현재 프로젝트의 PSS Live 화면에 Type 10 UX/UI 리팩토링을 적용해줘.

[절대 원칙]
1. 기존 백엔드 API 호출, fetch/WebSocket/SNMP, 인증/권한, 상태 저장, 라우팅/비즈니스 로직은 절대 삭제하거나 목업(mock) 데이터로 덮어쓰지 마.
2. handoff-type10/js/*.js 와 reference/*.html 은 "UX/UI 구조·인터랙션·DOM 클래스 참고본"이야. 기존 파일에 통째로 덮어쓰지 말고, 필요한 DOM 구조와 UI 핸들러만 기존 코드에 맞게 이식해.
3. CSS는 handoff-type10/css/stn-tokens.css, stn-theme.css, type10.css 와 handoff-type10/components/stn-icons/ 를 그대로 도입하고, 기존 base.css / dashboard.css / services.css / skin.css 는 수정하지 마.
4. 새로 작성하는 CSS에는 원시 색상(#hex, rgb, rgba, hsl)을 쓰지 말고 반드시 stn-tokens.css에 정의된 var(--stn-*) 토큰만 사용해.
5. 외부 CDN 아이콘을 쓰지 말고 <stn-icon> 또는 window.STNIcon.html('lucide:...') 오프라인 컴포넌트를 사용해.
6. Network Health 및 By Resource Type에서는 '장애', '주의' 용어를 쓰지 말고 Alarms와 동일하게 Critical / Major / Minor / Warning 4등급으로 통일해.

[적용 순서]
1단계: css/stn-tokens.css, stn-theme.css, type10.css 및 components/stn-icons/ 복사 + HTML <link>/<script> 로드 순서 및 <html data-skin="console" data-theme="light" data-tone="slate">, <body class="live t10-shell" data-variant="type10"> 적용.
2단계: TYPE10-UXUI-SPEC.md의 필수 HTML 훅(#vtabs 인라인 배치, #t10SearchWrap 통합 검색창, #mbarThemeBtn/#mbarUserBtn 모바일 하단 독) 반영.
3단계: app.js에 좌측 레일(.t4-rail), 즐겨찾기 고정(메가메뉴 별표만, 우클릭 해제 없음), Ctrl+K 통합 검색, 활성 탭 자동 가로 스크롤, 대메뉴(DEP/OPS/ADM) 자동 활성화, 모바일 하단 독 테마/계정 연동을 기존 데이터 소스에 맞춰 이식.
4단계: dashboard.js에 Executive Hero 카드(4등급 도넛 + By Resource Type + 4등급 범례), 오픈 캔버스 토폴로지(초기 자동 맞춤, 노드 위 포함 드래그 패닝, 이동 경계 제한, 모바일 2손가락 핀치 줌, 노드 코너 접기/펼치기 제거) 이식.
5단계: routing-display.js의 휠 줌·드래그 이동·미니맵·STN 토큰 스타일 이식.
6단계: 백엔드 API 응답에 없는 신규 필드(예: networkHealth.sev 4등급 고유 대상 수)가 있으면, TODO 주석과 함께 기존 알람/포트 데이터에서 안전하게 fallback 계산하고, 최종 보고에 "백엔드 확인 필요 항목"으로 정리해줘.

먼저 현재 프로젝트 구조를 파악한 뒤, 변경 계획을 짧게 공유하고 1단계부터 순차적으로 진행해줘.
```

---

## 프롬프트 2: 단계별·부분 적용이 필요할 때 (선택)

### A. CSS·테마·헤더만 먼저 적용
```text
@handoff-type10/TYPE10-UXUI-SPEC.md 를 참고해 CSS 레이어(stn-tokens.css, stn-theme.css, type10.css), 오프라인 아이콘(components/stn-icons/), 그리고 상단 단일 헤더(32px 높이 통일)와 오픈 캔버스 스타일만 먼저 적용해줘. JS 비즈니스 로직과 API 호출은 건드리지 마.
```

### B. 대시보드 4등급(Critical/Major/Minor/Warning) 통일만 적용
```text
@handoff-type10/TYPE10-UXUI-SPEC.md 의 "4. 데이터 스키마 및 4등급 통일" 섹션과 @handoff-type10/js/dashboard.js 를 참고해, 현재 대시보드의 Network Health Overview(도넛 차트·우측 수치·하단 안내 문구)와 By Resource Type을 Alarms와 동일한 Critical / Major / Minor / Warning 4등급으로 일치시켜줘. 기존 API 응답 형식에 맞춰 안전하게 매핑하고, 누락 필드는 fallback 처리 후 알려줘.
```

### C. 모바일 반응형 & 핀치 줌만 적용
```text
@handoff-type10/TYPE10-UXUI-SPEC.md 의 "6. 반응형 브레이크포인트" 섹션과 @handoff-type10/js/dashboard.js 를 참고해, 모바일(<= 1199px) 레이아웃(로고 옆 장애요약, 하단 독 테마/계정 버튼, 히어로 카드 최상단 배치, 액션 버튼/미니맵 숨김)과 토폴로지 2손가락 핀치 줌 + 노드 위 드래그 패닝 + 이동 경계 제한을 적용해줘.
```

---

## 프롬프트 3: 적용 완료 후 검증용 프롬프트
```text
방금 적용한 Type 10 변경사항을 @handoff-type10/TYPE10-UXUI-SPEC.md 의 "7. 최종 검증 체크리스트" 기준으로 점검해줘:
1. type10.css 및 수정한 CSS에 원시 색상(#hex/rgb/rgba/hsl) 0건인지, 사용된 var(--stn-*)가 모두 stn-tokens.css에 정의되어 있는지
2. 수정한 JS 파일 문법 오류(node --check) 및 콘솔 에러 여부
3. 기존 API 호출/이벤트 리스너가 유실되지 않았는지
4. 라이트/다크 모드, 데스크톱(>=1200px), 모바일(<=1199px / <=640px)에서 레이아웃 깨짐이나 그림자/툴팁 잘림 여부
```
