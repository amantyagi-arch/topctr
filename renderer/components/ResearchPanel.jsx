import React, { useState, useCallback } from 'react'

export default function ResearchPanel({ canvasRef, apiKeys, applyIdeaToCanvas, notify }) {
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleResearch = useCallback(async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await window.api.researchTopic({ topic: topic.trim(), apiKey: apiKeys?.claude || '' })
      if (res?.error) throw new Error(res.error)
      setResult(res)
    } catch (e) {
      setError(e.message || 'Research failed')
    } finally {
      setLoading(false)
    }
  }, [topic, apiKeys])

  const applyConcept = useCallback((concept) => {
    if (!canvasRef?.current || !applyIdeaToCanvas) return
    const idea = {
      hook: concept.hook,
      subtext: concept.subtext || '',
      colors: concept.colors || ['#1a1a2e', '#e94560', '#ffffff'],
      backgroundColor: concept.colors?.[1] || '#1a1a2e',
      textColor: '#ffffff',
      accentColor: concept.colors?.[0] || '#ff0000',
      layout: concept.layout || 'center',
      style: 'bold',
      elements: concept.elements || ['arrow'],
      mood: 'exciting',
      fontWeight: '900',
      hasGlow: true,
    }
    applyIdeaToCanvas(idea)
    notify?.('Concept applied to canvas')
  }, [canvasRef, applyIdeaToCanvas, notify])

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-white/[0.04]">
        <h2 className="text-base font-bold text-white mb-1">Research</h2>
        <p className="text-xs text-zinc-500">Analyze thumbnail strategies for any niche using Claude AI</p>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-white/[0.04]">
        <div className="flex gap-2">
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleResearch()}
            placeholder="e.g. fitness youtube, tech reviews..."
            className="input-field flex-1"
          />
          <button
            onClick={handleResearch}
            disabled={loading || !topic.trim()}
            className="btn-ai px-4 shrink-0"
          >
            {loading ? <span className="spinner" /> : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            )}
          </button>
        </div>
        <div className="flex gap-2 mt-2 flex-wrap">
          {['fitness youtube', 'tech reviews', 'cooking', 'gaming', 'finance'].map(s => (
            <button
              key={s}
              onClick={() => { setTopic(s); }}
              className="text-[10px] text-zinc-600 hover:text-zinc-300 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] px-2 py-1 rounded-lg transition-all duration-200"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto scroll-area">
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <span className="spinner w-6 h-6" />
            <p className="text-xs text-zinc-500">Analyzing thumbnail strategies...</p>
          </div>
        )}

        {error && (
          <div className="p-4">
            <div className="card-sm border-red-500/20 bg-red-500/[0.05]">
              <p className="text-xs text-red-400">{error}</p>
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="p-4 space-y-4">
            {/* Analysis */}
            <div className="card">
              <h3 className="text-xs font-bold text-white mb-2 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
                Analysis
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{result.analysis}</p>
            </div>

            {/* CTR Insights */}
            <div className="card">
              <h3 className="text-xs font-bold text-white mb-2 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-400">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
                CTR Insights
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{result.ctrInsights}</p>
            </div>

            {/* Patterns */}
            <div className="card">
              <h3 className="text-xs font-bold text-white mb-2 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                Patterns
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{result.patterns}</p>
            </div>

            {/* Concepts */}
            <div>
              <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Thumbnail Concepts ({result.concepts?.length || 0})
              </h3>
              <div className="space-y-3">
                {result.concepts?.map((concept, i) => (
                  <div key={i} className="card-hover group">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-white">{concept.hook}</p>
                        {concept.subtext && (
                          <p className="text-xs text-zinc-500 mt-0.5">{concept.subtext}</p>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-600 bg-white/[0.03] px-2 py-0.5 rounded-full shrink-0 ml-2">
                        {concept.layout}
                      </span>
                    </div>
                    {/* Colors */}
                    <div className="flex items-center gap-1.5 mb-2">
                      {concept.colors?.map((c, ci) => (
                        <div
                          key={ci}
                          className="w-5 h-5 rounded-md border border-white/10 shrink-0"
                          style={{ backgroundColor: c }}
                          title={c}
                        />
                      ))}
                      {concept.elements?.length > 0 && (
                        <div className="flex gap-1 ml-2">
                          {concept.elements.map((el, ei) => (
                            <span key={ei} className="text-[9px] bg-white/[0.04] text-zinc-500 px-1.5 py-0.5 rounded">
                              {el}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* Reasoning */}
                    <p className="text-[11px] text-zinc-600 leading-relaxed mb-3">{concept.reasoning}</p>
                    {/* Apply button */}
                    <button
                      onClick={() => applyConcept(concept)}
                      className="w-full btn-secondary text-xs py-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200"
                    >
                      Apply to Canvas
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!result && !loading && !error && (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-600">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </div>
            <p className="text-sm text-zinc-500 mb-1">Enter a topic to research</p>
            <p className="text-xs text-zinc-600">Claude will analyze top thumbnail strategies for your niche</p>
          </div>
        )}
      </div>
    </div>
  )
}
