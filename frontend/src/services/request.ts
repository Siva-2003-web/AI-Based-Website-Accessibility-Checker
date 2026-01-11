import type { AxiosError } from 'axios'
import apiClient from './api'

export interface RetryOptions {
  retries?: number
  initialDelayMs?: number
  maxDelayMs?: number
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const isRetryableError = (error: AxiosError) => {
  const status = error.response?.status
  // Retry on network errors and 5xx
  return !status || (status >= 500 && status < 600)
}

export async function requestWithRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const retries = options.retries ?? 3
  const initialDelay = options.initialDelayMs ?? 400
  const maxDelay = options.maxDelayMs ?? 5000

  let attempt = 0
  let lastError: any

  while (attempt <= retries) {
    try {
      return await fn()
    } catch (err: any) {
      lastError = err
      const axiosErr = err as AxiosError
      if (!isRetryableError(axiosErr) || attempt === retries) {
        throw normalizeError(err)
      }
      const delay = Math.min(initialDelay * Math.pow(2, attempt), maxDelay)
      await sleep(delay)
      attempt++
    }
  }
  throw normalizeError(lastError)
}

export function normalizeError(err: any): Error {
  if (err?.isAxiosError) {
    const status = err.response?.status
    const url = err.config?.url
    const message = err.response?.data?.message || err.message || 'Request failed'
    return new Error(
      `API Error${status ? ` (${status})` : ''}: ${message}${url ? ` @ ${url}` : ''}`
    )
  }
  return err instanceof Error ? err : new Error(String(err))
}

export { apiClient }
