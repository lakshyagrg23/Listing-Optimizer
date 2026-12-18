import type { ReactNode } from 'react'
import { AsinForm } from './components/AsinForm'
import { ComparisonView } from './components/ComparisonView'
import { ErrorBanner } from './components/ErrorBanner'
import { HistoryPanel } from './components/HistoryPanel'
import { useOptimizer } from './hooks/useOptimizer'

function App() {
  const {
    currentRun,
    history,
    historyAsin,
    isLoading,
    error,
    optimize,
    viewHistory,
    selectRun,
    dismissError,
  } = useOptimizer()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <h1 className="text-xl font-semibold">AI Listing Optimizer</h1>
          <p className="text-sm text-slate-500">
            Rewrite an Amazon product listing with AI and compare it side by side with the original.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        <AsinForm isLoading={isLoading} onOptimize={optimize} onViewHistory={viewHistory} />

        {error && <ErrorBanner message={error} onDismiss={dismissError} />}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section>
            {isLoading ? (
              <StatusCard>
                <span className="size-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                <span>
                  Fetching the listing from Amazon and generating optimized copy. This usually takes
                  10–30 seconds…
                </span>
              </StatusCard>
            ) : currentRun ? (
              <ComparisonView run={currentRun} />
            ) : (
              <StatusCard>
                Enter an ASIN and click <strong className="font-medium">Optimize</strong> to fetch
                its listing and get an improved title, bullet points, description and keywords.
              </StatusCard>
            )}
          </section>

          <HistoryPanel
            asin={historyAsin}
            runs={history}
            selectedRunId={currentRun?.id ?? null}
            onSelect={selectRun}
          />
        </div>
      </main>
    </div>
  )
}

function StatusCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
      {children}
    </div>
  )
}

export default App
