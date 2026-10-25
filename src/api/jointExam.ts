import { useAuthStore } from '@/stores/auth'
import { authSession, ensureAuthSession } from '@/utils/authSession'
import { request, unwrapResult } from '@/utils/request'

export class JointExamError extends Error {
  constructor(public code: 'login' | 'settings' | 'entry' | 'request') {
    super({ login: '请先登录中育账号。', settings: '学校未返回联考开通状态，请稍后重试。', entry: '学校返回的联考入口无效，请稍后重新获取。', request: '获取联考入口失败，请检查网络后重试。' }[code])
  }
}

/** Keep the server-issued URL intact: its query may contain a short-lived SSO ticket. */
export function validateJointExamUrl(value: unknown): string {
  if (typeof value !== 'string') throw new JointExamError('entry')
  let text = value.trim()
  // Some ABP deployments wrap the URL in an additional JSON string.
  if (text.startsWith('"')) {
    try { text = JSON.parse(text) } catch { throw new JointExamError('entry') }
  }
  if (typeof text !== 'string' || /[\u0000-\u0020\u007f\\]/.test(text)) throw new JointExamError('entry')
  let url: URL
  try { url = new URL(text) } catch { throw new JointExamError('entry') }
  const host = url.hostname.toLowerCase().replace(/\.+$/, '')
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !host.includes('.') ||
    host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') ||
    host === 'appassets.androidplatform.net' || /^[\d.]+$/.test(host) || host.includes(':')) throw new JointExamError('entry')
  return text
}

/** The observed official SSO entry needs a top-level WebView (first-party cookies). */
export function isJointExamSite(url: string): boolean {
  const parsed = new URL(validateJointExamUrl(url))
  // Official web configuration: SSO entry, mobile alias, and 学伴 destination.
  return parsed.protocol === 'https:' && !parsed.port &&
    ['m.dongni100.com', 'm.nicezhuanye.com', 'school.nicezhuanye.com'].includes(parsed.hostname.toLowerCase())
}
export function jointExamSupportsNative(url: string): boolean {
  const parsed = new URL(validateJointExamUrl(url)), host = parsed.hostname.toLowerCase()
  if (isJointExamSite(url)) return true
  return ['zykj.org', 'zyai.cc', 'linspirer.com', 'aliyuncs.com'].some(domain => host === domain || host.endsWith('.' + domain))
}

export type JointExamEntry = { status: 'unavailable' } | { status: 'ready'; url: string }

export async function getJointExamEntry(signal?: AbortSignal): Promise<JointExamEntry> {
  const auth = useAuthStore(), session = authSession()
  if (!auth.isLoggedIn || !auth.apiBaseUrl) throw new JointExamError('login')
  const baseUrl = auth.apiBaseUrl.replace(/\/+$/, '')
  const headers = { AppName: 'com.zykj.insight', AppVersion: '1' }
  const check = () => {
    ensureAuthSession(session.revision)
    if (signal?.aborted) throw new DOMException('已取消', 'AbortError')
    if (!auth.isLoggedIn || auth.apiBaseUrl.replace(/\/+$/, '') !== baseUrl) throw new DOMException('账号已变更', 'AbortError')
  }
  try {
    check()
    const settings = await request('/api/services/app/Setting/GetAllSettings', { baseUrl, headers, signal, cache: 'no-store' })
    check()
    if (settings?.unAuthorizedRequest) throw new JointExamError('login')
    const order = unwrapResult(settings)?.dnOrder
    if (order === 0 || order === '0' || order === false || order === 'CLOSE') return { status: 'unavailable' }
    if (![1, '1', true, 'OPEN'].includes(order)) throw new JointExamError('settings')
    const entry = await request('/api/dn/GetDnUrl?clientType=2', { baseUrl, headers, signal, cache: 'no-store' })
    check()
    if (entry?.unAuthorizedRequest) throw new JointExamError('login')
    return { status: 'ready', url: validateJointExamUrl(unwrapResult(entry)) }
  } catch (error) {
    check()
    if (error instanceof JointExamError || (error as Error)?.name === 'AbortError') throw error
    // Never display/log response bodies or URLs that may contain an SSO credential.
    throw new JointExamError('request')
  }
}
