import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Clock, Heart, Leaf, Search, SlidersHorizontal, X } from 'lucide-react'
import { collectionOf, collections, norm, recipes } from '../lib/data'
import { DifficultyBadge } from '../components/RecipeModal'
import type { Difficulty, Recipe } from '../types'

const PAGE = 24
const DIFFS: Difficulty[] = ['Iniciante', 'Intermediário', 'Avançado']

const searchIndex = new Map(
  recipes.map((r) => [r.id, norm(`${r.id} ${r.title} ${r.category} ${r.ingredients.join(' ')}`)]),
)

interface Props {
  favs: string[]
  toggleFav: (id: string) => void
  open: (id: string) => void
}

export default function Recipes({ favs, toggleFav, open }: Props) {
  const [q, setQ] = useState('')
  const dq = useDeferredValue(q)
  const [coll, setColl] = useState<string>('') // category name
  const [diff, setDiff] = useState<Difficulty | ''>('')
  const [maxTime, setMaxTime] = useState<number>(0)
  const [noFrag, setNoFrag] = useState(false)
  const [onlyFav, setOnlyFav] = useState(false)
  const [shown, setShown] = useState(PAGE)
  const listRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const terms = norm(dq).split(/\s+/).filter(Boolean)
    return recipes.filter((r) => {
      if (coll && r.category !== coll) return false
      if (diff && r.difficulty !== diff) return false
      if (maxTime && r.prepTimeMinutes > maxTime) return false
      if (noFrag && !r.fragranceFree) return false
      if (onlyFav && !favs.includes(r.id)) return false
      if (terms.length) {
        const hay = searchIndex.get(r.id)!
        return terms.every((t) => hay.includes(t))
      }
      return true
    })
  }, [dq, coll, diff, maxTime, noFrag, onlyFav, favs])

  useEffect(() => setShown(PAGE), [dq, coll, diff, maxTime, noFrag, onlyFav])

  const active = !!(q || coll || diff || maxTime || noFrag || onlyFav)
  const clear = () => {
    setQ('')
    setColl('')
    setDiff('')
    setMaxTime(0)
    setNoFrag(false)
    setOnlyFav(false)
  }
  const pickCollection = (name: string) => {
    setColl((c) => (c === name ? '' : name))
    setTimeout(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-sage text-cream shadow-soft">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
          <img
            src="/images/capa-principal.webp"
            alt="Capa do Ateliê de Cosméticos em Casa"
            className="h-32 w-32 shrink-0 self-center rounded-2xl object-cover shadow-lg ring-4 ring-cream/20 sm:h-40 sm:w-40"
          />
          <div className="flex-1">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-terra">
              <Leaf className="h-3.5 w-3.5" /> Ateliê de Cosméticos em Casa
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold leading-tight sm:text-3xl">
              452 Receitas • 8 Coleções • 4 Bônus
            </h1>
            <p className="mt-1 text-sm text-cream/80">Busque por nome, ingrediente ou código da receita.</p>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ex.: lavanda, karité, lip balm, MCB-010…"
                className="w-full rounded-xl border-0 bg-white py-3 pl-10 pr-10 text-sm text-ink outline-none placeholder:text-ink/40 focus:ring-2 focus:ring-terra"
                aria-label="Buscar receitas"
              />
              {q && (
                <button onClick={() => setQ('')} aria-label="Limpar busca" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Coleções */}
      <section aria-label="Coleções">
        <h2 className="mb-3 text-xl font-semibold text-sage">As 8 Coleções</h2>
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
          {collections.map((c) => {
            const on = coll === c.name
            return (
              <button
                key={c.code}
                onClick={() => pickCollection(c.name)}
                className={`group relative aspect-[4/3] w-44 shrink-0 snap-start overflow-hidden rounded-2xl text-left shadow-soft ring-2 transition sm:w-auto ${
                  on ? 'ring-terra' : 'ring-transparent'
                }`}
              >
                <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                <span className="absolute inset-x-3 bottom-2.5 text-white">
                  <span className="block font-serif text-sm font-semibold leading-tight sm:text-base">{c.short}</span>
                  <span className="text-xs font-medium text-white/85">{c.count} receitas</span>
                </span>
                {on && (
                  <span className="absolute right-2 top-2 rounded-full bg-terra px-2 py-0.5 text-[10px] font-bold text-white">
                    Filtrando
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Filtros */}
      <section ref={listRef} className="card scroll-mt-20 space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-sage">
            <SlidersHorizontal className="h-4 w-4" /> Filtros
          </h2>
          {active && (
            <button onClick={clear} className="text-xs font-bold text-terra">
              Limpar tudo
            </button>
          )}
        </div>
        <div>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-ink/50">Coleção</p>
          <div className="flex flex-wrap gap-1.5">
            <button className={`chip ${coll === '' ? 'chip-on' : ''}`} onClick={() => setColl('')}>
              Todas
            </button>
            {collections.map((c) => (
              <button key={c.code} className={`chip ${coll === c.name ? 'chip-on' : ''}`} onClick={() => setColl(c.name)}>
                {c.short} ({c.count})
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-ink/50">Dificuldade</p>
            <div className="flex flex-wrap gap-1.5">
              <button className={`chip ${diff === '' ? 'chip-on' : ''}`} onClick={() => setDiff('')}>
                Todas
              </button>
              {DIFFS.map((d) => (
                <button key={d} className={`chip ${diff === d ? 'chip-on' : ''}`} onClick={() => setDiff(d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-ink/50">Tempo máximo</p>
            <div className="flex flex-wrap gap-1.5">
              {[
                [15, '≤ 15 min'],
                [30, '≤ 30 min'],
                [0, 'Todos'],
              ].map(([v, l]) => (
                <button key={l} className={`chip ${maxTime === v ? 'chip-on' : ''}`} onClick={() => setMaxTime(v as number)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={`chip ${noFrag ? 'chip-on' : ''}`} onClick={() => setNoFrag((v) => !v)} aria-pressed={noFrag}>
            <Leaf className="h-3.5 w-3.5" /> Sem Fragrância
          </button>
          <button className={`chip ${onlyFav ? '!border-terra !bg-terra text-white' : ''}`} onClick={() => setOnlyFav((v) => !v)} aria-pressed={onlyFav}>
            <Heart className={`h-3.5 w-3.5 ${onlyFav ? 'fill-current' : ''}`} /> Favoritas ({favs.length})
          </button>
        </div>
      </section>

      {/* Lista */}
      <section aria-live="polite">
        <p className="mb-3 text-sm font-semibold text-ink/60">
          {filtered.length} {filtered.length === 1 ? 'receita encontrada' : 'receitas encontradas'}
        </p>
        {filtered.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="font-serif text-lg text-sage">Nenhuma receita encontrada</p>
            <p className="mt-1 text-sm text-ink/60">Tente outros termos ou remova alguns filtros.</p>
            <button onClick={clear} className="btn-primary mt-4">
              Limpar filtros
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, shown).map((r) => (
                <RecipeCard key={r.id} r={r} fav={favs.includes(r.id)} toggleFav={toggleFav} open={open} />
              ))}
            </div>
            {shown < filtered.length && (
              <div className="mt-5 text-center">
                <button onClick={() => setShown((s) => s + PAGE)} className="btn-primary px-8">
                  Carregar mais ({filtered.length - shown} restantes)
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}

export function RecipeCard({
  r,
  fav,
  toggleFav,
  open,
}: {
  r: Recipe
  fav?: boolean
  toggleFav?: (id: string) => void
  open: (id: string) => void
}) {
  const col = collectionOf(r)
  return (
    <article className="card relative flex overflow-hidden transition hover:shadow-md">
      <button onClick={() => open(r.id)} className="flex min-w-0 flex-1 text-left" aria-label={`Abrir ${r.title}`}>
        <img src={col.image} alt="" loading="lazy" className="h-auto w-24 shrink-0 object-cover" />
        <div className="min-w-0 flex-1 p-3">
          <p className="text-[11px] font-bold tracking-widest text-terra">{r.id}</p>
          <h3 className="line-clamp-2 pr-7 font-serif text-[15px] font-semibold leading-snug text-sage">{r.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <DifficultyBadge d={r.difficulty} />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60">
              <Clock className="h-3 w-3" /> {r.prepTimeMinutes} min
            </span>
            {r.fragranceFree && <span className="rounded-full bg-moss px-2 py-0.5 text-[10px] font-bold text-white">Sem fragrância</span>}
          </div>
        </div>
      </button>
      {toggleFav && (
        <button
          onClick={() => toggleFav(r.id)}
          aria-label={fav ? 'Remover dos favoritos' : 'Favoritar'}
          aria-pressed={fav}
          className="absolute right-2 top-2 rounded-full p-1.5 text-terra hover:bg-terra/10"
        >
          <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
        </button>
      )}
    </article>
  )
}
