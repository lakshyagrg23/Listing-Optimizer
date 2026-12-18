import type { OptimizationRun } from '../types'

// Backend base URL, e.g. http://localhost:5000 (no trailing slash).
const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:5000').replace(/\/$/, '')

// Small fetch wrapper: sends JSON, and turns the backend's `{ error }` body into a thrown Error.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    throw new Error('Cannot reach the server. Please check that the backend is running.')
  }

  const body = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(body?.error ?? `Request failed with status ${response.status}`)
  }

  return body as T
}

export async function optimizeAsin(asin: string): Promise<OptimizationRun> {
  const data = await request<{ run: OptimizationRun }>('/api/optimize', {
    method: 'POST',
    body: JSON.stringify({ asin }),
  })
  return data.run
}

export async function fetchHistory(asin: string): Promise<OptimizationRun[]> {
  const data = await request<{ runs: OptimizationRun[] }>(`/api/history/${encodeURIComponent(asin)}`)
  return data.runs
}
