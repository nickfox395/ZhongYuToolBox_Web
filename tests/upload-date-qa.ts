import { beijingDateStamp } from '../src/utils/beijingDate'
import { generateStsToken } from '../src/utils/oss'

type Check = (ok: boolean, message: string) => void

/**
 * OSS 上传目录日期回归：学校 STS 按北京时间授权，不能使用 UTC 日期。
 * 同时验证 STS 响应头 Date 被带入凭证，供上传路径优先使用服务端时间。
 */
export async function uploadDateQa(check: Check) {
  check(beijingDateStamp('2026-11-29T16:22:00Z') === '20261130', '上传日期：UTC 16:22 属于北京时间次日')
  check(beijingDateStamp('2026-11-29T15:59:59Z') === '20261129', '上传日期：UTC 15:59 仍是北京时间当天')
  check(beijingDateStamp('2026-11-30T00:00:00+08:00') === '20261130', '上传日期：带 +08:00 的时间')
  check(beijingDateStamp('2026-12-31T16:00:00Z') === '20270101', '上传日期：跨年')
  check(beijingDateStamp('2028-02-28T16:00:00Z') === '20280229', '上传日期：闰日')
  check(beijingDateStamp(new Date('2026-11-29T16:22:00Z')) === '20261130', '上传日期：Date 输入')
  check(beijingDateStamp(Date.parse('2026-11-29T16:22:00Z')) === '20261130', '上传日期：时间戳输入')
  check(beijingDateStamp('not-a-date') === beijingDateStamp(), '上传日期：非法服务端时间回退当前北京时间')
  const now = Date.now()
  const expected = new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '')
  check(beijingDateStamp() === expected, '上传日期：默认使用当前北京时间')

  const realFetch = window.fetch
  const realBase = localStorage.getItem('apiBaseUrl')
  const realToken = localStorage.getItem('token')
  try {
    localStorage.setItem('apiBaseUrl', 'http://fixture.invalid')
    localStorage.setItem('token', 'TEST_ONLY_NOT_A_TOKEN')
    window.fetch = async () => new Response(JSON.stringify({
      result: { accessKeyId: 'TEST', accessKeySecret: 'TEST', securityToken: 'TEST', bucket: 'fixture', region: 'oss-cn-hangzhou' }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', Date: 'Sun, 29 Nov 2026 16:22:00 GMT' }
    })
    const credential = await generateStsToken('123', 'note_v2', 'nonce')
    check(credential.accessKeyId === 'TEST' && credential.serverDate === 'Sun, 29 Nov 2026 16:22:00 GMT', '上传日期：STS 响应头 Date 带入凭证')
    check(beijingDateStamp(credential.serverDate) === '20261130', '上传日期：使用服务端时间得到北京时间次日目录')
  } finally {
    window.fetch = realFetch
    if (realBase === null) localStorage.removeItem('apiBaseUrl'); else localStorage.setItem('apiBaseUrl', realBase)
    if (realToken === null) localStorage.removeItem('token'); else localStorage.setItem('token', realToken)
  }
}
