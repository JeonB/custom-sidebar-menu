# 테스트 문서

> **프로젝트**: `custom-sidebar`  
> **테스트 러너**: [Vitest](https://vitest.dev/) 4.x  
> **컴포넌트 테스트**: [@testing-library/react](https://testing-library.com/react) + `happy-dom`

---

## 1. 목적

커스텀 사이드바의 **핵심 비즈니스 로직**과 **사용자 시나리오**가 설계서(`plan.md`) 및 성공 기준(§13)을 만족하는지 자동으로 검증한다.

| 구분 | 검증 대상 |
| ---- | --------- |
| 단위 테스트 | 순수 함수·리듀서·카탈로그·저장소 |
| 통합 테스트 | Provider + Router + Sidebar + 드로어 UI 흐름 |

---

## 2. 실행 방법

```bash
# 전체 테스트 1회 실행
pnpm test

# watch 모드 (개발 중)
pnpm exec vitest

# 타입 검사 + 테스트
pnpm check-types && pnpm test
```

CI 또는 PR 전에는 `pnpm lint && pnpm check-types && pnpm test`를 권장한다.

---

## 3. 테스트 구조

```
src/
├── lib/menu/
│   ├── catalog.test.ts       # 카탈로그 무결성 (6×5, 30개)
│   ├── iconMap.test.ts       # Lucide 아이콘 매핑
│   ├── resolve.test.ts       # preferences → sidebar 병합
│   └── storage.test.ts       # localStorage 로드/저장
├── features/sidebar/context/
│   └── menuPreferencesReducer.test.ts  # 커스터마이징 상태 리듀서
└── test/
    ├── setup.ts              # jest-dom matcher 등록
    ├── test-utils.tsx        # Provider + MemoryRouter 래퍼
    └── integration/
        └── customSidebar.integration.test.tsx
```

### 3.1 단위 테스트 (Unit)

| 파일 | 대상 | 주요 시나리오 |
| ---- | ---- | ------------- |
| `catalog.test.ts` | `MENU_CATALOG` | 6그룹×5항목, ID·경로 유일성, 그룹 소속 일치 |
| `iconMap.test.ts` | `resolveMenuIcon` | 그룹 아이콘 존재, unknown → `LayoutGrid` fallback |
| `resolve.test.ts` | `resolveSidebarPreferences` | 기본 30개, 숨김, 그룹 제외, 순서 반영 |
| `resolve.test.ts` | `countVisibleItems`, `clonePreferences`, `reorderArray` | 보조 유틸 |
| `storage.test.ts` | `loadMenuPreferences`, `saveMenuPreferences` | 빈 저장소, JSON 오류, 버전 불일치, quota 오류 |
| `menuPreferencesReducer.test.ts` | `menuPreferencesReducer` | 드로어 열기/취소, 그룹 재정렬, 마지막 1개 숨김 차단, 초기화 |

**원칙**: React·DOM·Router에 의존하지 않는 로직은 단위 테스트로 분리한다.

### 3.2 통합 테스트 (Integration)

| 파일 | 대상 | 주요 시나리오 |
| ---- | ---- | ------------- |
| `customSidebar.integration.test.tsx` | `AppLayout` + `Sidebar` + 드로어 | 기본 30개 링크 렌더, 메뉴 클릭 → 플레이스홀더, 숨김 후 저장, 취소 시 draft 폐기, 기본값 복원, 숨긴 URL 직접 접근 |

**원칙**: `renderWithProviders`로 `MenuPreferencesProvider` + `MemoryRouter`를 감싸 실제 사용자 흐름을 검증한다. `localStorage`는 테스트마다 `clear()`한다.

---

## 4. plan.md 성공 기준 매핑

| 성공 기준 (§13) | 테스트 위치 |
| --------------- | ----------- |
| 6개 메인 메뉴, 30개 하위 메뉴 표시 | `catalog.test.ts`, integration `renders 6 group headers...` |
| Lucide 아이콘 매핑 | `iconMap.test.ts`, `catalog.test.ts` |
| 하위 메뉴 숨김 | `resolve.test.ts`, integration `hides a menu item...` |
| 드래그 순서 변경 | `resolve.test.ts`, `menuPreferencesReducer.test.ts` (리듀서) |
| 새로고침 후 유지 | `storage.test.ts`, integration `hides a menu item...` (localStorage) |
| 기본값 초기화 | `menuPreferencesReducer.test.ts`, integration `restores default...` |
| 숨긴 URL 직접 접근 | integration `keeps hidden menu routes...` |
| 드로어 단일 진입 | integration `메뉴 편집` 버튼·dialog 검증 |
| 다크 모드만 | 수동 QA (자동 스냅샷 미적용) |
| TypeScript only | `pnpm check-types` (별도 스크립트) |

---

## 5. 작성 가이드

### 5.1 단위 테스트 추가 시

- 파일명: `*.test.ts`, 테스트 대상과 동일 디렉터리
- `describe` / `it`으로 시나리오를 한국어 또는 영어로 명확히 기술
- 외부 의존(`localStorage`, `console`)은 `vi.spyOn`으로 격리
- discriminated union 리듀서는 `default`에 `never` 체크 유지

### 5.2 통합 테스트 추가 시

- `src/test/integration/`에 `*.integration.test.tsx` 배치
- `renderWithProviders` 사용, `userEvent.setup()`으로 상호작용
- 접근성 쿼리 우선: `getByRole`, `getByLabelText`
- 테스트 후 `localStorage.clear()`로 격리

### 5.3 추가하지 않는 것 (v1)

- E2E (Playwright/Cypress) — 범위 외
- 시각 회귀(스크린샷) — 다크 팔레트는 수동 확인
- `@dnd-kit` 드래그 자체 — 리듀서·resolve로 순서 로직 검증

---

## 6. 알려진 제한

- **드래그 앤 드롭 UI**는 통합 테스트에서 포인터 이벤트 시뮬레이션이 불안정하여, 순서 변경은 리듀서·`reorderArray` 단위 테스트로 검증한다.
- **Provider 초기 상태**는 모듈 로드 시 `loadMenuPreferences()`를 호출하므로, 통합 테스트는 `beforeEach`에서 `localStorage`를 비우거나 시드한다.
- **모바일 오버레이**는 뷰포트 미디어 쿼리 의존으로 별도 테스트 없음.

---

_문서 버전: 1.0 · 작성일: 2026-06-15_
