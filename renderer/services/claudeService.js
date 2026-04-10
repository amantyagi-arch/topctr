export async function generateThumbnailIdea(prompt, apiKey) {
  if (!window.api) throw new Error('Electron API not available')
  const result = await window.api.generateThumbnail({ prompt, apiKey })
  if (result?.error) throw new Error(result.error)
  return result
}

export async function generateWithGemini(prompt, apiKey) {
  if (!window.api) throw new Error('Electron API not available')
  const result = await window.api.generateThumbnailGemini({ prompt, apiKey })
  if (result?.error) throw new Error(result.error)
  return result
}

export async function generateWithOpenAI(prompt, apiKey) {
  if (!window.api) throw new Error('Electron API not available')
  const result = await window.api.generateThumbnailOpenAI({ prompt, apiKey })
  if (result?.error) throw new Error(result.error)
  return result
}

export async function batchGenerateThumbnails(prompt, apiKey, provider = 'claude', count = 3) {
  if (!window.api) throw new Error('Electron API not available')
  const prompts = Array.from({ length: count }, (_, i) =>
    i === 0 ? prompt : `${prompt} — variation ${i + 1}, different style and colors`
  )
  return window.api.batchGenerate({ prompts, apiKey, provider })
}
