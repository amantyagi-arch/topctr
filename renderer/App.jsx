import React, { useRef, useState, useCallback, useEffect } from 'react'
import CanvasEditor from './components/CanvasEditor'
import PromptPanel from './components/PromptPanel'
import Toolbar from './components/Toolbar'
import AssetPanel from './components/AssetPanel'
import ExportPanel from './components/ExportPanel'
import ResearchPanel from './components/ResearchPanel'
import ChannelAnalyzer from './components/ChannelAnalyzer'
import { applyTemplate } from './services/templateEngine'
import { saveProject, loadProject } from './services/storageService'

const PROVIDERS = {
  claude:  { label: 'Claude',  color: 'from-violet-600 to-indigo-600', dot: 'bg-violet-400', fn: 'generateThumbnail' },
  gemini:  { label: 'Gemini',  color: 'from-sky-500 to-cyan-500',      dot: 'bg-sky-400',    fn: 'generateThumbnailGemini' },
  openai:  { label: 'ChatGPT', color: 'from-emerald-500 to-teal-500',  dot: 'bg-emerald-400', fn: 'generateThumbnailOpenAI' },
}

const SIDEBAR_ITEMS = [
  { id: 'tools',    label: 'Tools',    icon: 'M3 6h18M3 12h18M3 18h18' },
  { id: 'assets',   label: 'Assets',   icon: 'M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5zM14 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5zM4 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4zM14 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4z' },
  { id: 'research', label: 'Research', icon: 'M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z' },
  { id: 'channel',  label: 'Channel',  icon: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7zM12 9v0a3 3 0 0 1 0 6v0a3 3 0 0 1 0-6z' },
  { id: 'gpt',      label: 'GPT',      icon: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3' },
  { id: 'export',   label: 'Export',   icon: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3' },
]

export default function App() {
  const canvasRef = useRef(null)
  const [selectedObj, setSelectedObj]   = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [provider, setProvider]         = useState('claude')
  const [apiKeys, setApiKeys]           = useState({ claude: '', gemini: '', openai: '' })
  const [activeSection, setActiveSection] = useState('tools')
  const [toast, setToast]               = useState(null)
  const [lastIdea, setLastIdea]         = useState(null)
  const [batchResults, setBatchResults] = useState([])
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [customFonts, setCustomFonts]   = useState([])

  const addCustomFont = useCallback(async (fontData) => {
    try {
      const { name, dataUrl } = fontData
      // Convert base64 data URL to ArrayBuffer directly (no network fetch)
      const base64 = dataUrl.split(',')[1]
      const binaryStr = atob(base64)
      const bytes = new Uint8Array(binaryStr.length)
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i)
      }
      const fontFace = new FontFace(name, bytes.buffer)
      await fontFace.load()
      document.fonts.add(fontFace)
      setCustomFonts(prev => {
        if (prev.some(f => f.name === name)) return prev
        return [...prev, { name, dataUrl }]
      })
      notify(`Font "${name}" loaded`)
    } catch (e) {
      notify('Failed to load font: ' + e.message, 'error')
    }
  }, [])

  useEffect(() => {
    Promise.all([
      window.api?.getEnv('CLAUDE_API_KEY'),
      window.api?.getEnv('GEMINI_API_KEY'),
      window.api?.getEnv('OPENAI_API_KEY'),
    ]).then(([c, g, o]) => {
      setApiKeys(k => ({ ...k, claude: c || k.claude, gemini: g || k.gemini, openai: o || k.openai }))
    })
  }, [])

  const notify = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [])

  const getKey = useCallback(() => apiKeys[provider], [apiKeys, provider])

  const handleGenerate = useCallback(async (prompt) => {
    const key = getKey()
    if (!key?.trim()) { setShowKeyModal(true); return }
    setIsGenerating(true); setBatchResults([])
    try {
      const idea = await window.api[PROVIDERS[provider].fn]({ prompt, apiKey: key })
      if (idea?.error) throw new Error(idea.error)
      setLastIdea(idea)
      await applyIdeaToCanvas(idea)
      notify(`Generated with ${PROVIDERS[provider].label}`)
    } catch (e) {
      notify(e.message || 'Generation failed', 'error')
    } finally { setIsGenerating(false) }
  }, [provider, getKey, notify])

  const handleBatch = useCallback(async (prompt) => {
    const key = getKey()
    if (!key?.trim()) { setShowKeyModal(true); return }
    setIsGenerating(true); setBatchResults([])
    try {
      const prompts = [prompt, `${prompt} — variation 2`, `${prompt} — variation 3`]
      const results = await window.api.batchGenerate({ prompts, apiKey: key, provider })
      setBatchResults(results.filter(r => r.success))
      notify(`${results.filter(r => r.success).length} variations ready`)
    } catch (e) {
      notify(e.message || 'Batch failed', 'error')
    } finally { setIsGenerating(false) }
  }, [provider, getKey, notify])

  const applyIdeaToCanvas = useCallback(async (idea) => {
    const cv = canvasRef.current; if (!cv) return
    cv.clearCanvas()
    await cv.setBackground(idea.backgroundColor || '#1a1a2e')
    cv.addGradientOverlay(idea.colors?.[0] || '#1a1a2e', idea.colors?.[1] || '#000', idea.layout)

    const hookX = idea.layout === 'left' ? 340 : idea.layout === 'right' ? 940 : 640
    const shadow = idea.hasGlow
      ? `${idea.accentColor || '#ffff00'} 0px 0px 30px`
      : 'rgba(0,0,0,0.95) 4px 4px 20px'

    cv.addText({
      text: idea.hook,
      left: hookX, top: idea.subtext ? 280 : 340,
      fontSize: idea.hook.length > 12 ? 80 : 104,
      fill: idea.textColor || '#ffffff',
      stroke: '#000000', strokeWidth: 4,
      fontFamily: 'Impact, Arial Black, sans-serif',
      fontWeight: '900', shadow, textAlign: idea.layout === 'center' ? 'center' : 'left',
    })

    if (idea.subtext) {
      cv.addText({
        text: idea.subtext.toUpperCase(), left: hookX, top: 440,
        fontSize: 44, fill: idea.accentColor || '#ffff00',
        stroke: '#000000', strokeWidth: 2,
        fontFamily: 'Oswald, Impact, sans-serif', fontWeight: '700',
        shadow: 'rgba(0,0,0,0.8) 2px 2px 8px',
        textAlign: idea.layout === 'center' ? 'center' : 'left',
      })
    }

    if (idea.elements?.includes('arrow')) cv.addArrow({ left: idea.layout === 'left' ? 560 : 680, top: 300, fill: idea.accentColor || '#ff0000' })
    if (idea.elements?.includes('circle')) cv.addCircle({ left: idea.layout === 'right' ? 200 : 1100, top: 100, radius: 80, fill: 'rgba(255,255,0,0.1)', stroke: idea.accentColor || '#ffff00', strokeWidth: 4 })
    if (idea.elements?.includes('badge')) cv.addBadge({ text: 'VIRAL', left: idea.layout === 'left' ? 100 : 1180, top: 60, fill: idea.accentColor || '#ff6b35' })
    if (idea.elements?.includes('lightning')) cv.addLightning({ left: 80, top: 80, fill: idea.accentColor || '#ffff00' })
  }, [])

  const handleApplyTemplate = useCallback(async (id) => {
    const cv = canvasRef.current; if (!cv) return
    const t = applyTemplate(id)
    cv.clearCanvas()
    await cv.setBackground(t.backgroundColor)
    for (const obj of t.objects || []) {
      if (obj.type === 'text') cv.addText(obj)
      else if (obj.type === 'rect') cv.addRect(obj)
      else if (obj.type === 'circle') cv.addCircle(obj)
      else if (obj.type === 'arrow') cv.addArrow(obj)
      else if (obj.type === 'lightning') cv.addLightning(obj)
    }
    notify(`Template "${t.name}" applied`)
  }, [notify])

  const handleSave = useCallback(async (name) => {
    const cv = canvasRef.current; if (!cv) return
    const r = await saveProject(name, cv.getCanvasJSON())
    r.success ? notify('Project saved') : notify(r.error, 'error')
  }, [notify])

  const handleLoad = useCallback(async (name) => {
    const cv = canvasRef.current; if (!cv) return
    const r = await loadProject(name)
    if (r.success) { cv.loadFromJSON(r.data.canvas); notify(`"${r.data.name}" loaded`) }
    else notify(r.error, 'error')
  }, [notify])

  const handleExport = useCallback(async () => {
    const cv = canvasRef.current; if (!cv) return
    const r = await window.api.exportThumbnail({ dataUrl: cv.toDataURL(), filename: `topctr-${Date.now()}.png` })
    r.success ? notify('Exported to /output') : notify(r.error, 'error')
  }, [notify])

  // Left panel content (wide panels for research/channel/gpt)
  const isWidePanel = ['research', 'channel', 'gpt'].includes(activeSection)

  const renderLeftContent = () => {
    switch (activeSection) {
      case 'tools':    return <Toolbar canvasRef={canvasRef} onUploadImage={() => window.api.uploadImage().then(d => d && canvasRef.current?.addImage(d))} customFonts={customFonts} onAddCustomFont={addCustomFont} />
      case 'assets':   return <AssetPanel canvasRef={canvasRef} onApplyTemplate={handleApplyTemplate} />
      case 'export':   return <ExportPanel onExport={handleExport} onSave={handleSave} onLoad={handleLoad} />
      case 'research': return <ResearchPanel canvasRef={canvasRef} apiKeys={apiKeys} applyIdeaToCanvas={applyIdeaToCanvas} notify={notify} />
      case 'channel':  return <ChannelAnalyzer canvasRef={canvasRef} apiKeys={apiKeys} applyIdeaToCanvas={applyIdeaToCanvas} notify={notify} />
      case 'gpt':      return <CustomGPTPanel />
      default: return null
    }
  }

  return (
    <div className="h-screen flex flex-col bg-black text-zinc-200 overflow-hidden select-none">
      {/* Titlebar */}
      <div className="h-11 flex items-center px-4 shrink-0 drag-region border-b border-white/[0.04] bg-black">
        <div className="flex items-center gap-1.5 no-drag">
          <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
          <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
          <div className="w-3 h-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex items-center gap-2 ml-5 no-drag">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-lg">
            <span className="text-white text-xs font-black">TC</span>
          </div>
          <span className="font-bold text-sm text-white tracking-tight" style={{ fontFamily: 'Syne, Inter, sans-serif' }}>Topctr</span>
          <span className="text-[10px] text-zinc-600 font-medium ml-1 hidden sm:block">AI Thumbnail Studio</span>
        </div>
        <div className="flex-1" />
        {/* Provider Switcher */}
        <div className="no-drag flex items-center gap-0.5 bg-white/[0.03] rounded-xl p-1 border border-white/[0.06]">
          {Object.entries(PROVIDERS).map(([id, p]) => (
            <button
              key={id}
              onClick={() => setProvider(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                provider === id
                  ? `bg-gradient-to-r ${p.color} text-white shadow-sm`
                  : 'text-zinc-600 hover:text-zinc-300'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${provider === id ? 'bg-white' : p.dot}`} />
              {p.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowKeyModal(true)}
          className="no-drag ml-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                     bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-zinc-500 hover:text-zinc-200 transition-all duration-200"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
          </svg>
          Keys
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-14 bg-black border-r border-white/[0.04] flex flex-col items-center py-3 gap-1 shrink-0">
          {SIDEBAR_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              title={item.label}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 group relative ${
                activeSection === item.id
                  ? 'bg-white/[0.06] text-white'
                  : 'text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.03]'
              }`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              {/* Tooltip */}
              <span className="absolute left-12 px-2 py-1 bg-zinc-900 border border-white/10 text-[10px] text-white rounded-lg
                             opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 whitespace-nowrap z-50">
                {item.label}
              </span>
              {activeSection === item.id && (
                <span className="absolute left-0 w-0.5 h-5 bg-gradient-to-b from-violet-500 to-blue-500 rounded-r-full" />
              )}
            </button>
          ))}
        </div>

        {/* Left Panel */}
        <div className={`${isWidePanel ? 'w-96' : 'w-56'} bg-black border-r border-white/[0.04] flex flex-col shrink-0 transition-all duration-200`}>
          <div className="flex-1 overflow-y-auto scroll-area">
            {renderLeftContent()}
          </div>
        </div>

        {/* Center: Canvas */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-black">
          <CanvasEditor
            ref={canvasRef}
            onObjectSelected={setSelectedObj}
            onSelectionCleared={() => setSelectedObj(null)}
          />
        </div>

        {/* Right Panel */}
        <div className="w-72 bg-black border-l border-white/[0.04] flex flex-col shrink-0">
          <PromptPanel
            provider={provider}
            providers={PROVIDERS}
            onGenerate={handleGenerate}
            onBatch={handleBatch}
            isGenerating={isGenerating}
            lastIdea={lastIdea}
            batchResults={batchResults}
            onApplyBatch={(idea) => { setLastIdea(idea); applyIdeaToCanvas(idea) }}
            selectedObject={selectedObj}
            canvasRef={canvasRef}
            customFonts={customFonts}
          />
        </div>
      </div>

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowKeyModal(false)}>
          <div className="bg-[#0d0d12] border border-white/[0.08] rounded-2xl p-6 w-[440px] shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white mb-1">API Keys</h2>
            <p className="text-xs text-zinc-500 mb-5">Stored locally. Never sent anywhere except the respective provider.</p>
            {Object.entries(PROVIDERS).map(([id, p]) => (
              <div key={id} className="mb-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-zinc-400 mb-1.5">
                  <span className={`w-2 h-2 rounded-full ${p.dot}`} />
                  {p.label} API Key
                </label>
                <input
                  type="password"
                  placeholder={id === 'claude' ? 'sk-ant-...' : id === 'gemini' ? 'AIza...' : 'sk-...'}
                  value={apiKeys[id]}
                  onChange={e => setApiKeys(k => ({ ...k, [id]: e.target.value }))}
                  className="input-field text-xs font-mono"
                />
              </div>
            ))}
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowKeyModal(false)} className="btn-ai flex-1">Save</button>
              <button onClick={() => setShowKeyModal(false)} className="btn-secondary flex-1">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 right-5 flex items-center gap-2.5 px-4 py-3 rounded-2xl text-sm font-medium z-50
          shadow-2xl border transition-all backdrop-blur-sm ${
          toast.type === 'error'
            ? 'bg-red-950/90 border-red-500/20 text-red-200'
            : 'bg-[#111]/95 border-white/[0.06] text-zinc-100'
        }`}>
          <span className={`w-2 h-2 rounded-full shrink-0 ${toast.type === 'error' ? 'bg-red-400' : 'bg-emerald-400'}`} />
          {toast.msg}
        </div>
      )}
    </div>
  )
}

// Custom GPT embedded panel
function CustomGPTPanel() {
  const [isFrameLoaded, setIsFrameLoaded] = useState(false)

  const openInNewWindow = () => {
    window.api?.openCustomGPT()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/[0.04] shrink-0">
        <h2 className="text-base font-bold text-white mb-1">Thumbnail Maker 4.0</h2>
        <p className="text-xs text-zinc-500 mb-3">Custom GPT — no API key needed</p>
        <button onClick={openInNewWindow} className="btn-ai w-full text-xs">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          Open Thumbnail Maker 4.0
        </button>
      </div>
      <div className="flex-1 relative">
        <iframe
          src="https://chatgpt.com/g/g-flgCdvoVQ-thumbnail-maker-4-0"
          className="w-full h-full border-0"
          onLoad={() => setIsFrameLoaded(true)}
          title="Thumbnail Maker 4.0"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        />
        {!isFrameLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black gap-3">
            <span className="spinner w-6 h-6" />
            <p className="text-xs text-zinc-500">Loading Custom GPT...</p>
          </div>
        )}
      </div>
    </div>
  )
}
