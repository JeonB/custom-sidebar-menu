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
| 4   | 모바일·좁은 화면                        | 사이드바 접기/펼치기, 커스터마이징은 **드로어**에서 수행 |

### 1.2 비목표 (Out of Scope)

- 실제 주식/AI API 연동 및 페이지 콘텐츠 구현
- 다중 사용자·서버 동기화 (로컬 `localStorage`만 사용)
- 다국어(i18n) 지원
- 메인 메뉴 그룹 수·그룹당 항목 수의 동적 추가/삭제 (카탈로그 30개 고정)
- **라이트 모드·테마 전환 UI** (v1은 다크 모드만)
- **커스터마이징 전용 설정 페이지** (v1은 드로어만; v2 Phase A도 드로어 내 확장만 — [§14](#14-v2-로드맵--phase-a))
- **JS/TS 혼용** (`allowJs` 점진 도입 없이 TypeScript 일괄 전환)

> **v2 Phase A 범위 (본 문서 §14)**: 메뉴 검색·레이아웃 프리셋·JSON export/import는 **v1 비목표가 아니며**, v2 Phase A에서 드로어·`localStorage` 기반으로 구현한다. 서버 동기화·다국어·카탈로그 구조 변경은 여전히 비목표이다.

---

## 2. 메뉴 카탈로그 (30개)

모든 메뉴는 **읽기 전용 카탈로그**로 정의된다. 사용자는 카탈로그에서 항목의 **표시 여부**와 **정렬 순서**만 변경한다.

### 2.1 메인 메뉴 구조

```
사이드바
├── 1. 대시보드          (5)  [LayoutDashboard]
├── 2. 시장 분석         (5)  [LineChart]
├── 3. AI 도구           (5)  [Sparkles]
├── 4. 트레이딩          (5)  [ArrowLeftRight]
├── 5. 포트폴리오        (5)  [PieChart]
└── 6. 설정              (5)  [Settings]
```

각 **메인 메뉴(그룹) 헤더**에는 주제에 맞는 아이콘을 반드시 표시한다. 하위 메뉴(30개)에도 카탈로그에 정의된 아이콘을 함께 노출한다. 아이콘 상세는 [§2.3](#23-메뉴-아이콘-lucide-react) 참고.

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
| `settings-sidebar`       | 사이드바 커스터마이징 | `/settings/sidebar`       | 플레이스홀더 페이지 (실제 편집은 드로어, [§3.3](#33-커스터마이징-ux-흐름)) |
| `settings-theme`         | 테마 설정             | `/settings/theme`         | 플레이스홀더 페이지 (v1 테마 전환 미구현) |
| `settings-api`           | API 연동              | `/settings/api`           | 증권사·데이터 API 키 |

### 2.3 메뉴 아이콘 (lucide-react)

#### 라이브러리 선택

| 항목 | 내용 |
| ---- | ---- |
| 라이브러리 | [`lucide-react`](https://lucide.dev/) |
| 선택 이유 | React 생태계에서 널리 쓰이며, tree-shaking 지원·일관된 stroke 스타일·아이콘 수가 풍부하고 접근성 속성(`aria-hidden` 등) 적용이 쉬움 |
| 설치 | `pnpm add lucide-react` |

카탈로그의 `icon` 필드에는 Lucide **컴포넌트 이름**(PascalCase 문자열)을 저장하고, 렌더 시 `iconMap`으로 실제 컴포넌트에 매핑한다.

#### 메인 메뉴(그룹) 아이콘 — 필수

6개 메인 메뉴 각각에 **의미가 바로 전달되는** 아이콘을 지정한다. 사이드바 접힘(64px) 상태에서는 메인 메뉴·하위 메뉴 모두 **아이콘만** 보이므로, 그룹 헤더 아이콘은 탐색의 1차 단서가 된다.

| 그룹 ID | 라벨 | Lucide 아이콘 | 선정 근거 |
| ------- | ---- | ------------- | --------- |
| `dashboard` | 대시보드 | `LayoutDashboard` | 요약·위젯이 모인 홈 화면 |
| `market` | 시장 분석 | `LineChart` | 시장·차트 분석 |
| `ai` | AI 도구 | `Sparkles` | AI·자동화·인사이트 |
| `trading` | 트레이딩 | `ArrowLeftRight` | 매매·주문·체결 |
| `portfolio` | 포트폴리오 | `PieChart` | 자산 구성·비중 |
| `settings` | 설정 | `Settings` | 계정·환경 설정 (관습적) |

#### 하위 메뉴 아이콘 — 권장 (카탈로그에 함께 정의)

하위 30개 항목도 동일 라이브러리로 아이콘을 지정한다. 커스터마이징 드로어·접힌 사이드바에서 라벨과 함께 식별성을 높인다.

| 그룹 | ID | Lucide 아이콘 |
| ---- | -- | ------------- |
| 대시보드 | `dashboard-overview` | `LayoutGrid` |
| | `dashboard-realtime` | `Activity` |
| | `dashboard-indices` | `BarChart3` |
| | `dashboard-ai-brief` | `FileText` |
| | `dashboard-alerts` | `Bell` |
| 시장 분석 | `market-domestic` | `Landmark` |
| | `market-global` | `Globe` |
| | `market-sector` | `Layers` |
| | `market-technical` | `ChartCandlestick` |
| | `market-news` | `Newspaper` |
| AI 도구 | `ai-recommend` | `Star` |
| | `ai-sentiment` | `MessageSquareHeart` |
| | `ai-forecast` | `TrendingUp` |
| | `ai-assistant` | `Bot` |
| | `ai-report` | `FileOutput` |
| 트레이딩 | `trading-order` | `ShoppingCart` |
| | `trading-history` | `History` |
| | `trading-watchlist` | `Eye` |
| | `trading-screener` | `Filter` |
| | `trading-paper` | `GraduationCap` |
| 포트폴리오 | `portfolio-holdings` | `Wallet` |
| | `portfolio-performance` | `AreaChart` |
| | `portfolio-rebalance` | `Scale` |
| | `portfolio-dividend` | `CalendarDays` |
| | `portfolio-tax` | `Receipt` |
| 설정 | `settings-account` | `User` |
| | `settings-notifications` | `BellRing` |
| | `settings-sidebar` | `PanelLeft` |
| | `settings-theme` | `Palette` |
| | `settings-api` | `Plug` |

> Lucide 버전에 따라 아이콘 이름이 다를 수 있다(예: `ChartCandlestick`). 구현 시 공식 목록을 확인하고, 없으면 `iconMap`에 의미상 동등한 fallback을 둔다.

#### UI 적용 규칙

| 규칙 | 값 / 설명 |
| ---- | --------- |
| 기본 크기 | `size={18}` (그룹 헤더·하위 항목 공통) |
| strokeWidth | `1.75` (사이드바 밀도에 맞게 통일) |
| 색상 | 기본 `text-muted-foreground`, 활성 항목 `text-primary`, 그룹 헤더 `text-foreground` |
| 장식 vs 의미 | 네비게이션 링크 옆 아이콘은 **의미 전달** 목적 → `aria-hidden="true"` (라벨·`aria-current`가 주 정보) |
| 접힌 사이드바 | 아이콘만 표시, `Tooltip`으로 라벨 제공 |
| 커스터마이징 | 아이콘은 카탈로그 고정 — 사용자가 변경 불가 ([§3.2](#32-사용자가-할-수-없는-것-의도적-제한) 참고) |

#### 구현 패턴 (참고)

```ts
// lib/menu/iconMap.ts
import {
  LayoutDashboard,
  LineChart,
  Sparkles,
  // ...
  type LucideIcon,
} from "lucide-react";

export const menuIconMap = {
  LayoutDashboard,
  LineChart,
  Sparkles,
  // ...
} satisfies Record<string, LucideIcon>;

export function resolveMenuIcon(name: string): LucideIcon {
  return menuIconMap[name] ?? LayoutGrid; // 알 수 없는 이름 fallback
}
```

```tsx
// SidebarGroup / SidebarItem
const Icon = resolveMenuIcon(group.icon);
<Icon size={18} strokeWidth={1.75} aria-hidden className="shrink-0" />
```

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

**확정**: 커스터마이징 진입점은 **우측 드로어(`SidebarCustomizeDrawer`) 단일**이다. 별도 설정 페이지·인라인 편집 모드는 v1에서 구현하지 않는다.

```mermaid
flowchart LR
  A[사이드바] -->|하단 메뉴 편집 버튼| B[커스터마이징 드로어]
  B --> C{변경}
  C -->|드래그| D[순서 변경]
  C -->|토글| E[표시/숨김]
  C -->|초기화| F[기본값 복원]
  D --> G[드로어 내 미리보기]
  E --> G
  G -->|저장| H[localStorage]
  G -->|취소| A
```

#### 진입점 (v1)

| 진입점 | 동작 |
| ------ | ---- |
| 사이드바 하단 **「메뉴 편집」** 버튼 | `SidebarCustomizeDrawer` 열기 (유일한 편집 진입점) |
| `/settings/sidebar` 라우트 | 일반 플레이스홀더 페이지만 렌더 (드로어 자동 오픈 **하지 않음**) |

> 카탈로그의 `settings-sidebar` 메뉴 항목은 네비게이션 일관성을 위해 유지하되, **실제 커스터마이징 UX는 드로어에만** 구현한다.

#### 드로어 UI 요약

- 화면 우측에서 슬라이드 인 (`position: fixed`, 너비 ~360px)
- **표시 중** / **숨김** 탭 또는 단일 리스트 + 눈 아이콘 토글
- 각 행: 드래그 핸들 · 아이콘 · 라벨 · 그룹 뱃지 · 표시 토글
- 그룹 단위 아코디언으로 6개 섹션
- 하단: `취소` | `저장` | `기본값으로 초기화`
- 저장 시 `preferences` 갱신 + `localStorage` 동기화 + 드로어 닫기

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
  icon: string; // Lucide 컴포넌트 이름 (PascalCase), 예: 'LayoutGrid'
}

interface MenuGroup {
  id: MenuGroupId;
  label: string;
  icon: string; // 메인 메뉴 헤더 아이콘, 예: 'LayoutDashboard'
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
/settings/sidebar          → MenuPlaceholderPage (드로어와 별도, 자동 오픈 없음)
/settings/theme            → MenuPlaceholderPage (테마 전환 UI 없음, v1)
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
| `SidebarGroup`  | 메인 메뉴 헤더(그룹 아이콘 + 라벨) + 하위 `SidebarItem` 목록 |
| `SidebarItem`   | 링크, 활성 상태, 하위 메뉴 아이콘 + 라벨   |
| `MenuIcon`      | `resolveMenuIcon` 래퍼, 크기·stroke 통일   |
| `SidebarFooter` | "메뉴 편집" 버튼, 접기 토글              |

### 6.3 커스터마이징 드로어

[§3.3](#33-커스터마이징-ux-흐름)에 정의된 **유일한** 커스터마이징 UI. 별도 `/settings/sidebar` 페이지는 제공하지 않는다.

### 6.4 접근성

- 사이드바: `<nav aria-label="주 메뉴">`
- 그룹: `<button aria-expanded>` 로 접기/펼치기
- 드래그: 키보드로 순서 변경 (`@dnd-kit` KeyboardSensor)
- 현재 페이지: `aria-current="page"`
- 포커스 트랩: 커스터마이징 드로어 열림 시

### 6.5 비주얼 톤

**확정**: v1은 **다크 모드만** 지원한다. 라이트 모드·`prefers-color-scheme` 연동·테마 토글 UI는 구현하지 않는다.

| 토큰 | 값 | 용도 |
| ---- | -- | ---- |
| 배경 | `#0f1419` | 앱·사이드바 기본 배경 |
| 표면 | `#1a1f26` | 카드·드로어 패널 |
| 전경 | `#e7e9ea` | 기본 텍스트 |
| muted | `#8b98a5` | 보조 텍스트·비활성 아이콘 |
| primary | `#3b82f6` | 활성 메뉴·AI 강조 |
| 상승 | `#22c55e` | 주식 상승 (플레이스홀더용) |
| 하락 | `#ef4444` | 주식 하락 (플레이스홀더용) |

- **적용 방식**: `index.css`에 다크 팔레트 CSS 변수를 **고정** 정의. `dark:` 변형·`.light` 클래스·테마 Context **미사용**
- **`settings-theme` 메뉴**: 카탈로그·라우트는 유지하나 "준비 중" 플레이스홀더만 표시
- **아이콘**: `lucide-react` — 메인 6개·하위 30개 매핑은 [§2.3](#23-메뉴-아이콘-lucide-react) 표 준수

---

## 7. 기술 스택 (구현 시)

| 영역   | 선택                       | 비고                             |
| ------ | -------------------------- | -------------------------------- |
| 언어   | **TypeScript (일괄 전환)** | `.jsx` → `.tsx`, strict mode     |
| 스타일 | Tailwind CSS v4            | 다크 팔레트 고정, `cn()` 병합    |
| 라우팅 | react-router-dom v7        | 30개 플레이스홀더 라우트         |
| DnD    | @dnd-kit                   | 드로어 내 정렬 UX                |
| 아이콘 | lucide-react               | 메인·하위 메뉴 아이콘, tree-shaking |
| 상태   | React Context + useReducer | 외부 상태 라이브러리 불필요      |
| 저장   | localStorage               |                                  |
| 테스트 | Vitest                     | `resolve`, `storage` 단위 테스트 |

### 7.1 TypeScript 일괄 전환 (확정)

현재 Vite + JSX 템플릿을 구현 1단계에서 **한 번에** TypeScript로 전환한다. `allowJs` 혼용은 하지 않는다.

| 작업 | 내용 |
| ---- | ---- |
| 의존성 | `typescript`, `@types/node` (dev) 추가 — React 타입은 이미 포함 |
| 설정 | `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` 추가 |
| Vite | `index.html` entry → `/src/main.tsx`, `vite.config.js` → `vite.config.ts` |
| 소스 | `src/main.jsx` → `main.tsx`, `src/App.jsx` → `App.tsx`, `App.css` 유지 |
| ESLint | type-aware 규칙은 선택; 최소한 `.tsx`/`.ts` 확장자 기준 lint |
| 엄격도 | `"strict": true`, `"noUncheckedIndexedAccess": true` 권장 |

전환 완료 기준: `src/` 하위에 `.jsx`/`.js` 소스 파일 없음 (설정 파일 `vite.config.ts`, `eslint.config.js` 제외).

---

## 8. 디렉터리 구조 (구현 예정)

```
custom-sidebar/
├── plan.md
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css              (다크 팔레트 CSS 변수 고정)
│   ├── lib/
│   │   ├── cn.ts
│   │   └── menu/
│   │       ├── catalog.ts      (30개 + 그룹/항목 icon 필드)
│   │       ├── iconMap.ts      (Lucide 컴포넌트 매핑)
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
| 1    | **JS→TS 일괄 전환** + Tailwind·Router | `tsconfig`, `main.tsx`, 다크 `index.css` |
| 2    | `catalog.ts` + `iconMap.ts` + `types.ts` | 30개 메뉴·아이콘 상수 |
| 3    | `resolve.ts` + 단위 테스트      | 병합 로직 검증  |
| 4    | `storage.ts` + Context          | 영속화          |
| 5    | `Sidebar` 읽기 전용 UI          | 네비게이션 동작 |
| 6    | `SidebarCustomizeDrawer` + DnD  | **드로어 단일** 커스터마이징 |
| 7    | 플레이스홀더 페이지 30경로      | 라우팅 완성     |
| 8    | 반응형·접근성·폴리싱            | QA (다크 모드만) |

---

## 12. 결정 사항 및 가정

### 12.1 채택한 결정

| 항목              | 결정                    | 근거                                       |
| ----------------- | ----------------------- | ------------------------------------------ |
| 주제              | AI + 주식 복합          | 두 주제를 자연스럽게 통합 (AI 투자 플랫폼) |
| 그룹 구조         | 6 × 5 고정              | 요구사항 명시                              |
| 그룹 간 항목 이동 | 미지원 (v1)             | 복잡도 대비 가치 낮음                      |
| 영속화            | localStorage            | 서버 없는 SPA에 적합                       |
| 편집 UI           | **드로어만**            | 사이드바 하단 「메뉴 편집」→ 우측 드로어   |
| 최소 표시 항목    | 1개                     | 빈 네비게이션 방지                         |
| 아이콘 라이브러리 | lucide-react            | React 생태계 표준, stroke 일관성           |
| 메인 메뉴 아이콘  | 6개 고정 매핑           | §2.3 표 — 접힌 사이드바 탐색성             |
| **언어**          | **TypeScript 일괄 전환** | strict 타입, JSX 혼용 없음                 |
| **테마**          | **다크 모드만**         | CSS 변수 고정, 테마 토글·라이트 제외       |

### 12.2 확정된 구현 옵션 (2026-06-15)

아래 3가지는 구현 전 검토 항목에서 **확정**되었다.

| # | 항목 | 확정 | 상세 |
| - | ---- | ---- | ---- |
| 1 | JS → TS | **일괄 적용** | [§7.1](#71-typescript-일괄-전환-확정) — `src/` 전체 `.tsx`/`.ts`, `allowJs` 없음 |
| 2 | 커스터마이징 진입 | **드로어만** | [§3.3](#33-커스터마이징-ux-흐름) — `/settings/sidebar`는 플레이스홀더만 |
| 3 | 테마 | **다크 모드만** | [§6.5](#65-비주얼-톤) — 라이트·토글·`settings-theme` 기능 없음 |

---

## 13. 성공 기준 (Acceptance Criteria)

- [ ] 기본 상태에서 6개 메인 메뉴, 총 30개 하위 메뉴가 보인다.
- [ ] 6개 메인 메뉴 헤더에 §2.3에 정의된 Lucide 아이콘이 표시된다.
- [ ] 사이드바 접힘 상태에서도 아이콘으로 메뉴를 구분할 수 있다 (툴팁 포함).
- [ ] 사용자가 하위 메뉴를 숨기면 사이드바에서 즉시 사라진다.
- [ ] 사용자가 드래그로 그룹 순서·항목 순서를 변경할 수 있다.
- [ ] 설정은 새로고침 후에도 유지된다.
- [ ] "기본값으로 초기화" 시 초기 6×5 구성으로 돌아간다.
- [ ] 숨긴 메뉴 URL 직접 접근 시 페이지는 열리고, 사이드바에는 미표시된다.
- [ ] 키보드만으로 메뉴 탐색·순서 변경이 가능하다 (WCAG 2.1 AA 목표).
- [ ] 커스터마이징은 사이드바 「메뉴 편집」→ 드로어로만 가능하다 (별도 설정 페이지 없음).
- [ ] UI는 다크 모드 팔레트만 적용되며, 테마 전환 UI가 없다.
- [ ] `src/` 소스는 TypeScript(`.tsx`/`.ts`)만 사용한다.

---

## 14. v2 로드맵 — Phase A

> **범위**: 검색 + 레이아웃 프리셋 + JSON export/import (예상 1~2일)  
> **전제**: v1 구현 완료 상태 — 드로어 단일 편집, `UserMenuPreferences` v1, `custom-sidebar:menu-preferences` 키  
> **비범위**: Phase B 이후(접힌 사이드바 글로벌 검색, 서버 동기화, 그룹 간 이동 등)는 [§14.8](#148-phase-a-비범위-out-of-scope) 참고

### 14.1 개요

Phase A는 **커스터마이징 드로어** 안에서 30개 메뉴를 더 빠르게 찾고, 역할별 레이아웃을 한 번에 적용하고, 설정을 파일로 백업·복원하는 기능을 추가한다. 사이드바 본체(네비게이션) 동작은 v1과 동일하며, 영속화는 여전히 `localStorage`만 사용한다.

```mermaid
flowchart TB
  subgraph drawer [SidebarCustomizeDrawer v2]
    S[메뉴 검색 A1]
  P[프리셋 선택 A2]
    E[보내기/가져오기 A3]
    L[기존 DnD·표시/숨김·저장]
  end
  S --> L
  P -->|확인 후 draft 덮어쓰기| L
  E -->|import replace 확인| L
  L -->|저장| LS[(localStorage)]
  E -->|export| FILE[menu-preferences.json]
```

| 기능 | ID | 한 줄 요약 |
| ---- | -- | ---------- |
| 메뉴 검색 | A1 | 드로어 내 30개 항목 클라이언트 필터 + 키보드 탐색 |
| 레이아웃 프리셋 | A2 | AI 주식 테마 4종 스냅샷을 확인 후 draft에 적용 |
| JSON export/import | A3 | `UserMenuPreferences` 백업·복원 (replace + 검증) |

---

### 14.2 A1 — 메뉴 검색 (Search)

#### 14.2.1 배치 결정: **드로어 전용**

| 위치 | 채택 | 근거 |
| ---- | ---- | ---- |
| **커스터마이징 드로어** | ✅ | 30개 항목·6개 아코디언에서 표시/숨김·순서 편집 시 검색 수요가 가장 큼. 입력 필드·결과 목록·키보드 탐색을 넣을 공간이 충분함 ([§3.3](#33-커스터마이징-ux-흐름)) |
| **접힌 사이드바 (64px)** | ❌ | 아이콘만 표시되는 네비게이션 영역. 검색 UI·라벨 미리보기 불가, 편집 기능과도 무관 |
| **펼친 사이드바 (240px)** | ❌ (Phase A) | v1 네비게이션 전용 유지. 글로벌 메뉴 점프 검색은 항목 수 대비 우선순위 낮음 — Phase B+ 검토 |

#### 14.2.2 UX

| 요소 | 스펙 |
| ---- | ---- |
| 진입 | 드로어 헤더 바로 아래 **고정 검색 입력** (`placeholder="메뉴 검색…"`) |
| 필터 대상 | **표시 중**·**숨김** 리스트 모두 — 검색어가 있으면 탭/아코디언 구분을 유지하되 **매칭 행만** 렌더 |
| 매칭 없음 | `"검색 결과 없음"` + 검색어 초기화 링크 |
| 검색 중 DnD | 검색어 **비어 있을 때만** 드래그 핸들 활성. 검색 중에는 순서 변경 불가(혼란 방지) — 토글/표시 변경은 허용 |
| 하이라이트 | 매칭 부분은 `<mark>` 또는 `text-primary`로 강조 (대소문자 무시) |
| 초기화 | 입력 `×` 버튼, `Escape`(포커스가 입력에 있을 때), 드로어 닫을 때 검색어 리셋 |

**키보드 탐색**

| 키 | 동작 |
| -- | ---- |
| `Tab` | 검색 입력 → 결과 목록 → 기존 드로어 포커스 순서 |
| `↓` / `↑` | 검색 입력에 포커스 시 첫/마지막 매칭 행으로 이동; 목록 내 행 간 이동 |
| `Enter` | 포커스된 행의 **표시/숨김 토글** (편집 맥락에 맞는 1차 액션) |
| `Escape` | 검색어 비우기 → 포커스 유지 |

#### 14.2.3 데이터·필터 로직

클라이언트 전용. 서버 요청 없음.

```ts
// lib/menu/search.ts
interface MenuSearchableFields {
  itemLabel: string;
  itemPath: string;
  itemDescription?: string;
  groupLabel: string;
}

function filterMenuItemsForSearch(
  catalog: MenuCatalog,
  draft: UserMenuPreferences,
  query: string
): MenuItemId[]; // 매칭 id 목록 (draft 순서 유지)
```

| 필드 | 가중치 / 비고 |
| ---- | ------------- |
| `item.label` | 1순위 |
| `item.path` | 2순위 (`/trading` 등 경로 검색) |
| `group.label` | 3순위 (`트레이딩` → 해당 그룹 항목 매칭) |
| `item.description` | 4순위 (카탈로그에 있을 때만) |

- 정규화: `query.trim()`, 연속 공백 축소, **대소문자 무시** (한글은 그대로 `includes`)
- 빈 쿼리: 필터 미적용, v1과 동일 전체 목록

#### 14.2.4 엣지 케이스·접근성

| 케이스 | 처리 |
| ------ | ---- |
| 1글자 검색 | 허용 (한글 1자도 매칭) |
| 특수문자만 입력 | 매칭 없음 UI |
| 모든 항목 숨김 상태에서 검색 | 숨김 섹션 매칭 행 표시, 토글로 다시 표시 가능 |
| 스크린 리더 | `role="search"`, 입력 `aria-label="메뉴 검색"`, 결과 영역 `aria-live="polite"` (매칭 수 변경 시 `"N개 결과"`) |
| 포커스 트랩 | 기존 드로어 트랩 유지; 검색은 트랩 **내부** 첫 포커스 가능 요소 |

---

### 14.3 A2 — 레이아웃 프리셋 (Presets)

#### 14.3.1 개념

**프리셋** = 카탈로그 기준으로 정의된 `UserMenuPreferences` 호환 **스냅샷** (`groupOrder`, `itemOrderByGroup`, `hiddenItemIds`). 코드 상수로 배포하며 서버·사용자 정의 프리셋 저장은 Phase A에서 하지 않는다.

```ts
interface MenuPreset {
  id: string; // e.g. 'preset-trader'
  name: string; // UI 표시명
  description: string; // 드로어 서브텍스트
  preferences: Omit<UserMenuPreferences, "updatedAt">; // version: 1 고정
}
```

#### 14.3.2 AI 주식 테마 프리셋 4종

| ID | 표시명 | 설명 | 그룹 순서 (앞 → 뒤) |
| -- | ------ | ---- | ------------------- |
| `preset-default` | 기본 | v1 초기값과 동일 — 전체 30개 표시, 카탈로그 기본 순서 | dashboard → market → ai → trading → portfolio → settings |
| `preset-trader` | 트레이더용 | 실시간 시세·주문·관심종목 중심, AI·설정 부가 메뉴 축소 | trading → dashboard → market → portfolio → ai → settings |
| `preset-ai-analyst` | AI 분석용 | AI 도구·시장 분석·리포트 중심, 주문·모의투자 축소 | ai → market → dashboard → portfolio → trading → settings |
| `preset-minimal` | 최소 | 핵심 8개만 표시, 나머지 숨김 | dashboard → trading → portfolio → settings |

**`preset-trader` — 숨김 (`hiddenItemIds`)**

`ai-report`, `ai-assistant`, `market-news`, `portfolio-tax`, `portfolio-dividend`, `portfolio-rebalance`, `settings-theme`, `settings-api`, `trading-paper`, `dashboard-indices`

**`preset-ai-analyst` — 숨김**

`trading-order`, `trading-history`, `trading-paper`, `portfolio-tax`, `settings-api`, `settings-theme`, `dashboard-alerts`, `market-domestic`

**`preset-minimal` — 표시만 유지 (8개)**

| 항목 ID | 라벨 |
| ------- | ---- |
| `dashboard-overview` | 종합 현황 |
| `dashboard-realtime` | 실시간 시세 |
| `trading-watchlist` | 관심 종목 |
| `trading-order` | 주문하기 |
| `portfolio-holdings` | 보유 종목 |
| `ai-recommend` | AI 종목 추천 |
| `market-technical` | 기술적 분석 |
| `settings-account` | 계정 설정 |

→ 위 8개 외 **22개**는 `hiddenItemIds`에 포함. `itemOrderByGroup`은 각 그룹에서 표시 항목을 카탈로그 기본 순서 앞쪽에 두고, 숨김 항목은 기본 순서 유지(복원 시 일관성).

**`preset-default`**: `createDefaultPreferences(catalog)`와 동일 스냅샷 — `hiddenItemIds: []`.

#### 14.3.3 UX

| 동작 | 스펙 |
| ---- | ---- |
| UI 위치 | 드로어 상단 툴바 — 검색(A1) 아래 **「레이아웃」** 드롭다운 또는 가로 칩 4개 |
| 선택 시 | **즉시 적용하지 않음** — 확인 모달: `"「{프리셋명}」 레이아웃을 적용할까요? 현재 편집 중인 변경 사항이 덮어씌워집니다."` |
| 확인 | `draft`를 프리셋 `preferences`로 **replace** + `updatedAt`은 저장 시점까지 draft에 반영하지 않음(기존 draft 패턴) |
| 취소 | 모달 닫기, draft 유지 |
| 미리보기 | 확인 전 드로어에 프리셋 **설명**만 표시; 적용 후에는 기존처럼 `resolve(draft)` 실시간 미리보기 |

**「기본값으로 초기화」와의 관계**

| 항목 | 기본값 초기화 | 프리셋 |
| ---- | ------------- | ------ |
| 데이터 | `createDefaultPreferences(catalog)` | `preset-default`와 **동일** |
| UX | 하단 버튼, 확인 없이 즉시 draft 리셋 (v1 유지) | 「기본」 프리셋 = 동일 결과이나 **확인 모달** 경유 |
| 권장 | v2에서도 하단 **「기본값으로 초기화」** 유지 (빠른 복구) | 역할별 레이아웃은 프리셋 칩/드롭다운 사용 |

> 구현 시 `preset-default` 적용 로직과 `resetToDefault()`는 동일한 `createDefaultPreferences`를 호출하도록 **단일 소스** 유지.

#### 14.3.4 비목표 (A2)

- 사용자 정의 프리셋 저장
- 프리셋 서버 배포·동기화
- 프리셋 JSON에 아이콘·라벨 포함 (preferences 스냅샷만)

---

### 14.4 A3 — JSON export / import

#### 14.4.1 Export

| 방식 | 스펙 |
| ---- | ---- |
| **파일 다운로드** | 버튼 「JSON보내기」→ `menu-preferences.json` (`Content-Disposition` 또는 `<a download>`) |
| **클립보드** | 버튼 「클립보드에 복사」→ `JSON.stringify(preferences, null, 2)` |
| 대상 데이터 | **저장된** `preferences` (draft 아님). 드로어에 미저장 변경이 있으면 토스트: `"저장 후보내기를 권장합니다"` —보내기는 계속 가능(마지막 저장본) |
| 파일 메타 | 루트에 선택적 `_exportMeta` **넣지 않음** — 순수 `UserMenuPreferences`만 (import 파싱 단순화) |

#### 14.4.2 Import

| 단계 | 스펙 |
| ---- | ---- |
| 진입 | 드로어 하단 또는 「데이터」섹션 — 「JSON 가져오기」 |
| 입력 | `<input type="file" accept="application/json,.json">` |
| 파싱 | `JSON.parse` → 스키마 검증 → 카탈로그 id 검증 |
| 적용 전략 | **Replace (전체 교체)** 권장 — 확인 모달 후 `draft` 및 `preferences` 모두 교체, `save()`로 localStorage 반영 |
| Merge | Phase A **미지원** (부분 병합·충돌 UI 복잡도 회피) |

**검증 규칙** (`lib/menu/importPreferences.ts`)

| 검사 | 실패 시 |
| ---- | ------- |
| 파일 크기 ≤ **32KB** | `"파일이 너무 큽니다"` |
| 최상위가 plain object | `"올바른 JSON 형식이 아닙니다"` |
| `version === 1` | `"지원하지 않는 버전입니다"` (향후 v2 스키마는 마이그레이션 함수에서 처리) |
| `groupOrder` 배열, 모든 id ∈ 카탈로그 그룹 | 오류 목록 표시 |
| `itemOrderByGroup` 각 그룹 키·항목 id 유효 | unknown id는 **제거** + 경고 `"알 수 없는 메뉴 N개 무시됨"` |
| `hiddenItemIds` 항목 id 유효 | unknown id 제거 + 경고 |
| 최소 1개 visible 항목 | 실패 — `"최소 1개 메뉴는 표시되어야 합니다"` |
| `updatedAt` | 없으면 import 시점 ISO 문자열로 설정 |

```ts
type ImportPreferencesResult =
  | { ok: true; preferences: UserMenuPreferences; warnings: string[] }
  | { ok: false; errors: string[] };
```

#### 14.4.3 보안

| 위험 | 대응 |
| ---- | ---- |
| 임의 코드 실행 | `JSON.parse`만 사용 — **`eval`·`Function`·동적 import 금지** |
| 프로토타입 오염 | `structuredClone` 또는 known-key만 복사하는 **화이트리스트 파서** |
| XSS (파일명) | 다운로드 파일명 고정 `menu-preferences.json`, 사용자 파일명은 UI에 이스케이프만 |
| DoS (대용량) | 32KB 상한, 배열 길이 상한 (그룹 ≤10, 항목 ≤50) |

#### 14.4.4 localStorage

| 항목 | Phase A 결정 |
| ---- | ------------ |
| 키 | `custom-sidebar:menu-preferences` **변경 없음** |
| 마이그레이션 | import/export 모두 `version: 1` — [§4.4](#44-localstorage-키) 마이그레이션 정책 유지 |
| Export 후 import | 동일 브라우저·다른 브라우저 간 설정 이전 가능 |

---

### 14.5 데이터 모델 변경 (Phase A)

`UserMenuPreferences` **스키마 변경 없음** (`version: 1` 유지). 신규 타입만 추가.

```ts
// lib/menu/types.ts (추가)

interface MenuPreset {
  id: string;
  name: string;
  description: string;
  preferences: Omit<UserMenuPreferences, "updatedAt">;
}

type ImportPreferencesResult =
  | { ok: true; preferences: UserMenuPreferences; warnings: string[] }
  | { ok: false; errors: string[] };

interface MenuSearchState {
  query: string;
  matchedItemIds: MenuItemId[] | null; // null = 필터 미적용
}
```

| 타입 | 용도 |
| ---- | ---- |
| `MenuPreset` | `lib/menu/presets.ts` 상수 |
| `ImportPreferencesResult` | import 검증 반환 |
| `MenuSearchState` | 드로어 로컬 state (Context에 넣지 않음) |

---

### 14.6 신규 파일·컴포넌트

```
src/
├── lib/menu/
│   ├── search.ts                 # filterMenuItemsForSearch
│   ├── search.test.ts
│   ├── presets.ts                # MENU_PRESETS 4종
│   ├── presets.test.ts           # 스냅샷·최소 1 visible 검증
│   ├── importPreferences.ts      # 검증·sanitize
│   ├── importPreferences.test.ts
│   └── exportPreferences.ts      # download + clipboard 헬퍼
└── features/sidebar/components/
    ├── MenuSearchInput.tsx       # A1 검색 입력 + 결과 라이브
    ├── PresetPicker.tsx          # A2 칩/드롭다운 + 확인 모달
    ├── PreferencesDataPanel.tsx  # A3 export/import 버튼 묶음
    └── ConfirmDialog.tsx         # 프리셋·import 공용 확인 (없으면 신규)
```

`SidebarCustomizeDrawer.tsx`는 위 컴포넌트를 조합만 하고, 필터·검증 로직은 `lib/menu/`에 둔다 ([§5.1](#51-레이어-구조) 원칙 유지).

---

### 14.7 API / Context 확장

[§9](#9-api-훅--컨텍스트-계약) `MenuPreferencesActions`에 추가:

```ts
interface MenuPreferencesActions {
  // ... v1 actions
  applyPreset: (presetId: string) => void; // 확인 모달 후 draft replace
  importPreferences: (file: File) => Promise<ImportPreferencesResult>;
  exportPreferencesToFile: () => void;
  exportPreferencesToClipboard: () => Promise<void>;
}
```

| 액션 | 동작 |
| ---- | ---- |
| `applyPreset` | `presets.ts`에서 id 조회 → 확인 UI는 컴포넌트 → `draft = clone(preset.preferences)` + `updatedAt` 미설정 |
| `importPreferences` | 검증 → 성공 시 확인 모달 → `draft`+`preferences` replace → `save()` |
| `exportPreferencesToFile` | 현재 `preferences` 다운로드 |
| `exportPreferencesToClipboard` | `navigator.clipboard.writeText`; 실패 시 토스트 |

검색 state는 **드로어 로컬** (`useState`) — Context 오염 방지.

---

### 14.8 Phase A 비범위 (Out of Scope)

다음은 Phase A에 **포함하지 않는다** (향후 Phase B+).

| 항목 | 사유 |
| ---- | ---- |
| 펼친/접힌 사이드바 글로벌 네비 검색 (⌘K) | A1은 드로어 전용으로 범위 한정 |
| 사용자 정의 프리셋 CRUD | localStorage·UI 복잡도 |
| Import merge / 부분 적용 | Replace + 확인으로 단순화 |
| 서버 동기화·계정별 설정 | v1 비목표 유지 |
| 프리셋·설정 클라우드 공유 URL | 보안·인프라 없음 |
| `UserMenuPreferences` v2 스키마 | Phase A는 v1 유지 |
| 그룹 간 항목 이동 | [§3.2](#32-사용자가-할-수-없는-것-의도적-제한) |
| 라이트 모드·테마 전환 | v1 비목표 유지 |
| 다국어 검색 (로케일별 동의어) | i18n 비목표 |
| 설정 페이지 (`/settings/sidebar`) | 드로어 단일 유지 |

---

### 14.9 Phase A 성공 기준 (Acceptance Criteria)

- [ ] 드로어에서 검색어로 30개 메뉴를 라벨·경로·그룹명 기준 필터할 수 있다.
- [ ] 검색 중 표시/숨김 토글은 가능하고, 검색어가 있을 때 DnD는 비활성화된다.
- [ ] 검색 입력·결과에 키보드(`↑`/`↓`/`Enter`/`Escape`)로 조작할 수 있다.
- [ ] 4종 프리셋(기본·트레이더용·AI 분석용·최소)을 선택하면 확인 후 draft에 반영된다.
- [ ] 「기본」 프리셋과 「기본값으로 초기화」는 동일한 카탈로그 초기 상태를 만든다.
- [ ] JSON보내기로 `menu-preferences.json` 다운로드 및 클립보드 복사가 가능하다.
- [ ] JSON 가져오기 시 스키마·버전·unknown id를 검증하고, 확인 후 설정이 **전체 교체**된다.
- [ ] import 후에도 최소 1개 메뉴가 표시 상태를 유지한다.
- [ ] 악의적 대용량·잘못된 JSON이 코드 실행 없이 거부된다.
- [ ] `custom-sidebar:menu-preferences` 키와 `version: 1` 스키마가 유지된다.
- [ ] v1 기능(드래그 정렬·저장·취소·localStorage 영속화)이 회귀하지 않는다.

---

### 14.10 Phase A 구현 단계

| 단계 | 작업 | 산출물 |
| ---- | ---- | ------ |
| A-1 | `search.ts` + 단위 테스트 | 필터 함수 |
| A-2 | `MenuSearchInput` + 드로어 통합 | A1 UX, DnD 조건부 비활성 |
| A-3 | `presets.ts` 4종 + 테스트 | `MenuPreset` 스냅샷 |
| A-4 | `PresetPicker` + 확인 모달 | A2 UX |
| A-5 | `exportPreferences.ts` | 다운로드·클립보드 |
| A-6 | `importPreferences.ts` + 테스트 | 검증·sanitize |
| A-7 | `PreferencesDataPanel` + Context 액션 | A3 UX |
| A-8 | 접근성·회귀 QA | §14.9 체크리스트 |

---

_문서 버전: 1.3 · 작성일: 2026-06-29 · 변경: v2 Phase A(검색·프리셋·JSON export/import) 상세 설계 추가 · §1.2 v2 범위 교차 참조_
