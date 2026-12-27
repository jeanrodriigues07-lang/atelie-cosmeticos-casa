import { useRef, useState } from 'react'
import { CheckCircle2, Download, Laptop, MoreVertical, PlusSquare, Share, Smartphone, Tablet, Zap } from 'lucide-react'
import type { ComponentType } from 'react'
import { detectDevice, useInstall, type Device } from '../lib/install'

const DEVICES: { id: Device; label: string; sub: string; Icon: ComponentType<{ className?: string }> }[] = [
  { id: 'android', label: 'Android', sub: 'Chrome', Icon: Smartphone },
  { id: 'ios', label: 'iPhone / iPad', sub: 'Safari', Icon: Tablet },
  { id: 'desktop', label: 'Computador', sub: 'Chrome / Edge', Icon: Laptop },
]

const STEPS: Record<Device, { title: string; text: string; Icon: ComponentType<{ className?: string }> }[]> = {
  android: [
    { title: 'Abra o menu do Chrome', text: 'Toque nos três pontinhos no canto superior direito do navegador.', Icon: MoreVertical },
    { title: 'Toque em "Instalar app"', text: 'Ou em "Adicionar à tela inicial", conforme a versão do seu Chrome.', Icon: Download },
    { title: 'Confirme e abra pelo ícone', text: 'Toque em "Instalar". O ícone do Ateliê aparece na sua tela inicial.', Icon: CheckCircle2 },
  ],
  ios: [
    { title: 'Abra no Safari', text: 'A instalação no iPhone/iPad só funciona pelo Safari. Toque no botão Compartilhar (quadrado com seta).', Icon: Share },
    { title: 'Toque em "Adicionar à Tela de Início"', text: 'Role a lista de opções para baixo até encontrar esse item.', Icon: PlusSquare },
    { title: 'Toque em "Adicionar"', text: 'Pronto! O ícone do Ateliê fica na tela inicial e abre em tela cheia.', Icon: CheckCircle2 },
  ],
  desktop: [
    { title: 'Procure o ícone de instalação', text: 'Na barra de endereço do Chrome ou Edge, à direita, clique no ícone de instalar (tela com seta).', Icon: Download },
    { title: 'Clique em "Instalar"', text: 'Se não aparecer o ícone, abra o menu (⋮) e escolha "Instalar Ateliê de Cosméticos em Casa".', Icon: MoreVertical },
    { title: 'Abra como aplicativo', text: 'O app abre em janela própria e fica disponível no menu Iniciar ou na pasta Aplicativos.', Icon: CheckCircle2 },
  ],
}

export default function InstallPage() {
  const { installed, canPrompt, promptInstall, device: detected } = useInstall()
  const [device, setDevice] = useState<Device>(detected ?? detectDevice())
  const [pulse, setPulse] = useState(false)
  const [msg, setMsg] = useState('')
  const stepsRef = useRef<HTMLDivElement>(null)

  const install = async () => {
    setMsg('')
    if (canPrompt) {
      const r = await promptInstall()
      if (r === 'accepted') setMsg('Instalação iniciada! Procure o ícone do Ateliê no seu aparelho.')
      if (r !== 'unavailable') return
    }
    setDevice(detected)
    setPulse(true)
    stepsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => setPulse(false), 2500)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="text-center">
        <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-terra">
          <Zap className="h-4 w-4" /> Instalar App
        </p>
        <h1 className="font-serif text-2xl font-semibold text-sage sm:text-3xl">Tenha o Ateliê na tela do seu aparelho</h1>
        <p className="mt-1 text-sm text-ink/70">Abre em tela cheia, carrega rápido e funciona como um aplicativo de verdade — sem ocupar espaço de loja.</p>
      </header>

      {installed ? (
        <div className="flex items-center gap-3 rounded-2xl border border-green-300 bg-green-50 p-4 text-green-900">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-green-600" />
          <div>
            <p className="font-bold">App instalado!</p>
            <p className="text-sm">Você já está usando o Ateliê como aplicativo neste aparelho.</p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-terra/30 bg-terra/10 p-4 text-sm text-ink/80">
          O app ainda não está instalado neste aparelho. Instale em poucos toques seguindo as instruções abaixo.
        </div>
      )}

      {!installed && (
        <button onClick={install} className="btn-terra w-full !py-4 text-base shadow-lg">
          <Download className="h-5 w-5" /> Instalar Aplicativo Agora
        </button>
      )}
      {msg && <p className="text-center text-sm font-semibold text-moss">{msg}</p>}

      <div ref={stepsRef} className={`space-y-4 rounded-3xl transition ${pulse ? 'ring-4 ring-terra/60 ring-offset-4 ring-offset-cream' : ''}`}>
        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Tipo de aparelho">
          {DEVICES.map(({ id, label, sub, Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={device === id}
              onClick={() => setDevice(id)}
              className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition ${
                device === id ? 'border-sage bg-sage text-white shadow-soft' : 'border-line bg-white text-ink/70 hover:border-moss'
              }`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-sm font-bold leading-tight">{label}</span>
              <span className={`text-[11px] ${device === id ? 'text-white/80' : 'text-ink/50'}`}>{sub}</span>
              {detected === id && (
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${device === id ? 'bg-white/20' : 'bg-moss/10 text-moss'}`}>
                  Seu aparelho
                </span>
              )}
            </button>
          ))}
        </div>

        <ol className="space-y-3">
          {STEPS[device].map((s, i) => (
            <li key={s.title} className="card flex gap-4 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-terra font-serif text-xl font-bold text-white">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-base font-bold text-sage">{s.title}</h3>
                <p className="mt-0.5 text-sm text-ink/75">{s.text}</p>
              </div>
              <s.Icon className="hidden h-8 w-8 shrink-0 text-moss/60 sm:block" />
            </li>
          ))}
        </ol>
        {device === 'ios' && (
          <p className="text-center text-xs text-ink/60">Se você abriu por outro navegador (Chrome, Instagram, WhatsApp), copie o link e cole no Safari.</p>
        )}
      </div>
    </div>
  )
}
