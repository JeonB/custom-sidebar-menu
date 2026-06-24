import { useState } from 'react'
import { cn } from '../../../lib/cn'
import { MENU_PRESETS } from '../../../lib/menu/presets'
import { useMenuPreferences } from '../hooks/useMenuPreferences'
import { ConfirmDialog } from './ConfirmDialog'

export function PresetPicker() {
  const { actions } = useMenuPreferences()
  const [pendingPresetId, setPendingPresetId] = useState<string | null>(null)

  const pendingPreset = MENU_PRESETS.find((preset) => preset.id === pendingPresetId)

  return (
    <section className="space-y-2">
      <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
        레이아웃
      </h3>
      <div className="flex flex-wrap gap-2">
        {MENU_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              setPendingPresetId(preset.id)
            }}
            className={cn(
              'rounded-full border border-border px-3 py-1.5 text-xs hover:bg-background',
              pendingPresetId === preset.id && 'border-primary text-primary',
            )}
            aria-describedby={`preset-desc-${preset.id}`}
          >
            {preset.name}
          </button>
        ))}
      </div>
      {MENU_PRESETS.map((preset) => (
        <p
          key={`desc-${preset.id}`}
          id={`preset-desc-${preset.id}`}
          className={cn(
            'px-1 text-xs text-muted',
            pendingPresetId !== preset.id && 'sr-only',
          )}
        >
          {preset.description}
        </p>
      ))}

      <ConfirmDialog
        open={pendingPresetId !== null}
        title="레이아웃 적용"
        description={
          pendingPreset
            ? `「${pendingPreset.name}」 레이아웃을 적용할까요? 현재 편집 중인 변경 사항이 덮어씌워집니다.`
            : ''
        }
        onCancel={() => {
          setPendingPresetId(null)
        }}
        onConfirm={() => {
          if (pendingPresetId) {
            actions.applyPreset(pendingPresetId)
          }
          setPendingPresetId(null)
        }}
      />
    </section>
  )
}
