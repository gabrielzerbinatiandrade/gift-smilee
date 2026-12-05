import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Neve from '../components/Neve'
import Presente from '../components/Presente'
import { Mascara } from '../components/Marca'
import { primeiroNome, useAuth } from '../lib/auth'
import { curva, surgir } from '../lib/motion'

type Fase = 'fechado' | 'abrindo' | 'revelado'

export default function Abertura() {
  const [fase, setFase] = useState<Fase>('fechado')
  const [direto, setDireto] = useState(false)
  const { perfil, sessao, marcarPresenteAberto } = useAuth()
  const navegar = useNavigate()
  const reduzir = useReducedMotion()
  const relogio = useRef(0)
  const entrarRef = useRef<HTMLButtonElement>(null)
  const nome = primeiroNome(perfil, sessao)
  const aberto = fase !== 'fechado'

  useEffect(() => {
    for (const s of ['gift/corpo', 'gift/tampa', 'gift/laco', 'capas/roteiro-7-dias-p', 'capas/12-erros-p', 'capas/metas-comissoes-p']) new Image().src = `/${s}.webp`
    return () => clearTimeout(relogio.current)
  }, [])
  useEffect(() => {
    if (fase !== 'revelado') return
    const t = setTimeout(() => entrarRef.current?.focus({ preventScroll: true }), 350)
    return () => clearTimeout(t)
  }, [fase])

  const revelar = (semAnimar: boolean) => {
    clearTimeout(relogio.current)
    setDireto(semAnimar)
    setFase('revelado')
  }
  const abrir = () => {
    if (aberto) return
    if (reduzir) return revelar(true)
    setFase('abrindo')
    relogio.current = window.setTimeout(() => setFase('revelado'), 3200)
  }
  const entrar = () => {
    marcarPresenteAberto()
    navegar('/inicio', { replace: true })
  }

  return (
    <main className="relative flex min-h-svh flex-col items-center overflow-hidden px-5 pb-4 pt-4 text-center">
      <motion.div
        aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_0%,rgba(110,112,122,.42)_100%)]"
        initial={{ opacity: 0 }} animate={{ opacity: fase === 'abrindo' ? 1 : fase === 'revelado' ? 0.35 : 0 }} transition={{ duration: 1 }}
      />
      <Neve />

      <motion.header className="topo-presente relative z-20 flex flex-col items-center gap-2" animate={{ opacity: aberto ? 0 : 1 }}>
        <Mascara className="h-9" />
        <span className="espacado pl-[.32em] text-[.68rem] font-semibold">Smile Gift</span>
      </motion.header>

      <div className="palco-presente relative flex w-full flex-1 flex-col items-center justify-center">
        <motion.button
          type="button" onClick={abrir} disabled={aberto} aria-label="Abrir o presente"
          className="caixa-presente relative z-10 w-[min(90vw,33rem,43svh)] [-webkit-tap-highlight-color:transparent] cursor-pointer disabled:cursor-default"
          initial={{ opacity: 0, y: 18 }}
          animate={aberto ? { opacity: 1, y: '4%', scale: 1 } : { opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: aberto && !direto ? 0.4 : 0, duration: direto ? 0 : 1.4, ease: curva }}
          whileHover={aberto ? undefined : { scale: 1.025 }}
          whileTap={aberto ? undefined : { scale: 0.98 }}
        >
          <motion.span aria-hidden className="holofote -z-10" animate={{ opacity: fase === 'abrindo' ? 1 : 0.8, scale: aberto ? 1.15 : 1 }} transition={{ duration: 1.8, ease: curva }} />
          <span aria-hidden className="sombra-chao" />
          <span className={`block ${aberto ? '' : 'flutuar'}`}>
            <Presente key={direto ? 'direto' : 'animado'} abrindo={aberto} direto={direto} />
          </span>
        </motion.button>

        <div className="texto-presente relative z-20 mt-[clamp(.75rem,3.5svh,2.75rem)] flex min-h-[15.5rem] w-full max-w-2xl flex-col items-center">
          <AnimatePresence mode="wait">
            {fase === 'fechado' && (
              <motion.div key="antes" className="flex flex-col items-center" {...surgir(0.1)} exit={{ opacity: 0, y: 14 }}>
                <h1 className="titulo text-[clamp(2.1rem,min(9.4vw,5.8svh),3.9rem)]">
                  Este presente é <span className="block"><span className="faixa">apenas o começo.</span></span>
                </h1>
                <p className="mt-3 max-w-[40ch] text-[.95rem] leading-[1.65] text-[#38383d]">
                  {nome ? `${nome}, nós` : 'Nós'}, administradores da SMILE, preparamos esses materiais para quem faz parte da nossa comunidade.
                </p>
                <button onClick={abrir} className="btn btn-preto mt-5 w-full max-w-[18rem]">Abra seu presente</button>
              </motion.div>
            )}
            {fase === 'revelado' && (
              <motion.div key="depois" className="flex flex-col items-center" {...surgir()}>
                <h1 className="titulo text-[clamp(1.9rem,min(8.4vw,5.2svh),3.2rem)]">Isso é só uma amostra.</h1>
                <p className="mt-3 max-w-[40ch] text-[.95rem] leading-[1.65] text-[#38383d]">
                  Três materiais para a nossa comunidade. Estamos construindo algo muito maior, e queremos você nessa evolução.
                </p>
                <button ref={entrarRef} onClick={entrar} className="btn btn-preto mt-5 w-full max-w-[18rem]">Acessar meus presentes</button>
              </motion.div>
            )}
          </AnimatePresence>
          {fase === 'abrindo' && (
            <button onClick={() => revelar(true)} className="elo absolute bottom-0 min-h-11 cursor-pointer px-4 text-sm">Pular animação</button>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{fase === 'abrindo' ? 'Abrindo seu presente' : fase === 'revelado' ? 'Presente aberto: três materiais' : ''}</p>
    </main>
  )
}
