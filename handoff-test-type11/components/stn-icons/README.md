# STN Offline Lucide Icon Component (`components/stn-icons/`)

폐쇄망·오프라인 환경에서도 외부 CDN 요청 없이 Iconify **Lucide** (`https://icon-sets.iconify.design/lucide/`, ISC License) 아이콘을 100% 동일하게 렌더링하기 위한 로컬 아이콘 컴포넌트 패키지입니다.

## 파일 구성
- `lucide-registry.js` — Iconify Lucide 24×24 SVG 지오메트리 로컬 레지스트리 (64종 내장)
- `stn-icon.js` — `<stn-icon>` 웹 컴포넌트 및 `window.STNIcon` (`html`, `svg`, `register`, `list`) API

## 사용법
```html
<!-- 1. HTML에 로컬 스크립트 연결 (오프라인 100% 동작) -->
<script src="components/stn-icons/lucide-registry.js"></script>
<script src="components/stn-icons/stn-icon.js"></script>

<!-- 2. 선언형 웹 컴포넌트 -->
<stn-icon name="lucide:user" size="16"></stn-icon>
<stn-icon name="lucide:sun" size="16"></stn-icon>
```

```js
// 3. JS 템플릿(HTML)
STNIcon.html('lucide:server', { size: 16, strokeWidth: 2 });

// 4. SVG 토폴로지 다이어그램 내부
STNIcon.svg('lucide:play', { cx: 25, cy: 22, size: 13, className: 'rd-node-sym' });

// 5. 신규 Lucide 아이콘 오프라인 추가 등록
STNIcon.register('lucide:wifi', '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/>...');
```
