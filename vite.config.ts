import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, loadEnv, PluginOption } from "vite";

import sparkPlugin from "@github/spark/spark-vite-plugin";
import createIconImportProxy from "@github/spark/vitePhosphorIconProxyPlugin";
import { resolve } from 'path'

const projectRoot = process.env.PROJECT_ROOT || import.meta.dirname

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load .env / .env.local — '' prefix means load ALL vars (not just VITE_*)
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      // DO NOT REMOVE
      createIconImportProxy() as PluginOption,
      sparkPlugin() as PluginOption,
      // ── Azure Speech proxy ───────────────────────────────────────────────
      // Keeps the Azure key server-side; browser just posts audio to /api/transcribe
      {
        name: 'azure-transcribe-proxy',
        configureServer(server) {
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
