export type Difficulty = 'Iniciante' | 'Intermediário' | 'Avançado'

export interface Recipe {
  id: string
  title: string
  category: string
  difficulty: Difficulty
  prepTimeMinutes: number
  batchSize: string
  container: string
  fragranceFree: boolean
  ingredients: string[]
  steps: string[]
  tempAndTiming: string
  equipment: string[]
  shelfLife: string
  storage: string
}

export type TabId = 'receitas' | 'comece' | 'calculadora' | 'bonus' | 'loja' | 'instalar'
