import { useCallback, useEffect, useState } from 'react'
import { InstallProvider } from './lib/install'
import { useLocalStorage } from './lib/storage'
import { BottomNav, Header, TABS } from './components/Nav'
import { RecipeModal } from './components/RecipeModal'
import Recipes from './pages/Recipes'
import StartHere from './pages/StartHere'
import CostCalculator from './pages/CostCalculator'
import Bonus from './pages/Bonus'
import InstallPage from './pages/InstallPage'
import type { TabId } from './types'

const fromHash = (): TabId => {
  const h = window.location.hash.replace('#', '') as TabId
  return TABS.some((t) => t.id === h) ? h : 'receitas'
}

export default function App() {
  const [tab, setTab] = useState<TabId>(fromHash)
  const [openId, setOpenId] = useState<string | null>(null)
  const [favs, setFavs] = useLocalStorage<string[]>('atelie:favs', [])

  const go = useCallback((t: TabId) => {
    setTab(t)
    window.history.replaceState(null, '', `#${t}`)
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onHash = () => setTab(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const toggleFav = useCallback(
    (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    [setFavs],
  )

  return (
    <InstallProvider>
      <div className="min-h-screen pb-24 md:pb-10">
        <Header tab={tab} go={go} />
        <main className="mx-auto max-w-6xl px-4 py-5">
          {tab === 'receitas' && <Recipes favs={favs} toggleFav={toggleFav} open={setOpenId} />}
          {tab === 'comece' && <StartHere open={setOpenId} />}
          {tab === 'calculadora' && <CostCalculator />}
          {tab === 'bonus' && <Bonus />}
          {tab === 'instalar' && <InstallPage />}
        </main>
        <BottomNav tab={tab} go={go} />
        {openId && (
          <RecipeModal id={openId} favs={favs} toggleFav={toggleFav} onClose={() => setOpenId(null)} />
        )}
      </div>
    </InstallProvider>
  )
}
