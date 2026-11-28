/**
 * 读取本机已安装字体。
 *
 * 优先级：
 * 1. Windows WebView2 原生桥 listFonts（DirectWrite/WPF 字体集合，最完整）；
 * 2. 浏览器 Local Font Access API（Electron / 新版浏览器，需要授权）；
 * 3. Canvas 宽度比较探测常用字体（无需权限，覆盖系统常见中英文字体）。
 * 用户仍可在下拉框里直接输入任意已安装字体名称。
 */
import { ref } from 'vue'

export type FontSource = 'native' | 'browser' | 'detected' | 'manual'

export const installedFonts = ref<string[]>([])
export const fontSource = ref<FontSource>('manual')
export const fontsLoading = ref(false)
export const fontsError = ref('')

let loaded = false
let detected: string[] | null = null

/** 常见 Windows / Office / 设计中文字体与系统字体，作为无权限时的探测名单。 */
const FONT_CANDIDATES = [
  'Smiley Sans', 'HarmonyOS Sans SC', 'MiSans', 'Alibaba PuHuiTi', 'Source Han Sans SC', 'Source Han Serif SC',
  'Noto Sans SC', 'Noto Serif SC', 'LXGW WenKai', 'Sarasa Gothic SC', 'Maple Mono', 'JetBrains Mono',
  '微软雅黑', '微软雅黑 Light', 'Microsoft YaHei', 'Microsoft YaHei UI', '微软正黑体', 'Microsoft JhengHei',
  '宋体', 'SimSun', '新宋体', 'NSimSun', '黑体', 'SimHei', '楷体', 'KaiTi', '仿宋', 'FangSong',
  '等线', 'DengXian', '等线 Light', '幼圆', 'YouYuan', '隶书', 'LiSu', '华文细黑', 'STXihei',
  '华文楷体', 'STKaiti', '华文宋体', 'STSong', '华文仿宋', 'STFangsong', '华文中宋', 'STZhongsong',
  '华文彩云', 'STCaiyun', '华文琥珀', 'STHupo', '华文新魏', 'STXinwei', '华文行楷', 'STXingkai',
  '华文隶书', 'STLiti', '方正舒体', 'FZShuTi', '方正姚体', 'FZYaoTi',
  'Arial', 'Arial Black', 'Arial Narrow', 'Bahnschrift', 'Calibri', 'Cambria', 'Cambria Math', 'Candara',
  'Cascadia Code', 'Cascadia Mono', 'Comic Sans MS', 'Consolas', 'Constantia', 'Corbel', 'Courier New',
  'Ebrima', 'Franklin Gothic Medium', 'Gabriola', 'Georgia', 'Impact', 'Ink Free', 'Lucida Console',
  'Lucida Sans Unicode', 'Malgun Gothic', 'Meiryo', 'Microsoft Sans Serif', 'MingLiU', 'MS Gothic',
  'MV Boli', 'Nirmala UI', 'Palatino Linotype', 'Segoe Print', 'Segoe Script', 'Segoe UI', 'Segoe UI Variable',
  'SimSun-ExtB', 'Sitka', 'Sylfaen', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'Yu Gothic',
  'Yu Gothic UI'
]

function cleanFontList(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const names: string[] = []
  for (const item of input) {
    if (typeof item !== 'string') continue
    const name = item.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim()
    if (!name || name.length > 80) continue
    const key = name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    names.push(name)
  }
  return names.sort((a, b) => a.localeCompare(b, 'zh-Hans-CN', { sensitivity: 'base' }))
}

function detectInstalledFonts(): string[] {
  if (detected) return detected
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return []
  const sample = 'mmmmmmmmmmlli'
  const bases = ['monospace', 'serif', 'sans-serif']
  const baseline: Record<string, number> = {}
  for (const base of bases) {
    context.font = `72px ${base}`
    baseline[base] = context.measureText(sample).width
  }
  detected = FONT_CANDIDATES.filter(name => bases.some(base => {
    const safe = name.replace(/["\\]/g, '')
    context.font = `72px "${safe}", ${base}`
    return Math.abs(context.measureText(sample).width - baseline[base]) > 0.5
  }))
  return detected
}

async function readFromQueryLocalFonts(): Promise<string[]> {
  const query = (window as any).queryLocalFonts
  if (typeof query !== 'function') return []
  try {
    const fonts = await query.call(window)
    if (!Array.isArray(fonts)) return []
    const families = fonts.map((font: any) => typeof font?.family === 'string' ? font.family : '')
    return cleanFontList(families)
  } catch {
    return []
  }
}

/** 读取字体列表；force=true 时忽略缓存重新读取。 */
export async function loadInstalledFonts(force = false): Promise<string[]> {
  if (loaded && !force) return installedFonts.value
  fontsLoading.value = true
  fontsError.value = ''
  try {
    const host = (window as any).nativeHost
    if (host && typeof host.listFonts === 'function') {
      try {
        const names = cleanFontList(await host.listFonts())
        if (names.length) {
          installedFonts.value = names
          fontSource.value = 'native'
          loaded = true
          return names
        }
      } catch (error) {
        fontsError.value = error instanceof Error ? error.message : String(error)
      }
    }
    const browserFonts = cleanFontList(await readFromQueryLocalFonts())
    if (browserFonts.length) {
      installedFonts.value = browserFonts
      fontSource.value = 'browser'
      loaded = true
      return browserFonts
    }
    const guessed = cleanFontList(detectInstalledFonts())
    if (guessed.length) {
      installedFonts.value = guessed
      fontSource.value = 'detected'
      loaded = true
      return guessed
    }
    installedFonts.value = []
    fontSource.value = 'manual'
    loaded = true
    return []
  } finally {
    fontsLoading.value = false
  }
}
