import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, loadEnv, PluginOption } from "vite";

import sparkPlugin from "@github/spark/spark-vite-plugin";
import createIconImportProxy from "@github/spark/vitePhosphorIconProxyPlugin";
import { resolve } from 'path'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { join } from 'path'

const projectRoot = process.env.PROJECT_ROOT || import.meta.dirname

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load .env / .env.local — '' prefix means load ALL vars (not just VITE_*)
  const env = loadEnv(mode, process.cwd(), '')

  // Inject all loaded env vars into process.env so Vite plugins (e.g. the
  // Spark plugin's proxy auth) can read them via process.env.GITHUB_TOKEN etc.
  Object.assign(process.env, env)

  return {
    plugins: [
      react(),
      tailwindcss(),
      // DO NOT REMOVE
      createIconImportProxy() as PluginOption,
      sparkPlugin() as PluginOption,
      // ── Dev API proxy (KV store + Azure OpenAI + Azure Speech) ─────────────
      {
        name: 'dev-api-proxy',
        configureServer(server) {
          // ── KV store (file-based, stored in .kv-store/) ─────────────────
          const kvDir = join(projectRoot, '.kv-store')
          if (!existsSync(kvDir)) mkdirSync(kvDir, { recursive: true })

          const kvPath = (key: string) => {
            const safe = key.replace(/[^a-zA-Z0-9_-]/g, '_')
            return join(kvDir, `${safe}.json`)
          }

          server.middlewares.use('/api/kv', async (req: any, res: any) => {
            const key = decodeURIComponent((req.url as string).replace(/^\//, ''))
            if (!key) { res.statusCode = 400; res.end('Bad Request'); return }

            res.setHeader('Content-Type', 'application/json')

            if (req.method === 'GET') {
              const p = kvPath(key)
              if (!existsSync(p)) { res.end('null'); return }
              try { res.end(readFileSync(p, 'utf-8')) } catch { res.end('null') }
              return
            }

            if (req.method === 'PUT') {
              const chunks: Buffer[] = []
              for await (const chunk of req) chunks.push(chunk)
              writeFileSync(kvPath(key), Buffer.concat(chunks).toString(), 'utf-8')
              res.end(JSON.stringify({ ok: true }))
              return
            }

            res.statusCode = 405
            res.end('Method Not Allowed')
          })

          // ── Azure OpenAI chat proxy ─────────────────────────────────────
          server.middlewares.use('/api/chat', async (req: any, res: any) => {
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.end('Method Not Allowed')
              return
            }

            const endpoint = env.AZURE_OPENAI_ENDPOINT
            const apiKey = env.AZURE_OPENAI_KEY
            const deployment = env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o'

            if (!endpoint || !apiKey) {
              res.statusCode = 503
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Azure OpenAI not configured. Add AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_KEY to .env.local' }))
              return
            }

            try {
              const chunks: Buffer[] = []
              for await (const chunk of req) chunks.push(chunk)
              const { prompt, jsonMode = false } = JSON.parse(Buffer.concat(chunks).toString())

              const apiUrl = `${endpoint.replace(/\/$/, '')}/openai/deployments/${deployment}/chat/completions?api-version=2024-08-01-preview`
              const azureRes = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                  'api-key': apiKey,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  messages: [{ role: 'user', content: prompt }],
                  response_format: { type: jsonMode ? 'json_object' : 'text' },
                }),
              })

              const data = await azureRes.json() as any
              res.setHeader('Content-Type', 'application/json')

              if (!azureRes.ok) {
                console.error('[chat-proxy] Azure error:', data)
                res.statusCode = azureRes.status
                res.end(JSON.stringify({ error: data.error?.message || `Azure ${azureRes.status}` }))
              } else {
                res.end(JSON.stringify({ text: data.choices?.[0]?.message?.content || '' }))
              }
            } catch (err: any) {
              console.error('[chat-proxy] error:', err)
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: err.message || 'Internal server error' }))
            }
          })

          // ── Azure Speech transcription proxy ────────────────────────────
          server.middlewares.use('/api/transcribe', async (req: any, res: any) => {
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.end('Method Not Allowed')
              return
            }

            const key = env.AZURE_SPEECH_KEY
            const region = env.AZURE_SPEECH_REGION || 'eastus'

            if (!key || key === 'your_azure_speech_key_here') {
              res.statusCode = 503
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'not_configured' }))
              return
            }

            try {
              // Collect the raw audio body from the request stream
              const chunks: Buffer[] = []
              for await (const chunk of req) chunks.push(chunk)
              const audioBuffer = Buffer.concat(chunks)

              const contentType = (req.headers['content-type'] as string) || 'audio/webm'
              const url =
                `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation` +
                `/cognitiveservices/v1?language=en-US&format=simple`

              const azureRes = await fetch(url, {
                method: 'POST',
                headers: {
                  'Ocp-Apim-Subscription-Key': key,
                  'Content-Type': contentType,
                },
                body: audioBuffer,
              })

              const data = await azureRes.json() as any
              res.setHeader('Content-Type', 'application/json')

              if (!azureRes.ok) {
                console.error('[transcribe-proxy] Azure error:', data)
                res.statusCode = azureRes.status
                res.end(JSON.stringify({ error: data.error?.message || `Azure ${azureRes.status}` }))
              } else if (data.RecognitionStatus === 'Success' && data.DisplayText) {
                res.end(JSON.stringify({ transcript: data.DisplayText }))
              } else {
                // No speech detected — return empty string (not an error)
                console.warn('[transcribe-proxy] Azure recognition status:', data.RecognitionStatus, data)
                res.end(JSON.stringify({ transcript: '' }))
              }
            } catch (err: any) {
              console.error('[transcribe-proxy] error:', err)
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: err.message || 'Internal server error' }))
            }
          })
        },
      },
    ],
    resolve: {
      alias: {
        '@': resolve(projectRoot, 'src')
      }
    },
  }
})
