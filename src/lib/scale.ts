const NUM = /(\d+(?:[.,]\d+)?)(?:\/(\d+))?(?!\d|%)/g

const fmt = (v: number): string => {
  const r = Math.round(v * 100) / 100
  return Number.isInteger(r) ? String(r) : String(r).replace('.', ',')
}

/** Frações amigáveis (1/4, 1/2, 3/4) quando possível. */
const friendly = (v: number): string => {
  const whole = Math.floor(v + 1e-9)
  const frac = Math.round((v - whole) * 4)
  const map: Record<number, string> = { 0: '', 1: '1/4', 2: '1/2', 3: '3/4' }
  if (Math.abs(v * 4 - Math.round(v * 4)) < 1e-6) {
    if (frac === 4) return String(whole + 1)
    return [whole > 0 ? String(whole) : '', map[frac]].filter(Boolean).join(' ') || '0'
  }
  return fmt(v)
}

/** Multiplica todas as quantidades numéricas de uma linha de ingrediente. */
export function scaleIngredient(line: string, mult: number): string {
  if (mult === 1) return line
  // Fração inicial: "1/4 de colher de chá (0,5 g) de ..."
  const f = line.match(/^(\d+)\/(\d+)( de)?( colher(?:es)?)/)
  let working = line
  let prefix = ''
  if (f) {
    const v = (Number(f[1]) / Number(f[2])) * mult
    const unit = v > 1 ? ' colheres' : ' colher'
    const joiner = v < 1 ? ' de' : ''
    prefix = friendly(v) + joiner + unit
    working = line.slice(f[0].length)
  }
  const rest = working.replace(NUM, (_m, n: string, d?: string) => {
    let v = parseFloat(n.replace(',', '.'))
    if (d) v = v / Number(d)
    return fmt(v * mult)
  })
  let out = prefix + rest
  // pluralização de colher(es) quando a quantidade inicial passa de 1
  const lead = parseFloat(out.replace(',', '.'))
  if (!f && lead > 1) out = out.replace(/^([\d.,]+) colher\b/, '$1 colheres')
  return out
}
