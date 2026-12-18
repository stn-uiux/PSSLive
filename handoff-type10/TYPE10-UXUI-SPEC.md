# PSS Live — Type 10 (Executive Command Flow) UX/UI 리팩토링 명세서

- **기준 버전**: `type10` (2026-12-18 최종본)
- **디자인 시스템**: STN Design System (`STN-Design-System-AI-Spec.md`)
  - Primary: Deep Navy `#051D39` (`--stn-obsidian`)
  - Secondary: Sky Cyan `#00AEEF` (`--stn-cyan-400` / `--stn-secondary`)
  - Severity 4등급: `Critical` (`--stn-critical`), `Major` (`--stn-major`), `Minor` (`--stn-minor`), `Warning` (`--stn-warning`)
- **핵심 컨셉**: 바깥 이중 카드 프레임("카드 안의 카드")을 제거한 **오픈 캔버스(Open Airy Spatial Canvas)** 위에, 딥 네이비 Executive Hero 카드·토폴로지 노드·하단 드로어를 반투명 글래스 아일랜드로 배치.

---

## 1. CSS 아키텍처 & 로드 순서

기존 베이스 CSS는 **수정하지 않고** 아래와 같이 샌드위치 구조로 로드합니다.

| 순서 | 파일 | 역할 | 수정 여부 |
|---|---|---|---|
| 1 | `css/stn-tokens.css` | 라이트/다크 프리미티브·시맨틱 토큰 (`--stn-*`) | 신규 |
| 2 | `css/base.css`, `dashboard.css`, `services.css`, `skin.css` | 기존 PSS Live 베이스 스타일 | **유지 (미수정)** |
| 3 | `css/stn-theme.css` | STN 공통 테마·Spatial 셸·카드 덱·드로어 | 신규 |
| 4 | `css/type10.css` | Type 10 오픈 캔버스·단일 헤더·히어로 오로라·반응형 | 신규 |

### 작성 규칙
- 모든 테마/오버라이드 CSS에서 **원시 색상(`#hex`, `rgb()`, `rgba()`, `hsl()`) 금지** → 100% `var(--stn-*)` 또는 `color-mix(in srgb, var(--stn-*) ...)` 사용.
- 특이도 충돌 방지를 위해 `:is(html[data-theme], html[data-mode], html[data-skin][data-theme][data-tone]) body.t10-shell ...` 패턴 사용.

---

## 2. 필수 HTML 속성 및 마크업 훅

### 2-1. 루트 속성
```html
<html lang="ko" data-skin="console" data-theme="light" data-tone="slate">
<body class="live t10-shell" data-initial-view="dashboard" data-variant="type10">
```
- 다크 모드 전환 시 `html[data-theme]`를 `'dark'` / `'light'`로 토글합니다.

### 2-2. 상단 단일 헤더 (`header.top > .nav`)
- **좌**: `.brand` (`PSS Live` 로고)
- **중**: `<div class="tabs t9-inline-tabs" role="tablist" id="vtabs"></div>` (인라인 캡슐 탭 + `1/4 ‹ ›` + `⊞ 4` 전체보기 버튼이 JS로 렌더됨)
- **우**: `#t10SearchWrap` (`Ctrl+K` 통합 검색창) + `#bLive` (실시간 경보 요약 필)
- `#bThemeToggle`, `#usrChip`은 DOM에 유지하되 CSS로 숨김(데스크톱은 좌측 레일 하단, 모바일은 하단 독 `#mbar`에서 클릭을 위임).

```html
<div class="t4-search-pill t10-top-search" id="t10SearchWrap" role="search">
  <span class="t4-s-ico" aria-hidden="true"><stn-icon name="lucide:search" size="14"></stn-icon></span>
  <input type="search" id="t10TopSearch" class="t4-search-inp" placeholder="노드·서비스·알람·메뉴 검색" autocomplete="off" aria-label="통합 검색 (Ctrl+K)" aria-expanded="false" aria-controls="t10SearchPop">
  <kbd class="t10-kbd" aria-hidden="true">Ctrl+K</kbd>
  <div class="t10-search-pop" id="t10SearchPop" role="listbox" hidden></div>
</div>
```

### 2-3. 모바일 하단 독 (`#mbar`)
- 기존 중복 `전체보기(#bOverview)` 버튼을 제거하고, 테마/계정 아이콘 버튼을 배치합니다. (상단 탭 바의 `⊞ N` 버튼으로 통합)

```html
<span class="dock-sep" aria-hidden="true"></span>
<button type="button" id="mbarThemeBtn" class="dock-ico-btn" aria-pressed="false"
  title="다크 모드로 전환" aria-label="다크 모드로 전환"><stn-icon name="lucide:moon" size="16"></stn-icon></button>
<button type="button" id="mbarUserBtn" class="dock-ico-btn" aria-haspopup="dialog"
  title="계정 정보 · 로그아웃 (admin)" aria-label="계정 정보 · 로그아웃"><stn-icon name="lucide:user" size="16"></stn-icon></button>
```

---

## 3. 영역별 UX/UI 상세 명세

### 3-1. 전체 캔버스 & 레이아웃
- **배경**: 별도 이미지 없이 깔끔한 STN L0 그라데이션(`--stn-gradient-l0-background`) 사용.
- **이중 프레임 제거**: 대시보드(`.deck-card[data-card-key='dash']`)의 바깥 박스(배경·테두리·그림자·블러)와 중복 `.deck-card-head`를 제거해 오픈 캔버스로 확장.
- **서브 페이지**: `Services`, `Fault Management`, `Nodes` 등 테이블 화면(`.deck-card:not([data-card-key='dash'])`)은 가독성을 위해 반투명 글래스 시트 유지.
- **여백**: 데스크톱 `main.grid` 패딩 `18px 26px 26px 88px`.
- **라운드 통일**: 모든 카드·위젯·노드·메가메뉴·모달 `border-radius: var(--stn-radius-12)` (`12px`).

### 3-2. 상단 단일 헤더 (`54px`)
- **높이 통일**: 모든 헤더 컨트롤(탭, `1/4` 카운트, `‹ ›` 원형 버튼 `32×32px`, `⊞ N` 전체보기, 검색창, 경보 요약 필)을 **`height: 32px`**로 통일.
- **탭 스타일**:
  - `.deck-pills` 컨테이너 배경·테두리·그림자·블러 제거(투명).
  - 활성 탭(`.deck-pills [role='tab'].vt[aria-selected='true']`): 배경 `var(--stn-obsidian)`, 텍스트/아이콘 `var(--stn-obsidian-fg)`.
  - 열린 탭이 `0`개일 때 상단 중복 빈 바(`.deck-bar.is-empty`)는 출력하지 않음(`vtabs.innerHTML = ''`).
  - 그림자 잘림 방지를 위해 데스크톱 `header.top`, `.nav`, `#vtabs`, `.deck-bar`, `.deck-pills`에 `overflow: visible !important`.
- **`Ctrl+K` 글로벌 통합 검색**:
  - 4개 카테고리 실시간 검색: **노드·장비**, **서비스·광경로**, **실시간 알람**, **메뉴 빠른 이동**.
  - 키보드 네비게이션(`↑`/`↓`/`Enter`/`Esc`) 및 빈 포커스 시 추천 항목 표시.

### 3-3. 좌측 수직 레일 (`.t4-rail`, 데스크톱 전용)
- **배경 제거**: 투명 배경(`background/border/box-shadow/backdrop-filter: none`), `top: 72px; bottom: 26px; left: 16px;`.
- **구성**: 상단 대메뉴(`DEP` / `OPS` / `ADM`) · 중단 즐겨찾기(`#t4RailViews`) · 하단 테마 전환(`#railThemeBtn`) & 계정(`#railUserBtn`).
- **대메뉴 자동 활성화**: `getViewMenu(key)`가 `#mega` 내 `.mpane[data-mp]`(`deploy` / `operate` / `admin`)를 직접 조회해, 어떤 탭을 선택하든 실제 소속 대메뉴에 `.cur` 부여.
- **즐겨찾기**: 메가 메뉴 내 별표(`★`) 클릭으로만 고정/해제 (**우클릭 해제 기능 및 툴팁 문구 제거됨**).
- **툴팁/그림자 잘림 방지**: `.t4-rail` 및 `.t4-rail-group.is-views`에 `overflow: visible !important`, `.t4-rail` `z-index: 30`.
- **메가 메뉴(`#mega`)**: 글래스모피즘 패널 모서리에 겹쳐 비치던 회전 말풍선 포인터(`::before` / `::after`) 제거.

### 3-4. 좌측 Executive Hero 카드 (`.t4-float-health.t9-exec-hero`, 폭 `420px`)
- **배경 모션**: 딥 네이비 그라데이션 위에 `::before` / `::after` 듀얼 레이어 **블루·시안 오로라 그라데이션 모션**(11s / 14s `ease-in-out infinite alternate`, `prefers-reduced-motion` 대응). 우측 상단 장식 곡선선(`.t9-hero-arc`)과 3D 이미지 제거.
- **유동 세로 간격**: `.t10-hero-res`와 `.t10-res-list` 모두 `flex: 0 1 auto !important; min-height: 0;` + `clamp(..., vh, ...)` 패딩/갭으로, 화면 높이와 하단 드로어 접힘/펼침에 따라 섹션 간격이 균등 배분됨.
- **중단 도넛 차트 & 요약 수치**:
  - `97.81%` 정상 시안 아크 + 나머지 `2.19%`를 `Critical` / `Major` / `Minor` / `Warning` 4색 세그먼트(`stroke-linecap="butt"`, 간격 `1.4px`)로 표시.
  - 우측 수치: `전체` / `정상` / `● Critical` / `● Major` / `● Minor` / `● Warning`.
  - 제외 대상(유지보수·미사용)은 `전체` 분모(`1,280`)에 **미포함**.
- **`By Resource Type`**:
  - 상단 헤더에 `● Critical  ● Major  ● Minor  ● Warning` 범례 표시.
  - 각 행(`.t10-res-list .nh-res-row`): 반투명 다크 글래스(`backdrop-filter: blur(14px)`).
  - 우측 수치: 0보다 큰 등급만 컬러 도트+건수로 표기 후 `/ 전체` (예: `● 3 ● 2 ● 4 ● 10 / 1,240`, 이슈 없으면 `정상 5 / 5`).
  - 하단 스택 바: `is-healthy` / `is-wrn` / `is-min` / `is-maj` / `is-crit` / `is-unknown`.
- **하단 안내**: `알람 71건 ≠ 영향 대상 26개 (최고 등급 기준 · 중복제거)`.

### 3-5. 토폴로지 캔버스 (`.t4-topo-viewport`)
- **풀블리드(Full-Bleed)**:
  - 데스크톱: 우측 `main.grid` 패딩(`26px`) 바깥까지 확장(`width: calc(100% + 26px); margin-right: -26px;`), 미니맵은 `right: 26px`로 정렬 유지. (분할 뷰 `.is-split` 제외)
  - 모바일: 좌우 `14px` 패딩 바깥까지 양쪽 끝 확장(`width: calc(100% + 28px); margin: 0 -14px;`).
- **초기 자동 맞춤**: `fitTopologyToViewport()`가 초기 로드·리사이즈 시 전체 토폴로지(`1060×410`)를 뷰포트에 딱 맞게 축소/배치 (`28%`~`108%`). 더블클릭·미니맵 배율 클릭 시 복귀.
- **어디서나 드래그 패닝**: 빈 공간뿐 아니라 **노드 카드 위에서 `6px` 이상 드래그**해도 패닝 전환(직후 의도치 않은 클릭 자동 차단, `6px` 미만 탭은 기존 노드 선택).
- **이동 경계 제한**: `clampPan()`이 현재 배율·뷰포트 크기 기준으로 최대 이동 범위를 제한해 토폴로지가 화면 밖으로 날아가지 않도록 방지.
- **모바일 핀치 줌**: `touchstart` / `touchmove` / `touchend` 2손가락 제스처로 중심점 기준 확대·축소(`28%`~`220%`) 및 동시 이동 (`touch-action: none`).
- **노드 코너 배지**: 좌측 상단 아이콘(`.t4-node-corner`)의 접기/펼치기 기능 제거(디자인만 유지, 항상 펼침).
- **새로고침 아이콘**: 레거시 `[data-dash='refresh']::before` 마스크 제거 → 공식 Lucide `lucide:refresh-cw` SVG만 중앙 표시.
- **OSNR 범례**: 좌측 하단 배치.

### 3-6. 하단 드로어 & 카드 전체보기(`#cardOverview`)
- **하단 드로어(`.t4-drawer`)**: `margin: 0`, 반투명 글래스 아일랜드(`Alarm Overview` / `실시간 장애` / `Hardware Inventory`), 접기/펼치기 지원.
- **전체보기 오버레이**: `.ov-canvas`에 `align-content: safe center; min-height: 0;` 적용해 세로 오버플로 시 상단 카드 잘림 방지.

---

## 4. 데이터 스키마 및 4등급 통일 (`networkHealth`)

실제 백엔드 API 연동 시 `mock-data.example.js`의 `dashboard.networkHealth` 구조를 참고하세요.  
**`장애`/`주의` 용어는 사용하지 않고 `Critical / Major / Minor / Warning`만 사용합니다.**

```js
networkHealth: {
  totalMonitored: 1280, // = healthy(1252) + sev합계(26) + unknown(2)  [제외 대상 미포함]
  healthy: 1252,
  sev: { critical: 6, major: 3, minor: 5, warning: 12 }, // 고유 Object ID별 최고 알람 등급 기준 중복 제거
  unknown: 2,
  excluded: { maintenance: 4, unused: 186 },             // 분모에서 제외
  resources: [
    {
      id: 'ports',
      label: 'Optical Ports',
      go: 'trend',
      total: 1240,
      sev: { critical: 3, major: 2, minor: 4, warning: 10 },
      unknown: 2,
      source: 'proposal' // 'live' | 'proposal' (API 뱃지 표시)
    }
    // ... ne, pcon, conn, inf, svc
  ]
}
```

### 백엔드 확인 필요 항목 (API 개발팀 협의)
1. **고유 영향 대상(Affected Objects) 중복 제거**: 동일 객체에 알람이 여러 개 뜰 때 최고 등급 1건으로만 집계하는 API 제공 여부.
2. **포트 전체 모수**: `Optical Ports` 전체/유지보수/미사용/미확인 수량 집계 필드 제공 여부.
3. (임시) 실무 API에 `sev` 객체가 아직 없다면, 기존 알람 목록(`alm`)에서 `node`/`port`별 최고 등급을 그룹핑해 `sev`를 계산하는 fallback을 JS에 두면 됩니다.

---

## 5. 수정된 JS 파일 핵심 포인트

- **`js/app.js`**:
  - `getViewMenu(key)`: `#mega .mpane[data-mp]` 조회로 대메뉴 `.cur` 동기화.
  - `renderTabs()`: 리렌더 전 `scrollLeft` 보존 + 선택된 탭 `.deck-pills` 중앙 자동 가로 스크롤. 열린 탭 0개 시 빈 문자열.
  - `renderRailFavorites()` / `ensureLeftRail()`: 좌측 레일 생성, 즐겨찾기 우클릭 해제 제거.
  - `initGlobalSearch()`: `Ctrl+K` 4카테고리 통합 검색 팝오버.
  - `syncIcon()` & `#mbar` 클릭 핸들러: 모바일 하단 독 `#mbarThemeBtn` / `#mbarUserBtn` 동기화·연동.
- **`js/dashboard.js`**:
  - `renderFloatingHealth()`: 4등급 도넛 세그먼트·요약 수치·`By Resource Type` 범례/도트 카운트/스택 바·하단 안내.
  - `clampPan()`, `computeFitZoom()`, `fitTopologyToViewport()`: 초기 자동 맞춤 & 리사이즈 대응 & 이동 경계 제한.
  - `pointerdown`/`pointermove`/`pointerup` (`threshold: 6`): 노드 위 포함 드래그 패닝 + `suppressNextTopoClick`.
  - `touchstart`/`touchmove`/`touchend`: 2손가락 중심점 핀치 줌.
- **`js/routing-display.js`**:
  - 광경로 캔버스 휠 확대/축소, 드래그 이동, 미니맵 동기화, STN 디자인 토큰 색상 적용.

---

## 6. 반응형 브레이크포인트

| 구간 | 주요 레이아웃 동작 |
|---|---|
| **데스크톱 (`>= 1200px`)** | 단일 상단 헤더(`54px`) + 좌측 투명 레일 + 히어로 카드(`420px`, 좌측 고정) + 풀블리드(우측) 토폴로지 + 하단 드로어 |
| **태블릿/모바일 (`<= 1199px`)** | 좌측 레일 숨김 → 하단 독 `#mbar` 표시(`DEPLOY / OPERATE / ADMINISTER / 🌙 / 👤`).<br>상단 헤더 3행: **1행** 로고+경보요약(`#bLive`) / **2행** 전체폭 검색창 / **3행** 가로 스크롤 탭(활성 탭 자동 중앙 이동).<br>대시보드 순서: **1. 히어로 카드**(`position: relative`로 오로라 클리핑 유지) → **2. 경로 필터** → **3. 풀블리드 토폴로지**(핀치 줌) → **4. 하단 드로어**.<br>우측 액션 버튼(`.t4-ts-right`) 및 미니맵(`.t4-minimap`) 숨김. |
| **모바일 소형 (`<= 640px`)** | 검색창 `Ctrl+K` 뱃지 숨김, 하단 독 컴팩트 패딩, 토폴로지 높이 `clamp(240px, 34vh, 320px)`, 전체보기 오버레이 `.ov-bar` 2행(제목+닫기 / 모드 2등분) & `align-content: start`. |

---

## 7. 최종 검증 체크리스트 (QA)

- [ ] `stn-tokens.css` → 기존 CSS → `stn-theme.css` → `type10.css` 로드 순서 준수
- [ ] CSS 원시 색상(`#hex`/`rgb`/`rgba`/`hsl`) `0건` 및 모든 `var(--stn-*)` 토큰 정의 확인
- [ ] 외부 네트워크 차단 상태(폐쇄망)에서 모든 `<stn-icon>` 정상 렌더링 (새로고침 아이콘 겹침 없음)
- [ ] 라이트 ↔ 다크 모드 전환 시 헤더/탭/히어로/노드/드로어/메가메뉴/모달 대비 정상
- [ ] 대시보드 `Network Health` & `By Resource Type`에 `장애`/`주의` 문구 없음, `Critical / Major / Minor / Warning` 4등급 색상·수치 일치
- [ ] `NSVC`, `NPC`, `SYSADM` 등 탭 전환 시 좌측 대메뉴(`DEP`/`OPS`/`ADM`) 정확히 활성화
- [ ] 상단 활성 탭 그림자·좌측 레일 호버 툴팁·모바일 히어로 오로라·전체보기 상단 카드 잘림 없음
- [ ] `Ctrl+K` 검색, 토폴로지 초기 맞춤, 노드 위 드래그 패닝, 이동 경계 제한, 모바일 2손가락 핀치 줌 정상 동작
