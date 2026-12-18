import { useState } from 'react'
import { fetchHistory, optimizeAsin } from '../api/client'
import type { OptimizationRun } from '../types'

const ASIN_PATTERN = /^[A-Z0-9]{10}$/
const INVALID_ASIN_MESSAGE = 'ASIN must be exactly 10 letters or digits (e.g. B09B8V1LZ3).'

// All app state lives here: the run being shown, the history list for the
// current ASIN, and loading/error flags. App passes pieces down as props.
export function useOptimizer() {
  const [currentRun, setCurrentRun] = useState<OptimizationRun | null>(null)
  const [history, setHistory] = useState<OptimizationRun[]>([])
  const [historyAsin, setHistoryAsin] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Returns the normalised ASIN, or null (and shows an error) if it is invalid.
  function prepareAsin(rawAsin: string): string | null {
    const asin = rawAsin.trim().toUpperCase()
    if (!ASIN_PATTERN.test(asin)) {
      setError(INVALID_ASIN_MESSAGE)
      return null
    }
    setError(null)

    // Switching to a different ASIN: clear what belongs to the previous one.
    if (asin !== historyAsin) {
      setCurrentRun(null)
      setHistory([])
      setHistoryAsin(asin)
    }
    return asin
  }

  async function loadHistory(asin: string): Promise<OptimizationRun[]> {
    try {
      const runs = await fetchHistory(asin)
      setHistory(runs)
      return runs
    } catch (err) {
      setError(getErrorMessage(err))
      return []
    }
  }

  // Fetch from Amazon + optimize with AI, then refresh the history list.
  async function optimize(rawAsin: string) {
    const asin = prepareAsin(rawAsin)
    if (!asin) return

    setIsLoading(true)
    // Show past runs for this ASIN while the new one is being generated.
    const initialHistory = loadHistory(asin)

    try {
      const run = await optimizeAsin(asin)
      setCurrentRun(run)
      await initialHistory // avoid an older response overwriting the refreshed list
      await loadHistory(asin)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  // Show saved runs for an ASIN without calling the AI. Opens the newest one.
  async function viewHistory(rawAsin: string) {
    const asin = prepareAsin(rawAsin)
    if (!asin) return

    const runs = await loadHistory(asin)
    setCurrentRun(runs[0] ?? null)
  }

  return {
    currentRun,
    history,
    historyAsin,
    isLoading,
    error,
    optimize,
    viewHistory,
    selectRun: setCurrentRun,
    dismissError: () => setError(null),
  }
}

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.'
}
