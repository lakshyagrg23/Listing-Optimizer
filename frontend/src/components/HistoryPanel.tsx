import type { OptimizationRun } from '../types'

type Props = {
  asin: string | null
  runs: OptimizationRun[]
  selectedRunId: number | null
  onSelect: (run: OptimizationRun) => void
}

export function HistoryPanel({ asin, runs, selectedRunId, onSelect }: Props) {
  return (
    <aside className="self-start rounded-lg border border-slate-200 bg-white shadow-sm lg:sticky lg:top-6">
      <div className="border-b border-slate-200 px-4 py-3">
        <h2 className="font-semibold">History</h2>
        {asin && <p className="font-mono text-xs text-slate-500">{asin}</p>}
      </div>

      {!asin ? (
        <p className="p-4 text-sm text-slate-500">Enter an ASIN to see its past runs.</p>
      ) : runs.length === 0 ? (
        <p className="p-4 text-sm text-slate-500">No previous runs for this ASIN.</p>
      ) : (
        <ul className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
          {runs.map((run) => (
            <li key={run.id}>
              <button
                type="button"
                onClick={() => onSelect(run)}
                className={`w-full px-4 py-3 text-left hover:bg-slate-50 ${
                  run.id === selectedRunId ? 'bg-indigo-50 hover:bg-indigo-50' : ''
                }`}
              >
                <p className="text-sm font-medium text-slate-800">
                  {new Date(run.createdAt).toLocaleString()}
                </p>
                <p className="truncate text-xs text-slate-500">{run.optimizedTitle}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
