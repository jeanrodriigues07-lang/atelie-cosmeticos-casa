import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Download, FileText, Loader2 } from 'lucide-react'
import { Bullets, Note } from '../components/ui'
import { useLocalStorage } from '../lib/storage'
import { Copiar } from './Conteudo'
import {
  ESTILOS, PECAS, artePeca, carregarFontes, cena, entregar, folhaA4, grade, logo, paraBlob, paraPdf, perfil,
  type Estilo, type Peca, type Textos,
} from './marca'

export interface BonusMarca {
  atelies: string[]
  produtos: string[]
  recados: string[]
}

const arquivo = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'atelie'

function useFontes() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let vivo = true
    carregarFontes().then(() => vivo && setOk(true))
    return () => {
      vivo = false
    }
  }, [])
  return ok
}

function Cena({ e, nome, produto, fontes }: { e: Estilo; nome: string; produto?: string; fontes: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current?.getContext('2d')
    if (c) cena(c, e, nome, produto || undefined)
  }, [e, nome, produto, fontes])
  return (
    <canvas ref={ref} width={1000} height={860} role="img" aria-label={`Pote, frasco e selo com o nome ${nome}`} className="block aspect-[1000/860] w-full rounded-2xl" />
  )
}

function Estilos({ i, set }: { i: number; set: (n: number) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Estilo">
      {ESTILOS.map((e, n) => (
        <button
          key={e.id}
          onClick={() => set(n)}
          aria-pressed={i === n}
          className={`flex min-h-[48px] items-center gap-2 rounded-xl border-2 bg-white px-2 text-sm font-semibold ${i === n ? 'border-sage text-sage' : 'border-line'}`}
        >
          <span className="h-5 w-5 shrink-0 rounded-full border-4" style={{ borderColor: e.d, background: e.r }} />
          {e.id}
        </button>
      ))}
    </div>
  )
}

function CampoNome({ v, set }: { v: string; set: (s: string) => void }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold">Nome do seu ateliê</span>
      <input value={v} maxLength={28} onChange={(e) => set(e.target.value)} placeholder="Ex.: Flor de Karité" className="input min-h-[48px] !text-base font-semibold" />
    </label>
  )
}

/** Amostra na loja: ela vê o nome no potinho antes de comprar. */
export function PreviaMarca() {
  const [nome, setNome] = useLocalStorage('atelie:marca:nome', '')
  const [i, setI] = useLocalStorage('atelie:marca:estilo', 0)
  const fontes = useFontes()
  return (
    <div className="space-y-3">
      <CampoNome v={nome} set={setNome} />
      <Cena e={ESTILOS[i] ?? ESTILOS[0]} nome={nome.trim() || 'Seu Ateliê'} fontes={fontes} />
      <Estilos i={i} set={setI} />
    </div>
  )
}

function Miniatura({ p, e, t, fontes }: { p: Peca; e: Estilo; t: Textos; fontes: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const cv = artePeca(p, e, t, 8)
    cv.style.maxWidth = '100%'
    cv.style.maxHeight = '180px'
    cv.style.filter = 'drop-shadow(0 2px 6px rgba(35,42,39,.18))'
    ref.current?.replaceChildren(cv)
  }, [p, e, t.nome, t.produto, t.recado, fontes]) // eslint-disable-line
  return <div ref={ref} role="img" aria-label={p.nome} className="flex h-52 items-center justify-center rounded-xl bg-cream p-3" />
}

export function MinhaMarca({ bonus }: { bonus: BonusMarca }) {
  const [nome, setNome] = useLocalStorage('atelie:marca:nome', '')
  const [i, setI] = useLocalStorage('atelie:marca:estilo', 0)
  const [produto, setProduto] = useLocalStorage('atelie:marca:produto', '')
  const [recado, setRecado] = useLocalStorage('atelie:marca:recado', bonus.recados[0])
  const [fazendo, setFazendo] = useState('')
  const [erro, setErro] = useState('')
  const fontes = useFontes()
  const topo = useRef<HTMLDivElement>(null)

  const e = ESTILOS[i] ?? ESTILOS[0]
  const n = nome.trim() || 'Seu Ateliê'
  const t: Textos = { nome: n, produto: produto.trim(), recado: recado.trim() }
  const base = arquivo(n)

  const baixar = async (chave: string, nomeArq: string, criar: () => Promise<Blob>) => {
    setErro('')
    if (!nome.trim()) {
      setErro('Escreva o nome do seu ateliê antes de baixar.')
      topo.current?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    setFazendo(chave)
    try {
      await carregarFontes()
      await entregar(await criar(), nomeArq)
    } catch {
      setErro('Não consegui gerar esse arquivo agora. Feche outros apps e tente de novo.')
    } finally {
      setFazendo('')
    }
  }
  const Botao = ({ k, arq, criar, children, forte }: { k: string; arq: string; criar: () => Promise<Blob>; children: ReactNode; forte?: boolean }) => (
    <button disabled={!!fazendo} onClick={() => baixar(k, arq, criar)} className={`${forte ? 'btn-primary' : 'btn-ghost'} min-h-[46px] w-full disabled:opacity-60`}>
      {fazendo === k ? <Loader2 className="h-4 w-4 animate-spin" /> : forte ? <FileText className="h-4 w-4" /> : <Download className="h-4 w-4" />}
      {children}
    </button>
  )
  const usarNome = (s: string) => {
    setNome(s)
    topo.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="space-y-9">
      <div ref={topo} className="grid scroll-mt-20 items-start gap-6 md:grid-cols-2">
        <Cena e={e} nome={n} produto={t.produto} fontes={fontes} />
        <div className="space-y-4">
          <CampoNome v={nome} set={setNome} />
          {erro && <p role="alert" className="rounded-xl bg-terra/15 p-3 text-sm font-semibold">{erro}</p>}
          <div className="space-y-1.5">
            <p className="text-sm font-semibold">Estilo</p>
            <Estilos i={i} set={setI} />
          </div>
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold">Nome do produto no rótulo</span>
            <input value={produto} maxLength={36} onChange={(ev) => setProduto(ev.target.value)} placeholder="Ex.: Manteiga corporal 200 g" className="input min-h-[48px] !text-base" />
            <span className="block text-xs text-ink/65">Deixe vazio e o rótulo sai com uma linha para escrever à mão.</span>
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold">Recado da etiqueta e do cartão</span>
            <textarea value={recado} maxLength={110} rows={2} onChange={(ev) => setRecado(ev.target.value)} className="input !text-base" />
          </label>
        </div>
      </div>

      <section className="space-y-3">
        <h3 className="text-xl font-semibold text-sage">Logo e foto de perfil</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          <Botao k="logo" arq={`logo-${base}.png`} criar={() => paraBlob(logo(e, n, true))}>Logo com fundo</Botao>
          <Botao k="logot" arq={`logo-sem-fundo-${base}.png`} criar={() => paraBlob(logo(e, n, false))}>Logo sem fundo</Botao>
          <Botao k="perfil" arq={`perfil-${base}.png`} criar={() => paraBlob(perfil(e, n))}>Foto de perfil</Botao>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-xl font-semibold text-sage">Para imprimir</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PECAS.map((p) => (
            <div key={p.id} className="card space-y-3 p-3">
              <Miniatura p={p} e={e} t={t} fontes={fontes} />
              <div className="px-1">
                <h4 className="font-semibold text-sage">{p.nome}</h4>
                <p className="text-xs text-ink/65">{p.dica}. São {grade(p).total} por folha.</p>
              </div>
              <Botao forte k={`${p.id}-pdf`} arq={`${p.id}-${base}-a4.pdf`} criar={() => paraPdf(folhaA4(p, e, t))}>Folha A4 em PDF</Botao>
              <Botao k={`${p.id}-png`} arq={`${p.id}-${base}.png`} criar={() => paraBlob(artePeca(p, e, t))}>Só a arte</Botao>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-xl font-semibold text-sage">Na hora de imprimir</h3>
        <Bullets
          items={[
            'Escolha papel A4 e tamanho real, ou 100%. Se a impressora ajustar à página, o rótulo sai menor.',
            'Para pote que vai no banheiro, use papel adesivo à prova d’água, tipo vinil.',
            'Para a etiqueta e o cartão, papel de 180 g ou mais.',
            'Imprima 1 folha em papel comum e teste no pote antes de gastar o adesivo.',
          ]}
        />
        <Note>As artes servem para identificar e presentear. Para vender, o rótulo também precisa trazer as informações que a Anvisa pede.</Note>
      </section>

      <section className="space-y-3">
        <h3 className="text-xl font-semibold text-sage">40 nomes de ateliê</h3>
        <p className="text-sm text-ink/75">Toque em um para ver no potinho. Antes de usar, procure o nome no Instagram e no site do INPI, porque alguém pode já ter registrado.</p>
        <div className="flex flex-wrap gap-2">
          {bonus.atelies.map((a) => (
            <button key={a} onClick={() => usarNome(a)} aria-pressed={nome === a} className={`chip min-h-[40px] ${nome === a ? 'chip-on' : ''}`}>{a}</button>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-xl font-semibold text-sage">30 nomes para os seus produtos</h3>
        <p className="text-sm text-ink/75">Toque em um para colocar no rótulo.</p>
        <div className="flex flex-wrap gap-2">
          {bonus.produtos.map((a) => (
            <button key={a} onClick={() => { setProduto(a); topo.current?.scrollIntoView({ behavior: 'smooth' }) }} aria-pressed={produto === a} className={`chip min-h-[40px] ${produto === a ? 'chip-on' : ''}`}>{a}</button>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-xl font-semibold text-sage">20 recadinhos</h3>
        <ul className="space-y-2">
          {bonus.recados.map((r) => (
            <li key={r} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span className="min-w-[200px] flex-1">{r}</span>
              <span className="flex gap-2">
                <button onClick={() => setRecado(r)} aria-pressed={recado === r} className={`btn min-h-[44px] border border-line ${recado === r ? 'bg-sage text-white' : 'bg-white text-sage'}`}>{recado === r ? 'No cartão' : 'Usar'}</button>
                <Copiar texto={r} />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
