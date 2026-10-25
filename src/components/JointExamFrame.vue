<template>
  <div class="joint-frame iframe-page">
    <div v-if="externalOnly" class="joint-frame-error">
      <p>网阅联考需要在独立窗口中完成自动登录。</p>
      <el-button type="primary" @click="$emit('external')">使用当前账号进入网阅联考</el-button>
    </div>
    <div v-if="loading" class="joint-loading" role="status">正在加载联考页面…</div>
    <div v-if="error" class="joint-frame-error" role="alert">
      <p>联考页面未能加载，请重新获取入口，或在浏览器中打开。</p>
      <el-button @click="$emit('retry')">重新获取入口</el-button>
      <el-button type="primary" @click="$emit('external')">在浏览器中打开</el-button>
    </div>
    <div v-if="native" ref="hostRef" class="joint-frame-host" />
    <iframe v-else-if="!externalOnly" :src="url" title="网阅联考官方页面" referrerpolicy="no-referrer"
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
      class="joint-frame-host" @load="loaded" @error="failed" />
  </div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { isWebView2, useNativeEmbedded } from '@/composables/useNativeEmbedded'
import { jointExamSupportsNative, isJointExamSite } from '@/api/jointExam'
const props = defineProps<{ url: string }>()
defineEmits<{ retry: []; external: [] }>()
const hostRef = ref<HTMLElement | null>(null)
const native = isWebView2() && jointExamSupportsNative(props.url)
const externalOnly = !native && isJointExamSite(props.url)
// Remote content gets no Toolbox account storage or privileged bridge.
const embedded = native ? useNativeEmbedded({ hostRef, url: computed(() => props.url), inject: {} }) : undefined
const iframeLoading = ref(!externalOnly), iframeError = ref(false)
const loading = computed(() => embedded ? embedded.loading.value : iframeLoading.value)
const error = computed(() => embedded ? !!embedded.error.value : iframeError.value)
let timer: ReturnType<typeof setTimeout> | undefined
function loaded() { clearTimeout(timer); iframeLoading.value = false }
function failed() { clearTimeout(timer); iframeLoading.value = false; iframeError.value = true }
onMounted(() => { if (!native && !externalOnly) timer = setTimeout(failed, 45000) })
onBeforeUnmount(() => clearTimeout(timer))
</script>
<style scoped>
.joint-frame { position:relative; display:flex; flex:1; min-height:0; width:100%; height:100%; }
.joint-frame-host { display:block; flex:1; min-height:0; width:100%; height:100%; border:0; background:var(--el-bg-color); }
.joint-loading { position:absolute; top:8px; left:12px; z-index:1; padding:6px 12px; border-radius:8px; background:var(--el-bg-color); color:var(--el-text-color-secondary); font-size:13px; }
.joint-frame-error { position:absolute; inset:0; z-index:2; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; align-content:center; gap:12px; padding:24px; text-align:center; background:var(--el-bg-color); }
.joint-frame-error p { width:100%; }
</style>
