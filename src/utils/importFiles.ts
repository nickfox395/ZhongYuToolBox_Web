/** Detach iOS picker files before clearing/removing their input or awaiting uploads. */
export async function copyPickedFiles(files: File[], images = false): Promise<File[]> {
  const copies: File[] = []
  for (const file of files) {
    let bytes: ArrayBuffer
    try {
      bytes = await file.arrayBuffer()
      if (bytes.byteLength !== file.size) throw new Error('文件未完整读取')
    } catch {
      throw new Error(`无法读取所选文件「${file.name}」，请确认 iCloud 文件已下载到本机后重新选择`)
    }
    const copy = new File([bytes], file.name, { type: file.type, lastModified: file.lastModified })
    if (images && !/\.(png|jpe?g|webp)$/i.test(copy.name)) {
      try { copies.push(await photoAsJpeg(copy)) }
      catch { throw new Error(`无法在本机转换照片「${file.name}」，请先另存为 JPG 或 PNG 后重试`) }
    } else copies.push(copy)
  }
  return copies
}

/** Photo Library may supply HEIC/HEIF; let iOS decode it locally before validation. */
async function photoAsJpeg(file: File): Promise<File> {
  const url = URL.createObjectURL(file), image = new Image()
  const canvas = document.createElement('canvas')
  try {
    image.src = url
    await image.decode()
    const scale = Math.min(1, 4096 / Math.max(image.naturalWidth, image.naturalHeight))
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('无法解码照片')
    context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('无法转换照片')), 'image/jpeg', .94))
    return new File([await blob.arrayBuffer()], file.name.replace(/\.[^.]*$/, '') + '.jpg', { type: 'image/jpeg', lastModified: file.lastModified })
  } finally { URL.revokeObjectURL(url); canvas.width = canvas.height = 0 }
}
