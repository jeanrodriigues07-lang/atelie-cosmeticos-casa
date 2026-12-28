import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Check, KeyRound, Loader2, ShoppingBag, Unlock } from 'lucide-react'
import { Bullets } from '../components/ui'
import { PRODUTOS, linkCompra, produtoPorId, type LojaId, type Produto } from '../loja/catalogo'
import { CodigoErrado, abrir, lerCodigos, liberar } from '../loja/cofre'
import { Conteudo, Copiar, type Dados } from '../loja/Conteudo'
import { MinhaMarca, PreviaMarca, type BonusMarca } from '../loja/MinhaMarca'

export type Aviso = { tipo: 'ok'; id: LojaId } | { tipo: 'erro'; texto: string } | null

export const textoErro = (e: unknown) =>
  e instanceof CodigoErrado
    ? 'Esse código não confere. Copie de novo o link que chegou no e-mail da compra.'
    : 'Não consegui abrir agora. Confira a internet e tente de novo.'

function ColarCodigo({ aoLiberar }: { aoLiberar: (id: LojaId) => void }) {
  const [txt, setTxt] = useState('')
  const [erro, setErro] = useState('')
  const [indo, setIndo] = useState(false)
  const enviar = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!txt.trim()) return
    setErro('')
    setIndo(true)
    try {
      aoLiberar(await liberar(txt))
      setTxt('')
    } catch (e) {
      setErro(textoErro(e))
    } finally {
      setIndo(false)
    }
  }
  return (
    <form onSubmit={enviar} className="card space-y-3 p-4">
      <h3 className="flex items-center gap-2 text-lg font-semibold text-sage"><KeyRound className="h-5 w-5" /> Já comprou?</h3>
      <label className="block space-y-1.5 text-sm">
        <span>Cole aqui o link ou o código que chegou no e-mail da compra.</span>
        <input value={txt} onChange={(e) => setTxt(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} className="input min-h-[48px] !text-base" />
      </label>
      {erro && <p role="alert" className="text-sm font-semibold text-terra-dark">{erro}</p>}
      <button disabled={indo} className="btn-ghost min-h-[46px] w-full sm:w-auto">
        {indo && <Loader2 className="h-4 w-4 animate-spin" />} Liberar
      </button>
    </form>
  )
}

function Comprado({ p, codigo, abrirReceita }: { p: Produto; codigo: string; abrirReceita: (id: string) => void }) {
  const [dados, setDados] = useState<unknown>(null)
  const [erro, setErro] = useState('')
  const carregar = useCallback(() => {
    setErro('')
    abrir(p.id, codigo).then(setDados, (e) => setErro(textoErro(e)))
  }, [p.id, codigo])
  useEffect(carregar, [carregar])
  return (
    <>
      {erro ? (
        <div className="card space-y-3 p-4 text-sm">
          <p>{erro}</p>
          <button onClick={carregar} className="btn-ghost min-h-[46px]">Tentar de novo</button>
        </div>
      ) : !dados ? (
        <p className="flex items-center gap-2 py-10 text-sm text-ink/70"><Loader2 className="h-5 w-5 animate-spin" /> Abrindo</p>
      ) : p.id === 'marca' ? (
        <MinhaMarca bonus={dados as BonusMarca} />
      ) : (
        <Conteudo d={dados as Dados} abrir={abrirReceita} />
      )}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <p className="min-w-[220px] flex-1">
          Trocou de celular ou instalou o app agora? Use este código em “Já comprou?”.
          <strong className="mt-1 block break-all text-sage">{codigo}</strong>
        </p>
        <Copiar texto={codigo} rotulo="Copiar código" />
      </div>
    </>
  )
}

function Oferta({ p }: { p: Produto }) {
  const Botao = () => (
    <a href={linkCompra(p)} className="btn min-h-[56px] w-full bg-[#0f7f3a] !text-base text-white shadow-soft hover:bg-[#0c6a30]">
      <ShoppingBag className="h-5 w-5" /> Quero por {p.preco}
    </a>
  )
  return (
    <div className="mx-auto max-w-xl space-y-6">
      {p.id === 'marca' ? <PreviaMarca /> : <img src={p.capa} alt="" className="h-52 w-full rounded-2xl object-cover" />}
      <div className="space-y-2">
        <p className="text-lg leading-relaxed">{p.frase}</p>
        <p className="text-sm text-ink/75">{p.publico}</p>
      </div>
      <Botao />
      <div className="card space-y-3 p-4">
        <h3 className="text-lg font-semibold text-sage">O que vem</h3>
        <Bullets items={p.leva} />
      </div>
      <p className="text-sm leading-relaxed text-ink/75">
        Pagamento único, no Pix ou no cartão. Você recebe o link por e-mail e o produto abre aqui mesmo no app. São 7 dias de garantia.
      </p>
      <Botao />
    </div>
  )
}

interface Props {
  aviso: Aviso
  setAviso: (a: Aviso) => void
  abrirReceita: (id: string) => void
  aberto: string | null
  setAberto: (id: string | null) => void
}

export default function Loja({ aviso, setAviso, abrirReceita, aberto, setAberto }: Props) {
  const codigos = lerCodigos()
  const p = aberto ? produtoPorId(aberto) : undefined
  const aoLiberar = (id: LojaId) => {
    setAviso({ tipo: 'ok', id })
    setAberto(id)
  }
  const faixa = aviso && (
    <p role="status" className={`flex items-center gap-2 rounded-xl p-3 text-sm font-semibold ${aviso.tipo === 'ok' ? 'bg-moss/15 text-sage' : 'bg-terra/15'}`}>
      {aviso.tipo === 'ok' ? <><Check className="h-5 w-5 shrink-0" /> {produtoPorId(aviso.id)?.nome} liberado neste aparelho.</> : aviso.texto}
    </p>
  )

  if (p) {
    const codigo = codigos[p.id]
    return (
      <div className="space-y-6">
        <button onClick={() => { setAviso(null); setAberto(null) }} className="btn-ghost min-h-[44px]"><ArrowLeft className="h-4 w-4" /> Voltar para a loja</button>
        {faixa}
        <h2 className={`text-3xl font-semibold text-sage ${codigo ? '' : 'mx-auto max-w-xl'}`}>{p.nome}</h2>
        {codigo ? <Comprado key={p.id} p={p} codigo={codigo} abrirReceita={abrirReceita} /> : <Oferta key={p.id} p={p} />}
      </div>
    )
  }

  const meus = PRODUTOS.filter((x) => codigos[x.id])
  const outros = PRODUTOS.filter((x) => !codigos[x.id])
  const Cartao = ({ x, meu }: { x: Produto; meu?: boolean }) => (
    <button onClick={() => { setAviso(null); setAberto(x.id) }} className="card flex overflow-hidden text-left sm:flex-col">
      <img src={x.capa} alt="" loading="lazy" className="w-28 shrink-0 self-stretch object-cover sm:h-40 sm:w-full" />
      <span className="flex min-w-0 flex-1 flex-col gap-1 p-3.5">
        <span className="font-serif text-lg font-semibold leading-tight text-sage">{x.nome}</span>
        <span className="text-sm leading-snug text-ink/75">{x.frase}</span>
        <span className="mt-auto flex items-center gap-1.5 pt-1.5 font-bold text-[#0f7f3a]">
          {meu ? <><Unlock className="h-4 w-4" /> Abrir</> : x.preco}
        </span>
      </span>
    </button>
  )
  return (
    <div className="space-y-7">
      {faixa}
      {meus.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-sage">Seus produtos</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{meus.map((x) => <Cartao key={x.id} x={x} meu />)}</div>
        </section>
      )}
      {outros.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-sage">{meus.length ? 'Para continuar' : 'Loja do Ateliê'}</h2>
          <p className="text-sm text-ink/75">Tudo aqui é opcional. As suas 452 receitas e os bônus continuam liberados.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{outros.map((x) => <Cartao key={x.id} x={x} />)}</div>
        </section>
      )}
      <ColarCodigo aoLiberar={aoLiberar} />
    </div>
  )
}
