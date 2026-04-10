/**
 * Renderer-side image utilities.
 * Heavy processing (sharp) is done in main process via IPC.
 */

/**
 * Resize a data URL to target dimensions using a temporary canvas.
 * Used for client-side preview scaling before export.
 */
export function resizeDataUrl(dataUrl, targetWidth, targetHeight) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = targetWidth
      canvas.height = targetHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = reject
    img.src = dataUrl
  })
}

/**
 * Convert a File/Blob to a base64 data URL.
 */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Get image dimensions from a data URL.
 */
export function getImageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = reject
    img.src = dataUrl
  })
}

/**
 * Apply a color overlay to a data URL (for quick tinting).
 */
export function applyColorOverlay(dataUrl, color, opacity = 0.4) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      ctx.globalAlpha = opacity
      ctx.fillStyle = color
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = reject
    img.src = dataUrl
  })
}

/**
 * Placeholder for background removal — delegates to main process API.
 */
export async function removeBackground(dataUrl) {
  if (!window.api) throw new Error('Electron API not available')
  const result = await window.api.removeBackground({ dataUrl })
  if (!result.success) throw new Error(result.error)
  return result.dataUrl
}
