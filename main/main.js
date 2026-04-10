const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const fs = require('fs')

require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const isDev = process.env.NODE_ENV === 'development'

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1680,
    height: 1020,
    minWidth: 1280,
    minHeight: 720,
    backgroundColor: '#0a0a0f',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 16, y: 14 },
    vibrancy: 'under-window',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.on('closed', () => { mainWindow = null })
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// ─── Claude ───────────────────────────────────────────────────────────────────
ipcMain.handle('generate-thumbnail', async (_e, { prompt, apiKey }) => {
  const { generateThumbnailIdea } = require('./claudeService')
  return generateThumbnailIdea(prompt, apiKey)
})

// ─── Gemini ───────────────────────────────────────────────────────────────────
ipcMain.handle('generate-thumbnail-gemini', async (_e, { prompt, apiKey }) => {
  const { generateWithGemini } = require('./geminiService')
  return generateWithGemini(prompt, apiKey)
})

// ─── OpenAI / ChatGPT ─────────────────────────────────────────────────────────
ipcMain.handle('generate-thumbnail-openai', async (_e, { prompt, apiKey }) => {
  const { generateWithOpenAI } = require('./openaiService')
  return generateWithOpenAI(prompt, apiKey)
})

// ─── Batch (any provider) ─────────────────────────────────────────────────────
ipcMain.handle('batch-generate', async (_e, { prompts, apiKey, provider }) => {
  let fn
  if (provider === 'gemini') fn = require('./geminiService').generateWithGemini
  else if (provider === 'openai') fn = require('./openaiService').generateWithOpenAI
  else fn = require('./claudeService').generateThumbnailIdea

  const results = await Promise.allSettled(
    prompts.map(p => fn(p, apiKey))
  )
  return results.map(r =>
    r.status === 'fulfilled'
      ? { success: true, data: r.value }
      : { success: false, error: r.reason?.message }
  )
})

// ─── Export ───────────────────────────────────────────────────────────────────
ipcMain.handle('export-thumbnail', async (_e, { dataUrl, filename }) => {
  const { exportThumbnail } = require('./imageProcessor')
  const outputDir = path.join(__dirname, '..', 'output')
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true })
  return exportThumbnail(dataUrl, outputDir, filename)
})

ipcMain.handle('upload-image', async () => {
  if (!mainWindow) return null
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Image',
    filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'] }],
    properties: ['openFile'],
  })
  if (result.canceled || !result.filePaths.length) return null
  const filePath = result.filePaths[0]
  const buffer = fs.readFileSync(filePath)
  const ext = path.extname(filePath).slice(1).toLowerCase()
  const mime = ext === 'jpg' ? 'jpeg' : ext
  return `data:image/${mime};base64,${buffer.toString('base64')}`
})

ipcMain.handle('remove-background', async () => ({
  success: false,
  error: 'Set REMOVE_BG_API_KEY in .env to enable background removal.',
}))

// ─── Projects ─────────────────────────────────────────────────────────────────
ipcMain.handle('save-project', async (_e, { name, data }) => {
  const { saveProject } = require('./storageService')
  return saveProject(name, data)
})
ipcMain.handle('load-project', async (_e, { name }) => {
  const { loadProject } = require('./storageService')
  return loadProject(name)
})
ipcMain.handle('list-projects', async () => {
  const { listProjects } = require('./storageService')
  return listProjects()
})
ipcMain.handle('delete-project', async (_e, { name }) => {
  const { deleteProject } = require('./storageService')
  return deleteProject(name)
})

// ─── Custom Font Upload ──────────────────────────────────────────────────────
ipcMain.handle('upload-font', async () => {
  if (!mainWindow) return null
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Font File',
    filters: [{ name: 'Fonts', extensions: ['ttf', 'otf', 'woff', 'woff2'] }],
    properties: ['openFile'],
  })
  if (result.canceled || !result.filePaths.length) return null
  const filePath = result.filePaths[0]
  const buffer = fs.readFileSync(filePath)
  const ext = path.extname(filePath).slice(1).toLowerCase()
  const mime = ext === 'ttf' ? 'font/ttf' : ext === 'otf' ? 'font/otf' : ext === 'woff2' ? 'font/woff2' : 'font/woff'
  const name = path.basename(filePath).replace(/\.(ttf|otf|woff2?)/i, '').replace(/[-_]/g, ' ')
  return { name, dataUrl: `data:${mime};base64,${buffer.toString('base64')}` }
})

// ─── Research & Channel Analysis (Claude) ────────────────────────────────────
ipcMain.handle('research-topic', async (_e, { topic, apiKey }) => {
  const { researchTopic } = require('./claudeService')
  return researchTopic(topic, apiKey)
})

ipcMain.handle('analyze-channel', async (_e, { channelName, apiKey }) => {
  const { analyzeChannel } = require('./claudeService')
  return analyzeChannel(channelName, apiKey)
})

// ─── Custom GPT ──────────────────────────────────────────────────────────────
ipcMain.handle('open-custom-gpt', async () => {
  const gptWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Thumbnail Maker 4.0 — Custom GPT',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  })
  gptWindow.loadURL('https://chatgpt.com/g/g-flgCdvoVQ-thumbnail-maker-4-0')
})

// ─── Misc ─────────────────────────────────────────────────────────────────────
ipcMain.handle('open-output-folder', async () => {
  const outputDir = path.join(__dirname, '..', 'output')
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true })
  return shell.openPath(outputDir)
})
ipcMain.handle('get-env', async (_e, key) => process.env[key] || null)
