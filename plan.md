# 커스텀 사이드바 설계 문서

> **상태**: 설계 단계 (구현 전)
> **프로젝트**: `custom-sidebar` — React 19 + Vite
> **주제**: AI 기반 주식 투자 플랫폼 (Stock + AI)

---

## 1. 목표

사용자가 **30개의 사이드 메뉴** 중 원하는 항목만 노출하고, **순서를 자유롭게 변경**할 수 있는 커스터마이징 가능한 사이드바를 만든다.

기본 구조는 **메인 메뉴 6개 × 하위 메뉴 5개**이며, 사용자 설정은 브라우저에 저장되어 재방문 시에도 유지된다.

### 1.1 핵심 사용자 시나리오

| #   | 시나리오                                | 기대 동작                                               |
| --- | --------------------------------------- | ------------------------------------------------------- |
| 1   | 트레이더가 자주 쓰는 메뉴만 빠르게 접근 | 불필요한 메뉴를 숨기고 상단에 자주 쓰는 항목 배치       |
| 2   | 신규 사용자가 기본 레이아웃으로 시작    | 6개 그룹 × 5개 항목 기본 구성이 처음부터 보임           |
| 3   | 사용자가 설정을 실수로 망가뜨림         | "기본값으로 초기화" 한 번에 복원                        |
| 4   | 모바일·좁은 화면                        | 사이드바 접기/펼치기, 커스터마이징은 설정 패널에서 수행 |

### 1.2 비목표 (Out of Scope)

- 실제 주식/AI API 연동 및 페이지 콘텐츠 구현
- 다중 사용자·서버 동기화 (로컬 `localStorage`만 사용)
- 다국어(i18n) 지원
- 메인 메뉴 그룹 수·그룹당 항목 수의 동적 추가/삭제 (카탈로그 30개 고정)

---

## 2. 메뉴 카탈로그 (30개)

모든 메뉴는 **읽기 전용 카탈로그**로 정의된다. 사용자는 카탈로그에서 항목의 **표시 여부**와 **정렬 순서**만 변경한다.

### 2.1 메인 메뉴 구조

```
사이드바
├── 1. 대시보드          (5)
├── 2. 시장 분석         (5)
├── 3. AI 도구           (5)
├── 4. 트레이딩          (5)
├── 5. 포트폴리오        (5)
└── 6. 설정              (5)
```

### 2.2 전체 메뉴 목록

#### 그룹 1 — 대시보드 (`dashboard`)

| ID                   | 라벨        | 경로                  | 설명                             |
| -------------------- | ----------- | --------------------- | -------------------------------- |
| `dashboard-overview` | 종합 현황   | `/dashboard`          | 포트폴리오·시장 요약 한눈에 보기 |
| `dashboard-realtime` | 실시간 시세 | `/dashboard/realtime` | 관심 종목 실시간 가격            |
| `dashboard-indices`  | 시장 지수   | `/dashboard/indices`  | KOSPI, NASDAQ 등 주요 지수       |
| `dashboard-ai-brief` | AI 브리핑   | `/dashboard/ai-brief` | AI가 생성한 일일 시장 요약       |
| `dashboard-alerts`   | 알림 센터   | `/dashboard/alerts`   | 가격·뉴스 알림 모아보기          |

#### 그룹 2 — 시장 분석 (`market`)

| ID                 | 라벨        | 경로                | 설명                    |
| ------------------ | ----------- | ------------------- | ----------------------- |
| `market-domestic`  | 국내 주식   | `/market/domestic`  | KRX 상장 종목 탐색      |
| `market-global`    | 해외 주식   | `/market/global`    | 미국·유럽 등 해외 시장  |
| `market-sector`    | 섹터 분석   | `/market/sector`    | 업종별 수익률·자금 흐름 |
| `market-technical` | 기술적 분석 | `/market/technical` | 차트·지표 기반 분석     |
| `market-news`      | 뉴스 피드   | `/market/news`      | 종목·시장 관련 뉴스     |

#### 그룹 3 — AI 도구 (`ai`)

| ID             | 라벨          | 경로            | 설명                           |
| -------------- | ------------- | --------------- | ------------------------------ |
| `ai-recommend` | AI 종목 추천  | `/ai/recommend` | 모델 기반 종목 스코어링        |
| `ai-sentiment` | 감성 분석     | `/ai/sentiment` | 뉴스·SNS 감성 지표             |
| `ai-forecast`  | 가격 예측     | `/ai/forecast`  | 단기·중기 예측 모델            |
| `ai-assistant` | AI 어시스턴트 | `/ai/assistant` | 자연어 기반 투자 Q&A           |
| `ai-report`    | 리포트 생성   | `/ai/report`    | PDF/HTML 투자 리포트 자동 작성 |

#### 그룹 4 — 트레이딩 (`trading`)

| ID                  | 라벨      | 경로                 | 설명                |
| ------------------- | --------- | -------------------- | ------------------- |
| `trading-order`     | 주문하기  | `/trading/order`     | 매수·매도 주문      |
| `trading-history`   | 주문 내역 | `/trading/history`   | 체결·미체결 내역    |
| `trading-watchlist` | 관심 종목 | `/trading/watchlist` | 워치리스트 관리     |
| `trading-screener`  | 조건 검색 | `/trading/screener`  | 재무·기술 조건 필터 |
| `trading-paper`     | 모의 투자 | `/trading/paper`     | 가상 자금으로 연습  |

#### 그룹 5 — 포트폴리오 (`portfolio`)

| ID                      | 라벨            | 경로                     | 설명                     |
| ----------------------- | --------------- | ------------------------ | ------------------------ |
| `portfolio-holdings`    | 보유 종목       | `/portfolio/holdings`    | 현재 보유 포지션         |
| `portfolio-performance` | 수익률 분석     | `/portfolio/performance` | 기간별·종목별 수익       |
| `portfolio-rebalance`   | 리밸런싱        | `/portfolio/rebalance`   | 목표 비중 대비 조정 제안 |
| `portfolio-dividend`    | 배당 캘린더     | `/portfolio/dividend`    | 배당 일정·예상 수익      |
| `portfolio-tax`         | 세금 시뮬레이션 | `/portfolio/tax`         | 양도소득세 간이 계산     |

#### 그룹 6 — 설정 (`settings`)

| ID                       | 라벨                  | 경로                      | 설명                 |
| ------------------------ | --------------------- | ------------------------- | -------------------- |
| `settings-account`       | 계정 설정             | `/settings/account`       | 프로필·보안          |
| `settings-notifications` | 알림 설정             | `/settings/notifications` | 푸시·이메일 알림     |
| `settings-sidebar`       | 사이드바 커스터마이징 | `/settings/sidebar`       | 메뉴 순서·표시 설정  |
| `settings-theme`         | 테마 설정             | `/settings/theme`         | 라이트/다크 모드     |
| `settings-api`           | API 연동              | `/settings/api`           | 증권사·데이터 API 키 |

---

## 3. 커스터마이징 요구사항

### 3.1 사용자가 할 수 있는 것

| 기능             | 설명                                                   | 우선순위 |
| ---------------- | ------------------------------------------------------ | -------- |
| 항목 표시/숨김   | 30개 중 원하는 메뉴만 사이드바에 노출                  | P0       |
| 항목 순서 변경   | 드래그 앤 드롭으로 항목 순서 재배치                    | P0       |
| 그룹 순서 변경   | 6개 메인 메뉴 그룹의 상대적 순서 변경                  | P0       |
| 그룹 접기/펼치기 | 메인 메뉴 단위로 하위 항목 접기 (UI 상태, 설정과 별도) | P1       |
| 기본값 복원      | 카탈로그 초기 순서·전체 표시로 리셋                    | P0       |
| 설정 미리보기    | 커스터마이징 패널에서 변경 사항을 실시간 반영          | P1       |

### 3.2 사용자가 할 수 없는 것 (의도적 제한)

- 새 메뉴 항목 추가·삭제 (카탈로그 30개 고정)
- 메뉴를 다른 그룹으로 이동 (그룹 소속은 카탈로그에 고정)
- 항목 라벨·경로·아이콘 변경

> **설계 근거**: 그룹 간 이동을 허용하면 데이터 모델·접근성·라우팅이 복잡해진다. 1차 구현에서는 **그룹 내 순서 + 그룹 간 순서 + 표시 여부**만 커스터마이징한다. 그룹 간 이동은 향후 v2에서 검토한다.

### 3.3 커스터마이징 UX 흐름

```mermaid
flowchart LR
  A[사이드바] -->|설정 아이콘 또는 settings-sidebar| B[커스터마이징 패널]
  B --> C{변경}
  C -->|드래그| D[순서 변경]
  C -->|토글| E[표시/숨김]
  C -->|초기화| F[기본값 복원]
  D --> G[미리보기 반영]
  E --> G
  G -->|저장| H[localStorage]
  G -->|취소| A
```

**커스터마이징 패널**은 다음 두 가지 UI 중 하나로 구현한다 (구현 시 택 1).

| 옵션                       | 설명                                                           | 장점                        | 단점                      |
| -------------------------- | -------------------------------------------------------------- | --------------------------- | ------------------------- |
| A. 인라인 편집 모드        | 사이드바가 편집 모드로 전환, 항목에 드래그 핸들·눈 아이콘 표시 | 맥락 유지, 직관적           | 좁은 화면에서 조작 어려움 |
| B. 별도 설정 페이지/드로어 | `settings-sidebar` 또는 우측 드로어에서 2열 리스트 편집        | 넓은 조작 공간, 접근성 좋음 | 사이드바와 분리된 느낌    |

**권장**: 옵션 B(드로어)를 기본으로, 사이드바 하단에 "메뉴 편집" 진입점 제공.

### 3.4 표시 규칙

- 그룹 내 **표시된 항목이 0개**이면 해당 그룹 헤더도 사이드바에서 숨긴다.
- **모든 항목이 숨김**이면 빈 상태 UI + "메뉴 편집" CTA를 표시한다.
- 숨긴 항목은 커스터마이징 패널의 "숨김" 섹션에서만 보이며, 다시 표시할 수 있다.
- 최소 1개 항목은 표시 상태를 유지해야 한다 (마지막 1개 숨김 시도 시 토스트 경고).

---

## 4. 데이터 모델

### 4.1 카탈로그 (정적, 코드 상수)

```ts
type MenuItemId = string; // e.g. 'dashboard-overview'

interface MenuItem {
  id: MenuItemId;
  groupId: MenuGroupId;
  label: string;
  path: string;
  description?: string;
  icon: string; // lucide 아이콘 이름 또는 SVG 키
}

interface MenuGroup {
  id: MenuGroupId;
  label: string;
  icon: string;
  itemIds: MenuItemId[]; // 기본 순서 (5개)
}

interface MenuCatalog {
  groups: MenuGroup[];
  items: Record<MenuItemId, MenuItem>;
}
```

### 4.2 사용자 설정 (동적, localStorage)

```ts
interface UserMenuPreferences {
  version: 1;
  /** 그룹 표시 순서 (카탈로그 그룹 id 배열) */
  groupOrder: MenuGroupId[];
  /** 그룹별 항목 표시 순서 (숨긴 항목 포함, 순서만 저장) */
  itemOrderByGroup: Record<MenuGroupId, MenuItemId[]>;
  /** 숨김 처리된 항목 id 목록 */
  hiddenItemIds: MenuItemId[];
  updatedAt: string; // ISO 8601
}
```

### 4.3 파생 뷰 (렌더링용)

```ts
interface ResolvedSidebar {
  groups: Array<{
    group: MenuGroup;
    items: MenuItem[]; // visible only, ordered
  }>;
}
```

**병합 알고리즘** (`resolveSidebarPreferences`):

1. `groupOrder`로 그룹 정렬 (없는 id는 카탈로그 기본 순서로 폴백)
2. 각 그룹에 대해 `itemOrderByGroup[groupId]`로 항목 정렬
3. `hiddenItemIds`에 포함된 항목 제외
4. 항목이 0개인 그룹 제외
5. `ResolvedSidebar` 반환

### 4.4 localStorage 키

| 키                                | 값                         |
| --------------------------------- | -------------------------- |
| `custom-sidebar:menu-preferences` | `UserMenuPreferences` JSON |

**마이그레이션**: `version` 필드로 스키마 변경 시 기본값 병합 또는 리셋.

### 4.5 기본값 생성

```ts
function createDefaultPreferences(catalog: MenuCatalog): UserMenuPreferences {
  return {
    version: 1,
    groupOrder: catalog.groups.map((g) => g.id),
    itemOrderByGroup: Object.fromEntries(
      catalog.groups.map((g) => [g.id, [...g.itemIds]])
    ),
    hiddenItemIds: [],
    updatedAt: new Date().toISOString(),
  };
}
```

---

## 5. 아키텍처

### 5.1 레이어 구조

```
┌─────────────────────────────────────────┐
│  App (레이아웃: Sidebar + Main Content) │
├─────────────────────────────────────────┤
│  features/sidebar/                      │
│    ├── Sidebar.tsx          (표시)      │
│    ├── SidebarCustomize.tsx (편집)      │
│    └── hooks/useMenuPreferences.ts      │
├─────────────────────────────────────────┤
│  lib/menu/                              │
│    ├── catalog.ts           (30개 정의) │
│    ├── resolve.ts           (병합 로직) │
│    ├── storage.ts           (localStorage)│
│    └── types.ts                         │
└─────────────────────────────────────────┘
```

**원칙**

- **카탈로그·병합·저장**은 순수 함수/훅으로 분리 (컴포넌트에 비즈니스 로직 금지)
- **React Context** 또는 **useReducer**로 `preferences` 상태 관리
- 사이드바 UI는 `ResolvedSidebar`만 구독

### 5.2 상태 관리

| 상태               | 저장 위치                  | 설명                                 |
| ------------------ | -------------------------- | ------------------------------------ |
| `preferences`      | React state + localStorage | 사용자 커스터마이징                  |
| `expandedGroupIds` | React state (session)      | 그룹 접기/펼치기, 새로고침 시 초기화 |
| `isCustomizeOpen`  | React state                | 편집 드로어 열림                     |
| `activePath`       | URL (`react-router`)       | 현재 선택 메뉴                       |

초기 로드: `localStorage` → 파싱 실패 시 기본값 → `resolveSidebarPreferences`.

### 5.3 라우팅

`react-router-dom` v7 도입 권장. 30개 경로는 **플레이스홀더 페이지**로 연결 (제목 + "준비 중" 또는 목업 콘텐츠).

```
/                          → /dashboard 리다이렉트
/dashboard, /dashboard/*   → DashboardPlaceholder
/market/*, /ai/*, ...      → 동일 패턴
/settings/sidebar          → 커스터마이징 UI (또는 드로어와 공유)
```

숨긴 메뉴의 URL로 직접 접근 시: 페이지는 렌더링하되, 사이드바에는 해당 항목 미표시 (북마크 호환).

### 5.4 드래그 앤 드롭

| 라이브러리                            | 선택 이유                                        |
| ------------------------------------- | ------------------------------------------------ |
| `@dnd-kit/core` + `@dnd-kit/sortable` | 접근성·키보드 지원·React 19 호환, 번들 크기 적당 |

**드래그 범위**

- 그룹 리스트: 그룹 순서 변경
- 그룹 내부 리스트: 해당 그룹 내 항목 순서 변경
- 그룹 간 항목 이동: **지원하지 않음** (드롭 영역 분리)

---

## 6. UI / UX 설계

### 6.1 레이아웃

```
┌──────────┬────────────────────────────────┐
│          │  Header (breadcrumb, user)     │
│ Sidebar  ├────────────────────────────────┤
│ 240px    │                                │
│ (접힘    │  Main Content                  │
│  64px)   │  (선택 메뉴 플레이스홀더)       │
│          │                                │
│ [편집]   │                                │
└──────────┴────────────────────────────────┘
```

- **너비**: 펼침 240px, 접힘 64px (아이콘만)
- **반응형**: `< 768px`에서 사이드바 오버레이 + 햄버거 토글

### 6.2 사이드바 구성 요소

| 컴포넌트        | 역할                                     |
| --------------- | ---------------------------------------- |
| `SidebarShell`  | 접기/펼치기, 반응형 래퍼                 |
| `SidebarBrand`  | 로고 "AI Stock"                          |
| `SidebarGroup`  | 메인 메뉴 헤더 + 하위 `SidebarItem` 목록 |
| `SidebarItem`   | 링크, 활성 상태, 아이콘+라벨             |
| `SidebarFooter` | "메뉴 편집" 버튼, 접기 토글              |

### 6.3 커스터마이징 드로어

- **표시 중** / **숨김** 탭 또는 단일 리스트 + 눈 아이콘 토글
- 각 행: 드래그 핸들 · 아이콘 · 라벨 · 그룹 뱃지 · 표시 토글
- 그룹 단위 아코디언으로 6개 섹션
- 하단: `취소` | `저장` | `기본값으로 초기화`

저장 시 `preferences` 갱신 + `localStorage` 동기화 + 드로어 닫기.

### 6.4 접근성

- 사이드바: `<nav aria-label="주 메뉴">`
- 그룹: `<button aria-expanded>` 로 접기/펼치기
- 드래그: 키보드로 순서 변경 (`@dnd-kit` KeyboardSensor)
- 현재 페이지: `aria-current="page"`
- 포커스 트랩: 커스터마이징 드로어 열림 시

### 6.5 비주얼 톤

- **테마**: 다크 모드 기본 (금융 터미널 느낌), 라이트 토글은 `settings-theme`과 연동 예정
- **컬러**: 배경 `#0f1419`, 강조 `#3b82f6` (AI), 상승 `#22c55e`, 하락 `#ef4444`
- **아이콘**: `lucide-react` (차트, 뇌, 설정 등)

---

## 7. 기술 스택 (구현 시)

| 영역   | 선택                       | 비고                             |
| ------ | -------------------------- | -------------------------------- |
| 언어   | TypeScript                 | 타입 안전한 카탈로그·설정        |
| 스타일 | Tailwind CSS v4            | 유틸리티 우선, `cn()` 병합       |
| 라우팅 | react-router-dom v7        | 30개 플레이스홀더 라우트         |
| DnD    | @dnd-kit                   | 정렬 UX                          |
| 아이콘 | lucide-react               |                                  |
| 상태   | React Context + useReducer | 외부 상태 라이브러리 불필요      |
| 저장   | localStorage               |                                  |
| 테스트 | Vitest                     | `resolve`, `storage` 단위 테스트 |

현재 프로젝트는 JSX만 사용 중이므로, 구현 단계에서 **TypeScript 템플릿으로 전환**하거나 `allowJs`로 점진 도입한다.

---

## 8. 디렉터리 구조 (구현 예정)

```
custom-sidebar/
├── plan.md
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── lib/
│   │   ├── cn.ts
│   │   └── menu/
│   │       ├── catalog.ts
│   │       ├── types.ts
│   │       ├── resolve.ts
│   │       ├── storage.ts
│   │       └── resolve.test.ts
│   ├── features/
│   │   └── sidebar/
│   │       ├── context/
│   │       │   └── MenuPreferencesContext.tsx
│   │       ├── hooks/
│   │       │   └── useMenuPreferences.ts
│   │       ├── components/
│   │       │   ├── Sidebar.tsx
│   │       │   ├── SidebarGroup.tsx
│   │       │   ├── SidebarItem.tsx
│   │       │   ├── SidebarCustomizeDrawer.tsx
│   │       │   └── SortableMenuList.tsx
│   │       └── index.ts
│   ├── layouts/
│   │   └── AppLayout.tsx
│   └── pages/
│       └── placeholders/
│           └── MenuPlaceholderPage.tsx
└── package.json
```

---

## 9. API (훅 / 컨텍스트 계약)

구현 시 컴포넌트가 사용할 공개 API:

```ts
interface MenuPreferencesActions {
  reorderGroups: (activeId: MenuGroupId, overId: MenuGroupId) => void;
  reorderItems: (
    groupId: MenuGroupId,
    activeId: MenuItemId,
    overId: MenuItemId
  ) => void;
  toggleItemVisibility: (itemId: MenuItemId) => void;
  resetToDefault: () => void;
  save: () => void; // 명시적 저장 (드로어 닫기 전)
  cancel: () => void; // draft 롤백
}

interface MenuPreferencesContextValue {
  catalog: MenuCatalog;
  preferences: UserMenuPreferences;
  draft: UserMenuPreferences; // 편집 중 임시 상태
  resolved: ResolvedSidebar;
  isCustomizeOpen: boolean;
  openCustomize: () => void;
  closeCustomize: () => void;
  actions: MenuPreferencesActions;
}
```

**편집 패턴**: 드로어 열림 시 `draft = clone(preferences)`. 저장 전까지 사이드바는 `preferences` 유지, 드로어 미리보기는 `resolve(draft)` 사용.

---

## 10. 엣지 케이스

| 케이스                                  | 처리                                                      |
| --------------------------------------- | --------------------------------------------------------- |
| localStorage 용량 초과                  | 저장 실패 토스트, 메모리 상태는 유지                      |
| JSON 파싱 오류                          | 기본값으로 폴백 + 콘솔 경고                               |
| 카탈로그에 없는 id가 preferences에 존재 | 무시 (마이그레이션 시 정리)                               |
| 카탈로그 신규 항목 추가 (향후)          | `hiddenItemIds`에 없고 order에 없으면 그룹 맨 뒤에 append |
| 마지막 visible 항목 숨김 시도           | 동작 차단 + 안내 메시지                                   |
| 사이드바 접힌 상태                      | 아이콘만 표시, 툴팁으로 라벨                              |
| 활성 메뉴가 숨김 처리됨                 | 사이드바 하이라이트 없음, URL은 유지                      |

---

## 11. 구현 단계 (참고용, 지시 전 착수 금지)

| 단계 | 작업                            | 산출물          |
| ---- | ------------------------------- | --------------- |
| 1    | TypeScript·Tailwind·Router 설정 | 빌드 환경       |
| 2    | `catalog.ts` + `types.ts`       | 30개 메뉴 상수  |
| 3    | `resolve.ts` + 단위 테스트      | 병합 로직 검증  |
| 4    | `storage.ts` + Context          | 영속화          |
| 5    | `Sidebar` 읽기 전용 UI          | 네비게이션 동작 |
| 6    | `SidebarCustomizeDrawer` + DnD  | 커스터마이징    |
| 7    | 플레이스홀더 페이지 30경로      | 라우팅 완성     |
| 8    | 반응형·접근성·폴리싱            | QA              |

---

## 12. 결정 사항 및 가정

### 12.1 채택한 결정

| 항목              | 결정           | 근거                                       |
| ----------------- | -------------- | ------------------------------------------ |
| 주제              | AI + 주식 복합 | 두 주제를 자연스럽게 통합 (AI 투자 플랫폼) |
| 그룹 구조         | 6 × 5 고정     | 요구사항 명시                              |
| 그룹 간 항목 이동 | 미지원 (v1)    | 복잡도 대비 가치 낮음                      |
| 영속화            | localStorage   | 서버 없는 SPA에 적합                       |
| 편집 UI           | 드로어 방식    | 접근성·모바일 대응                         |
| 최소 표시 항목    | 1개            | 빈 네비게이션 방지                         |

### 12.2 구현 전 확인이 필요한 사항 (선택)

1. **JS → TS 전환**을 구현 시작 시 일괄 적용할지?
2. 커스터마이징 진입점을 **드로어만** 둘지, `settings-sidebar` 페이지도 별도로 둘지?
3. 다크 모드만 먼저 할지, 라이트 모드까지 1차에 포함할지?

> 위 항목은 설계 기본값으로 진행 가능하며, 구현 지시 시 답이 없으면 **TS 전환 + 드로어 단일 진입점 + 다크 기본**으로 진행한다.

---

## 13. 성공 기준 (Acceptance Criteria)

- [ ] 기본 상태에서 6개 메인 메뉴, 총 30개 하위 메뉴가 보인다.
- [ ] 사용자가 하위 메뉴를 숨기면 사이드바에서 즉시 사라진다.
- [ ] 사용자가 드래그로 그룹 순서·항목 순서를 변경할 수 있다.
- [ ] 설정은 새로고침 후에도 유지된다.
- [ ] "기본값으로 초기화" 시 초기 6×5 구성으로 돌아간다.
- [ ] 숨긴 메뉴 URL 직접 접근 시 페이지는 열리고, 사이드바에는 미표시된다.
- [ ] 키보드만으로 메뉴 탐색·순서 변경이 가능하다 (WCAG 2.1 AA 목표).

---

_문서 버전: 1.0 · 작성일: 2026-06-15_
