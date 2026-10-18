import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const outfile = resolve('.test-output/import-files.mjs')
await build({entryPoints:['src/utils/importFiles.ts'],outfile,bundle:true,platform:'node',format:'esm'})
const { copyPickedFiles } = await import(pathToFileURL(outfile))
const checks=[]
const bytes=Uint8Array.from({length:600000},(_,i)=>i%251)
let available=true
const source=new File([bytes],'TEST_ONLY.pdf',{type:'application/pdf',lastModified:123})
const read=source.arrayBuffer.bind(source)
source.arrayBuffer=async()=>{if(!available)throw new DOMException('The object can not be found here.','NotFoundError');return read()}
const [copy]=await copyPickedFiles([source]);available=false
await assert.rejects(()=>source.arrayBuffer(),{name:'NotFoundError'})
assert.deepEqual(new Uint8Array(await copy.arrayBuffer()),bytes)
assert.equal(copy.name,source.name);assert.equal(copy.type,source.type);assert.equal(copy.lastModified,source.lastModified)
checks.push('系统选择文件失效后，已复制 PDF 仍可读取完整字节与原名称')
const second=new File(['TEST_IMAGE'],'TEST_ONLY.png',{type:'image/png'})
const duplicates=await copyPickedFiles([second,second],true)
assert.equal(duplicates.length,2);assert.notEqual(duplicates[0],second);assert.equal(await duplicates[1].text(),'TEST_IMAGE')
checks.push('相册多选生成独立 File，顺序与已支持图片格式保持')
const unavailable=new File(['x'],'ICLOUD_TEST_ONLY.pdf');unavailable.arrayBuffer=async()=>{throw new DOMException('The object can not be found here.','NotFoundError')}
await assert.rejects(()=>copyPickedFiles([unavailable]),/ICLOUD_TEST_ONLY.*iCloud/)
assert.deepEqual(await copyPickedFiles([]),[])
checks.push('未下载文件有清晰提示，取消选择返回空列表')
console.log(`PASS: ${checks.length} picker regressions\n`+checks.join('\n'))
