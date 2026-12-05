/**
 * 自定义主题的纯函数工具：颜色解析、混色、对比度与字体名清洗。
 * 这里不依赖 DOM，方便在 WebView2 内置 QA 页面里直接断言。
 */

export interface RgbColor {
  r: number
  g: number
  b: number
}

export type CustomThemeScheme = 'light' | 'dark'

export interface CustomPalette {
  /** 用户选择的页面/内容区背景色 */
  canvas: string
  /** 用户选择的正文文字颜色 */
  ink: string
  /** 卡片、侧栏等表面色 */
  surface: string
  /** 输入框、悬停等次级表面色 */
  surfaceSoft: string
  /** 分隔线 */
  line: string
  /** 更浅的分隔线 */
  lineSoft: string
  /** 更明显的分隔线 */
  lineStrong: string
  /** 次要文字 */
  muted: string
  /** 禁用文字 */
  disabled: string
  /** 强调色与浅色底 */
  accent: string
  accentSoft: string
  /** Element Plus 主色衍生色 */
  primaryLight3: string
  primaryLight5: string
  primaryLight7: string
  primaryLight8: string
  primaryDark2: string
  /** 遮罩色（带透明度） */
  mask: string
  scheme: CustomThemeScheme
}

export const DEFAULT_CUSTOM_BACKGROUND = '#f0eee9'
export const DEFAULT_CUSTOM_TEXT = '#29242d'
/** 英文（Latin）与中文（CJK）默认都使用内置得意黑，保持与内置主题一致。 */
export const DEFAULT_LATIN_FONT = 'Smiley Sans'
export const DEFAULT_CJK_FONT = 'Smiley Sans'
/** 兼容旧设置 / 旧测试的单字体默认值。 */
export const DEFAULT_CUSTOM_FONT = DEFAULT_LATIN_FONT
/** 与 Windows 版内置字体栈保持一致的兜底字体 */
export const FONT_FALLBACK_STACK = '"Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif'

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const GENERIC_FAMILIES = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy',
  'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded'
])

/** 接受 #rgb / #rrggbb，返回小写 #rrggbb；非法输入返回 null。 */
export function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!HEX_COLOR.test(raw)) return null
  const hex = raw.slice(1).toLowerCase()
  return '#' + (hex.length === 3 ? hex.split('').map(char => char + char).join('') : hex)
}

/** 归一化后的颜色转 RGB；调用方需先通过 normalizeHexColor。 */
export function hexToRgb(color: string): RgbColor {
  const hex = (normalizeHexColor(color) ?? DEFAULT_CUSTOM_BACKGROUND).slice(1)
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16)
  }
}

function channel(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function toHex({ r, g, b }: RgbColor): string {
  return '#' + [r, g, b].map(value => channel(value).toString(16).padStart(2, '0')).join('')
}

/** 在 sRGB 空间线性混合：weight=0 返回 from，weight=1 返回 to。 */
export function mixColors(from: string, to: string, weight: number): string {
  const ratio = Math.max(0, Math.min(1, Number.isFinite(weight) ? weight : 0))
  const a = hexToRgb(from)
  const b = hexToRgb(to)
  return toHex({
    r: a.r + (b.r - a.r) * ratio,
    g: a.g + (b.g - a.g) * ratio,
    b: a.b + (b.b - a.b) * ratio
  })
}

/** WCAG 相对亮度。 */
export function relativeLuminance(color: string): number {
  const { r, g, b } = hexToRgb(color)
  const linear = [r, g, b].map(value => {
    const channelValue = value / 255
    return channelValue <= 0.03928 ? channelValue / 12.92 : Math.pow((channelValue + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

/** WCAG 对比度，返回 1 ~ 21。 */
export function contrastRatio(foreground: string, background: string): number {
  const one = relativeLuminance(foreground)
  const two = relativeLuminance(background)
  const light = Math.max(one, two)
  const dark = Math.min(one, two)
  return (light + 0.05) / (dark + 0.05)
}

/** 从用户选择的背景/文字色推导整套界面色板，保证各层表面有层次且不发灰。 */
export function buildCustomPalette(background: string, text: string): CustomPalette {
  const canvas = normalizeHexColor(background) ?? DEFAULT_CUSTOM_BACKGROUND
  const ink = normalizeHexColor(text) ?? DEFAULT_CUSTOM_TEXT
  const dark = relativeLuminance(canvas) < 0.45
  const surface = mixColors(canvas, ink, dark ? 0.07 : 0.04)
  const surfaceSoft = mixColors(canvas, ink, 0.11)
  const accent = ink
  const accentSoft = mixColors(canvas, ink, 0.13)
  const rgb = hexToRgb(canvas)
  return {
    canvas,
    ink,
    surface,
    surfaceSoft,
    lineSoft: mixColors(canvas, ink, 0.14),
    line: mixColors(canvas, ink, 0.24),
    lineStrong: mixColors(canvas, ink, 0.34),
    muted: mixColors(ink, canvas, 0.38),
    disabled: mixColors(ink, canvas, 0.56),
    accent,
    accentSoft,
    primaryLight3: mixColors(accent, canvas, 0.34),
    primaryLight5: mixColors(accent, canvas, 0.52),
    primaryLight7: mixColors(accent, canvas, 0.7),
    primaryLight8: mixColors(accent, canvas, 0.8),
    primaryDark2: dark ? mixColors(accent, '#ffffff', 0.2) : mixColors(accent, '#000000', 0.2),
    mask: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.82)`,
    scheme: dark ? 'dark' : 'light'
  }
}

/** 清洗用户在字体选择框里输入的名称；空值回落到内置字体。 */
export function sanitizeFontFamily(value: unknown): string {
  const raw = typeof value === 'string' ? value : ''
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f;{}<>\\"']/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64)
  return cleaned || DEFAULT_CUSTOM_FONT
}

/**
 * 生成可直接写入 --el-font-family 的字体栈。
 * 英文字体在前、中文字体在后：浏览器按字符逐个回退，Latin 字符命中英文
 * 字体，中文字符回退到中文字体；两者相同则只输出一次。
 */
export function fontCssStack(latin: unknown, cjk: unknown = latin): string {
  const latinName = sanitizeFontFamily(latin)
  const cjkName = sanitizeFontFamily(cjk)
  const parts: string[] = []
  const push = (name: string) => {
    const key = name.toLowerCase()
    if (parts.some(part => part.replace(/"/g, '').toLowerCase() === key)) return
    parts.push(GENERIC_FAMILIES.has(key) ? name : `"${name.replace(/"/g, '')}"`)
  }
  push(latinName)
  push(cjkName)
  return `${parts.join(', ')}, ${FONT_FALLBACK_STACK}`
}

/** 供界面展示的对比度等级。 */
export function contrastGrade(ratio: number): 'AAA' | 'AA' | '大字可用' | '对比度偏低' {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return '大字可用'
  return '对比度偏低'
}
