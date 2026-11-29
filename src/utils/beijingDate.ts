/**
 * 学校 OSS 的 STS 授权目录按北京时间（UTC+8）计算。
 * 直接用 toISOString() 会得到 UTC 日期，北京时间 00:00—08:00 会落到前一天，
 * 上传时就会返回 AccessDenied / Access denied by authorizer's policy。
 */

const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000

/**
 * 返回北京时间 yyyyMMdd。
 * @param source 服务端 Date 头、时间戳或 Date；缺省/非法时使用当前时间。
 *               无论设备时区如何，都按 UTC+8 计算。
 */
export function beijingDateStamp(source?: string | number | Date | null): string {
  let time = Date.now()
  if (source instanceof Date) {
    if (!Number.isNaN(source.getTime())) time = source.getTime()
  } else if (typeof source === 'number') {
    if (Number.isFinite(source)) time = source
  } else if (typeof source === 'string' && source.trim()) {
    const parsed = Date.parse(source)
    if (!Number.isNaN(parsed)) time = parsed
  }
  return new Date(time + BEIJING_OFFSET_MS).toISOString().slice(0, 10).replace(/-/g, '')
}
