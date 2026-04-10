const { GoogleGenerativeAI } = require('@google/generative-ai')

const SYSTEM_INSTRUCTION = `You are an expert YouTube thumbnail designer specializing in viral content creation. You have deep knowledge of color psychology, visual hierarchy, and click-through rate optimization.

Always respond with ONLY valid JSON. No markdown, no explanation, no code blocks — just raw JSON.`

const buildPrompt = (prompt) => `Create a YouTube thumbnail concept for: "${prompt}"

Return ONLY this exact JSON structure:
{
  "title": "short descriptive title",
  "hook": "MAIN TEXT (max 4 words, ALL CAPS)",
  "subtext": "supporting line (max 6 words)",
  "colors": ["#hex1", "#hex2", "#hex3"],
  "backgroundColor": "#hexcolor",
  "textColor": "#hexcolor",
  "accentColor": "#hexcolor",
  "layout": "center",
  "style": "bold",
  "elements": ["arrow"],
  "mood": "exciting",
  "fontWeight": "900",
  "hasGlow": true
}

Rules:
- layout: exactly "left", "right", or "center"
- style: exactly "bold", "minimal", "dark", or "colorful"
- mood: exactly "exciting", "mysterious", "educational", or "dramatic"
- elements: array of zero or more: "arrow", "circle", "badge", "star", "lightning"
- colors: exactly 3 hex codes
- hook: max 4 words, ALL CAPS, viral/shocking
- Use vibrant colors that pop on YouTube`

async function generateWithGemini(prompt, apiKey) {
  if (!apiKey) throw new Error('Google Gemini API key is required')

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-pro',
    systemInstruction: SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.9,
      topP: 0.95,
      maxOutputTokens: 1024,
    },
  })

  const result = await model.generateContent(buildPrompt(prompt))
  const raw = result.response.text().trim()

  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Gemini returned invalid response: ' + raw.slice(0, 200))

  const parsed = JSON.parse(jsonMatch[0])
  return normalizeResponse(parsed, prompt)
}

function normalizeResponse(parsed, prompt) {
  return {
    title: parsed.title || prompt,
    hook: (parsed.hook || 'WATCH THIS').toUpperCase(),
    subtext: parsed.subtext || '',
    colors: Array.isArray(parsed.colors) && parsed.colors.length >= 2
      ? parsed.colors : ['#ff6b35', '#1a1a2e', '#ffffff'],
    backgroundColor: parsed.backgroundColor || '#1a1a2e',
    textColor: parsed.textColor || '#ffffff',
    accentColor: parsed.accentColor || '#ffff00',
    layout: ['left', 'right', 'center'].includes(parsed.layout) ? parsed.layout : 'center',
    style: ['bold', 'minimal', 'dark', 'colorful'].includes(parsed.style) ? parsed.style : 'bold',
    elements: Array.isArray(parsed.elements) ? parsed.elements : [],
    mood: parsed.mood || 'exciting',
    fontWeight: parsed.fontWeight || '900',
    hasGlow: Boolean(parsed.hasGlow),
    provider: 'gemini',
  }
}

module.exports = { generateWithGemini }
