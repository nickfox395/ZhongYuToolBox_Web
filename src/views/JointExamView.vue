<template>
  <section class="joint-exam-page iframe-page" aria-label="网阅联考">
    <header class="joint-toolbar iframe-bar">
      <div class="joint-toolbar-leading">
        <el-button v-if="!nativeIOS" text :icon="ArrowLeft" aria-label="返回作业与测评" @click="router.push('/exam')">返回</el-button>
        <strong>网阅联考</strong>
        <span v-if="entryUrl" class="joint-official">官方页面</span>
      </div>
      <div class="joint-toolbar-actions">
        <el-button :loading="state === 'loading'" :icon="Refresh" @click="load">重新获取</el-button>
        <el-button v-if="entryUrl" :loading="externalOpening" :icon="TopRight" @click="openExternal">在浏览器中打开</el-button>
      </div>
    </header>
    <JointExamFrame v-if="state === 'ready'" :key="attempt" :url="entryUrl" @retry="load" @external="openExternal" />
    <div v-else class="joint-status">
      <el-result v-if="state === 'loading'" title="正在进入网阅联考" sub-title="正在向学校获取本次登录入口…"><template #icon><el-icon class="is-loading"><Loading /></el-icon></template></el-result>
      <el-result v-else-if="state === 'unavailable'" icon="info" title="学校暂未开通网阅联考" sub-title="当前学校返回的联考服务状态为未开启。"><template #extra><el-button @click="load">重新检查</el-button></template></el-result>
      <el-result v-else icon="warning" title="暂时无法进入网阅联考" :sub-title="message"><template #extra><el-button type="primary" @click="load">重试</el-button><el-button @click="router.push('/login')">检查登录状态</el-button></template></el-result>
    </div>
    <p v-if="entryUrl" class="joint-hint">页面空白或无法操作时，可尝试在浏览器中打开；登录失效时点击「重新获取」。</p>
  </section>
</template>
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Refresh, TopRight, Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getJointExamEntry, JointExamError } from '@/api/jointExam'
import JointExamFrame from '@/components/JointExamFrame.vue'
const router = useRouter()
const nativeIOS = (window as any).nativeHost?.kind === 'ios'
const state = ref<'loading' | 'ready' | 'unavailable' | 'error'>('loading')
const entryUrl = ref(''), message = ref(''), attempt = ref(0)
const externalOpening = ref(false)
let externalController: AbortController | undefined
let controller: AbortController | undefined, stopped = false
async function load() {
  controller?.abort()
  externalController?.abort()
  const current = new AbortController(), generation = ++attempt.value
  controller = current; entryUrl.value = ''; message.value = ''; state.value = 'loading'
  try {
    const result = await getJointExamEntry(current.signal)
    if (stopped || current.signal.aborted || generation !== attempt.value) return
    if (result.status === 'unavailable') state.value = 'unavailable'
    else {
      entryUrl.value = result.url; state.value = 'ready'
    }
  } catch (error) {
    if (stopped || current.signal.aborted || generation !== attempt.value) return
    message.value = error instanceof JointExamError ? error.message : '登录状态已变更，请重新进入网阅联考。'
    state.value = 'error'
  }
}
async function openExternal() {
  if (!entryUrl.value || externalOpening.value) return
  const plus = (window as any).plus
  const plainBrowser = !(window as any).nativeHost && !(window as any).electronAPI && !plus?.runtime?.openURL
  // Reserve a user-initiated window before awaiting a new, possibly single-use ticket.
  const popup = plainBrowser ? window.open('about:blank', '_blank') : null
  if (plainBrowser && !popup) { ElMessage.info('请允许弹出窗口后重试。'); return }
  if (popup) popup.opener = null
  const current = new AbortController()
  externalController = current; externalOpening.value = true
  try {
    const result = await getJointExamEntry(current.signal)
    if (stopped || current.signal.aborted) { popup?.close(); return }
    if (result.status !== 'ready') { popup?.close(); ElMessage.info('学校暂未开通网阅联考。'); return }
    if (popup) popup.location.replace(result.url)
    else if (plus?.runtime?.openURL) plus.runtime.openURL(result.url)
    else window.open(result.url, '_blank', 'noopener,noreferrer')
  } catch (error) {
    popup?.close()
    if (!stopped && !current.signal.aborted) ElMessage.error(error instanceof JointExamError ? error.message : '登录状态已变更，请重新进入网阅联考。')
  } finally {
    if (externalController === current) externalOpening.value = false
  }
}
onMounted(load)
onBeforeUnmount(() => { stopped = true; controller?.abort(); externalController?.abort(); entryUrl.value = '' })
</script>
<style scoped>
.joint-exam-page { position:absolute; inset:0; display:flex; flex-direction:column; min-height:0; overflow:hidden; background:var(--el-bg-color); }
.joint-toolbar { display:flex; flex-shrink:0; min-height:48px; padding:6px 12px; gap:8px; align-items:center; justify-content:space-between; border-bottom:1px solid var(--el-border-color-lighter); }
.joint-toolbar-leading,.joint-toolbar-actions { display:flex; align-items:center; gap:8px; }
.joint-toolbar strong { white-space:nowrap; font-size:15px; }
.joint-official { color:var(--el-text-color-secondary); font-size:12px; }
.joint-status { display:grid; place-items:center; flex:1; overflow:auto; padding:16px; }
.joint-status .el-icon { font-size:42px; color:var(--el-color-primary); }
.joint-hint { margin:0; padding:6px 12px; color:var(--el-text-color-secondary); font-size:12px; border-top:1px solid var(--el-border-color-lighter); }
@media(max-width:600px) { .joint-toolbar { flex-wrap:wrap; padding:6px 8px; }.joint-toolbar-actions { margin-left:auto; gap:4px; }.joint-toolbar-actions :deep(.el-button) { margin-left:0; padding:8px; }.joint-official { display:none; } }
</style>
