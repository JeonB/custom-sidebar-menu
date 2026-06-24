import { Search, X } from 'lucide-react'
import { useId } from 'react'
import { cn } from '../../../lib/cn'

interface MenuSearchInputProps {
  query: string
  resultCount: number | null
  onQueryChange: (query: string) => void
  onClear: () => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void
  inputRef?: React.RefObject<HTMLInputElement | null>
}

export function MenuSearchInput({
  query,
  resultCount,
  onQueryChange,
  onClear,
  onKeyDown,
  inputRef,
}: MenuSearchInputProps) {
  const resultsId = useId()

  return (
    <div role="search" className="space-y-1">
      <div className="relative">
        <Search
          size={16}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          ref={inputRef}
          type="search"
          name="menu-search"
          value={query}
          onChange={(event) => {
            onQueryChange(event.target.value)
          }}
          onKeyDown={onKeyDown}
          placeholder="메뉴 검색…"
          aria-label="메뉴 검색"
          aria-controls={resultsId}
          className={cn(
            'w-full rounded-md border border-border bg-background py-2 pl-9 pr-9 text-sm',
            'placeholder:text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary',
          )}
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:bg-surface hover:text-foreground"
            aria-label="검색어 지우기"
          >
            <X size={14} aria-hidden />
          </button>
        )}
      </div>
      <p
        id={resultsId}
        aria-live="polite"
        className="min-h-5 px-1 text-xs text-muted"
      >
        {resultCount === null ? '' : `${resultCount}개 결과`}
      </p>
    </div>
  )
}
