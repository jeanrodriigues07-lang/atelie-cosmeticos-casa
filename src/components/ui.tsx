import type { ReactNode } from 'react'

export function DataTable({ cols, rows, className = '' }: { cols: string[]; rows: (string | number)[][]; className?: string }) {
  return (
    <div className={`card overflow-x-auto ${className}`}>
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-cream text-xs uppercase tracking-wide text-ink/60">
          <tr>
            {cols.map((c) => (
              <th key={c} className="p-3 font-bold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r, i) => (
            <tr key={i} className="align-top">
              {r.map((c, j) => (
                <td key={j} className={`p-3 ${j === 0 ? 'font-semibold text-sage' : 'text-ink/80'}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-xl font-semibold text-sage">{title}</h3>
      {children}
    </section>
  )
}

export function Bullets({ items, tone = 'moss' }: { items: string[]; tone?: 'moss' | 'terra' }) {
  return (
    <ul className="space-y-1.5 text-sm leading-relaxed">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2">
          <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${tone === 'terra' ? 'bg-terra' : 'bg-moss'}`} />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-terra/30 bg-terra/10 p-3 text-sm leading-relaxed text-ink/90">{children}</p>
}
