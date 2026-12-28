import { recipeById } from '../lib/data'

export interface ItemReceita {
  id: string
  rende: number
}

const LINHA = /^(?:[\d/]+(?: [\d/]+)?|[\d,.]+) (?:de )?(?:colher(?:es)? de (?:sopa|chá|café) \(([\d,.]+) (g|ml)\)|(g|ml|gotas?)) (?:\([^)]*\) )?de (.+)$/
const num = (s: string) => parseFloat(s.replace(',', '.'))
export const fmt = (v: number) => {
  const r = v >= 100 ? Math.round(v) : Math.round(v * 10) / 10
  return String(r).replace('.', ',')
}

/** Soma os ingredientes de várias receitas para a quantidade de kits pedida. */
export function listaDeCompras(itens: ItemReceita[], kits: number) {
  const soma = new Map<string, { q: number; un: string; nome: string }>()
  const soltos: string[] = []
  for (const it of itens) {
    const r = recipeById.get(it.id)
    if (!r) continue
    const vezes = Math.ceil(kits / it.rende)
    for (const linha of r.ingredients) {
      const m = linha.match(LINHA)
      const q = m ? (m[1] ? num(m[1]) : num(linha)) : NaN
      if (!m || Number.isNaN(q)) {
        soltos.push(vezes > 1 ? `${linha} (${vezes} vezes)` : linha)
        continue
      }
      const un = (m[2] || m[3]).replace(/^gota$/, 'gotas')
      const nome = m[4]
      const k = `${un}|${nome}`
      const a = soma.get(k)
      if (a) a.q += q * vezes
      else soma.set(k, { q: q * vezes, un, nome })
    }
  }
  const linhas = [...soma.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  return { linhas: linhas.map((l) => `${fmt(l.q)} ${l.un} de ${l.nome}`), soltos }
}

export const lotes = (it: ItemReceita, kits: number) => Math.ceil(kits / it.rende)
