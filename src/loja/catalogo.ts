export type LojaId = 'marca' | 'kits' | 'maquiagem' | 'lembrancinhas' | 'perfumaria' | 'vendas' | 'spa'

export interface Produto {
  id: LojaId
  nome: string
  frase: string
  preco: string
  oferta: string
  capa: string
  leva: string[]
  publico: string
}

// O preço mostrado já inclui a taxa de serviço de R$ 0,99 que o checkout soma.
export const PRODUTOS: Produto[] = [
  {
    id: 'marca',
    nome: 'Minha Marca de Cosméticos',
    frase: 'Seu nome no rótulo, na tag e no cartão. Digite, escolha o estilo e baixe.',
    preco: 'R$ 37,90',
    oferta: 'k87xgag',
    capa: '/images/loja-minha-marca.webp',
    publico: 'Para quem vende, quer vender ou gosta de presentear com capricho.',
    leva: [
      'Logo e foto de perfil em 6 estilos',
      'Rótulos para tampa, pote, frasco e bastão labial',
      'Etiqueta de presente e cartão de agradecimento',
      'Folhas A4 em PDF, no tamanho certo para imprimir',
      'Bônus: 40 nomes de ateliê, 30 nomes de produtos e 20 recadinhos',
    ],
  },
  {
    id: 'kits',
    nome: 'Kits de Presente Prontos',
    frase: '12 kits para as datas que mais pedem presente, do Dia das Mães ao Natal.',
    preco: 'R$ 27,90',
    oferta: 'hhsmk7b',
    capa: '/images/05-sais-pastilhas-banho.webp',
    publico: 'Usa as receitas que você já tem aqui no app.',
    leva: [
      'Quais receitas combinam em cada kit',
      'Lista de compras que se soma sozinha para 1, 5, 10 ou 20 kits',
      'Embalagem e montagem passo a passo',
      'Texto pronto para o cartão',
      'Calendário do ano e mensagem para oferecer',
    ],
  },
  {
    id: 'maquiagem',
    nome: 'Maquiagem Natural em Casa',
    frase: '18 receitas de gloss, batom, blush, iluminador, sombra e demaquilante.',
    preco: 'R$ 27,90',
    oferta: '9kdnr8h',
    capa: '/images/04-lip-oils-balms.webp',
    publico: 'Para quem já fez um lip balm e quer ir além.',
    leva: [
      '6 receitas para a boca e 7 para o rosto',
      'Sombras e cera para sobrancelha',
      'Medida em gramas, com 1, 2 ou 5 receitas',
      'Guia para clarear, esquentar ou fechar a cor',
      'Quais pigmentos podem ir na boca e perto do olho',
    ],
  },
  {
    id: 'lembrancinhas',
    nome: 'Lembrancinhas que Vendem',
    frase: '10 lembrancinhas para casamento, chá de bebê e aniversário, com a conta pronta.',
    preco: 'R$ 27,90',
    oferta: 'dkq3dwx',
    capa: '/images/03-sabonetes-esfoliantes.webp',
    publico: 'Para pegar encomenda de festa sem se perder na conta.',
    leva: [
      'Ingredientes para 10, 30, 50 e 100 unidades',
      'Ideia de embalagem e frase para a tag',
      'Calendário da encomenda, de 30 dias antes até a entrega',
      'Como chegar no preço, com exemplo',
      'Mensagens de orçamento, sinal e aprovação',
    ],
  },
  {
    id: 'perfumaria',
    nome: 'Perfumaria Artesanal',
    frase: '12 perfumes para fazer em casa e o caminho para criar o seu.',
    preco: 'R$ 27,90',
    oferta: 'in83hyj',
    capa: '/images/07-body-splashes-perfumes.webp',
    publico: 'Para quem ama cheiro e quer um que seja só seu.',
    leva: [
      '12 perfumes: florais, doces, cítricos e amadeirados',
      'Óleo, creme, roll-on e sabonete para combinar',
      'Medidas para 50, 100 e 250 ml',
      'Como montar saída, corpo e fundo',
      'O que fazer quando turva, enjoa ou some rápido',
    ],
  },
  {
    id: 'vendas',
    nome: 'Primeiras Vendas no WhatsApp',
    frase: '30 dias de post e 23 mensagens. É copiar, trocar o nome e mandar.',
    preco: 'R$ 27,90',
    oferta: '38hbn2x',
    capa: '/images/01-manteigas-balsamos.webp',
    publico: 'Para quem trava na hora de oferecer.',
    leva: [
      'Um post por dia, com o que mostrar e o texto pronto',
      'Mensagens para oferecer sem parecer chata',
      'Respostas para “está caro” e “vou pensar”',
      'Cobrança educada e aviso de atraso',
      'Mensagens para a cliente voltar',
    ],
  },
  {
    id: 'spa',
    nome: 'Spa em Casa',
    frase: '12 rituais prontos de pés, mãos, banho e boca.',
    preco: 'R$ 19,90',
    oferta: 'pke5ubd',
    capa: '/images/06-maos-pes-unhas.webp',
    publico: 'Para descansar de verdade ou receber as amigas.',
    leva: [
      'Rituais de 10 a 40 minutos, passo a passo',
      'Quais receitas do app usar em cada um',
      'Ritual a dois e ritual para dormir cedo',
      'Cardápio e cuidados para atender em casa',
    ],
  },
]

export const produtoPorId = (id: string) => PRODUTOS.find((p) => p.id === id)
export const linkCompra = (p: Produto) => `https://pay.cakto.com.br/${p.oferta}`
