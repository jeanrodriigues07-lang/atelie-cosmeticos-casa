import { useState } from 'react'
import { BookOpenText, ChevronDown, Download, FileArchive, FileText, FlaskRound, Printer, Replace, Notebook } from 'lucide-react'
import bonus from '../data/bonus-content.json'
import { Block, Bullets, DataTable, Note } from '../components/ui'

const b1 = bonus.bonus1LocoesCremes
const b2 = bonus.bonus2SubstituicoesBR
const b3 = bonus.bonus3CadernoFabricante
const b4 = bonus.bonus4RotulosTags

/* ---------------- Bônus 1 ---------------- */
function Formula({ f }: { f: (typeof b1.formulasBase)[number] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 p-4 text-left" aria-expanded={open}>
        <div>
          <p className="text-[11px] font-bold tracking-widest text-terra">{f.id} · {f.tipo}</p>
          <p className="font-serif text-lg font-semibold text-sage">{f.nome}</p>
          <p className="text-xs text-ink/60">Rendimento: {f.rendimento}</p>
        </div>
        <ChevronDown className={`h-5 w-5 shrink-0 text-sage transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-line p-4 text-sm">
          <p className="leading-relaxed">{f.descricao}</p>
          <p><strong className="text-sage">Emulsificante:</strong> {f.emulsificante}</p>
          <DataTable
            cols={['Fase', 'Ingrediente', '%', 'Gramas (200 g)', 'Função']}
            rows={f.ingredientes.map((i) => [i.fase, i.ingrediente, String(i.percentual).replace('.', ',') + '%', String(i.gramas200g).replace('.', ',') + ' g', i.funcao])}
          />
          <div>
            <h4 className="mb-2 font-semibold text-sage">Passo a passo</h4>
            <ol className="space-y-2">
              {f.passoAPasso.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage text-xs font-bold text-white">{i + 1}</span>
                  <span className="leading-relaxed">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <p><strong className="text-sage">pH-alvo:</strong> {f.phAlvo}</p>
            <p><strong className="text-sage">Validade:</strong> {f.validade}</p>
            <p><strong className="text-sage">Embalagem:</strong> {f.embalagem}</p>
            <p><strong className="text-sage">Modo de uso:</strong> {f.modoDeUso}</p>
          </div>
          <Note><strong>Dica do ateliê:</strong> {f['dicaDoAteliê']}</Note>
          <p className="text-ink/80"><strong className="text-sage">Versão sem fragrância:</strong> {f.versaoSemFragrancia}</p>
        </div>
      )}
    </div>
  )
}

function Bonus1() {
  return (
    <div className="space-y-8">
      <p className="text-sm leading-relaxed">{b1.intro}</p>
      <Block title="Loção, creme ou leite?">
        <p className="text-sm leading-relaxed">{b1.diferencas.texto}</p>
        <DataTable
          cols={['Tipo', 'Fase oleosa', 'Textura', 'Sensação', 'Indicação', 'Embalagem']}
          rows={b1.diferencas.tabela.map((t) => [t.tipo, t.faseOleosa, t.textura, t.sensacao, t.indicacao, t.embalagem])}
        />
      </Block>
      <Block title="As fases da emulsão">
        <div className="grid gap-3 sm:grid-cols-3">
          {b1.fases.map((f) => (
            <div key={f.nome} className="card p-4">
              <h4 className="font-semibold text-terra-dark">{f.nome}</h4>
              <p className="mt-1 text-sm leading-relaxed">{f.descricao}</p>
            </div>
          ))}
        </div>
      </Block>
      <Block title="Emulsificantes disponíveis no Brasil">
        <div className="grid gap-3 sm:grid-cols-2">
          {b1.emulsificantes.map((e) => (
            <div key={e.nome} className="card space-y-1 p-4 text-sm">
              <h4 className="font-semibold text-sage">{e.nome}</h4>
              <p><strong>Uso típico:</strong> {e.usoTipico}</p>
              <p><strong>Como usar:</strong> {e.comoUsar}</p>
              <p><strong>Vantagem:</strong> {e.vantagem}</p>
              <p className="text-ink/60">{e.observacao}</p>
            </div>
          ))}
        </div>
      </Block>
      <Block title={`Temperatura: ${b1.temperatura.faixa}`}>
        <Note><strong>Regra de ouro:</strong> {b1.temperatura.regra}</Note>
        <p className="text-sm leading-relaxed">{b1.temperatura.porque}</p>
        <Bullets items={b1.temperatura.passos} />
      </Block>
      <Block title={`pH ideal: ${b1.ph.faixa}`}>
        <p className="text-sm leading-relaxed">{b1.ph.explicacao}</p>
        <p className="text-sm"><strong className="text-sage">Como medir:</strong> {b1.ph.comoMedir}</p>
        <Bullets items={b1.ph.comoAjustar} />
        <p className="text-xs text-ink/60">{b1.ph.obs}</p>
      </Block>
      <Block title="Conservantes">
        <p className="text-sm leading-relaxed">{b1.conservantes.porQueUsar}</p>
        <DataTable cols={['Conservante', 'Dosagem', 'Observação']} rows={b1.conservantes.lista.map((c) => [c.nome, c.dosagem, c.observacao])} />
        <Bullets items={b1.conservantes.regras} tone="terra" />
      </Block>
      <Block title="Solução de problemas">
        <DataTable cols={['Problema', 'Causas', 'Solução']} rows={b1.solucaoDeProblemas.map((p) => [p.problema, p.causas, p.solucao])} />
      </Block>
      <Block title="6 fórmulas-base">
        <div className="space-y-3">
          {b1.formulasBase.map((f) => (
            <Formula key={f.id} f={f} />
          ))}
        </div>
      </Block>
      <Block title="Checklist antes de envasar">
        <Bullets items={b1.checklistAntesDeEnvasar} />
      </Block>
    </div>
  )
}

/* ---------------- Bônus 2 ---------------- */
function Bonus2() {
  const tables: [string, { colunas: string[]; linhas: string[][] }][] = [
    ['Manteigas', b2.manteigas],
    ['Óleos vegetais', b2.oleos],
    ['Ceras', b2.ceras],
    ['Esfoliantes', b2.esfoliantes],
  ]
  const clima = [b2.climaQuente, b2.climaFrio]
  return (
    <div className="space-y-8">
      <p className="text-sm leading-relaxed">{b2.intro}</p>
      <Block title="Regras gerais de substituição">
        <Bullets items={b2.regrasGerais} />
      </Block>
      {tables.map(([t, tb]) => (
        <Block key={t} title={t}>
          <DataTable cols={tb.colunas} rows={tb.linhas} />
        </Block>
      ))}
      <Block title="Ajustes por clima">
        <div className="grid gap-4 md:grid-cols-2">
          {clima.map((c) => (
            <div key={c.titulo} className="card space-y-3 p-4">
              <h4 className="font-serif text-lg font-semibold text-sage">{c.titulo}</h4>
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wide text-terra">Problemas comuns</p>
                <Bullets items={c.problemas} tone="terra" />
              </div>
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wide text-moss">Ajustes</p>
                <ul className="space-y-1.5 text-sm">
                  {c.ajustes.map((a) => (
                    <li key={a.item}><strong className="text-sage">{a.item}:</strong> {a.ajuste}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Block>
      <Block title={b2.semFragrancia.titulo}>
        <p className="text-sm leading-relaxed">{b2.semFragrancia.porQue}</p>
        <Bullets items={b2.semFragrancia.passos} />
        <DataTable cols={b2.semFragrancia.tabelaSubstituicao.colunas} rows={b2.semFragrancia.tabelaSubstituicao.linhas} />
        <div className="card p-4">
          <h4 className="mb-2 font-semibold text-sage">Receitas já prontas sem fragrância na coleção</h4>
          <DataTable
            cols={['Coleção', 'Total', 'Sem fragrância']}
            rows={Object.entries(b2.semFragrancia.prontasNaColecao).map(([k, v]) => [k, v.total, v.semFragrancia])}
          />
        </div>
      </Block>
    </div>
  )
}

/* ---------------- Bônus 3 ---------------- */
function Bonus3() {
  const ex = b3.exemploCusto
  const tc = b3.tabelasConversao
  return (
    <div className="space-y-8">
      <p className="text-sm leading-relaxed">{b3.intro}</p>

      <Block title="Tabelas de conversão">
        <h4 className="font-semibold text-terra-dark">Gotas ⇄ ml</h4>
        <DataTable cols={tc.gotasParaMl.colunas} rows={tc.gotasParaMl.linhas} />
        <p className="text-xs text-ink/60">{tc.gotasNota}</p>
        <h4 className="font-semibold text-terra-dark">Colheres ⇄ gramas</h4>
        <DataTable cols={tc.colheresParaGramas.colunas} rows={tc.colheresParaGramas.linhas} />
        <p className="text-xs text-ink/60">{tc.colheresNota}</p>
        <h4 className="font-semibold text-terra-dark">Percentual ⇄ gramas</h4>
        <DataTable cols={tc.percentualParaGramas.colunas} rows={tc.percentualParaGramas.linhas} />
      </Block>

      <Block title="Exemplo de custo de um lote">
        <p className="text-sm font-semibold">{ex.produto}</p>
        <Note>{ex.observacao}</Note>
        <DataTable cols={['Insumo', 'Quantidade', 'Preço por grama', 'Custo']} rows={ex.insumos.map((i) => [i.item, i.quantidade, i.precoPorGrama, i.custo])} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="card space-y-1 p-4 text-sm">
            <p>Total de insumos do lote: <strong>{ex.totalInsumosDoLote}</strong></p>
            <p>Unidades no lote: <strong>{ex.unidadesNoLote}</strong></p>
            <p>Insumos por unidade: <strong>{ex.insumosPorUnidade}</strong></p>
            {ex.outrosCustosPorUnidade.map((o) => (
              <p key={o.item}>{o.item}: <strong>{o.custo}</strong></p>
            ))}
            <p>Subtotal: <strong>{ex.subtotal}</strong></p>
            <p>Perdas (5%): <strong>{ex.perdas5pct}</strong></p>
            <p>Rateio de despesas fixas: <strong>{ex.rateioDespesasFixas}</strong></p>
            <p className="border-t border-line pt-1 text-base text-sage">Custo total por unidade: <strong>{ex.custoTotalPorUnidade}</strong></p>
          </div>
          <div className="space-y-2 rounded-2xl bg-sage p-4 text-sm text-cream">
            <p>Preço mínimo (3x): <strong>{ex.precoMinimo3x}</strong></p>
            <p>Preço ideal (4x): <strong>{ex.precoIdeal4x}</strong></p>
            <p>Preço praticado: <strong>{ex.precoPraticado}</strong></p>
            <p>Lucro bruto por unidade: <strong>{ex.lucroBrutoPorUnidade}</strong></p>
            <p>Margem sobre o preço: <strong>{ex.margemSobrePreco}</strong> · Markup: <strong>{ex.markup}</strong></p>
          </div>
        </div>
        <ul className="space-y-1 text-sm text-ink/80">
          <li>{ex.formulas.custo}</li>
          <li>{ex.formulas.preco}</li>
          <li>{ex.formulas.margem}</li>
        </ul>
        <p className="text-xs text-ink/60">{ex.nota}</p>
      </Block>

      <Block title="Calendário sazonal brasileiro">
        <DataTable cols={['Data', 'Quando', 'Antecedência', 'Kits sugeridos', 'Dica']} rows={b3.calendarioSazonal.map((c) => [c.data, c.quando, c.antecedencia, c.kits, c.dica])} />
      </Block>

      <Block title={b3.fichaTecnicaLote.titulo}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {b3.fichaTecnicaLote.campos.map((g) => (
            <div key={g.grupo} className="card p-4">
              <h4 className="mb-2 font-semibold text-terra-dark">{g.grupo}</h4>
              <Bullets items={g.itens} />
            </div>
          ))}
        </div>
        <Note>{b3.fichaTecnicaLote.exemploCodigo}</Note>
      </Block>

      <Block title={b3.planejadorMensal.titulo}>
        <div className="card space-y-3 p-4 text-sm">
          <p><strong className="text-sage">Cabeçalho:</strong> {b3.planejadorMensal.cabecalho.join(' · ')}</p>
          <p><strong className="text-sage">Colunas por semana ({b3.planejadorMensal.linhas} linhas):</strong> {b3.planejadorMensal.colunasSemana.join(' · ')}</p>
          <Bullets items={b3.planejadorMensal.rodape} />
        </div>
      </Block>

      <Block title={b3.diarioTestes.titulo}>
        <DataTable cols={b3.diarioTestes.colunas} rows={[b3.diarioTestes.colunas.map((c) => (b3.diarioTestes.exemploPreenchido as Record<string, string>)[c] ?? '')]} />
        <p className="text-xs text-ink/60">Exemplo preenchido. O PDF traz {b3.diarioTestes.linhas} linhas em branco para anotar.</p>
      </Block>

      <Block title={b3.listaMestraCompras.titulo}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {b3.listaMestraCompras.categorias.map((c) => (
            <div key={c.nome} className="card p-4">
              <h4 className="mb-2 font-semibold text-terra-dark">{c.nome}</h4>
              <Bullets items={c.itens} />
            </div>
          ))}
        </div>
        <p className="text-xs text-ink/60">Colunas da lista no PDF: {b3.listaMestraCompras.colunas.join(' · ')}</p>
      </Block>
    </div>
  )
}

/* ---------------- Bônus 4 ---------------- */
function LabelMock({ m }: { m: (typeof b4.modelos)[number] }) {
  const max = 150
  const k = max / Math.max(m.larguraMm, m.alturaMm)
  const w = m.larguraMm * k
  const h = m.alturaMm * k
  const round = m.forma === 'Círculo' || /redondo/i.test(m.nome)
  const terra = /terracota/i.test(m.nome + m.estilo)
  const minimal = /minimalista/i.test(m.nome)
  return (
    <div className="flex h-44 items-center justify-center rounded-xl bg-[repeating-linear-gradient(45deg,#F3EEE6,#F3EEE6_6px,#FAF7F2_6px,#FAF7F2_12px)]">
      <div
        style={{ width: w, height: h }}
        className={`flex flex-col items-center justify-center overflow-hidden border-2 border-dashed p-1 text-center shadow-sm ${
          round ? 'rounded-full' : 'rounded-md'
        } ${terra ? 'border-cream bg-terra text-cream' : minimal ? 'border-line bg-white text-ink' : 'border-moss/50 bg-cream text-sage'}`}
      >
        <span className="font-serif text-[11px] font-semibold leading-none">{m.campos[0]}</span>
        {h > 40 && <span className="mt-1 text-[8px] leading-tight opacity-80">{m.campos.slice(1).join(' · ')}</span>}
      </div>
    </div>
  )
}

function Bonus4() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed">{b4.intro}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {b4.modelos.map((m) => (
          <article key={m.n} className="card overflow-hidden p-3">
            <LabelMock m={m} />
            <div className="mt-3 space-y-1 text-sm">
              <p className="text-[11px] font-bold tracking-widest text-terra">MODELO {String(m.n).padStart(2, '0')}</p>
              <h4 className="font-serif text-base font-semibold leading-snug text-sage">{m.nome}</h4>
              <p className="text-xs text-ink/70">{m.larguraMm} × {m.alturaMm} mm · {m.colunas} × {m.linhas} = <strong>{m.porFolha} por folha A4</strong></p>
              <p className="text-xs"><strong>Uso:</strong> {m.uso}</p>
              <p className="text-xs"><strong>Campos:</strong> {m.campos.join(', ')}</p>
              <p className="text-xs text-ink/60">{m.estilo}</p>
            </div>
          </article>
        ))}
      </div>
      <Block title="Dicas de impressão">
        <Bullets items={b4.dicasImpressao} />
        <Note>{b4.marcacoesDeCorte}</Note>
      </Block>
      <a href="/downloads/Bonus-04-Kit-Rotulos-Tags-Embalagens-Imprimivel.pdf" download className="btn-terra">
        <Printer className="h-4 w-4" /> Baixar o kit para imprimir (PDF)
      </a>
    </div>
  )
}

/* ---------------- Downloads ---------------- */
const PDFS: { file: string; title: string; group: string }[] = [
  { file: '00-Guia-Inicio-Rapido-e-Indice-Mestre.pdf', title: 'Guia de Início Rápido e Índice Mestre', group: 'Guia' },
  { file: '01-Manteigas-Balsamos-Barras-110-Receitas.pdf', title: 'Manteigas, Bálsamos e Barras · 110 receitas', group: 'Coleções' },
  { file: '02-Oleos-Corporais-Banho-55-Receitas.pdf', title: 'Óleos Corporais e de Banho · 55 receitas', group: 'Coleções' },
  { file: '03-Sabonetes-Batidos-Esfoliantes-85-Receitas.pdf', title: 'Sabonetes Batidos e Esfoliantes · 85 receitas', group: 'Coleções' },
  { file: '04-Lip-Oils-Lip-Balms-70-Receitas.pdf', title: 'Lip Oils e Lip Balms · 70 receitas', group: 'Coleções' },
  { file: '05-Sais-Pastilhas-Banho-40-Receitas.pdf', title: 'Sais e Pastilhas de Banho · 40 receitas', group: 'Coleções' },
  { file: '06-Maos-Pes-Unhas-45-Receitas.pdf', title: 'Mãos, Pés e Unhas · 45 receitas', group: 'Coleções' },
  { file: '07-Body-Splashes-Perfumes-37-Receitas.pdf', title: 'Body Splashes e Perfumes · 37 receitas', group: 'Coleções' },
  { file: '08-Desodorantes-Naturais-10-Receitas.pdf', title: 'Desodorantes Naturais · 10 receitas', group: 'Coleções' },
  { file: 'Bonus-01-Guia-Completo-Locoes-e-Cremes.pdf', title: 'Bônus 1 · Guia Completo de Loções e Cremes', group: 'Bônus' },
  { file: 'Bonus-02-Guia-Substituicao-Ingredientes-BR.pdf', title: 'Bônus 2 · Guia de Substituição de Ingredientes BR', group: 'Bônus' },
  { file: 'Bonus-03-Caderno-do-Fabricante-Lotes-Custos.pdf', title: 'Bônus 3 · Caderno do Fabricante', group: 'Bônus' },
  { file: 'Bonus-04-Kit-Rotulos-Tags-Embalagens-Imprimivel.pdf', title: 'Bônus 4 · Kit de Rótulos & Tags', group: 'Bônus' },
]

function Downloads() {
  return (
    <section id="downloads" className="space-y-4">
      <h2 className="font-serif text-2xl font-semibold text-sage">Central de Downloads (PDFs)</h2>
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-gradient-to-br from-sage to-moss p-5 text-cream shadow-soft sm:flex-row sm:items-center">
        <FileArchive className="h-12 w-12 shrink-0 text-terra" />
        <div className="flex-1">
          <h3 className="font-serif text-xl font-semibold">Pacote Completo (.ZIP — 13 PDFs)</h3>
          <p className="text-sm text-cream/85">Todas as coleções, o guia e os 4 bônus em um único arquivo (≈ 10,6 MB).</p>
        </div>
        <a href="/downloads/Atelie-Cosmeticos-em-Casa-Completo.zip" download className="btn-terra shrink-0">
          <Download className="h-4 w-4" /> Baixar pacote completo
        </a>
      </div>
      {['Guia', 'Coleções', 'Bônus'].map((g) => (
        <div key={g}>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-widest text-ink/50">{g}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {PDFS.filter((p) => p.group === g).map((p) => (
              <a
                key={p.file}
                href={`/downloads/${p.file}`}
                download
                className="card flex items-center gap-3 p-3 transition hover:border-moss hover:shadow-md"
              >
                <FileText className="h-6 w-6 shrink-0 text-terra" />
                <span className="min-w-0 flex-1 text-sm font-semibold text-sage">{p.title}</span>
                <span className="btn-ghost !px-3 !py-1.5 text-xs">
                  <Download className="h-3.5 w-3.5" /> PDF
                </span>
              </a>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

/* ---------------- Página ---------------- */
const SUBS = [
  { id: 'b1', n: 'Bônus 1', title: b1.titulo, Icon: FlaskRound, View: Bonus1 },
  { id: 'b2', n: 'Bônus 2', title: b2.titulo, Icon: Replace, View: Bonus2 },
  { id: 'b3', n: 'Bônus 3', title: b3.titulo, Icon: Notebook, View: Bonus3 },
  { id: 'b4', n: 'Bônus 4', title: b4.titulo, Icon: Printer, View: Bonus4 },
] as const

export default function Bonus() {
  const [sel, setSel] = useState<string>('')
  const cur = SUBS.find((s) => s.id === sel)

  const pick = (id: string) => {
    setSel(id)
    window.scrollTo({ top: 0 })
  }

  if (cur) {
    const { View } = cur
    return (
      <div className="space-y-6">
        <button onClick={() => setSel('')} className="btn-ghost">← Voltar aos bônus</button>
        <header>
          <p className="text-xs font-bold uppercase tracking-widest text-terra">{cur.n}</p>
          <h1 className="font-serif text-2xl font-semibold text-sage sm:text-3xl">{cur.title}</h1>
        </header>
        <View />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-terra">
          <BookOpenText className="h-4 w-4" /> Bônus & PDFs
        </p>
        <h1 className="font-serif text-2xl font-semibold text-sage sm:text-3xl">Seus 4 bônus, para ler aqui no app</h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {SUBS.map(({ id, n, title, Icon }) => (
          <button key={id} onClick={() => pick(id)} className="card flex items-center gap-4 p-5 text-left transition hover:border-moss hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sage text-cream">
              <Icon className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-xs font-bold uppercase tracking-widest text-terra">{n}</span>
              <span className="block font-serif text-lg font-semibold leading-snug text-sage">{title}</span>
              <span className="text-xs font-semibold text-moss">Ler agora →</span>
            </span>
          </button>
        ))}
      </div>
      <Downloads />
    </div>
  )
}
