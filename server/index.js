// server/index.js — production Express server
// Serves the built Vite frontend and proxies API calls server-side
// so no Azure credentials are ever exposed to the browser.

import express from 'express'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const app = express()
const PORT = process.env.PORT || 8080

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))
// Keep raw body for audio uploads (multipart handled separately)
app.use('/api/transcribe', express.raw({ type: '*/*', limit: '25mb' }))

// ── KV Store (file-based JSON) ─────────────────────────────────────────────
// Azure App Service mounts a persistent filesystem at /home — use that in prod.
// Locally falls back to a .kv-store/ folder next to server/.
const dataDir = process.env.DATA_DIR
  || (process.env.HOME === '/home' ? '/home/.kv-store' : join(__dirname, '..', '.kv-store'))

if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true })

function kvPath(key) {
  // Sanitise key to prevent path traversal
  const safe = key.replace(/[^a-zA-Z0-9_-]/g, '_')
  return join(dataDir, `${safe}.json`)
}

app.get('/api/kv/:key', (req, res) => {
  const p = kvPath(req.params.key)
  if (!existsSync(p)) return res.json(null)
  try {
    res.json(JSON.parse(readFileSync(p, 'utf-8')))
  } catch {
    res.json(null)
  }
})

app.put('/api/kv/:key', (req, res) => {
  writeFileSync(kvPath(req.params.key), JSON.stringify(req.body), 'utf-8')
  res.json({ ok: true })
})

// ── Azure OpenAI chat proxy ────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT
  const apiKey = process.env.AZURE_OPENAI_KEY
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o'

  if (!endpoint || !apiKey) {
    return res.status(503).json({
      error: 'Azure OpenAI not configured. Set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_KEY.',
    })
  }

  try {
    const { prompt, jsonMode = false } = req.body
    const apiUrl =
      `${endpoint.replace(/\/$/, '')}/openai/deployments/${deployment}` +
      `/chat/completions?api-version=2024-08-01-preview`

    const azureRes = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: jsonMode ? 'json_object' : 'text' },
      }),
    })

    const data = await azureRes.json()
    if (!azureRes.ok) {
      console.error('[chat] Azure error:', data)
      return res.status(azureRes.status).json({ error: data.error?.message || `Azure ${azureRes.status}` })
    }
    res.json({ text: data.choices?.[0]?.message?.content || '' })
  } catch (err) {
    console.error('[chat] error:', err)
    res.status(500).json({ error: err.message || 'Internal server error' })
  }
})

// ── Azure Speech transcription proxy ──────────────────────────────────────
app.post('/api/transcribe', async (req, res) => {
  const key = process.env.AZURE_SPEECH_KEY
  const region = process.env.AZURE_SPEECH_REGION || 'eastus'

  if (!key) return res.status(503).json({ error: 'not_configured' })

  try {
    const contentType = req.headers['content-type'] || 'audio/webm'
    const url =
      `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation` +
      `/cognitiveservices/v1?language=en-US&format=simple`

    const azureRes = await fetch(url, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': contentType },
      body: req.body,
    })

    const data = await azureRes.json()
    if (!azureRes.ok) {
      return res.status(azureRes.status).json({ error: data.error?.message || `Azure ${azureRes.status}` })
    }
    if (data.RecognitionStatus === 'Success' && data.DisplayText) {
      return res.json({ transcript: data.DisplayText })
    }
    res.json({ transcript: '' })
  } catch (err) {
    console.error('[transcribe] error:', err)
    res.status(500).json({ error: err.message || 'Internal server error' })
  }
})

// ── Serve static Vite build ────────────────────────────────────────────────
const distPath = join(__dirname, '..', 'dist')
app.use(express.static(distPath))

// SPA fallback — all non-API routes serve index.html
app.get('*', (_req, res) => {
  res.sendFile(join(distPath, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`[server] listening on port ${PORT}`)
})
