// Motor das artes da Minha Marca: desenha tudo no canvas, na hora.
const TR = {
  folha: 'M50 90V38M50 66C28 66 20 50 20 34C40 34 50 48 50 66ZM50 50C72 50 80 32 80 14C60 14 50 32 50 50Z',
  flor: 'M50 42C38 30 40 12 50 10C60 12 62 30 50 42ZM58 50C70 38 88 40 90 50C88 60 70 62 58 50ZM50 58C62 70 60 88 50 90C40 88 38 70 50 58ZM42 50C30 62 12 60 10 50C12 40 30 38 42 50ZM50 42A8 8 0 1 0 50 58A8 8 0 1 0 50 42Z',
  gota: 'M50 10C64 32 78 46 78 62A28 28 0 0 1 22 62C22 46 36 32 50 10ZM36 62A14 14 0 0 0 48 76',
  ramo: 'M50 92V14M50 30C40 28 36 20 36 12C46 12 50 20 50 30ZM50 30C60 28 64 20 64 12C54 12 50 20 50 30ZM50 52C38 50 32 41 31 32C43 32 50 40 50 52ZM50 52C62 50 68 41 69 32C57 32 50 40 50 52ZM50 74C36 72 29 62 28 52C42 52 50 61 50 74ZM50 74C64 72 71 62 72 52C58 52 50 61 50 74Z',
  sol: 'M50 30A20 20 0 1 0 50 70A20 20 0 1 0 50 30ZM50 8V20M50 80V92M8 50H20M80 50H92M20 20L29 29M71 71L80 80M80 20L71 29M29 71L20 80',
  lua: 'M62 14A38 38 0 1 0 86 62A30 30 0 0 1 62 14ZM76 22V38M68 30H84'
} as const

const F = 'Fraunces, Georgia, serif'
const D = '"Dancing Script", cursive'
const J = '"Josefin Sans", Arial, sans-serif'
const P = '"Plus Jakarta Sans", Arial, sans-serif'

export interface Estilo {
  id: string
  s: keyof typeof TR
  f: string
  p: number
  up?: boolean
  k?: number
  r: string
  t: string
  d: string
  c: string
  tampa: string
}

export const ESTILOS: Estilo[] = [
  { id: 'Botânico', s: 'folha', f: F, p: 600, r: '#FBF8F0', t: '#23402F', d: '#5C7F4E', c: '#E6EDDD', tampa: '#B98A5B' },
  { id: 'Floral', s: 'flor', f: D, p: 700, r: '#FFF3F4', t: '#7A2340', d: '#C2557A', c: '#F8D9DF', tampa: '#E7B9C3', k: 1.2 },
  { id: 'Limpo', s: 'gota', f: J, p: 600, up: true, r: '#FFFFFF', t: '#262626', d: '#7A7A7A', c: '#EAE7E3', tampa: '#2B2B2B' },
  { id: 'Lavanda', s: 'ramo', f: F, p: 500, r: '#F7F3FC', t: '#43305F', d: '#8468AE', c: '#E2D8F0', tampa: '#CFC3E2' },
  { id: 'Solar', s: 'sol', f: F, p: 600, r: '#B9552F', t: '#FFF4E6', d: '#FBD29B', c: '#F6DEC6', tampa: '#E9C79C' },
  { id: 'Noite', s: 'lua', f: J, p: 600, up: true, r: '#33182A', t: '#FBEFE2', d: '#E2B565', c: '#DCC7CF', tampa: '#D9AE62' },
]

type C = CanvasRenderingContext2D

const FONTES =
  'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Josefin+Sans:wght@600&family=Plus+Jakarta+Sans:wght@500;600&display=swap'

let carregando: Promise<void> | null = null
export function carregarFontes(): Promise<void> {
  carregando ??= new Promise<void>((pronto) => {
    const l = document.createElement('link')
    l.rel = 'stylesheet'
    l.href = FONTES
    l.onerror = () => pronto()
    l.onload = () => {
      const pedidos = ['600 40px Fraunces', '500 40px Fraunces', '700 40px "Dancing Script"', '600 40px "Josefin Sans"', '500 40px "Plus Jakarta Sans"', '600 40px "Plus Jakarta Sans"']
      Promise.all(pedidos.map((p) => document.fonts.load(p, 'Aéãç'))).then(() => pronto(), () => pronto())
    }
    document.head.appendChild(l)
  })
  return carregando
}

/** roundRect não existe em celular antigo, então o caminho é feito à mão. */
function rr(c: C, x: number, y: number, w: number, h: number, r: number | number[]) {
  const [a, b, d, e] = Array.isArray(r) ? r : [r, r, r, r]
  c.beginPath()
  c.moveTo(x + a, y)
  c.arcTo(x + w, y, x + w, y + h, b)
  c.arcTo(x + w, y + h, x, y + h, d)
  c.arcTo(x, y + h, x, y, e)
  c.arcTo(x, y, x + w, y, a)
  c.closePath()
}

function ico(c: C, s: keyof typeof TR, x: number, y: number, t: number, cor: string) {
  c.save()
  c.translate(x - t / 2, y - t / 2)
  c.scale(t / 100, t / 100)
  c.strokeStyle = cor
  c.lineWidth = 4.4
  c.lineCap = c.lineJoin = 'round'
  c.stroke(new Path2D(TR[s]))
  c.restore()
}

function quebra(c: C, txt: string, w: number) {
  const o: string[] = []
  let a = ''
  for (const p of txt.split(/\s+/).filter(Boolean)) {
    const t = a ? a + ' ' + p : p
    if (a && c.measureText(t).width > w) {
      o.push(a)
      a = p
    } else a = t
  }
  if (a) o.push(a)
  return o
}

const comCaixa = (e: Estilo, n: string) => (e.up ? n.toLocaleUpperCase('pt-BR') : n)

/** Símbolo + nome + produto, centralizados e encolhendo até caber. */
function marca(c: C, e: Estilo, nome: string, x: number, cy: number, w: number, tam: number, sim: number, prod: string) {
  const n = comCaixa(e, nome)
  const min = tam * 0.16
  let t = tam * (e.k || 1)
  let l: string[]
  for (;;) {
    c.font = `${e.p} ${t}px ${e.f}`
    l = quebra(c, n, w)
    if ((l.length <= 2 && l.every((v) => c.measureText(v).width <= w)) || t < min) break
    t *= 0.95
  }
  const lh = t * 1.06
  const hp = prod ? tam * 0.95 : 0
  let y = cy - (sim * 1.12 + l.length * lh + hp) / 2
  if (sim) ico(c, e.s, x, y + sim / 2, sim, e.d)
  y += sim * 1.12
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = e.t
  c.font = `${e.p} ${t}px ${e.f}`
  l.forEach((v, i) => c.fillText(v, x, y + lh * (i + 0.5)))
  y += l.length * lh
  if (prod) {
    let q = tam * 0.42
    c.font = `600 ${q}px ${P}`
    while (c.measureText(prod).width > w && q > tam * 0.12) {
      q *= 0.95
      c.font = `600 ${q}px ${P}`
    }
    c.fillStyle = e.t
    c.fillText(prod, x, y + hp * 0.62)
  }
}

function sombra(c: C, x: number, y: number, w: number) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, w)
  g.addColorStop(0, 'rgba(60,20,30,.28)')
  g.addColorStop(1, 'rgba(60,20,30,0)')
  c.save()
  c.translate(x, y)
  c.scale(1, 0.11)
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, w, 0, 7)
  c.fill()
  c.restore()
}

function vol(c: C, x: number, w: number, a: number) {
  const g = c.createLinearGradient(x, 0, x + w, 0)
  g.addColorStop(0, `rgba(40,15,20,${a})`)
  g.addColorStop(0.16, 'rgba(255,255,255,.34)')
  g.addColorStop(0.34, 'rgba(255,255,255,0)')
  g.addColorStop(0.8, 'rgba(40,15,20,0)')
  g.addColorStop(1, `rgba(40,15,20,${a})`)
  return g
}

/** Pote, frasco e selo com o nome dela (1000 x 860). */
export function cena(c: C, e: Estilo, nome: string, prod = 'Manteiga corporal') {
  const enche = (cor: string | CanvasGradient) => {
    c.fillStyle = cor
    c.fill()
  }
  c.fillStyle = e.c
  c.fillRect(0, 0, 1000, 860)
  c.fillStyle = 'rgba(255,255,255,.42)'
  c.fillRect(0, 690, 1000, 170)
  sombra(c, 385, 782, 330)
  sombra(c, 815, 782, 170)
  rr(c, 150, 260, 470, 522, [40, 40, 74, 74])
  enche('#FFF9EE')
  enche(vol(c, 150, 470, 0.2))
  rr(c, 134, 150, 502, 124, 26)
  enche(e.tampa)
  enche(vol(c, 134, 502, 0.26))
  rr(c, 196, 330, 378, 380, 18)
  enche(e.r)
  c.strokeStyle = e.d
  c.lineWidth = 3
  rr(c, 210, 344, 350, 352, 11)
  c.stroke()
  marca(c, e, nome, 385, 504, 310, 62, 104, prod)
  rr(c, 782, 128, 66, 120, [33, 33, 8, 8])
  enche('#4A3A35')
  rr(c, 764, 232, 102, 74, 12)
  enche(e.tampa)
  enche(vol(c, 764, 102, 0.26))
  rr(c, 706, 300, 218, 482, [70, 70, 34, 34])
  enche('#9A5A24')
  enche(vol(c, 706, 218, 0.36))
  rr(c, 706, 430, 218, 262, 4)
  enche(e.r)
  enche(vol(c, 706, 218, 0.13))
  marca(c, e, nome, 815, 561, 178, 36, 74, 'Óleo corporal')
  c.save()
  c.shadowColor = 'rgba(60,20,30,.32)'
  c.shadowBlur = 24
  c.shadowOffsetY = 8
  c.beginPath()
  c.arc(652, 742, 104, 0, 7)
  enche(e.r)
  c.restore()
  c.beginPath()
  c.arc(652, 742, 95, 0, 7)
  c.strokeStyle = e.d
  c.lineWidth = 2.6
  c.stroke()
  marca(c, e, nome, 652, 740, 146, 29, 54, '')
}

export type PecaId = 'tampa' | 'pote' | 'frasco' | 'bastao' | 'tag' | 'cartao'
export interface Peca {
  id: PecaId
  nome: string
  w: number
  h: number
  dica: string
}
/** Medidas em milímetros. */
export const PECAS: Peca[] = [
  { id: 'tampa', nome: 'Rótulo redondo da tampa', w: 50, h: 50, dica: '5 cm de diâmetro' },
  { id: 'pote', nome: 'Rótulo do pote', w: 90, h: 55, dica: '9 x 5,5 cm, para pote de 200 g' },
  { id: 'frasco', nome: 'Rótulo do frasco', w: 40, h: 70, dica: '4 x 7 cm, para frasco de 100 ml' },
  { id: 'bastao', nome: 'Rótulo do bastão labial', w: 55, h: 18, dica: '5,5 x 1,8 cm, dá a volta no tubo' },
  { id: 'tag', nome: 'Etiqueta de presente', w: 50, h: 80, dica: '5 x 8 cm, com marca do furo' },
  { id: 'cartao', nome: 'Cartão de agradecimento', w: 90, h: 55, dica: '9 x 5,5 cm' },
]

export interface Textos {
  nome: string
  produto: string
  recado: string
}

const DPI = 300
const PX = DPI / 25.4

/** Linha para escrever à mão o nome do produto quando ela deixa o campo vazio. */
function linha(c: C, e: Estilo, x: number, y: number, w: number) {
  c.strokeStyle = e.d
  c.lineWidth = 0.3
  c.beginPath()
  c.moveTo(x - w / 2, y)
  c.lineTo(x + w / 2, y)
  c.stroke()
}

/** Desenha uma peça com a origem no canto. A unidade é o milímetro. */
function peca(c: C, p: Peca, e: Estilo, t: Textos) {
  const { w, h } = p
  if (p.id === 'tampa') {
    c.beginPath()
    c.arc(25, 25, 25, 0, 7)
    c.fillStyle = e.r
    c.fill()
    c.beginPath()
    c.arc(25, 25, 22.8, 0, 7)
    c.strokeStyle = e.d
    c.lineWidth = 0.6
    c.stroke()
    marca(c, e, t.nome, 25, 24.6, 34, 7, 12.5, '')
    return
  }
  c.fillStyle = e.r
  c.fillRect(0, 0, w, h)
  c.strokeStyle = e.d
  if (p.id === 'bastao') {
    c.lineWidth = 0.3
    rr(c, 1.2, 1.2, w - 2.4, h - 2.4, 1.2)
    c.stroke()
    ico(c, e.s, 9, h / 2, 8.5, e.d)
    marca(c, e, t.nome, 34, t.produto ? h / 2 : 7.4, 36, t.produto ? 4.8 : 4.1, 0, t.produto)
    if (!t.produto) linha(c, e, 34, h - 3.4, 30)
    return
  }
  c.lineWidth = 0.5
  rr(c, 2.4, 2.4, w - 4.8, h - 4.8, 1.8)
  c.stroke()
  if (p.id === 'pote') {
    marca(c, e, t.nome, 45, t.produto ? 27.5 : 24, 72, 10, 14, t.produto)
    if (!t.produto) linha(c, e, 45, 46, 50)
  } else if (p.id === 'frasco') {
    marca(c, e, t.nome, 20, t.produto ? 35 : 31, 31, 7.4, 13, t.produto)
    if (!t.produto) linha(c, e, 20, 60, 28)
  } else {
    // etiqueta e cartão levam o recado
    const tag = p.id === 'tag'
    const cx = w / 2
    if (tag) {
      c.beginPath()
      c.arc(cx, 8.5, 2.5, 0, 7)
      c.fillStyle = '#FFFFFF'
      c.fill()
      c.lineWidth = 0.35
      c.stroke()
    }
    marca(c, e, t.nome, cx, tag ? 32 : 20, tag ? 39 : 74, tag ? 7.6 : 7.4, tag ? 13 : 9.5, '')
    let q = tag ? 3.6 : 4
    let l: string[]
    for (;;) {
      c.font = `500 ${q}px ${P}`
      l = quebra(c, t.recado, tag ? 38 : 72)
      if (l.length <= (tag ? 5 : 3) || q < 2) break
      q *= 0.95
    }
    c.fillStyle = e.t
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const y0 = (tag ? 62 : 43) - ((l.length - 1) * q * 1.35) / 2
    l.forEach((v, i) => c.fillText(v, cx, y0 + i * q * 1.35))
  }
}

function tela(w: number, h: number): [HTMLCanvasElement, C] {
  const cv = document.createElement('canvas')
  cv.width = Math.round(w)
  cv.height = Math.round(h)
  const c = cv.getContext('2d')
  if (!c) throw new Error('canvas')
  return [cv, c]
}

export function artePeca(p: Peca, e: Estilo, t: Textos, escala = PX * 2) {
  const [cv, c] = tela(p.w * escala, p.h * escala)
  c.scale(escala, escala)
  peca(c, p, e, t)
  return cv
}

const VAO = 4
export function grade(p: Peca) {
  const cols = Math.floor((210 - 14 + VAO) / (p.w + VAO))
  const lins = Math.floor((297 - 22 + VAO) / (p.h + VAO))
  return { cols, lins, total: cols * lins }
}

/** Folha A4 inteira, em 300 pontos por polegada. */
export function folhaA4(p: Peca, e: Estilo, t: Textos) {
  const [cv, c] = tela(210 * PX, 297 * PX)
  c.fillStyle = '#FFFFFF'
  c.fillRect(0, 0, cv.width, cv.height)
  const um = artePeca(p, e, t, PX)
  const { cols, lins } = grade(p)
  const x0 = (210 - (cols * p.w + (cols - 1) * VAO)) / 2
  const y0 = 7
  c.strokeStyle = '#BDBDBD'
  c.lineWidth = 1.5
  for (let l = 0; l < lins; l++)
    for (let k = 0; k < cols; k++) {
      const x = (x0 + k * (p.w + VAO)) * PX
      const y = (y0 + l * (p.h + VAO)) * PX
      c.drawImage(um, x, y)
      if (p.id === 'tampa') {
        c.beginPath()
        c.arc(x + 25 * PX, y + 25 * PX, 25 * PX, 0, 7)
        c.stroke()
      } else c.strokeRect(x, y, p.w * PX, p.h * PX)
    }
  c.fillStyle = '#6B6B6B'
  c.font = `500 ${3 * PX}px ${P}`
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  c.fillText('Imprima em A4, tamanho real (100%), sem ajustar à página.', 105 * PX, 291 * PX)
  return cv
}

export function logo(e: Estilo, nome: string, fundo: boolean) {
  const [cv, c] = tela(2000, 2000)
  if (fundo) {
    c.fillStyle = e.r
    c.fillRect(0, 0, 2000, 2000)
  }
  // Sem fundo, o estilo de letra clara sumiria no papel branco: usa a cor do rótulo.
  const escuro = e.id === 'Solar' || e.id === 'Noite'
  const cor = !fundo && escuro ? { ...e, t: e.r, d: e.r } : e
  marca(c, cor, nome, 1000, 990, 1560, 290, 560, '')
  return cv
}

export function perfil(e: Estilo, nome: string) {
  const [cv, c] = tela(1080, 1080)
  c.fillStyle = e.r
  c.fillRect(0, 0, 1080, 1080)
  c.beginPath()
  c.arc(540, 540, 488, 0, 7)
  c.strokeStyle = e.d
  c.lineWidth = 9
  c.stroke()
  marca(c, e, nome, 540, 528, 700, 145, 280, '')
  return cv
}

export const paraBlob = (cv: HTMLCanvasElement, tipo = 'image/png', q?: number) =>
  new Promise<Blob>((ok, erro) => cv.toBlob((b) => (b ? ok(b) : erro(new Error('imagem'))), tipo, q))

/** PDF de uma página A4 com a imagem ocupando a folha toda. */
export async function paraPdf(cv: HTMLCanvasElement): Promise<Blob> {
  const jpg = new Uint8Array(await (await paraBlob(cv, 'image/jpeg', 0.93)).arrayBuffer())
  const enc = new TextEncoder()
  const partes: Uint8Array[] = []
  const pos: number[] = []
  let tam = 0
  const poe = (x: string | Uint8Array) => {
    const b = typeof x === 'string' ? enc.encode(x) : x
    partes.push(b)
    tam += b.length
  }
  const obj = (n: number, corpo: string, bin?: Uint8Array) => {
    pos[n] = tam
    poe(`${n} 0 obj\n${corpo}\n`)
    if (bin) {
      poe('stream\n')
      poe(bin)
      poe('\nendstream\n')
    }
    poe('endobj\n')
  }
  const W = 595.276
  const H = 841.89
  const desenho = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`
  poe('%PDF-1.4\n')
  obj(1, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>')
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>`)
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`, jpg)
  obj(5, `<< /Length ${desenho.length} >>`, enc.encode(desenho))
  const xref = tam
  poe(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((n) => String(pos[n]).padStart(10, '0') + ' 00000 n \n').join('')}`)
  poe(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`)
  return new Blob(partes as BlobPart[], { type: 'application/pdf' })
}

const ehIphone = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** No iPhone abre o menu de compartilhar (salvar ou imprimir). No resto, baixa direto. */
export async function entregar(blob: Blob, arquivo: string) {
  if (ehIphone()) {
    const f = new File([blob], arquivo, { type: blob.type })
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = arquivo
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
