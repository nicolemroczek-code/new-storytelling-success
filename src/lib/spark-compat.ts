/**
 * spark-compat.ts
 * Thin wrappers around Spark's native runtime APIs (window.spark.llm / window.spark.kv).
 */

/**
 * Calls Spark's native LLM.
 */
export async function callLLM(
  prompt: string,
  model = 'gpt-4o',
  jsonMode = false
): Promise<string> {
  return window.spark.llm(prompt, model, jsonMode)
}

/**
 * Key-value store backed by Spark's native runtime KV.
 */
export const sparkKV = {
  async get<T>(key: string): Promise<T | null> {
    const value = await window.spark.kv.get<T>(key)
    return value ?? null
  },

  async set(key: string, value: unknown): Promise<void> {
    await window.spark.kv.set(key, value)
  },
}
