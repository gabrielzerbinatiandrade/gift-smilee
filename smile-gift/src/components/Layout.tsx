import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LogOut, Menu, UserRound, X } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Carregando, Logo } from './Marca'
import Rodape from './Rodape'

const itens = [
  { para: '/inicio', nome: 'Início' },
  { para: '/presentes', nome: 'Meus presentes' },
  { para: '/perfil', nome: 'Meu perfil' },
]

export default function Layout() {
  const { sair } = useAuth()
  const [aberto, setAberto] = useState(false)
  const { pathname } = useLocation()
  const conteudo = useRef<HTMLElement>(null)
  const anterior = useRef(pathname)
  useEffect(() => {
    setAberto(false)
    if (anterior.current === pathname) return
    anterior.current = pathname
    window.scrollTo(0, 0)
    // leitores de tela e teclado começam no conteúdo da nova página
    conteudo.current?.focus({ preventScroll: true })
  }, [pathname])
  useEffect(() => {
    if (!aberto) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [aberto])

  // recarrega na tela do presente e descarta qualquer dado da sessão em memória
  const encerrar = async () => { await sair(); window.location.replace('/') }

  return (
    <div className="flex min-h-svh flex-col">
      <a href="#conteudo" className="pular btn btn-preto" onClick={(e) => { e.preventDefault(); conteudo.current?.focus() }}>Pular para o conteúdo</a>
      <header className="barra-vidro sticky top-0 z-30 border-b border-linha shadow-[inset_0_1px_0_#fff,0_10px_30px_-24px_rgba(0,0,0,.45)]">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between px-5">
          <Link to="/inicio" aria-label="SMILE GIFT, início"><Logo /></Link>
          <nav className="hidden items-center gap-1.5 text-sm md:flex" aria-label="Principal">
            {itens.map((i) => (
              <NavLink key={i.para} to={i.para} className={({ isActive }) => `relative rounded-lg px-4 py-2.5 transition-colors ${isActive ? 'font-semibold' : 'text-cinza hover:bg-black/[.04] hover:text-tinta'}`}>
                {({ isActive }) => (<>
                  {isActive && <motion.span layoutId="ativo" transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }} className="absolute inset-0 rounded-lg bg-white shadow-[0_0_0_1px_rgba(0,0,0,.07),0_8px_18px_-12px_rgba(0,0,0,.4)]" />}
                  <span className="relative">{i.nome}</span>
                </>)}
              </NavLink>
            ))}
            <span className="ml-3 flex items-center gap-1 border-l border-linha pl-3">
              <Link to="/perfil" aria-label="Meu perfil" className="grid h-11 w-11 place-items-center rounded-lg transition-colors hover:bg-black/[.05]"><UserRound size={19} /></Link>
              <button onClick={encerrar} aria-label="Sair da conta" title="Sair" className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-cinza transition-colors hover:bg-black/[.05] hover:text-tinta"><LogOut size={18} /></button>
            </span>
          </nav>
          <div className="flex md:hidden">
            <Link to="/perfil" aria-label="Meu perfil" className="grid h-11 w-11 place-items-center"><UserRound size={20} /></Link>
            <button onClick={() => setAberto(!aberto)} aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} className="-mr-2 grid h-11 w-11 place-items-center">
              {aberto ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {aberto && (
            <motion.nav
              id="menu" aria-label="Menu" className="overflow-hidden border-t border-linha bg-white/95 md:hidden"
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.3, 0, 0.2, 1] }}
            >
              <div className="px-5 py-2">
                {itens.map((i) => (
                  <NavLink key={i.para} to={i.para} className={({ isActive }) => `titulo block border-b border-linha py-4 text-2xl ${isActive ? '' : 'text-cinza'}`}>{i.nome}</NavLink>
                ))}
                <button onClick={encerrar} className="flex items-center gap-2 py-4 text-sm text-cinza"><LogOut size={17} /> Sair da conta</button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <main id="conteudo" ref={conteudo} tabIndex={-1} className="min-h-svh flex-1 outline-none">
        <motion.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <Suspense fallback={<Carregando />}><Outlet /></Suspense>
        </motion.div>
      </main>
      <Rodape />
    </div>
  )
}
