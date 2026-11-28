import {
  DEFAULT_CUSTOM_BACKGROUND,
  DEFAULT_CUSTOM_FONT,
  buildCustomPalette,
  contrastRatio,
  fontCssStack,
  normalizeHexColor,
  sanitizeFontFamily
} from '../src/utils/themePalette'
import {
  CUSTOM_THEME_STORAGE_KEY,
  customTheme,
  initializeCustomTheme,
  reloadCustomTheme,
  resetCustomTheme,
  setCustomTheme,
  setCustomThemeEnabled
} from '../src/composables/useCustomTheme'

type Check = (ok: boolean, message: string) => void

/**
 * 自定义主题回归：纯色板函数、CSS 变量落地、字体落地、持久化与恢复默认。
 * 运行在真实 WebView2 壳里，因此字体列表走原生 listFonts。
 */
export async function customThemeQa(check: Check) {
  check(normalizeHexColor('#ABC') === '#aabbcc', '自定义主题：三位十六进制颜色归一化')
  check(normalizeHexColor(' red ') === null && normalizeHexColor('#12345') === null && normalizeHexColor('rgb(1,2,3)') === null, '自定义主题：非法颜色被拒绝')
  const light = buildCustomPalette('#ffffff', '#111111')
  const dark = buildCustomPalette('#101418', '#e6edf3')
  check(light.scheme === 'light' && contrastRatio(light.ink, light.canvas) > 15, '自定义主题：浅色背景推导为浅色方案')
  check(dark.scheme === 'dark' && contrastRatio(dark.ink, dark.canvas) > 10, '自定义主题：深色背景推导为深色方案')
  check(contrastRatio('#000000', '#ffffff') > 20.9, '自定义主题：WCAG 对比度计算')
  check(fontCssStack('微软雅黑').startsWith('"微软雅黑"') && fontCssStack('微软雅黑').includes('Microsoft YaHei'), '自定义主题：字体栈保留所选字体并带系统回退')
  check(!fontCssStack('Arial;}.evil{color:red}').includes(';') && !fontCssStack('Arial;}.evil').includes('{'), '自定义主题：字体名过滤 CSS 注入')
  check(sanitizeFontFamily('   ') === DEFAULT_CUSTOM_FONT && sanitizeFontFamily('') === DEFAULT_CUSTOM_FONT, '自定义主题：空字体名回落到内置字体')

  const previous = localStorage.getItem(CUSTOM_THEME_STORAGE_KEY)
  initializeCustomTheme()
  setCustomThemeEnabled(true)
  setCustomTheme({ background: '#123456', text: '#fedcba', fontFamily: 'Arial' })
  const root = document.documentElement
  check(root.classList.contains('custom-theme'), '自定义主题：启用后写入 custom-theme 类')
  check(root.style.getPropertyValue('--zytb-canvas').trim() === '#123456', '自定义主题：背景色写入 CSS 变量')
  check(getComputedStyle(root).getPropertyValue('--canvas').trim() === '#123456', '自定义主题：界面背景变量被覆盖')
  check(getComputedStyle(document.body).backgroundColor === 'rgb(18, 52, 86)', '自定义主题：页面实际背景色生效')
  check(getComputedStyle(root).fontFamily.toLowerCase().indexOf('arial') >= 0, '自定义主题：所选字体实际应用到界面')
  const saved = JSON.parse(localStorage.getItem(CUSTOM_THEME_STORAGE_KEY) || '{}')
  check(saved.enabled === true && saved.background === '#123456' && saved.text === '#fedcba' && saved.fontFamily === 'Arial', '自定义主题：设置持久化到本机')

  reloadCustomTheme()
  check(customTheme.background === '#123456' && customTheme.text === '#fedcba' && customTheme.fontFamily === 'Arial', '自定义主题：重新载入后设置保留')

  setCustomThemeEnabled(false)
  check(!root.classList.contains('custom-theme'), '自定义主题：关闭后移除 custom-theme 类')
  check(root.style.getPropertyValue('--zytb-canvas') === '', '自定义主题：关闭后清理全部变量')
  check(getComputedStyle(root).getPropertyValue('--canvas').trim() !== '#123456', '自定义主题：关闭后恢复内置配色')

  resetCustomTheme()
  check(localStorage.getItem(CUSTOM_THEME_STORAGE_KEY) === null && customTheme.enabled === false, '自定义主题：恢复默认清除本机设置')
  check(customTheme.background === DEFAULT_CUSTOM_BACKGROUND && customTheme.fontFamily === DEFAULT_CUSTOM_FONT, '自定义主题：恢复默认回到内置配色')

  if (previous) {
    localStorage.setItem(CUSTOM_THEME_STORAGE_KEY, previous)
    reloadCustomTheme()
  } else {
    resetCustomTheme()
  }

  const host = (window as any).nativeHost
  if (host && typeof host.listFonts === 'function') {
    const fonts = await host.listFonts()
    check(Array.isArray(fonts) && fonts.length >= 20, '自定义主题：WebView2 原生读取已安装字体列表')
    check(fonts.every((name: unknown) => typeof name === 'string' && name.length > 0 && name.length <= 80 && name.indexOf('\\') < 0 && name.indexOf('/') < 0), '自定义主题：字体名称不含路径字符')
    check(new Set(fonts).size === fonts.length, '自定义主题：字体列表已去重')
  }
}
