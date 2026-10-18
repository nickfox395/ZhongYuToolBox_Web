// A manual login/logout supersedes every asynchronous operation of the old session.
let revision = 0
let controller = new AbortController()
export function authSession() { return { revision, signal: controller.signal } }
export function nextAuthSession() {
  const previous = controller
  revision++
  controller = new AbortController()
  previous.abort()
  return revision
}
export function ensureAuthSession(expected: number) {
  if (expected !== revision) throw new DOMException('账号会话已变更，请求已取消', 'AbortError')
}
