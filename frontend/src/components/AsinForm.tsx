import { useState } from 'react'

type Props = {
  isLoading: boolean
  onOptimize: (asin: string) => void
  onViewHistory: (asin: string) => void
}

export function AsinForm({ isLoading, onOptimize, onViewHistory }: Props) {
  const [asin, setAsin] = useState('')
  const isEmpty = asin.trim() === ''

  return (
    <form
      className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end"
      onSubmit={(event) => {
        event.preventDefault()
        onOptimize(asin)
      }}
    >
      <div className="flex-1">
        <label htmlFor="asin" className="block text-sm font-medium text-slate-700">
          Amazon ASIN
        </label>
        <input
          id="asin"
          value={asin}
          onChange={(event) => setAsin(event.target.value.toUpperCase())}
          placeholder="e.g. B09B8V1LZ3"
          autoComplete="off"
          spellCheck={false}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono tracking-wide focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onViewHistory(asin)}
          disabled={isLoading || isEmpty}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          View history
        </button>
        <button
          type="submit"
          disabled={isLoading || isEmpty}
          className="inline-flex min-w-32 items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading && (
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {isLoading ? 'Optimizing…' : 'Optimize'}
        </button>
      </div>
    </form>
  )
}
