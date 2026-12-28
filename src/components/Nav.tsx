import { BookOpen, Calculator, Download, Gift, Leaf, ShoppingBag, Smartphone, Sprout } from 'lucide-react'
import type { ComponentType } from 'react'
import type { TabId } from '../types'
import { useInstall } from '../lib/install'

export const TABS: { id: TabId; label: string; short: string; Icon: ComponentType<{ className?: string }> }[] = [
  { id: 'receitas', label: 'Receitas (452)', short: 'Receitas', Icon: BookOpen },
  { id: 'comece', label: 'Comece Aqui', short: 'Comece', Icon: Sprout },
  { id: 'calculadora', label: 'Calculadora de Custo', short: 'Custo', Icon: Calculator },
  { id: 'bonus', label: 'Bônus & PDFs', short: 'Bônus', Icon: Gift },
  { id: 'loja', label: 'Loja', short: 'Loja', Icon: ShoppingBag },
  { id: 'instalar', label: 'Instalar App', short: 'Instalar', Icon: Smartphone },
]

interface Props {
  tab: TabId
  go: (t: TabId) => void
}

export function Header({ tab, go }: Props) {
  const { installed, canPrompt, promptInstall } = useInstall()
  const onInstall = async () => {
    if (canPrompt) {
      const r = await promptInstall()
      if (r !== 'unavailable') return
    }
    go('instalar')
  }
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur pt-safe">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
        <button onClick={() => go('receitas')} className="flex items-center gap-2 text-left">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage text-cream">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="font-serif text-base font-semibold leading-tight text-sage sm:text-lg">
            Ateliê de Cosméticos
            <span className="block text-[11px] font-sans font-medium uppercase tracking-widest text-terra">em Casa</span>
          </span>
        </button>

        <nav className="ml-6 hidden flex-1 items-center gap-1 lg:flex" aria-label="Principal">
          {TABS.map(({ id, label, short, Icon }) => (
            <button
              key={id}
              onClick={() => go(id)}
              title={label}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
                tab === id ? 'bg-sage text-white' : 'text-ink/70 hover:bg-white hover:text-sage'
              }`}
            >
              <Icon className="h-4 w-4" />
              {short}
            </button>
          ))}
        </nav>

        <div className="ml-auto">
          {!installed && (
            <button onClick={onInstall} className="btn-terra !py-2">
              <Download className="h-4 w-4" />
              Instalar App
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export function BottomNav({ tab, go }: Props) {
  const { installed } = useInstall()
  return (
    <nav
      aria-label="Navegação"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-6">
        {TABS.map(({ id, short, Icon }) => {
          const on = tab === id
          const highlight = id === 'instalar' && !installed && !on
          return (
            <li key={id}>
              <button
                onClick={() => go(id)}
                className={`relative flex w-full flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
                  on ? 'text-sage' : highlight ? 'text-terra' : 'text-ink/55'
                }`}
              >
                {on && <span className="absolute inset-x-5 top-0 h-0.5 rounded-b bg-sage" />}
                <Icon className="h-5 w-5" />
                {short}
                {highlight && <span className="absolute right-[26%] top-1.5 h-2 w-2 rounded-full bg-terra" />}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
