import { useEffect, useState } from 'react'
import { Box, Check, Clock, Flame, Heart, Package, ShieldCheck, Thermometer, Wrench, X, FlaskConical } from 'lucide-react'
import { collectionOf, recipeById } from '../lib/data'
import { scaleIngredient } from '../lib/scale'
import { useLocalStorage } from '../lib/storage'

const MULTS = [1, 2, 5, 10]

export function DifficultyBadge({ d }: { d: string }) {
  const tone =
    d === 'Iniciante' ? 'bg-moss/10 text-moss' : d === 'Intermediário' ? 'bg-terra/15 text-terra-dark' : 'bg-ink/10 text-ink'
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{d}</span>
}

interface Props {
  id: string
  favs: string[]
  toggleFav: (id: string) => void
  onClose: () => void
}

export function RecipeModal({ id, favs, toggleFav, onClose }: Props) {
  const r = recipeById.get(id)
  const [mult, setMult] = useState(1)
  const [checked, setChecked] = useLocalStorage<number[]>(`atelie:checks:${id}`, [])

  useEffect(() => {
    setMult(1)
  }, [id])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  if (!r) return null
  const col = collectionOf(r)
  const fav = favs.includes(r.id)
  const toggleCheck = (i: number) => setChecked((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={r.title}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-cream shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
      >
        <div className="overflow-y-auto pb-safe">
          <div className="relative h-44 sm:h-56">
            <img src={col.image} alt={col.short} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-ink/10" />
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-sage">
              {col.short}
            </span>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-widest text-terra">{r.id}</p>
                  <h2 className="font-serif text-2xl font-semibold leading-tight text-sage">{r.title}</h2>
                </div>
                <button
                  onClick={() => toggleFav(r.id)}
                  className={`btn shrink-0 border ${fav ? 'border-terra bg-terra text-white' : 'border-line bg-white text-terra'}`}
                  aria-pressed={fav}
                >
                  <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
                  <span className="hidden sm:inline">{fav ? 'Favorita' : 'Favoritar'}</span>
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <DifficultyBadge d={r.difficulty} />
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-line">
                  <Clock className="h-3.5 w-3.5 text-moss" /> {r.prepTimeMinutes} min
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-line">
                  <Package className="h-3.5 w-3.5 text-moss" /> {r.batchSize}
                </span>
                {r.fragranceFree && (
                  <span className="rounded-full bg-moss px-2.5 py-1 text-xs font-bold text-white">Sem fragrância</span>
                )}
              </div>
              <p className="mt-2 text-xs text-ink/60">Embalagem sugerida: {r.container}</p>
            </div>

            {/* Ingredientes */}
            <section className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-sage">
                  <FlaskConical className="h-5 w-5" /> Ingredientes
                </h3>
                <div className="flex items-center gap-1.5" role="group" aria-label="Multiplicador de lote">
                  <span className="mr-1 text-xs font-semibold text-ink/60">Lote:</span>
                  {MULTS.map((m) => (
                    <button key={m} onClick={() => setMult(m)} className={`chip ${mult === m ? 'chip-on' : ''}`}>
                      {m}x
                    </button>
                  ))}
                </div>
              </div>
              {mult > 1 && (
                <p className="mt-2 rounded-lg bg-terra/10 px-3 py-2 text-xs text-terra-dark">
                  Quantidades multiplicadas por {mult}. Rendimento: <strong>{r.batchSize}</strong> × {mult}. Em lotes
                  maiores, confira se a sua panela, tigela e batedeira comportam o volume.
                </p>
              )}
              <ul className="mt-3 divide-y divide-line">
                {r.ingredients.map((ing, i) => {
                  const on = checked.includes(i)
                  return (
                    <li key={i}>
                      <label className="flex cursor-pointer items-start gap-3 py-2.5">
                        <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggleCheck(i)} />
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-moss ${
                            on ? 'border-sage bg-sage text-white' : 'border-line bg-white'
                          }`}
                        >
                          {on && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className={`text-sm leading-snug ${on ? 'text-ink/40 line-through' : ''}`}>
                          {scaleIngredient(ing, mult)}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-2 flex items-center justify-between text-xs text-ink/60">
                <span>
                  {checked.filter((i) => i < r.ingredients.length).length}/{r.ingredients.length} separados
                </span>
                {checked.length > 0 && (
                  <button onClick={() => setChecked([])} className="font-semibold text-terra">
                    Limpar marcações
                  </button>
                )}
              </div>
            </section>

            {/* Passo a passo */}
            <section className="card p-4">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-sage">
                <Flame className="h-5 w-5" /> Passo a passo
              </h3>
              <ol className="mt-3 space-y-3">
                {r.steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <p className="pt-0.5 text-sm leading-relaxed">{s}</p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border border-terra/30 bg-terra/10 p-4">
                <h3 className="flex items-center gap-2 text-base font-semibold text-terra-dark">
                  <Thermometer className="h-5 w-5" /> Temperatura & Tempo
                </h3>
                <p className="mt-2 text-sm leading-relaxed">{r.tempAndTiming}</p>
              </section>
              <section className="card p-4">
                <h3 className="flex items-center gap-2 text-base font-semibold text-sage">
                  <Wrench className="h-5 w-5" /> Equipamentos
                </h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {r.equipment.map((e) => (
                    <li key={e} className="rounded-full bg-cream px-2.5 py-1 text-xs ring-1 ring-line">
                      {e}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="card p-4">
              <h3 className="flex items-center gap-2 text-base font-semibold text-sage">
                <ShieldCheck className="h-5 w-5" /> Validade e Armazenamento
              </h3>
              <dl className="mt-2 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-ink/50">Validade</dt>
                  <dd>{r.shelfLife}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-ink/50">Armazenamento</dt>
                  <dd>{r.storage}</dd>
                </div>
              </dl>
            </section>
            <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-ink/40">
              <Box className="h-3.5 w-3.5" /> Ficha {r.id} · Ateliê de Cosméticos em Casa
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
