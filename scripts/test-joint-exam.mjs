import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const values = new Map([['token', 'QA_ONLY_TOKEN']])
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (k,v) => values.set(k,String(v)), removeItem: key => values.delete(key) }
globalThis.__jointAuth = { isLoggedIn: true, apiBaseUrl: 'https://school-api.example/', doRefresh: async () => false, autoRelogin: async () => { throw Error('no saved login') }, logout() { this.isLoggedIn=false } }
const outfile = resolve('.test-output/joint-exam.mjs')
await build({ stdin: { contents: `export * from './src/api/jointExam';export * from './src/utils/authSession';export * from './src/config/mobileNavigation'`, resolveDir: process.cwd() }, outfile, bundle: true, platform: 'node', format: 'esm', alias: { '@': resolve('src') }, plugins: [{name:'offline-joint-exam',setup(b){
  b.onResolve({filter:/^@\/(stores\/auth|config|router)$/},args=>({path:args.path,namespace:'fixture'}))
  b.onLoad({filter:/.*/,namespace:'fixture'},args=>({loader:'js',contents:args.path==='@/stores/auth'?`export const useAuthStore=()=>globalThis.__jointAuth;`:args.path==='@/config'?`export const API_BASE_URL='https://fallback.invalid',IS_BROWSER=false;`:`export default {push(){}};`}))
}}] })
const { getJointExamEntry, validateJointExamUrl, jointExamSupportsNative, JointExamError, nextAuthSession, mobileGroupForPath, mobileSectionForPath } = await import(pathToFileURL(outfile))
const auth=globalThis.__jointAuth, checks=[]
let calls=[], responder
const json=value=>new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}})
globalThis.fetch=async (url,options)=>{calls.push({url,options});return responder(String(url),options)}
function setup(order,entry='https://exam.example/entry?ticket=QA%2F123#report') {
  if (arguments.length === 0) order = 1
  nextAuthSession();auth.isLoggedIn=true;auth.apiBaseUrl='https://school-api.example/';calls=[]
  responder=url=>json({success:true,result:url.includes('GetAllSettings')?{dnOrder:order}:entry})
}
for(const order of [1,'1',true,'OPEN']) {
  setup(order)
  const result=await getJointExamEntry();assert.deepEqual(result,{status:'ready',url:'https://exam.example/entry?ticket=QA%2F123#report'})
  assert.deepEqual(calls.map(c=>c.url),['https://school-api.example/api/services/app/Setting/GetAllSettings','https://school-api.example/api/dn/GetDnUrl?clientType=2'])
  for(const call of calls){assert.equal(call.options.headers.Authorization,'Bearer QA_ONLY_TOKEN');assert.equal(call.options.headers.AppName,'com.zykj.insight');assert.equal(call.options.headers.AppVersion,'1');assert.equal(call.options.cache,'no-store');assert.equal(call.options.referrerPolicy,'no-referrer')}
}
checks.push('开通状态、学校地址、Bearer 与官方请求头正确；入口票据保持原样且不追加中育 Token')
for(const order of [0,'0',false,'CLOSE']) {setup(order);assert.deepEqual(await getJointExamEntry(),{status:'unavailable'});assert.equal(calls.length,1)}
for(const order of [undefined,null,2,'unknown']) {setup(order);await assert.rejects(getJointExamEntry(),e=>e instanceof JointExamError&&e.code==='settings');assert.equal(calls.length,1)}
checks.push('学校未开通或开通状态缺失时，不请求联考入口')
for(const entry of [null,{},'', 'javascript:alert(1)','data:text/html,x','file:///a','https://u:p@exam.example/','//exam.example','https://localhost/x','https://localhost./x','https://appassets.androidplatform.net./x','https://appassets.androidplatform.net/x','https://toolbox.local/x','https://127.0.0.1/','https://192.168.1.2/','https://[::1]/','https://exam.example/\nsecret']) {
  setup(1,entry);await assert.rejects(getJointExamEntry(),e=>e instanceof JointExamError&&e.code==='entry')
}
assert.equal(validateJointExamUrl('"https://exam.example/?ticket=QA%2F1"'),'https://exam.example/?ticket=QA%2F1')
assert.equal(jointExamSupportsNative('https://sxz.school.zykj.org/report'),true)
assert.equal(jointExamSupportsNative('https://zykj.org.evil.example/report'),false)
assert.equal(jointExamSupportsNative('https://exam.example/report'),false)
assert.equal(jointExamSupportsNative('https://m.dongni100.com/auth/jwt?appId=TEST&token=TEST'),true)
assert.equal(jointExamSupportsNative('https://m.dongni100.com:443/auth/jwt'),true)
for (const host of ['m.nicezhuanye.com','school.nicezhuanye.com']) {
  assert.equal(jointExamSupportsNative('https://'+host+'/login/dongniLogin.html'),true)
  for(const url of ['http://'+host+'/', 'https://'+host+'.evil.test/', 'https://'+host+':8443/']) assert.equal(jointExamSupportsNative(url),false)
}
for (const url of ['http://m.dongni100.com/auth/jwt', 'https://m.dongni100.com:8443/', 'https://m.dongni100.com.evil.test/', 'https://other.dongni100.com/']) assert.equal(jointExamSupportsNative(url),false)
checks.push('拒绝空值、脚本、本机地址及含用户名密码的入口；未知第三方域不扩大原生策略')
setup(1,'https://m.dongni100.com/auth/jwt?appId=QA&token=QA%2B%2F%3D')
assert.equal((await getJointExamEntry()).url,'https://m.dongni100.com/auth/jwt?appId=QA&token=QA%2B%2F%3D')
await getJointExamEntry(); assert.equal(calls.filter(c=>c.url.includes('GetDnUrl')).length,2)
checks.push('官方 JWT 入口原样传递；每次获取重新申请票据，不复用已消费入口')
setup();responder=()=>json({success:false,error:{message:'PRIVATE_TICKET_SHOULD_NOT_BE_DISPLAYED'}})
await assert.rejects(getJointExamEntry(),e=>e.code==='request'&&!e.message.includes('PRIVATE_TICKET'))
setup();responder=()=>json({success:true,unAuthorizedRequest:true,result:{dnOrder:1}})
await assert.rejects(getJointExamEntry(),e=>e.code==='login')
setup();auth.isLoggedIn=false;await assert.rejects(getJointExamEntry(),e=>e.code==='login');assert.equal(calls.length,0)
checks.push('处理 HTTP 200 业务失败和未登录；错误信息不泄露入口或服务端私密字段')
for(const change of ['logout','school','cancel']) {
  setup();let release
  const gate=new Promise(r=>release=r), controller=new AbortController()
  responder=async()=>{await gate;return json({success:true,result:{dnOrder:1}})}
  const pending=getJointExamEntry(controller.signal)
  await new Promise(r=>setTimeout(r,0))
  if(change==='logout'){auth.isLoggedIn=false;nextAuthSession()}
  else if(change==='school')auth.apiBaseUrl='https://other-school.example'
  else controller.abort()
  release();await assert.rejects(pending,{name:'AbortError'});assert.equal(calls.length,1)
}
checks.push('检查开通状态期间退出、切换学校或取消，不继续获取旧账号入口')
setup();let releaseEntry
const entryGate=new Promise(r=>releaseEntry=r)
responder=async url=>{if(url.includes('GetDnUrl'))await entryGate;return json({success:true,result:url.includes('GetAllSettings')?{dnOrder:1}:'https://exam.example/?ticket=OLD'})}
const pending=getJointExamEntry();await new Promise(r=>setTimeout(r,0));nextAuthSession();releaseEntry()
await assert.rejects(pending,{name:'AbortError'})
checks.push('迟到的旧联考入口不能进入新账号页面')
assert.equal(mobileGroupForPath('/joint-exam'),'assessment');assert.equal(mobileSectionForPath('/assessment','joint-exam'),'joint-exam')
checks.push('联考属于移动端测评分类，分类入口能够正确选择')
console.log(checks.map((text,i)=>`${i+1}. PASS ${text}`).join('\n'))
