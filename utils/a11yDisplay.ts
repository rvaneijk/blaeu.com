import type { ContrastLevel, LineHeightLevel, TextAlign } from '~/types/accessibility'

export interface DisplaySettings {
  contrastLevel: ContrastLevel
  lineHeightLevel: LineHeightLevel
  textAlign: TextAlign
  grayscale: boolean
  hideImages: boolean
}

export const defaultDisplaySettings: DisplaySettings = {
  contrastLevel: 0,
  lineHeightLevel: 0,
  textAlign: 'default',
  grayscale: false,
  hideImages: false,
}

export const displayClasses = [
  'high-contrast-mode',
  'contrast-low',
  'contrast-1',
  'contrast-2',
  'contrast-3',
  'line-height-tight',
  'line-height-1',
  'line-height-2',
  'line-height-3',
  'text-align-right',
  'grayscale-mode',
  'hide-images',
]

const level = (value: unknown, max: number): number =>
  typeof value === 'number' && Number.isInteger(value) && value >= -1 && value <= max ? value : 0

export const readDisplaySettings = (saved: Record<string, unknown>): DisplaySettings => ({
  contrastLevel: (saved.contrastLevel === undefined && saved.highContrast === true
    ? 2
    : level(saved.contrastLevel, 3)) as ContrastLevel,
  lineHeightLevel: level(saved.lineHeightLevel, 3) as LineHeightLevel,
  textAlign: saved.textAlign === 'right' ? 'right' : 'default',
  grayscale: saved.grayscale === true,
  hideImages: saved.hideImages === true,
})

export const applyDisplaySettings = (s: DisplaySettings): void => {
  const html = document.documentElement
  html.classList.remove(...displayClasses)
  if (s.contrastLevel > 0) html.classList.add('high-contrast-mode', `contrast-${s.contrastLevel}`)
  if (s.contrastLevel < 0) html.classList.add('contrast-low')
  if (s.lineHeightLevel > 0) html.classList.add(`line-height-${s.lineHeightLevel}`)
  if (s.lineHeightLevel < 0) html.classList.add('line-height-tight')
  if (s.textAlign === 'right') html.classList.add('text-align-right')
  if (s.grayscale) html.classList.add('grayscale-mode')
  if (s.hideImages) html.classList.add('hide-images')
}
