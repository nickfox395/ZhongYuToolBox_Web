import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createPinia, setActivePinia } from 'pinia'

const values = new Map()
globalThis.localStorage = { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,String(v)), removeItem: k => values.delete(k) }
globalThis.window = { setInterval: () => 123 }
globalThis.__sessionRedirects = []
const outfile = resolve('.test-output/auth-session.mjs')
await build({ stdin: { contents: `export {useAuthStore} from './src/stores/auth'; export {request} from './src/utils/request'; export {formatProgress} from './src/utils/progress'; export {runNoteUploadQueue} from './src/utils/noteUploadQueue';`, resolveDir: process.cwd() }, outfile, bundle: true, platform: 'node', format: 'esm', external: ['pinia'], plugins: [{ name: 'offline-environment', setup(b) {
  b.onResolve({ filter: /^@\/(config|utils\/track|router)$/ }, a => ({ path: a.path, namespace: 'fixture' }))
  b.onLoad({ filter: /.*/, namespace: 'fixture' }, a => ({ contents: a.path === '@/config' ? `export const API_BASE_URL='https://fixture.invalid',IS_BROWSER=false,IS_WINDOWS=true,PLATFORM='ios';` : a.path === '@/router' ? `export default {push(path){globalThis.__sessionRedirects.push(path)}}` : `export async function reportLogin(){}`, loader: 'js' }))
} }] })
const { useAuthStore, request, formatProgress, runNoteUploadQueue } = await import(pathToFileURL(outfile))
setActivePinia(createPinia())
const auth = useAuthStore(), checks = []
const json = (result, status=200) => new Response(JSON.stringify({result}), {status})
const expiry = Math.floor(Date.now()/1000)+3600
const token = name => `test.${Buffer.from(JSON.stringify({sub:name,exp:expiry})).toString('base64')}.fixture`
const loginResult = name => ({accessToken:token(name),refreshToken:`TEST_REFRESH_${name}`,expireInSeconds:3600,refreshExpireInSeconds:7200})
const deferred = () => { let resolve; const promise = new Promise(r=>resolve=r); return {promise,resolve} }
let loginGate, refreshGate, infoGate, protectedGate, refreshCount=0, loginCount=0, account='FIRST'
globalThis.fetch = async (input, options={}) => {
  const url = String(input)
  if (url.includes('/discovery/')) return new Response(JSON.stringify({server:'https://fixture.invalid',webServer:'https://school.fixture.invalid'}))
  if (url.endsWith('/Login')) { loginCount++; const name=JSON.parse(options.body).userName; if(loginGate) await loginGate.promise; return json(loginResult(name)) }
  if (url.endsWith('/RefreshToken')) { refreshCount++; return json(refreshGate ? await refreshGate.promise : loginResult('REFRESHED')) }
  if (url.endsWith('/GetInfoAsync')) { if(infoGate) await infoGate.promise; return json({userId:account,realName:account}) }
  if (url.endsWith('/pending')) return protectedGate.promise
  if (url.endsWith('/protected')) return json(options.headers.Authorization === `Bearer ${token('REFRESHED')}` ? 'OK' : null, options.headers.Authorization === `Bearer ${token('REFRESHED')}` ? 200 : 401)
  throw Error('Unexpected fixture request: '+url)
}
async function login(name='FIRST') { account=name; await auth.login(name,'TEST_ONLY_PASSWORD','sxz','',true) }
await login()
refreshGate=deferred()
const refresh=auth.doRefresh(); auth.logout(); refreshGate.resolve(loginResult('STALE'))
assert.equal(await refresh,false); assert.equal(auth.token,''); assert.equal(localStorage.getItem('token'),null)
assert.equal(localStorage.getItem('loginAccount'),'FIRST')
await assert.rejects(()=>auth.autoRelogin(),/已退出登录/)
checks.push('退出作废在途刷新，保留已勾选密码但不能自动登录')
refreshGate=null

await login()
loginGate=deferred()
const auto=auth.autoRelogin(); await new Promise(r=>setTimeout(r,0)); auth.logout(); loginGate.resolve()
await assert.rejects(auto,{name:'AbortError'}); assert.equal(auth.token,'')
loginGate=null
checks.push('退出作废在途自动登录，不写回 Token')

infoGate=deferred()
const manual=login('OLD'); await new Promise(r=>setTimeout(r,0)); auth.logout(); infoGate.resolve()
await assert.rejects(manual,{name:'AbortError'}); assert.equal(auth.userId,''); assert.equal(auth.apiBaseUrl,'')
infoGate=null
await login('NEW'); assert.equal(auth.userId,'NEW')
checks.push('用户信息返回前退出仍不恢复登录；新账号可以正常登录')

protectedGate=deferred()
const staleRequest=request('/pending'); await new Promise(r=>setTimeout(r,0))
const oldRefreshCount=refreshCount, oldLoginCount=loginCount
auth.logout(); await login('NEWER'); protectedGate.resolve(json(null,401))
await assert.rejects(staleRequest,{name:'AbortError'})
assert.equal(auth.userId,'NEWER'); assert.equal(refreshCount,oldRefreshCount); assert.equal(loginCount,oldLoginCount+1)
assert.deepEqual(globalThis.__sessionRedirects,[])
checks.push('旧账号迟到的 401 不触发恢复、不注销或跳转新账号')

await login()
refreshGate=deferred(); const countBefore=refreshCount
const first=request('/protected'), second=request('/protected')
await new Promise(r=>setTimeout(r,0)); assert.equal(refreshCount,countBefore+1)
refreshGate.resolve(loginResult('REFRESHED'))
assert.equal((await first).result,'OK'); assert.equal((await second).result,'OK'); refreshGate=null
checks.push('并发 401 只刷新一次并正确重试')

protectedGate=deferred()
let abortSignal
const fixtureFetch=globalThis.fetch
globalThis.fetch=async (input,options)=>{if(String(input).endsWith('/pending'))abortSignal=options.signal; return fixtureFetch(input,options)}
const pending=request('/pending'); await new Promise(r=>setTimeout(r,0)); auth.logout()
assert.equal(abortSignal.aborted,true); protectedGate.resolve(json('STALE'))
await assert.rejects(pending,{name:'AbortError'})
checks.push('退出取消原生网络请求，迟到成功响应也不能进入旧页面')

await login()
protectedGate=deferred()
const caller = new AbortController()
const canceled=request('/pending',{signal:caller.signal}); await new Promise(r=>setTimeout(r,0)); caller.abort()
assert.equal(abortSignal.aborted,true); protectedGate.resolve(json('CANCELED'))
await assert.rejects(canceled,{name:'AbortError'})
assert.equal(auth.userId,'FIRST')
checks.push('调用者主动取消仍生效，不破坏当前账号')

await login()
localStorage.setItem('rememberPassword','false')
globalThis.fetch=async (input,options)=> String(input).endsWith('/RefreshToken') ? json(null) : String(input).endsWith('/protected') ? json(null,401) : fixtureFetch(input,options)
await assert.rejects(()=>request('/protected'),/登录已过期/)
assert.equal(auth.token,''); assert.deepEqual(globalThis.__sessionRedirects,['/login'])
checks.push('真正登录过期时清理会话并跳转登录，保留明确提示')

for(const [n,expected] of [[33.3333333,'33.3%'],[16.6666667,'16.7%'],[0,'0.0%'],[100,'100.0%'],[-1,'0.0%'],[101,'100.0%'],[NaN,'0.0%']])assert.equal(formatProgress(n),expected)
const jobs=[1,2,3].map(n=>({id:String(n),file:{name:`TEST_${n}.pdf`},name:`TEST_${n}`,status:'pending',percent:0,error:''}))
const labels=[]
await runNoteUploadQueue(jobs,{isActive:()=>true,shouldStop:()=>false,upload:async(job,progress)=>{progress(33.333333333,'TEST'); labels.push(formatProgress(job.percent))},onProgress:p=>labels.push(formatProgress(p))})
assert.ok(labels.every(label=>/^\d+\.\d%$/.test(label))); assert.ok(labels.includes('33.3%')); assert.equal(labels.at(-1),'100.0%')
checks.push('单文件、批量进度统一一位小数，包含 0.0% 和 100.0%')
auth.stopRefresh()
console.log(`PASS: ${checks.length} auth/progress regressions\n`+checks.join('\n'))
