import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronRight, Copy } from 'lucide-react'
import { Bullets, DataTable, Note } from '../components/ui'
import { collectionOf, norm, recipeById } from '../lib/data'
import { fmt, listaDeCompras, lotes, type ItemReceita } from './compras'

interface Bloco {
  h?: string
  p?: string
  ul?: string[]
  ol?: string[]
  nota?: string
  copia?: string
  tab?: { c: string[]; l: string[][] }
  receitas?: ItemReceita[]
  lista?: ItemReceita[]
  escala?: { ops: [string, number][]; itens: [number, string, string][] }
}
interface Item {
  t: string
  s?: string
  blocos: Bloco[]
}
export interface Dados {
  intro: string
  avisos: string[]
  grupos: { t: string; p?: string; itens: Item[] }[]
}

export function Copiar({ texto, rotulo = 'Copiar' }: { texto: string; rotulo?: string }) {
  const [ok, setOk] = useState(false)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
    } catch {
      const a = document.createElement('textarea')
      a.value = texto
      document.body.appendChild(a)
      a.select()
      document.execCommand('copy')
      a.remove()
    }
    setOk(true)
    setTimeout(() => setOk(false), 1800)
  }
  return (
    <button onClick={copiar} className="btn-ghost min-h-[44px]">
      {ok ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span aria-live="polite">{ok ? 'Copiado' : rotulo}</span>
    </button>
  )
}

function Opcoes({ ops, i, set, nome }: { ops: string[]; i: number; set: (n: number) => void; nome: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={nome}>
      {ops.map((o, n) => (
        <button key={o} onClick={() => set(n)} aria-pressed={i === n} className={`chip min-h-[40px] !px-4 ${i === n ? 'chip-on' : ''}`}>
          {o}
        </button>
      ))}
    </div>
  )
}

function Escala({ e }: { e: NonNullable<Bloco['escala']> }) {
  const [i, setI] = useState(0)
  const k = e.ops[i][1]
  return (
    <div className="space-y-3">
      <Opcoes ops={e.ops.map((o) => o[0])} i={i} set={setI} nome="Quantidade" />
      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {e.itens.map(([q, un, n]) => (
          <li key={n} className="flex gap-3 px-3 py-2.5 text-sm">
            <span className="w-20 shrink-0 font-bold tabular-nums text-sage">
              {fmt(q * k)} {un === 'un' ? '' : un}
            </span>
            <span>{n}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const QTDS = [1, 5, 10, 20]
function Lista({ itens }: { itens: ItemReceita[] }) {
  const [i, setI] = useState(0)
  const r = useMemo(() => listaDeCompras(itens, QTDS[i]), [itens, i])
  return (
    <div className="space-y-3">
      <Opcoes ops={QTDS.map((q) => (q === 1 ? '1 kit' : `${q} kits`))} i={i} set={setI} nome="Quantidade de kits" />
      <p className="text-sm text-ink/75">
        Faça:{' '}
        {itens
          .map((it) => {
            const n = lotes(it, QTDS[i])
            return `${n} ${n === 1 ? 'lote' : 'lotes'} de ${recipeById.get(it.id)?.title}`
          })
          .join('; ')}
        .
      </p>
      <ul className="divide-y divide-line rounded-xl border border-line bg-white text-sm">
        {[...r.linhas, ...r.soltos].map((l) => (
          <li key={l} className="px-3 py-2">
            {l}
          </li>
        ))}
      </ul>
      <Copiar texto={[...r.linhas, ...r.soltos].join('\n')} rotulo="Copiar lista" />
    </div>
  )
}

function BlocoView({ b, abrir }: { b: Bloco; abrir: (id: string) => void }) {
  return (
    <div className="space-y-2">
      {b.h && <h4 className="font-semibold text-sage">{b.h}</h4>}
      {b.p && <p className="text-sm leading-relaxed">{b.p}</p>}
      {b.ul && <Bullets items={b.ul} />}
      {b.ol && (
        <ol className="space-y-2 text-sm">
          {b.ol.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage text-xs font-bold text-white">{i + 1}</span>
              <span className="leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      )}
      {b.nota && <Note>{b.nota}</Note>}
      {b.tab && <DataTable cols={b.tab.c} rows={b.tab.l} className={b.tab.c.length < 4 ? '[&_table]:!min-w-0' : ''} />}
      {b.copia && (
        <div className="space-y-2">
          <p className="whitespace-pre-line rounded-xl border border-line bg-cream p-3 text-sm leading-relaxed">{b.copia}</p>
          <Copiar texto={b.copia} />
        </div>
      )}
      {b.receitas && (
        <ul className="space-y-2">
          {b.receitas.map((it) => {
            const r = recipeById.get(it.id)
            if (!r) return null
            return (
              <li key={it.id}>
                <button onClick={() => abrir(it.id)} className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-2 text-left">
                  <img src={collectionOf(r).image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold leading-snug">{r.title}</span>
                    <span className="text-xs text-ink/65">
                      Uma receita rende {r.batchSize}
                      {it.rende > 1 ? `, dá para ${it.rende} kits` : ''}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-sage" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {b.lista && <Lista itens={b.lista} />}
      {b.escala && <Escala e={b.escala} />}
    </div>
  )
}

function ItemView({ item, abrir }: { item: Item; abrir: (id: string) => void }) {
  const [on, setOn] = useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOn((o) => !o)} aria-expanded={on} className="flex w-full items-center justify-between gap-3 p-4 text-left">
        <span>
          <span className="block font-serif text-lg font-semibold leading-snug text-sage">{item.t}</span>
          {item.s && <span className="text-xs text-ink/65">{item.s}</span>}
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-sage transition ${on ? 'rotate-180' : ''}`} />
      </button>
      {on && (
        <div className="space-y-5 border-t border-line p-4">
          {item.blocos.map((b, i) => (
            <BlocoView key={i} b={b} abrir={abrir} />
          ))}
        </div>
      )}
    </div>
  )
}

export function Conteudo({ d, abrir }: { d: Dados; abrir: (id: string) => void }) {
  const [busca, setBusca] = useState('')
  const total = d.grupos.reduce((n, g) => n + g.itens.length, 0)
  const q = norm(busca.trim())
  const grupos = q
    ? d.grupos.map((g) => ({ ...g, itens: g.itens.filter((i) => norm(`${i.t} ${i.s ?? ''}`).includes(q)) })).filter((g) => g.itens.length)
    : d.grupos
  return (
    <div className="space-y-7">
      <p className="leading-relaxed">{d.intro}</p>
      <section className="rounded-2xl border border-terra/30 bg-terra/10 p-4">
        <h3 className="mb-2 text-lg font-semibold text-ink">Leia antes de começar</h3>
        <Bullets items={d.avisos} tone="terra" />
      </section>
      {total > 20 && (
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar" aria-label="Buscar neste material" className="input !text-base" />
      )}
      {grupos.map((g) => (
        <section key={g.t} className="space-y-3">
          <h3 className="text-xl font-semibold text-sage">{g.t}</h3>
          {g.p && <p className="text-sm text-ink/75">{g.p}</p>}
          <div className="grid items-start gap-3 md:grid-cols-2">
            {g.itens.map((i) => (
              <ItemView key={i.t} item={i} abrir={abrir} />
            ))}
          </div>
        </section>
      ))}
      {!grupos.length && <p className="text-sm text-ink/70">Nada com esse nome. Tente outra palavra.</p>}
    </div>
  )
}
