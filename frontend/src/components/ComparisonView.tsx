import type { ReactNode } from 'react'
import type { OptimizationRun } from '../types'
import { KeywordBadges } from './KeywordBadges'

type Props = {
  run: OptimizationRun
}

// Original vs Optimized, one row per section, so each part can be compared directly.
export function ComparisonView({ run }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">
          Results for <span className="font-mono">{run.asin}</span>
        </h2>
        <p className="text-xs text-slate-500">
          {new Date(run.createdAt).toLocaleString()} · {run.model} · prompt {run.promptVersion}
        </p>
      </div>

      <ComparisonRow
        label="Title"
        original={
          <>
            <p>{run.originalTitle}</p>
            <CharCount text={run.originalTitle} />
          </>
        }
        optimized={
          <>
            <p>{run.optimizedTitle}</p>
            <CharCount text={run.optimizedTitle} />
          </>
        }
      />

      <ComparisonRow
        label="Bullet points"
        original={
          run.originalBullets.length > 0 ? (
            <BulletList items={run.originalBullets} />
          ) : (
            <EmptyText>No bullet points on the original listing.</EmptyText>
          )
        }
        optimized={<BulletList items={run.optimizedBullets} />}
      />

      <ComparisonRow
        label="Description"
        original={
          run.originalDescription ? (
            <p className="whitespace-pre-line">{run.originalDescription}</p>
          ) : (
            <EmptyText>No description on the original listing.</EmptyText>
          )
        }
        optimized={<p className="whitespace-pre-line">{run.optimizedDescription}</p>}
      />

      <section>
        <h3 className="mb-2 text-sm font-semibold tracking-wide text-slate-500 uppercase">
          Suggested keywords
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-start-2">
            <Card heading="Optimized" highlight>
              <KeywordBadges keywords={run.suggestedKeywords} />
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}

type ComparisonRowProps = {
  label: string
  original: ReactNode
  optimized: ReactNode
}

function ComparisonRow({ label, original, optimized }: ComparisonRowProps) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold tracking-wide text-slate-500 uppercase">{label}</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <Card heading="Original">{original}</Card>
        <Card heading="Optimized" highlight>
          {optimized}
        </Card>
      </div>
    </section>
  )
}

type CardProps = {
  heading: string
  highlight?: boolean
  children: ReactNode
}

function Card({ heading, highlight = false, children }: CardProps) {
  return (
    <div
      className={`h-full rounded-lg border bg-white p-4 text-sm leading-relaxed shadow-sm ${
        highlight ? 'border-indigo-200' : 'border-slate-200'
      }`}
    >
      <p className={`mb-2 text-xs font-medium ${highlight ? 'text-indigo-600' : 'text-slate-400'}`}>
        {heading}
      </p>
      {children}
    </div>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  )
}

function CharCount({ text }: { text: string }) {
  return <p className="mt-2 text-xs text-slate-400">{text.length} characters</p>
}

function EmptyText({ children }: { children: ReactNode }) {
  return <p className="text-slate-400 italic">{children}</p>
}
