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
import Loja, { textoErro, type Aviso } from './pages/Loja'
import { liberar } from './loja/cofre'
import { produtoPorId } from './loja/catalogo'
import type { TabId } from './types'

/** #loja abre a loja, #loja/kits abre direto um produto. */
const produtoDoHash = () => {
  const [aba, id] = window.location.hash.replace('#', '').split('/')
  return aba === 'loja' && id && produtoPorId(id) ? id : null
}

const fromHash = (): TabId => {
  const h = window.location.hash.replace('#', '').split('/')[0] as TabId
  return TABS.some((t) => t.id === h) ? h : 'receitas'
}

export default function App() {
  const [tab, setTab] = useState<TabId>(fromHash)
  const [openId, setOpenId] = useState<string | null>(null)
  const [favs, setFavs] = useLocalStorage<string[]>('atelie:favs', [])

  const [produto, setProdutoAberto] = useState<string | null>(produtoDoHash)
  const [aviso, setAviso] = useState<Aviso>(null)

  const abrirProduto = useCallback((id: string | null) => {
    setProdutoAberto(id)
    window.history.replaceState(null, '', id ? `#loja/${id}` : '#loja')
    window.scrollTo({ top: 0 })
  }, [])

  // Link do e-mail da compra: ?liberar=CODIGO
  useEffect(() => {
    const codigo = new URLSearchParams(window.location.search).get('liberar')
    if (!codigo) return
    setTab('loja')
    liberar(codigo).then(
      (id) => {
        setAviso({ tipo: 'ok', id })
        setProdutoAberto(id)
        window.history.replaceState(null, '', `/#loja/${id}`)
      },
      (e) => setAviso({ tipo: 'erro', texto: textoErro(e) }),
    )
  }, [])

  const go = useCallback((t: TabId) => {
    setTab(t)
    setProdutoAberto(null)
    setAviso(null)
    window.history.replaceState(null, '', `#${t}`)
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onHash = () => {
      setTab(fromHash())
      setProdutoAberto(produtoDoHash())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const toggleFav = useCallback(
    (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    [setFavs],
  )

  return (
    <InstallProvider>
      <div className="min-h-screen pb-24 lg:pb-10">
        <Header tab={tab} go={go} />
        <main className="mx-auto max-w-6xl px-4 py-5">
          {tab === 'receitas' && <Recipes favs={favs} toggleFav={toggleFav} open={setOpenId} />}
          {tab === 'comece' && <StartHere open={setOpenId} />}
          {tab === 'calculadora' && <CostCalculator />}
          {tab === 'bonus' && <Bonus />}
          {tab === 'loja' && (
            <Loja aviso={aviso} setAviso={setAviso} abrirReceita={setOpenId} aberto={produto} setAberto={abrirProduto} />
          )}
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
