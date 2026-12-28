# PSS Live — Type 11 UX/UI 명세서 & 실데이터 매핑 기준서

- **대상**: PSS Live 실서버 (`v0.124` 기준)
- **디자인 시스템**: STN Design System (`STN-Design-System-AI-Spec.md`)
  - Primary: Deep Navy (`--stn-obsidian` / `--stn-obsidian-900`)
  - Secondary: Sky Cyan (`--stn-cyan-400` / `--stn-secondary`)
  - Severity 4등급 순서 고정: `Critical` (`--stn-critical`) → `Major` (`--stn-major`) → `Minor` (`--stn-minor`) → `Warning` (`--stn-warning`)
  - 곡률 통일: 모든 위젯·카드·네비·노드·모달 `border-radius: var(--stn-radius-12)` (`12px`)
  - 색상 규칙: 신규/오버라이드 CSS에 원시 색상(`#hex`, `rgb()`, `rgba()`, `hsl()`) **0건** (`var(--stn-*)` 및 `color-mix()`만 사용)

---

## 1. 실서버(`v0.124`) 실데이터 ↔ Type 11 UI 매핑 표

> **핵심 원칙**: 목업 데이터(`23개 가상 사업` 등)를 삽입하지 않고, **현재 실서버에 등록되어 실제 동작 중인 데이터**를 그대로 Type 11 구조에 매핑합니다.

| Type 11 UI 영역 | 실서버(`v0.124`) 실데이터 원천 | 동작 및 동기화 규칙 |
| --- | --- | --- |
| **좌측 사업/네트워크 트리 (`.t11-tree-pane`, 폭 `220px`)** | 기존 `Network` 트리 데이터 (`ROOT` → **Subnetworks** 예: `TEST` 및 **미소속 단일 노드** 예: `TEST-OTN-B`) | • 항상 노출(접기 버튼 없음), 검색 및 그룹 폴딩 지원<br>• `전체(ROOT)` 클릭 시 전체 통합 화면으로 복귀<br>• 서브네트워크(예: `TEST`) 클릭 시 해당 소속 노드(`TEST-A`, `TEST-B`, `ILA-A`, `ILA-B`, `ILA-C`) 기준으로 좌측 히어로·토폴로지·하단 장애 동기화<br>• 서브네트워크에 속하지 않은 노드(예: `TEST-OTN-B`)도 누락 없이 `미소속 노드` 그룹(또는 개별 항목)으로 표시 |
| **첫 화면 중앙 영역 (`전체/ROOT` 선택 시)** | 실서버에 등록된 **전체 Subnetworks 목록** + **미소속 노드** | • 등록된 서브네트워크 개수만큼 요약 카드 렌더(예: `TEST · NE 5 · 장애 N건 · 최고 등급 배지`)<br>• 미소속 노드가 존재하면 별도 카드/그룹으로 표출해 클릭 시 바로 토폴로지/노드 상세로 진입<br>• 우측 상단 한 줄 컨트롤: 상태 필터(`전체/Critical/Major/Minor/Warning/정상`) + 정렬(`장애 등급순/장애 건수순/이름순`) |
| **개별 선택 시 중앙 토폴로지 캔버스** | 선택된 Subnetwork(또는 전체 Map)의 **실제 노드(IP, `UP/DOWN`, 경보 배지)** + **실제 선로/포트(`1/6`, `1/4`, `1/3`, `1/2`)** + **OSC 실측/설계 손실 상태** | • **기존 실서버 기능 100% 보존**: `토폴로지 저장`, `저장한 배치로`, 노드/선로 드래그 이동, 빈 곳/노드/선로 **우클릭 컨텍스트 메뉴**, OSC 손실 범례(±2dB 정상 / 2dB 초과 주의 / 최대 손실 초과 / 측정 전)<br>• Type 11 비주얼/인터랙션 적용: 노드 클릭 시 박스 탄성 확장(포트·모듈·활성 장애 표출), `전체 확장`/`전체 접기`, Critical 노드 LED 펄스, 선로 클릭 3회 깜빡임(`520ms`), 경로/광파워 주의 필터, 줌·미니맵 |
| **최상단 앱 헤더 글로벌 알람 (`#bLive`)** | 실서버 실시간 `alm` 조회 + SNMP Trap **전체(ROOT) 집계** (예: `35 / 48 / 31 / 117`) | • 통합검색 우측 순서: 녹색 점+갱신시각(`#t11TopClock`) → 글로벌 알람(`#bLive`) → 새로고침(`#t11TopRefresh`)<br>• **개별 서브네트워크를 선택해도 최상단 `#bLive`는 항상 전체(ROOT) 기준 유지**<br>• 새로고침 클릭 시 실데이터 재조회 후 시각만 갱신(선택된 서브네트워크·필터 상태 유지) |
| **좌측 320px Executive Hero (`.t4-float-health`)** | 선택 범위(전체 `ROOT` 또는 선택 Subnetwork)의 실제 `alm` + 리소스 집계 | • 정상 대상 비율(%) 카드 제거 → **`Monitored Objects` + `Alarm Overview` 도넛(4등급) + `By Resource Type` 4행**(Physical Connections / Connections / Infrastructure / Services) 구성<br>• `Hardware Inventory` 제거<br>• 단일 원천 원칙: 하단 실시간 장애 행과 100% 동일 집계 |
| **하단 실시간 장애 드로어 (`.t4-drawer`)** | 선택 범위(전체 `ROOT` 또는 선택 Subnetwork)의 실제 활성 알람 리스트 | • `Network & Service` / `Hardware Inventory` 탭 제거, **실시간 장애 단독 구성**<br>• 상단 드래그 핸들로 높이 자유 조절(`<=240px`: 상단 위젯 리플로우 / `>240px`: 상단 위젯 오버레이)<br>• 복합 필터: 등급(`Critical/Major/Minor/Warning` 복수 OR) + `Condition: LOS` 토글(AND) + 통합 검색(AND)<br>• 기본 `실시간 장애 N건`, 필터 활성 시 `X / Y건` + `초기화` 버튼 노출 |
| **좌측 메뉴 레일 (`.t4-rail`) & 모바일 독 (`#mbar`)** | 실서버 기존 메뉴 구조 및 권한 (`CREATE` 또는 `DEPLOY` / `OPERATE` / `ADMINISTER`) | • 실서버 `v0.124`처럼 상단 대메뉴가 `CREATE / OPERATE / ADMINISTER`인 경우, 기존 메뉴 텍스트·권한·`data-mb` 키를 유지한 채 좌측 레일(`#t4Rail`) 및 모바일 5열 독(`#mbar`)에 매핑<br>• 즐겨찾기(`★`)는 우선 `localStorage` 유지 (DB 저장은 추후 백엔드 확정 시 연동) |
| **로그인 / 비밀번호 변경 (`#loginOv`)** | 실서버 인증 API · `PW_RULES` 8가지 정책 · 기존 DOM ID 계약 | • 기존 ID/클래스(`#loginOv`, `.lbox`, `#lUser`, `#lPw`, `#lGo`, `#lErr`, `.ucd`, `#lOld`, `#lNew`, `#lNew2`, `#lReq`, `.pwreq`, `#lOut`) 및 실제 인증 로직 100% 유지<br>• `reference/login.html`의 Type 11 스타일(대시보드와 동일한 ROADM 프리즘 심볼, 12px 곡률, 다크 모드 가독성, 연속 상단 림 `#loginOv .lbox::before`) 적용 |

---

## 2. 필수 HTML 속성 및 마크업 훅

### 2-1. 루트 속성 & CSS 로드 순서
```html
<html lang="ko" data-skin="console" data-theme="light" data-tone="slate">
<body class="live t10-shell t11-shell" data-initial-view="dashboard" data-variant="type11">
```
- CSS 로드 순서: `stn-tokens.css` → 기존 베이스(`base.css`, `dashboard.css`, `services.css`, `skin.css`) → `stn-theme.css` → `type10.css` → `type11.css`

### 2-2. 상단 단일 헤더 (`header.top > .nav`)
- **좌**: `.brand` (`PSS Live` + `stn-theme.css`의 ROADM 광 분기 프리즘 심볼, 항상 좌측 고정)
- **중**: `<div class="tabs t9-inline-tabs" role="tablist" id="vtabs"></div>` (인라인 캡슐 탭 + 가로 스크롤 대응 + `1/N ‹ ›` + `⊞ N` 전체보기)
- **우**: `#t10SearchWrap` (`Ctrl+K` 통합 검색) → `#t11TopClock` (갱신시각) → `#bLive` (전체 글로벌 알람) → `#t11TopRefresh` (새로고침)
- 닫기 버튼(`x`)은 텍스트 문자 대신 `<stn-icon name="lucide:x" size="14"></stn-icon>` 사용(모달 `#mX`, 탭 닫기 `.vt .x` 모두 동일).

### 2-3. 모바일 하단 독 (`#mbar`, `<=640px`)
- `1fr 1.1fr 1.4fr 44px 44px` 5열 단일 행 그리드(`CREATE(또는 DEPLOY)·OPERATE·ADMINISTER` + `#mbarThemeBtn` + `#mbarUserBtn`)
- `295~430px` 폭에서 글자 잘림·가로 스크롤 없이 표시, 모바일 헤더에서 시각(`#t11TopClock`)과 새로고침(`#t11TopRefresh`) 숨김.

---

## 3. 핵심 인터랙션 & 스타일 명세

1. **오픈 캔버스 & 서브 페이지 통일**:
   - 대시보드뿐 아니라 `Services`, `Fault Management`, `Nodes` 등 서브 탭도 이중 카드 박스/중복 헤더를 풀어 오픈 캔버스로 통일.
   - 테이블 영역은 브라우저 높이에 맞춰 유동 높이 + 내부 스크롤, `thead th`는 불투명 배경을 가진 `position: sticky; top: 0` 고정 헤더로 스크롤 시 글자 겹침 방지.
2. **글래스 레이어 & 마이크로 인터랙션**:
   - 좌측 레일(`#t4Rail`), 하위메뉴(`#mega`), 사업 트리(`.t11-tree-pane`), 요약 카드(`.t11-proj-tile`), 드롭다운(`.t11-dd-menu`)에 반투명 블러 + 1px 상단 광택 림 적용.
   - 좌측 레일(`.t11-rail-hl`)·하위메뉴(`.t11-mega-hl`)·트리(`.t11-tr-hl`)에 이동하는 호버 필 적용 (텍스트 우측 밀림 효과 없음, `#mega .mi` 아이콘 중심 좌표 고정).
   - 드롭다운 외부 클릭 시 자동 닫힘, `ESC` 키 닫기, `@media (prefers-reduced-motion: reduce)` 완전 대응.
3. **열린 카드 전체보기 (Overview)**:
   - 바둑판(`data-layout="grid"`) 고정. `전체` 버튼으로 열었다가 닫으면 원래 보던 탭으로 복귀.
   - Dashboard 미리보기는 실제 비율 축소 + `inert` 격리 + 중복 ID 방지.
4. **대시보드 진입 모션**:
   - 최초 진입 시 위젯·도넛·바 차트가 순차 등장하는 경량 애니메이션 적용 (`prefers-reduced-motion` 시 비활성화).

---

## 4. 최종 QA 체크리스트 (적용 후 필수 검증)

- [ ] **실데이터 100% 연동**: 목업/하드코딩 수치가 0건이며, 실서버 Subnetworks·미소속 노드·실제 알람(`alm`+SNMP)·OSC 손실 데이터가 그대로 표출된다.
- [ ] **기존 실서버 기능 보존**: `토폴로지 저장`, `저장한 배치로`, 노드/선로 우클릭 메뉴, `CREATE/OPERATE/ADMINISTER` 권한 분기, 로그인/비밀번호 변경 API가 모두 정상 동작한다.
- [ ] **글로벌 vs 선택 범위 분리**: 개별 Subnetwork 선택 시 좌측 히어로·토폴로지·하단 장애만 해당 범위로 동기화되고, 최상단 `#bLive`는 항상 전체(ROOT) 기준을 유지한다.
- [ ] **디자인 시스템 & 오프라인 준수**: 신규/수정 CSS 원시 색상 0건, 외부 CDN 아이콘 0건, `lucide-registry.js` 누락 0건, `12px` 곡률 통일.
- [ ] **반응형 & 테마**: 라이트/다크 모드(로그인 화면 포함), 데스크톱(`1440px+`), 좁은 창(탭 가로 스크롤), 모바일(`295~430px`)에서 레이아웃 깨짐·그림자 잘림·콘솔 에러 0건.
