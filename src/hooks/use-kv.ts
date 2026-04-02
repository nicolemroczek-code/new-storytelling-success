import { useState, useEffect, useCallback } from 'react'
import { sparkKV } from '@/lib/spark-compat'

type Setter<T> = (value: T | ((current: T) => T)) => void

/**
 * Drop-in replacement for useKV from @github/spark/hooks.
 * Loads the initial value from the server KV store and persists
 * all updates back to it automatically.
 */
export function useKV<T>(key: string, defaultValue: T): [T, Setter<T>] {
  const [value, setValue] = useState<T>(defaultValue)

  // Load initial value from server on mount
  useEffect(() => {
    sparkKV.get<T>(key).then(v => {
      if (v !== null && v !== undefined) setValue(v)
    })
  }, [key])

  const set = useCallback<Setter<T>>((updater) => {
    setValue(current => {
      const next =
        typeof updater === 'function'
          ? (updater as (c: T) => T)(current)
          : updater
      // Persist asynchronously (fire-and-forget — UI updates immediately)
      sparkKV.set(key, next).catch(err => console.error('[useKV] persist failed:', err))
      return next
    })
  }, [key])

  return [value, set]
}
