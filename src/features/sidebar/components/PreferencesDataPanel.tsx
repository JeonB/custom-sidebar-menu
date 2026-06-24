import { useRef, useState } from 'react'
import type { UserMenuPreferences } from '../../../lib/menu/types'
import { useMenuPreferences } from '../hooks/useMenuPreferences'
import { ConfirmDialog } from './ConfirmDialog'

export function PreferencesDataPanel() {
  const { actions } = useMenuPreferences()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [importWarnings, setImportWarnings] = useState<string[]>([])
  const [pendingImport, setPendingImport] = useState<UserMenuPreferences | null>(
    null,
  )

  const handleExportFile = () => {
    actions.exportPreferencesToFile()
  }

  const handleExportClipboard = async () => {
    await actions.exportPreferencesToClipboard()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }

    setImportErrors([])
    setImportWarnings([])

    const result = await actions.importPreferences(file)
    if (!result.ok) {
      setImportErrors(result.errors)
      return
    }

    setImportWarnings(result.warnings)
    setPendingImport(result.preferences)
  }

  return (
    <section className="space-y-3 border-t border-border pt-4">
      <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
        데이터
      </h3>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleExportFile}
          className="rounded-md border border-border px-3 py-2 text-sm hover:bg-background"
        >
          JSON보내기
        </button>
        <button
          type="button"
          onClick={() => {
            void handleExportClipboard()
          }}
          className="rounded-md border border-border px-3 py-2 text-sm hover:bg-background"
        >
          클립보드에 복사
        </button>
        <button
          type="button"
          onClick={() => {
            fileInputRef.current?.click()
          }}
          className="rounded-md border border-border px-3 py-2 text-sm hover:bg-background"
        >
          JSON 가져오기
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(event) => {
            void handleFileChange(event)
          }}
        />
      </div>

      {importErrors.length > 0 && (
        <div role="alert" className="rounded-md bg-fall/10 px-3 py-2 text-sm text-fall">
          <ul className="list-disc pl-4">
            {importErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={pendingImport !== null}
        title="설정 가져오기"
        description="가져온 설정으로 현재 메뉴 구성을 전체 교체합니다. 계속할까요?"
        confirmLabel="가져오기"
        onCancel={() => {
          setPendingImport(null)
          setImportWarnings([])
        }}
        onConfirm={() => {
          if (pendingImport) {
            actions.confirmImportPreferences(pendingImport)
          }
          setPendingImport(null)
          setImportWarnings([])
        }}
      >
        {importWarnings.length > 0 && (
          <ul className="mt-3 list-disc pl-4 text-sm text-muted">
            {importWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        )}
      </ConfirmDialog>
    </section>
  )
}
