# PSS Live — UI 리팩토링 테스트 환경

실제 운영 중인 **PSS Live** (`https://192.168.2.71:8765/`)의 디자인 초안 요청 구간 2곳을 원본 HTML 마크업·CSS·JS·SVG 구조 그대로 추출해 구성한 독립 로컬 테스트 환경입니다.

디자인 시스템 `.md` 파일을 AI에 전달해 **기존 마크업과 코드 수정을 최소화하면서 디자인을 적용하는 실험**에 바로 활용할 수 있도록 계층별로 정리했습니다.

---

## 1. 포함된 화면 구간

1. **Dashboard** (`index.html`)
   - 로그인 직후 초기화면 (`Operate | Network Status / Dashboard`)
   - 상단 헤더(`PSS Live`, 계정 칩, 경보 요약 배지), 메가메뉴(`DEPLOY`, `OPERATE`, `ADMINISTER`), 탭 바, 6개 KPI 가로 막대 카드(`Alarms`, `Alarmed Physical Connections`, `Alarmed Connections`, `Alarmed Infrastructure`, `Alarmed Services`, `Hardware Inventory`)
   - `OPERATE → Connections → Services` 이동 → 회선 행 우클릭(또는 `⋮`) → `Routing Display…` 전체 인터랙션 지원
2. **Routing Display** (`routing-display.html` 또는 `index.html?view=routing`)
   - `Services` 화면 위에 `Routing Display` 모달이 즉시 열린 상태로 로드 (전/후 비교 및 시각 검증용)
   - End-To-End 광 경로 SVG 다이어그램 (`TEST-A ↔ ILA-A ↔ TEST-B` Working / `TEST-A ↔ ILA-B ↔ ILA-C ↔ TEST-B` Protection, OPSB5 Client 양단, 포트 툴팁, Span 손실 정보)
   - 툴바 상태 배지(`Service Up`, `구간 이상 0`, `보호: Working + Protection`, `LOS/LOF 6`, `Power Adj 1`) 및 제어 버튼(`↻`, `＋`, `－`, `맞춤`, `Power Monitoring`) 동작 지원

---

## 2. 디렉터리 구조

```text
PSSLive/
├── index.html                   # 메인 진입점 (초기화면: Dashboard)
├── routing-display.html         # Routing Display 바로 열기 진입점
├── css/
│   ├── base.css                 # 원본 기본 스타일 (헤더, 메가메뉴, 탭, 버튼, 모달, 알람 배지)
│   ├── dashboard.css            # 원본 Dashboard 스타일 (#dashCss)
│   ├── services.css             # 원본 Services 테이블 및 컨텍스트 메뉴 스타일 (#ndCss + #cnCss)
│   └── skin.css                 # 원본 활성 스킨 스타일 (#skinAuto + #skinCss, data-skin="console" data-tone="slate")
├── js/
│   ├── mock-data.js             # 실장비 라이브 캡처 데이터 (Dashboard 6카드, Services 1행, End-To-End 경로·광파워 실측)
│   ├── dashboard.js             # 원본 viewDash / skinBars 기반 Dashboard 렌더러
│   ├── services.js              # 원본 Services 테이블·필터·정렬·우클릭 컨텍스트 메뉴(cnMenu)
│   ├── routing-display.js       # 원본 showRoute / rdRender / rdSvg 기반 Routing Display 렌더러
│   └── app.js                   # 셸 컨트롤러 (메가메뉴, 탭, 모달, 툴팁, 토스트, ?view= 라우팅)
└── reference/
    ├── dashboard-live.png       # 실사이트 Dashboard 원본 캡처
    └── routing-display-live.png # 실사이트 Routing Display 원본 캡처
```

---

## 3. 실행 방법

별도 빌드나 서버 없이 브라우저로 `index.html` 또는 `routing-display.html`을 바로 열 수 있습니다.  
로컬 HTTP 서버로 띄우려면 워크스페이스 폴더에서 아래 중 하나를 실행하세요:

```powershell
# Python 사용 시
python -m http.server 8080

# 또는 Node.js 사용 시
npx serve . -l 8080
```

- Dashboard: `http://localhost:8080/index.html`
- Services: `http://localhost:8080/index.html?view=services`
- Routing Display: `http://localhost:8080/routing-display.html` (또는 `http://localhost:8080/index.html?view=routing`)

---

## 4. 디자인 시스템 `.md` 적용 테스트 참고 포인트

원본 PSS Live는 프레임워크 없는 순수 HTML/CSS/JS 구조이며, 스타일 적용 지점이 아래 두 레이어로 나뉩니다:

1. **CSS 토큰 / 스킨 레이어 (마크업 수정 0으로 교체 가능)**
   - `<html>`의 `data-skin="console" data-theme="light" data-tone="slate"` 속성에 의해 `css/skin.css`가 CSS 변수(`--bg`, `--panel`, `--ink`, `--muted`, `--line`, `--accent`, `--accent-soft`, `--nav`, `--sk-soft`, `--ok`, `--warn`, `--crit`, `--font-body`, `--font-mono`)를 제어합니다.
   - `css/skin.css` 뒤에 디자인 시스템용 오버라이드 CSS(예: `css/design-system.css`)만 추가하는 방식으로 **기존 마크업/JS 수정 없이** 어디까지 리팩토링되는지 테스트하기 좋습니다.
2. **JS 인라인 스타일 / SVG 하드코딩 구간 (최소 코드 수정 비교 포인트)**
   - `js/dashboard.js` (`skinBars`) 및 `js/mock-data.js`: 막대 차트/범례 색상(`#e2474b`, `#6d8dff` 등)이 인라인 `style="background:..."`로 들어갑니다.
   - `js/routing-display.js` (`showRoute`, `rdSvg`): `#rdCv`·`#rdSt`의 인라인 스타일, 툴바 아이콘(`↻`, `＋`, `－`), 그리고 End-To-End SVG 내부 색상(노드 `#b9cdf1`/`#c4d5f3`, 카드 `#a9adb4`, Working `#1c3fd8`, Protection `#d43fd4`, 내부 Fiber `#2f7d32`, Client 아이콘 `🖧`)이 JS에서 직접 생성됩니다.
