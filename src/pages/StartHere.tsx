import { Check, Lightbulb, ShieldCheck, ShoppingBasket, Sprout, Wrench } from 'lucide-react'
import bonus from '../data/bonus-content.json'
import { recipeById } from '../lib/data'
import { useLocalStorage } from '../lib/storage'
import { RecipeCard } from './Recipes'

const g = bonus.guiaInicioRapido

export default function StartHere({ open }: { open: (id: string) => void }) {
  const [done, setDone] = useLocalStorage<number[]>('atelie:utensilios', [])
  const toggle = (i: number) => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]))
  const top = g.top10EasyRecipeIds.map((id) => recipeById.get(id)).filter((r) => !!r)
  const pct = Math.round((done.length / g.utensilsChecklist.length) * 100)

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-sage p-6 text-cream shadow-soft sm:p-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-terra">
          <Sprout className="h-4 w-4" /> Comece Aqui
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">{g.titulo}</h1>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-cream/90">
          {g.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold text-sage">Como usar o acervo</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {g.comoUsarOAcervo.map((t, i) => (
            <li key={i} className="card flex gap-3 p-3 text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold text-sage">Roteiro em 5 passos para o seu primeiro lote</h2>
        <ol className="space-y-3">
          {g.beginnerRoadmap.map((s) => (
            <li key={s.step} className="card flex gap-4 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terra font-serif text-lg font-bold text-white">
                {s.step}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="text-base font-semibold text-sage">{s.title}</h3>
                  <span className="text-xs font-semibold text-terra">{s.timeEstimate}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{s.description}</p>
                <p className="mt-2 flex gap-2 rounded-lg bg-cream p-2 text-xs text-ink/80">
                  <Lightbulb className="h-4 w-4 shrink-0 text-terra" /> {s.tip}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-semibold text-sage">
            <Wrench className="h-5 w-5" /> 12 utensílios essenciais
          </h2>
          <span className="text-sm font-semibold text-ink/60">
            {done.length}/{g.utensilsChecklist.length} ({pct}%)
          </span>
        </div>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-moss transition-all" style={{ width: `${pct}%` }} />
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {g.utensilsChecklist.map((u, i) => {
            const on = done.includes(i)
            return (
              <li key={u.name}>
                <label className={`card flex h-full cursor-pointer gap-3 p-3 ${on ? 'bg-moss/5' : ''}`}>
                  <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggle(i)} />
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-moss ${
                      on ? 'border-sage bg-sage text-white' : 'border-line'
                    }`}
                  >
                    {on && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className={`block font-semibold ${on ? 'text-ink/50 line-through' : 'text-sage'}`}>{u.name}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink/70">{u.description}</span>
                    <span className="mt-1 block text-xs">
                      <strong className="text-terra-dark">{u.avgPriceBR}</strong> · {u.whereToBuy}
                    </span>
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-1 flex items-center gap-2 text-xl font-semibold text-sage">
          <ShoppingBasket className="h-5 w-5" /> 16 insumos iniciais no Brasil
        </h2>
        <p className="mb-3 text-xs text-ink/60">{g.notaPrecos}</p>
        <div className="card hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-ink/60">
              <tr>
                <th className="p-3">Insumo</th>
                <th className="p-3">Para que serve</th>
                <th className="p-3">Preço médio</th>
                <th className="p-3">Onde comprar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {g.starterIngredientsBR.map((i) => (
                <tr key={i.name} className="align-top">
                  <td className="p-3 font-semibold text-sage">{i.name}</td>
                  <td className="p-3 text-ink/80">{i.role}</td>
                  <td className="whitespace-nowrap p-3 font-semibold text-terra-dark">{i.avgPriceBR}</td>
                  <td className="p-3 text-ink/70">{i.suppliers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="space-y-2 md:hidden">
          {g.starterIngredientsBR.map((i) => (
            <li key={i.name} className="card p-3 text-sm">
              <p className="font-semibold text-sage">{i.name}</p>
              <p className="text-xs text-ink/70">{i.role}</p>
              <p className="mt-1 text-xs">
                <strong className="text-terra-dark">{i.avgPriceBR}</strong> · {i.suppliers}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold text-sage">
          <ShieldCheck className="h-5 w-5" /> Boas práticas de higiene e segurança
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {g.safetyAndHygiene.map((s) => (
            <div key={s.title} className="card p-4">
              <h3 className="text-base font-semibold text-sage">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-xl font-semibold text-sage">10 receitas mais fáceis para começar</h2>
        <p className="mb-3 text-sm text-ink/60">Toque em uma receita para abrir a ficha completa.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {top.map((r) => r && <RecipeCard key={r.id} r={r} open={open} />)}
        </div>
      </section>

      <section className="rounded-2xl border border-terra/30 bg-terra/10 p-5">
        <h2 className="mb-2 text-lg font-semibold text-terra-dark">Dicas finais</h2>
        <ul className="space-y-1.5 text-sm">
          {g.dicasFinais.map((d, i) => (
            <li key={i} className="flex gap-2">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-terra" /> {d}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
