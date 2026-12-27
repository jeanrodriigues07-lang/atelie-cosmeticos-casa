import recipesRaw from '../data/recipes.json'
import type { Recipe } from '../types'

export const recipes = recipesRaw as Recipe[]
export const recipeById = new Map(recipes.map((r) => [r.id, r]))

export interface Collection {
  code: string
  name: string
  short: string
  image: string
  count: number
}

const base = [
  ['MCB', 'Manteigas Corporais, Bálsamos e Barras', 'Manteigas e Bálsamos', '01-manteigas-balsamos'],
  ['OCB', 'Óleos Corporais, de Banho e de Chuveiro', 'Óleos Corporais', '02-oleos-corporais'],
  ['SBE', 'Sabonetes Batidos e Esfoliantes Corporais', 'Sabonetes e Esfoliantes', '03-sabonetes-esfoliantes'],
  ['LOL', 'Lip Oils e Lip Balms', 'Lip Oils e Balms', '04-lip-oils-balms'],
  ['SPB', 'Sais de Banho e Pastilhas/Trufas de Banho', 'Sais e Pastilhas de Banho', '05-sais-pastilhas-banho'],
  ['MPU', 'Cuidados para Mãos, Pés e Unhas', 'Mãos, Pés e Unhas', '06-maos-pes-unhas'],
  ['BSP', 'Body Splashes e Perfumes Artesanais', 'Body Splashes e Perfumes', '07-body-splashes-perfumes'],
  ['DES', 'Desodorantes Naturais', 'Desodorantes Naturais', '08-desodorantes-naturais'],
] as const

export const collections: Collection[] = base.map(([code, name, short, img]) => ({
  code,
  name,
  short,
  image: `/images/${img}.webp`,
  count: recipes.filter((r) => r.category === name).length,
}))

export const collectionByName = new Map(collections.map((c) => [c.name, c]))
export const collectionOf = (r: Recipe) => collectionByName.get(r.category)!

export const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
