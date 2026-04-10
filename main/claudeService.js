const Anthropic = require('@anthropic-ai/sdk')

const SYSTEM_PROMPT = `You are an expert YouTube thumbnail designer with deep knowledge of viral content patterns, color psychology, and visual hierarchy. You create thumbnail concepts optimized for maximum click-through rates.

Always respond with ONLY valid JSON. No markdown, no explanation, just raw JSON.`

const USER_PROMPT_TEMPLATE = (prompt) => `Create a YouTube thumbnail concept for: "${prompt}"

Return ONLY this JSON structure with no other text:
{
  "title": "short descriptive title for this thumbnail",
  "hook": "MAIN TEXT (max 4 words, ALL CAPS, punchy)",
  "subtext": "supporting text (optional, max 6 words)",
  "colors": ["#primaryHex", "#secondaryHex", "#accentHex"],
  "backgroundColor": "#hexcolor",
  "textColor": "#hexcolor",
  "accentColor": "#hexcolor",
  "layout": "left",
  "style": "bold",
  "elements": ["arrow", "circle", "badge"],
  "mood": "exciting",
  "fontWeight": "900",
  "hasGlow": true
}

Rules:
- layout must be exactly: "left", "right", or "center"
- style must be exactly: "bold", "minimal", "dark", or "colorful"
- mood must be exactly: "exciting", "mysterious", "educational", or "dramatic"
- elements array contains zero or more of: "arrow", "circle", "badge", "star", "lightning"
- colors array must have exactly 3 hex colors
- hook should be SHOCKING or CURIOSITY-INDUCING
- Make it look like MrBeast, Veritasium, or Linus Tech Tips style`

async function generateThumbnailIdea(prompt, apiKey) {
  if (!apiKey) throw new Error('Claude API key is required')

  const client = new Anthropic({ apiKey })

  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: USER_PROMPT_TEMPLATE(prompt) },
    ],
  })

  const raw = message.content[0]?.text?.trim() || ''

  // Extract JSON even if wrapped in markdown
  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Claude returned invalid JSON: ' + raw.slice(0, 200))

  const parsed = JSON.parse(jsonMatch[0])

  // Validate and normalize required fields
  return {
    title: parsed.title || prompt,
    hook: (parsed.hook || 'CLICK NOW').toUpperCase(),
    subtext: parsed.subtext || '',
    colors: Array.isArray(parsed.colors) && parsed.colors.length >= 2
      ? parsed.colors
      : ['#ff6b35', '#1a1a2e', '#ffffff'],
    backgroundColor: parsed.backgroundColor || parsed.colors?.[0] || '#1a1a2e',
    textColor: parsed.textColor || '#ffffff',
    accentColor: parsed.accentColor || parsed.colors?.[2] || '#ffff00',
    layout: ['left', 'right', 'center'].includes(parsed.layout) ? parsed.layout : 'center',
    style: ['bold', 'minimal', 'dark', 'colorful'].includes(parsed.style) ? parsed.style : 'bold',
    elements: Array.isArray(parsed.elements) ? parsed.elements : [],
    mood: parsed.mood || 'exciting',
    fontWeight: parsed.fontWeight || '900',
    hasGlow: Boolean(parsed.hasGlow),
  }
}

// ─── Research Topic ──────────────────────────────────────────────────────────
async function researchTopic(topic, apiKey) {
  if (!apiKey) throw new Error('Claude API key is required')

  const client = new Anthropic({ apiKey })

  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    system: `You are a YouTube thumbnail research expert. Analyze trending thumbnails and CTR patterns. Always respond with ONLY valid JSON.`,
    messages: [{
      role: 'user',
      content: `Research the topic "${topic}" for YouTube thumbnails. Analyze what makes thumbnails in this niche get high CTR.

Return ONLY this JSON:
{
  "analysis": "2-3 paragraph analysis of thumbnail trends in this niche",
  "ctrInsights": "specific CTR optimization tips for this topic",
  "patterns": ["pattern1", "pattern2", "pattern3", "pattern4", "pattern5"],
  "concepts": [
    {
      "hook": "MAIN TEXT (max 4 words, ALL CAPS)",
      "subtext": "supporting text",
      "colors": ["#hex1", "#hex2", "#hex3"],
      "backgroundColor": "#hex",
      "textColor": "#hex",
      "accentColor": "#hex",
      "layout": "left|right|center",
      "style": "bold|minimal|dark|colorful",
      "elements": ["arrow","circle","badge","star","lightning"],
      "mood": "exciting|mysterious|educational|dramatic",
      "fontWeight": "900",
      "hasGlow": true,
      "reasoning": "why this concept would get clicks"
    }
  ]
}

Generate exactly 10 unique concepts. Each should have different visual approaches.`
    }],
  })

  const raw = message.content[0]?.text?.trim() || ''
  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Invalid response from Claude')
  return JSON.parse(jsonMatch[0])
}

// ─── Analyze Channel ─────────────────────────────────────────────────────────
async function analyzeChannel(channelName, apiKey) {
  if (!apiKey) throw new Error('Claude API key is required')

  const client = new Anthropic({ apiKey })

  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    system: `You are a YouTube channel branding analyst. You analyze channel thumbnail styles and provide replicable design specs. Always respond with ONLY valid JSON.`,
    messages: [{
      role: 'user',
      content: `Analyze the YouTube channel "${channelName}" thumbnail style.

Return ONLY this JSON:
{
  "channelName": "${channelName}",
  "palette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
  "fontStyle": "description of their typical font choices",
  "layoutPattern": "description of their common layout pattern",
  "recurringElements": ["element1", "element2", "element3"],
  "concepts": [
    {
      "hook": "EXAMPLE TEXT",
      "subtext": "supporting text",
      "colors": ["#hex1", "#hex2", "#hex3"],
      "backgroundColor": "#hex",
      "textColor": "#hex",
      "accentColor": "#hex",
      "layout": "left|right|center",
      "style": "bold|minimal|dark|colorful",
      "elements": ["arrow","circle","badge"],
      "mood": "exciting|mysterious|educational|dramatic",
      "fontWeight": "900",
      "hasGlow": false
    }
  ]
}

Generate 5 sample concepts that match this channel's visual identity.`
    }],
  })

  const raw = message.content[0]?.text?.trim() || ''
  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Invalid response from Claude')
  return JSON.parse(jsonMatch[0])
}

module.exports = { generateThumbnailIdea, researchTopic, analyzeChannel }
