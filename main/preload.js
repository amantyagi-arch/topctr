const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  // Claude
  generateThumbnail: (data) => ipcRenderer.invoke('generate-thumbnail', data),
  // Gemini
  generateThumbnailGemini: (data) => ipcRenderer.invoke('generate-thumbnail-gemini', data),
  // OpenAI / ChatGPT
  generateThumbnailOpenAI: (data) => ipcRenderer.invoke('generate-thumbnail-openai', data),
  // Batch
  batchGenerate: (data) => ipcRenderer.invoke('batch-generate', data),
  // Image & Export
  exportThumbnail: (data) => ipcRenderer.invoke('export-thumbnail', data),
  uploadImage: () => ipcRenderer.invoke('upload-image'),
  removeBackground: (data) => ipcRenderer.invoke('remove-background', data),
  // Projects
  saveProject: (data) => ipcRenderer.invoke('save-project', data),
  loadProject: (data) => ipcRenderer.invoke('load-project', data),
  listProjects: () => ipcRenderer.invoke('list-projects'),
  deleteProject: (data) => ipcRenderer.invoke('delete-project', data),
  // Custom Font Upload
  uploadFont: () => ipcRenderer.invoke('upload-font'),
  // Research & Channel Analysis
  researchTopic: (data) => ipcRenderer.invoke('research-topic', data),
  analyzeChannel: (data) => ipcRenderer.invoke('analyze-channel', data),
  // Custom GPT
  openCustomGPT: () => ipcRenderer.invoke('open-custom-gpt'),
  // Misc
  openOutputFolder: () => ipcRenderer.invoke('open-output-folder'),
  getEnv: (key) => ipcRenderer.invoke('get-env', key),
})
