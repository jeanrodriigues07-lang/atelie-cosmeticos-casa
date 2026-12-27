import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Device = 'android' | 'ios' | 'desktop'

interface BIPEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// Captura desde o carregamento do módulo (antes do React montar).
let deferred: BIPEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as BIPEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

const isStandalone = () =>
  (typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true)) ||
  false

export function detectDevice(): Device {
  const ua = navigator.userAgent
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  if (/iPhone|iPad|iPod/i.test(ua) || iPadOS) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'desktop'
}

interface Ctx {
  canPrompt: boolean
  installed: boolean
  device: Device
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>
}

const InstallContext = createContext<Ctx | null>(null)

export function InstallProvider({ children }: { children: ReactNode }) {
  const [, force] = useState(0)
  const [installed, setInstalled] = useState(isStandalone)

  useEffect(() => {
    const l = () => {
      force((n) => n + 1)
      setInstalled(isStandalone())
    }
    listeners.add(l)
    const mq = window.matchMedia('(display-mode: standalone)')
    mq.addEventListener?.('change', l)
    return () => {
      listeners.delete(l)
      mq.removeEventListener?.('change', l)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferred) return 'unavailable' as const
    const ev = deferred
    await ev.prompt()
    const { outcome } = await ev.userChoice
    deferred = null
    notify()
    return outcome
  }, [])

  const value = useMemo<Ctx>(
    () => ({ canPrompt: !!deferred, installed, device: detectDevice(), promptInstall }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [installed, promptInstall, deferred],
  )
  return <InstallContext.Provider value={value}>{children}</InstallContext.Provider>
}

export function useInstall() {
  const c = useContext(InstallContext)
  if (!c) throw new Error('useInstall fora do InstallProvider')
  return c
}
