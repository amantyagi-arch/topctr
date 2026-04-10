if (typeof window !== 'undefined' && !window.api) {
  const mockIdea = (hook, layout, colors, bg, accent, provider) => ({
    hook, subtext: 'you need to see this',
    colors, backgroundColor: bg, textColor: '#ffffff', accentColor: accent,
    layout, style: 'bold', elements: ['arrow', 'circle'],
    mood: 'exciting', fontWeight: '900', hasGlow: true, provider,
  })

  const mockResearchResult = {
    analysis: 'Fitness YouTube thumbnails consistently use high-contrast imagery with bold text overlays. The most successful channels employ before/after comparisons, extreme close-ups of physique transformations, and bright accent colors (typically red, yellow, or green) against dark backgrounds. Text is minimal but impactful, usually 2-4 words maximum.',
    concepts: [
      {
        hook: 'I LOST 50LBS',
        subtext: 'in 90 days',
        colors: ['#ff0000', '#000000', '#ffffff'],
        layout: 'left',
        elements: ['arrow', 'badge'],
        reasoning: 'Before/after transformation hooks generate massive curiosity and CTR in the fitness niche.',
      },
      {
        hook: 'NEVER DO THIS',
        subtext: 'at the gym',
        colors: ['#ffff00', '#1a1a2e', '#ff0000'],
        layout: 'center',
        elements: ['circle', 'arrow'],
        reasoning: 'Negative framing with warning language creates urgency and fear of missing out.',
      },
      {
        hook: 'SECRET METHOD',
        subtext: 'pros use daily',
        colors: ['#00ff88', '#0a0a0f', '#ffffff'],
        layout: 'right',
        elements: ['lightning', 'badge'],
        reasoning: 'Exclusivity and insider knowledge appeals strongly to fitness enthusiasts.',
      },
      {
        hook: 'ABS IN 30 DAYS',
        subtext: 'no equipment needed',
        colors: ['#ff6b35', '#000000', '#ffff00'],
        layout: 'center',
        elements: ['arrow'],
        reasoning: 'Specific timeframe promises create measurable expectations and drive clicks.',
      },
      {
        hook: 'STOP EATING THIS',
        subtext: 'killing your gains',
        colors: ['#dc2626', '#0d1117', '#ffffff'],
        layout: 'left',
        elements: ['circle', 'badge'],
        reasoning: 'Diet-related warnings with strong negative consequences perform exceptionally well.',
      },
      {
        hook: 'ONE EXERCISE',
        subtext: 'changes everything',
        colors: ['#7c3aed', '#000000', '#00ff88'],
        layout: 'center',
        elements: ['lightning'],
        reasoning: 'Simplicity hooks (one thing, one exercise) outperform complex titles.',
      },
      {
        hook: 'DOCTOR REACTS',
        subtext: 'to my bloodwork',
        colors: ['#0ea5e9', '#0a0a0f', '#ffffff'],
        layout: 'right',
        elements: ['badge'],
        reasoning: 'Authority figures reacting adds credibility and dramatic tension.',
      },
      {
        hook: 'I TRIED IT',
        subtext: 'for 365 days',
        colors: ['#f59e0b', '#1a1a2e', '#ffffff'],
        layout: 'left',
        elements: ['arrow', 'circle'],
        reasoning: 'Long-term challenge documentation creates investment in the outcome.',
      },
      {
        hook: 'WHY YOU\'RE WEAK',
        subtext: 'the real reason',
        colors: ['#ef4444', '#000000', '#ffff00'],
        layout: 'center',
        elements: ['lightning', 'arrow'],
        reasoning: 'Direct confrontation with the viewer ego drives engagement through emotional response.',
      },
      {
        hook: 'BULK VS CUT',
        subtext: 'which is better?',
        colors: ['#22c55e', '#0a0a0f', '#ff0000'],
        layout: 'center',
        elements: ['arrow'],
        reasoning: 'Comparison/versus formats create debate and encourage clicks to find the answer.',
      },
    ],
    ctrInsights: 'Top fitness thumbnails achieve 8-12% CTR by combining emotional facial expressions with bold 2-3 word hooks. Red and yellow accents on dark backgrounds consistently outperform other color schemes. Split-frame layouts showing contrast (before/after, good/bad) drive 40% more clicks than single-image layouts.',
    patterns: 'Key patterns: (1) Large face taking up 40-60% of thumbnail, (2) Maximum 3 words of text, (3) High saturation accent colors, (4) Dark vignette backgrounds, (5) Arrows or circles highlighting key elements, (6) Before/after or comparison splits.',
  }

  const mockChannelResult = {
    channelName: 'Jeff Nippard',
    colorPalette: ['#1a1a2e', '#ffffff', '#ff4444', '#00aaff', '#ffcc00'],
    fontStyle: 'Bold sans-serif (similar to Impact or Bebas Neue), white with black outline, typically 2-3 words maximum',
    layoutPattern: 'Subject on one side (usually right), text on the other. Clean backgrounds with subtle gradients. Occasional split-screen comparisons.',
    recurringElements: [
      'Clean scientific-looking graphs or diagrams',
      'Professional lighting on subject',
      'Minimal text with maximum impact',
      'Red/blue color coding for contrast',
      'Occasional question marks or arrows',
    ],
    sampleConcepts: [
      {
        hook: 'SCIENCE SAYS',
        colors: ['#1a1a2e', '#ffffff', '#00aaff'],
        layout: 'left',
      },
      {
        hook: 'STOP DOING',
        colors: ['#0a0a0f', '#ff4444', '#ffffff'],
        layout: 'right',
      },
      {
        hook: 'THE TRUTH',
        colors: ['#0d1117', '#ffcc00', '#ffffff'],
        layout: 'center',
      },
    ],
  }

  window.api = {
    generateThumbnail: async () => mockIdea('YOU WON\'T BELIEVE', 'center', ['#1a1a2e','#e94560','#ffffff'], '#1a1a2e', '#e94560', 'claude'),
    generateThumbnailGemini: async () => mockIdea('MIND BLOWN', 'left', ['#0d1117','#0ea5e9','#ffffff'], '#0d1117', '#0ea5e9', 'gemini'),
    generateThumbnailOpenAI: async () => mockIdea('INSANE RESULT', 'right', ['#064e3b','#34d399','#ffffff'], '#064e3b', '#34d399', 'openai'),
    batchGenerate: async ({ prompts }) => prompts.map((_, i) => ({
      success: true,
      data: [
        mockIdea('YOU WON\'T BELIEVE', 'center', ['#1a1a2e','#e94560','#fff'], '#1a1a2e', '#e94560', 'claude'),
        mockIdea('MIND BLOWN', 'left', ['#0d1117','#0ea5e9','#fff'], '#0d1117', '#0ea5e9', 'gemini'),
        mockIdea('INSANE RESULT', 'right', ['#064e3b','#34d399','#fff'], '#064e3b', '#34d399', 'openai'),
      ][i % 3],
    })),
    exportThumbnail: async ({ filename }) => ({ success: true, path: `/output/${filename}` }),
    uploadImage: async () => null,
    removeBackground: async () => ({ success: false, error: 'Not available in preview' }),
    saveProject: async ({ name }) => ({ success: true, name }),
    loadProject: async () => ({ success: false, error: 'Not available in preview' }),
    listProjects: async () => ({ success: true, projects: [] }),
    deleteProject: async () => ({ success: true }),
    openOutputFolder: async () => {},
    getEnv: async (key) => key === 'CLAUDE_API_KEY' ? 'sk-ant-preview-mock' : null,
    uploadFont: async () => null,
    openCustomGPT: async () => {
      window.open('https://chatgpt.com/g/g-flgCdvoVQ-thumbnail-maker-4-0', '_blank')
      return { success: true }
    },
    researchTopic: async ({ topic }) => {
      await new Promise(r => setTimeout(r, 1500))
      return mockResearchResult
    },
    analyzeChannel: async ({ channelName }) => {
      await new Promise(r => setTimeout(r, 1500))
      return { ...mockChannelResult, channelName: channelName || mockChannelResult.channelName }
    },
  }
}
