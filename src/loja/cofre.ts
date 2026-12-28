import type { LojaId } from './catalogo'
import { PRODUTOS } from './catalogo'

const CHAVE = 'atelie:loja'

export type Codigos = Partial<Record<LojaId, string>>

export function lerCodigos(): Codigos {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) || '{}') as Codigos
  } catch {
    return {}
  }
}

function guardar(id: LojaId, codigo: string) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...lerCodigos(), [id]: codigo }))
  } catch {
    /* modo privado: vale só até fechar */
  }
}

/** Aceita o código solto ou o link inteiro que chegou no e-mail. */
export function limparCodigo(txt: string): string {
  const doLink = txt.match(/liberar=([^&#\s]+)/i)
  return (doLink ? doLink[1] : txt).toUpperCase().replace(/[^A-Z0-9-]/g, '')
}

export const idDoCodigo = (codigo: string): LojaId | undefined =>
  PRODUTOS.find((p) => p.id.toUpperCase() === codigo.split('-')[0])?.id

export class CodigoErrado extends Error {}

const bytes = (b64: string) => Uint8Array.from(atob(b64.trim()), (c) => c.charCodeAt(0))

/** Baixa o conteúdo trancado e abre com o código da compra. */
export async function abrir<T>(id: LojaId, codigo: string): Promise<T> {
  const res = await fetch(`/loja/${id}.txt`)
  if (!res.ok) throw new Error('sem conteúdo')
  const dados = bytes(await res.text())
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(codigo), 'PBKDF2', false, ['deriveKey'])
  const chave = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: dados.slice(0, 16), iterations: 100000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )
  let claro: ArrayBuffer
  try {
    claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dados.slice(16, 28) }, chave, dados.slice(28))
  } catch {
    throw new CodigoErrado()
  }
  return JSON.parse(new TextDecoder().decode(claro)) as T
}

/** Confere o código e deixa o produto liberado neste aparelho. */
export async function liberar(txt: string): Promise<LojaId> {
  const codigo = limparCodigo(txt)
  const id = idDoCodigo(codigo)
  if (!id) throw new CodigoErrado()
  await abrir(id, codigo)
  guardar(id, codigo)
  return id
}
