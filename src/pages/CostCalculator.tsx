import { Calculator, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { useLocalStorage } from '../lib/storage'

type Unit = 'g' | 'ml' | 'un'
interface Item {
  id: number
  name: string
  price: number
  size: number
  unit: Unit
  used: number
}
interface State {
  items: Item[]
  packaging: number // por unidade
  label: number // por unidade
  other: number // por lote
  units: number
  margin: number // % sobre o custo
}

let uid = 100
const it = (name: string, price: number, size: number, unit: Unit, used: number): Item => ({
  id: ++uid,
  name,
  price,
  size,
  unit,
  used,
})

const PRESETS: { name: string; build: () => State }[] = [
  {
    name: 'Manteiga Corporal 200g',
    build: () => ({
      items: [
        it('Manteiga de karité', 70, 500, 'g', 90),
        it('Manteiga de cacau', 85, 500, 'g', 30),
        it('Óleo de amêndoas doces', 38, 250, 'ml', 70),
        it('Amido de milho', 6, 200, 'g', 10),
        it('Óleo essencial de lavanda', 45, 10, 'ml', 1),
      ],
      packaging: 3.5,
      label: 0.6,
      other: 3,
      units: 2,
      margin: 200,
    }),
  },
  {
    name: 'Lip Balm 5g',
    build: () => ({
      items: [
        it('Cera de abelha branca', 80, 500, 'g', 8),
        it('Manteiga de karité', 70, 500, 'g', 8),
        it('Óleo de amêndoas doces', 38, 250, 'ml', 15),
        it('Vitamina E oleosa', 18, 30, 'ml', 0.2),
      ],
      packaging: 1.2,
      label: 0.3,
      other: 1.5,
      units: 6,
      margin: 150,
    }),
  },
  {
    name: 'Esfoliante 250g',
    build: () => ({
      items: [
        it('Açúcar demerara fino', 8, 1000, 'g', 150),
        it('Óleo de girassol alto oleico', 22, 500, 'ml', 70),
        it('Manteiga de karité', 70, 500, 'g', 30),
        it('Vitamina E oleosa', 18, 30, 'ml', 0.5),
        it('Essência cosmética', 25, 10, 'ml', 1),
      ],
      packaging: 4,
      label: 0.6,
      other: 2,
      units: 1,
      margin: 150,
    }),
  },
]

const empty = (): State => ({
  items: [it('', 0, 100, 'g', 0)],
  packaging: 0,
  label: 0,
  other: 0,
  units: 1,
  margin: 150,
})

const brl = (v: number) => (isFinite(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'R$ 0,00')
const num = (s: string) => {
  const v = parseFloat(s.replace(',', '.'))
  return isNaN(v) || v < 0 ? 0 : v
}

function NumField({ label, value, onChange, step = 'any', suffix }: { label: string; value: number; onChange: (v: number) => void; step?: string; suffix?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink/60">{label}</span>
      <div className="relative">
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          value={value === 0 ? '' : value}
          placeholder="0"
          onChange={(e) => onChange(num(e.target.value))}
          className="input"
        />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink/40">{suffix}</span>}
      </div>
    </label>
  )
}

export default function CostCalculator() {
  const [s, setS] = useLocalStorage<State>('atelie:calc', PRESETS[0].build())

  const upd = (patch: Partial<State>) => setS((p) => ({ ...p, ...patch }))
  const updItem = (id: number, patch: Partial<Item>) =>
    setS((p) => ({ ...p, items: p.items.map((x) => (x.id === id ? { ...x, ...patch } : x)) }))

  const units = Math.max(1, s.units)
  const itemCost = (x: Item) => (x.size > 0 ? (x.price / x.size) * x.used : 0)
  const inputs = s.items.reduce((a, x) => a + itemCost(x), 0)
  const lotTotal = inputs + (s.packaging + s.label) * units + s.other
  const perUnit = lotTotal / units
  const price = perUnit * (1 + s.margin / 100)
  const profitUnit = price - perUnit
  const profitLot = profitUnit * units
  const markup = 1 + s.margin / 100
  const marginOnPrice = price > 0 ? (profitUnit / price) * 100 : 0

  const stats = [
    { label: 'Custo total do lote', value: brl(lotTotal), tone: 'bg-white' },
    { label: 'Custo por unidade', value: brl(perUnit), tone: 'bg-white' },
    { label: 'Preço sugerido de venda', value: brl(price), tone: 'bg-sage text-white', big: true },
    { label: 'Lucro por unidade', value: brl(profitUnit), tone: 'bg-terra/10' },
    { label: 'Lucro total do lote', value: brl(profitLot), tone: 'bg-terra/10' },
  ]

  return (
    <div className="space-y-6">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-terra">
          <Calculator className="h-4 w-4" /> Calculadora de Custo
        </p>
        <h1 className="font-serif text-2xl font-semibold text-sage sm:text-3xl">Precifique seus cosméticos</h1>
        <p className="mt-1 text-sm text-ink/70">
          Informe os insumos do lote, as embalagens e a margem desejada. Seus dados ficam salvos neste aparelho.
        </p>
      </header>

      <section className="card p-4">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink/50">
          <Sparkles className="h-4 w-4 text-terra" /> Teste em 1 clique
        </h2>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p.name} onClick={() => setS(p.build())} className="chip hover:border-sage">
              {p.name}
            </button>
          ))}
          <button onClick={() => setS(empty())} className="chip text-terra-dark">
            <RotateCcw className="h-3.5 w-3.5" /> Começar do zero
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="card p-4">
            <h2 className="mb-3 text-lg font-semibold text-sage">Insumos do lote</h2>
            <div className="space-y-3">
              {s.items.map((x) => (
                <div key={x.id} className="rounded-xl border border-line bg-cream/50 p-3">
                  <div className="flex gap-2">
                    <input
                      value={x.name}
                      onChange={(e) => updItem(x.id, { name: e.target.value })}
                      placeholder="Nome do insumo (ex.: manteiga de karité)"
                      className="input"
                      aria-label="Nome do insumo"
                    />
                    <button
                      onClick={() => setS((p) => ({ ...p, items: p.items.filter((y) => y.id !== x.id) }))}
                      aria-label="Remover insumo"
                      className="shrink-0 rounded-xl border border-line bg-white px-3 text-terra hover:bg-terra/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <NumField label="Preço do pacote" value={x.price} onChange={(v) => updItem(x.id, { price: v })} suffix="R$" />
                    <NumField label="Peso/volume do pacote" value={x.size} onChange={(v) => updItem(x.id, { size: v })} />
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-ink/60">Unidade</span>
                      <select value={x.unit} onChange={(e) => updItem(x.id, { unit: e.target.value as Unit })} className="input">
                        <option value="g">g</option>
                        <option value="ml">ml</option>
                        <option value="un">un</option>
                      </select>
                    </label>
                    <NumField label={`Usado no lote (${x.unit})`} value={x.used} onChange={(v) => updItem(x.id, { used: v })} />
                  </div>
                  <p className="mt-2 text-right text-xs font-semibold text-sage">Custo: {brl(itemCost(x))}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => setS((p) => ({ ...p, items: [...p.items, it('', 0, 100, 'g', 0)] }))}
              className="btn-ghost mt-3 w-full"
            >
              <Plus className="h-4 w-4" /> Adicionar insumo
            </button>
            <p className="mt-3 text-right text-sm">
              Subtotal de insumos: <strong className="text-sage">{brl(inputs)}</strong>
            </p>
          </section>

          <section className="card p-4">
            <h2 className="mb-3 text-lg font-semibold text-sage">Embalagem, rótulo e outros custos</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <NumField label="Embalagem / pote (por un.)" value={s.packaging} onChange={(v) => upd({ packaging: v })} suffix="R$" />
              <NumField label="Rótulo / tag (por un.)" value={s.label} onChange={(v) => upd({ label: v })} suffix="R$" />
              <NumField label="Energia, perdas e outros (lote)" value={s.other} onChange={(v) => upd({ other: v })} suffix="R$" />
              <NumField label="Rendimento (unidades/lote)" value={s.units} onChange={(v) => upd({ units: Math.max(1, Math.round(v)) })} step="1" />
            </div>
          </section>
        </div>

        <aside className="order-first space-y-4 lg:sticky lg:top-20 lg:order-none lg:self-start">
          <section className="card p-4">
            <h2 className="mb-1 text-lg font-semibold text-sage">Margem de lucro</h2>
            <p className="mb-3 text-xs text-ink/60">Percentual somado ao custo por unidade.</p>
            <div className="flex items-end justify-between">
              <span className="font-serif text-3xl font-semibold text-terra">{s.margin}%</span>
              <span className="text-sm font-semibold text-ink/60">multiplicador {markup.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}x</span>
            </div>
            <input
              type="range"
              min={50}
              max={300}
              step={5}
              value={Math.min(300, Math.max(50, s.margin))}
              onChange={(e) => upd({ margin: Number(e.target.value) })}
              aria-label="Margem de lucro"
              className="mt-2 w-full accent-[#C67D63]"
            />
            <div className="flex justify-between text-[11px] text-ink/50">
              <span>50%</span>
              <span>300%</span>
            </div>
            <div className="mt-3 flex gap-2">
              {[2, 3, 4].map((m) => (
                <button
                  key={m}
                  onClick={() => upd({ margin: (m - 1) * 100 })}
                  className={`chip flex-1 justify-center ${s.margin === (m - 1) * 100 ? 'chip-on' : ''}`}
                >
                  {m}x
                </button>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3" aria-live="polite">
            {stats.map((st) => (
              <div
                key={st.label}
                className={`rounded-2xl border border-line p-4 shadow-soft ${st.tone} ${st.big ? 'col-span-2' : ''}`}
              >
                <p className={`text-xs font-semibold ${st.big ? 'text-cream/80' : 'text-ink/60'}`}>{st.label}</p>
                <p className={`font-serif font-semibold ${st.big ? 'text-3xl' : 'text-xl text-sage'}`}>{st.value}</p>
              </div>
            ))}
            <p className="col-span-2 text-center text-xs text-ink/60">
              Margem sobre o preço de venda: <strong>{marginOnPrice.toFixed(0)}%</strong>
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
