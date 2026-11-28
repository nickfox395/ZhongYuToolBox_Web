/**
 * Windows 版「自定义主题」：字体、背景色、文字色的读取、应用与持久化。
 *
 * 应用方式：
 * - 在 <html> 上设置 --zytb-* 变量并加上 custom-theme 类；
 * - windows.css 末尾的规则把这些变量映射为界面与 Element Plus 的颜色 / 字体变量；
 * - 变量挂在 <html> 上，因此登录页、弹窗、暗色类等所有界面都能生效。
 */
import { reactive, ref } from 'vue'
import {
  DEFAULT_CJK_FONT,
  DEFAULT_CUSTOM_BACKGROUND,
  DEFAULT_CUSTOM_TEXT,
  DEFAULT_LATIN_FONT,
  buildCustomPalette,
  contrastRatio,
  fontCssStack,
  normalizeHexColor,
  sanitizeFontFamily
} from '@/utils/themePalette'

export const CUSTOM_THEME_STORAGE_KEY = 'aoki-custom-theme-v1'

export interface CustomThemeSettings {
  enabled: boolean
  /** 英文 / Latin 字符优先使用的字体 */
  latinFont: string
  /** 中文 / CJK 字符优先使用的字体 */
  cjkFont: string
  background: string
  text: string
}

export const DEFAULT_CUSTOM_THEME: Readonly<CustomThemeSettings> = Object.freeze({
  enabled: false,
  latinFont: DEFAULT_LATIN_FONT,
  cjkFont: DEFAULT_CJK_FONT,
  background: DEFAULT_CUSTOM_BACKGROUND,
  text: DEFAULT_CUSTOM_TEXT
})

export const customTheme = reactive<CustomThemeSettings>({ ...DEFAULT_CUSTOM_THEME })
/** 本机是否已有保存过的自定义主题（用于首次开启时从当前外观取色）。 */
export const hasStoredCustomTheme = ref(false)

const CUSTOM_PROPERTIES = [
  '--zytb-canvas',
  '--zytb-surface',
  '--zytb-surface-soft',
  '--zytb-ink',
  '--zytb-muted',
  '--zytb-disabled',
  '--zytb-line',
  '--zytb-line-soft',
  '--zytb-line-strong',
  '--zytb-accent',
  '--zytb-accent-soft',
  '--zytb-primary-light-3',
  '--zytb-primary-light-5',
  '--zytb-primary-light-7',
  '--zytb-primary-light-8',
  '--zytb-primary-dark-2',
  '--zytb-mask',
  '--zytb-font',
  '--zytb-scheme'
] as const

let initialized = false

function syncNativeTitleBar(dark: boolean) {
  try {
    const host = (window as any).nativeHost
    const pending = host?.setThemeDark?.(dark)
    if (pending && typeof pending.catch === 'function') pending.catch(() => {})
  } catch {
    /* 标题栏配色只是装饰，失败不影响网页主题。 */
  }
}

/** 把当前设置写入 DOM。本函数可重复调用，关闭自定义主题时会清理全部变量。 */
export function applyCustomTheme() {
  const root = document.documentElement
  if (!customTheme.enabled) {
    root.classList.remove('custom-theme')
    for (const name of CUSTOM_PROPERTIES) root.style.removeProperty(name)
    // 关闭后让原生标题栏回到浅色/深色模式的状态。
    syncNativeTitleBar(root.classList.contains('dark'))
    return
  }

  const palette = buildCustomPalette(customTheme.background, customTheme.text)
  const values: Record<(typeof CUSTOM_PROPERTIES)[number], string> = {
    '--zytb-canvas': palette.canvas,
    '--zytb-surface': palette.surface,
    '--zytb-surface-soft': palette.surfaceSoft,
    '--zytb-ink': palette.ink,
    '--zytb-muted': palette.muted,
    '--zytb-disabled': palette.disabled,
    '--zytb-line': palette.line,
    '--zytb-line-soft': palette.lineSoft,
    '--zytb-line-strong': palette.lineStrong,
    '--zytb-accent': palette.accent,
    '--zytb-accent-soft': palette.accentSoft,
    '--zytb-primary-light-3': palette.primaryLight3,
    '--zytb-primary-light-5': palette.primaryLight5,
    '--zytb-primary-light-7': palette.primaryLight7,
    '--zytb-primary-light-8': palette.primaryLight8,
    '--zytb-primary-dark-2': palette.primaryDark2,
    '--zytb-mask': palette.mask,
    '--zytb-font': fontCssStack(customTheme.latinFont, customTheme.cjkFont),
    '--zytb-scheme': palette.scheme
  }
  for (const name of CUSTOM_PROPERTIES) root.style.setProperty(name, values[name])
  root.classList.add('custom-theme')
  syncNativeTitleBar(palette.scheme === 'dark')
}

function saveCustomTheme() {
  try {
    localStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify({
      version: 2,
      enabled: customTheme.enabled,
      latinFont: customTheme.latinFont,
      cjkFont: customTheme.cjkFont,
      background: customTheme.background,
      text: customTheme.text
    }))
  } catch {
    /* 隐私模式或存储被禁用时，主题仍在当前会话生效。 */
  }
}

function loadCustomTheme() {
  Object.assign(customTheme, DEFAULT_CUSTOM_THEME)
  hasStoredCustomTheme.value = false
  let raw = ''
  try {
    raw = localStorage.getItem(CUSTOM_THEME_STORAGE_KEY) || ''
  } catch {
    return
  }
  if (!raw) return
  try {
    const saved = JSON.parse(raw)
    if (!saved || typeof saved !== 'object') return
    customTheme.enabled = saved.enabled === true
    // 兼容旧版单字体设置：同一个字体同时作为中英文字体。
    const legacyFont = typeof saved.fontFamily === 'string' ? sanitizeFontFamily(saved.fontFamily) : ''
    customTheme.latinFont = saved.latinFont ? sanitizeFontFamily(saved.latinFont) : (legacyFont || DEFAULT_LATIN_FONT)
    customTheme.cjkFont = saved.cjkFont ? sanitizeFontFamily(saved.cjkFont) : (legacyFont || DEFAULT_CJK_FONT)
    customTheme.background = normalizeHexColor(saved.background) ?? DEFAULT_CUSTOM_BACKGROUND
    customTheme.text = normalizeHexColor(saved.text) ?? DEFAULT_CUSTOM_TEXT
    hasStoredCustomTheme.value = true
  } catch {
    /* 损坏的设置忽略，继续使用内置主题。 */
  }
}

/** 首次开启自定义主题时，用当前正在显示的颜色作为起点，避免突兀跳变。 */
function seedFromCurrentAppearance() {
  try {
    const style = getComputedStyle(document.documentElement)
    const canvas = normalizeHexColor(style.getPropertyValue('--canvas').trim())
    const ink = normalizeHexColor(style.getPropertyValue('--ink').trim())
    if (canvas) customTheme.background = canvas
    if (ink) customTheme.text = ink
  } catch {
    /* 读取失败就用默认配色。 */
  }
}

/** 修改设置并立即应用、保存。只能接受合法颜色；非法值保持原样。 */
export function setCustomTheme(patch: Partial<CustomThemeSettings>) {
  let changed = false
  if (patch.enabled !== undefined && customTheme.enabled !== Boolean(patch.enabled)) {
    customTheme.enabled = Boolean(patch.enabled)
    changed = true
  }
  if (patch.latinFont !== undefined) {
    const next = sanitizeFontFamily(patch.latinFont)
    if (next !== customTheme.latinFont) {
      customTheme.latinFont = next
      changed = true
    }
  }
  if (patch.cjkFont !== undefined) {
    const next = sanitizeFontFamily(patch.cjkFont)
    if (next !== customTheme.cjkFont) {
      customTheme.cjkFont = next
      changed = true
    }
  }
  if (patch.background !== undefined) {
    const next = normalizeHexColor(patch.background)
    if (next && next !== customTheme.background) {
      customTheme.background = next
      changed = true
    }
  }
  if (patch.text !== undefined) {
    const next = normalizeHexColor(patch.text)
    if (next && next !== customTheme.text) {
      customTheme.text = next
      changed = true
    }
  }
  if (!changed) return
  hasStoredCustomTheme.value = true
  applyCustomTheme()
  saveCustomTheme()
}

/** 开启时自动为首次使用者取当前浅色/深色外观的颜色。 */
export function setCustomThemeEnabled(enabled: boolean) {
  if (enabled && !hasStoredCustomTheme.value) seedFromCurrentAppearance()
  setCustomTheme({ enabled })
}

/** 恢复内置主题：清除本机保存的自定义设置。 */
export function resetCustomTheme() {
  Object.assign(customTheme, DEFAULT_CUSTOM_THEME)
  hasStoredCustomTheme.value = false
  applyCustomTheme()
  try {
    localStorage.removeItem(CUSTOM_THEME_STORAGE_KEY)
  } catch {
    /* 忽略存储失败。 */
  }
}

/** 当前背景 / 文字的 WCAG 对比度。 */
export function customThemeContrast(): number {
  return contrastRatio(customTheme.background, customTheme.text)
}

/** 应用启动时调用一次；已初始化时重复调用无副作用。 */
export function initializeCustomTheme() {
  if (initialized) return
  initialized = true
  loadCustomTheme()
  applyCustomTheme()
}

/** 从本机存储重新载入并应用（恢复备份、QA 清理时使用）。 */
export function reloadCustomTheme() {
  loadCustomTheme()
  applyCustomTheme()
}
