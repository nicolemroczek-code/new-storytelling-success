/**
 * spark-compat.ts
 * Drop-in replacements for window.spark.llm, window.spark.llmPrompt,
 * and window.spark.kv — routed through our server-side API endpoints.
 */

/**
 * Tagged template literal replacement for window.spark.llmPrompt.
 * Simply interpolates the template — identical behaviour for our purposes.
 */
export function llmPrompt(strings: TemplateStringsArray, ...values: unknown[]): string {
  return strings.reduce(
    (acc, str, i) => acc + str + (i < values.length ? String(values[i] ?? '') : ''),
    ''
  )
}

/**
 * Calls the server-side /api/chat proxy, which forwards to Azure OpenAI.
 * Keeps the API key server-side; the browser never sees it.
 */
export async function callLLM(
  prompt: string,
  model = 'gpt-4o',
  jsonMode = false
): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, model, jsonMode }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}) as Record<string, unknown>)
    throw new Error((body as { error?: string }).error || `LLM request failed (${res.status})`)
  }
  const data = (await res.json()) as { text: string }
  return data.text
}

/**
 * Key-value store backed by /api/kv on the server.
 * In dev: data is written to .kv-store/ in the project root.
 * In production (Azure App Service): data is written to /home/.kv-store/.
 */
export const sparkKV = {
  async get<T>(key: string): Promise<T | null> {
    const res = await fetch(`/api/kv/${encodeURIComponent(key)}`)
    if (!res.ok) return null
    return res.json() as Promise<T | null>
  },

  async set(key: string, value: unknown): Promise<void> {
    await fetch(`/api/kv/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(value),
    })
  },
}
