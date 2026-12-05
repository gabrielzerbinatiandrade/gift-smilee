import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './lib/auth'
import { configurado, erroDoLink } from './lib/supabase'
import Layout from './components/Layout'
import Ambiente from './components/Ambiente'
import { Carregando } from './components/Marca'
import { ShaderBackground } from './components/ui/silk-milk'
import { Cadastro, Entrar, Esqueci, NovaSenha } from './pages/Conta'

const Abertura = lazy(() => import('./pages/Abertura'))
const Inicio = lazy(() => import('./pages/Membros').then((m) => ({ default: m.Inicio })))
const MeusPresentes = lazy(() => import('./pages/Membros').then((m) => ({ default: m.MeusPresentes })))
const Perfil = lazy(() => import('./pages/Perfil'))
const Leitor = lazy(() => import('./pages/Leitor'))
const Privacidade = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacidade })))
const Termos = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Termos })))

const TITULOS: Record<string, string> = {
  '/entrar': 'Entrar', '/cadastro': 'Criar conta', '/esqueci-senha': 'Recuperar acesso', '/nova-senha': 'Nova senha',
  '/presente': 'Seu presente', '/inicio': 'Início', '/presentes': 'Meus presentes', '/perfil': 'Meu perfil',
  '/privacidade': 'Política de privacidade', '/termos': 'Termos de uso',
}

/** Exige sessão. Nos conteúdos, o presente precisa ter sido aberto uma vez. */
function Protegida({ children, aposPresente = false }: { children: ReactNode; aposPresente?: boolean }) {
  const { carregando, sessao, recuperando, perfil, perfilPronto } = useAuth()
  const { pathname } = useLocation()
  if (carregando) return <Carregando tela />
  if (!sessao) return <Navigate to="/entrar" replace state={{ de: pathname }} />
  if (recuperando) return <Navigate to="/nova-senha" replace />
  if (!perfilPronto) return <Carregando tela />
  if (aposPresente && perfil && !perfil.gift_opened_at) return <Navigate to="/presente" replace />
  return children
}

/** Telas para quem ainda não entrou. */
function Visitante({ children }: { children: ReactNode }) {
  const { carregando, sessao, recuperando } = useAuth()
  const { state } = useLocation()
  if (carregando) return <Carregando tela />
  if (sessao) return <Navigate to={recuperando ? '/nova-senha' : (state as { de?: string })?.de ?? '/'} replace />
  return children
}

/** Porta de entrada: login, depois presente, depois área de membros. */
function Porta() {
  const { carregando, sessao, recuperando, perfil, perfilPronto } = useAuth()
  if (erroDoLink && !sessao) return <Navigate to="/entrar" replace />
  if (carregando) return <Carregando tela />
  if (!sessao) return <Navigate to="/entrar" replace />
  if (recuperando) return <Navigate to="/nova-senha" replace />
  if (!perfilPronto) return <Carregando tela />
  return <Navigate to={perfil && !perfil.gift_opened_at ? '/presente' : '/inicio'} replace />
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = TITULOS[pathname] ? `${TITULOS[pathname]} | SMILE GIFT` : 'SMILE GIFT'
  }, [pathname])

  if (!configurado) {
    return (
      <p className="mx-auto max-w-md p-8" role="alert">
        Configuração ausente: defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY e gere o site novamente.
      </p>
    )
  }
  return (
    <>
      {/* fundo Silk; o leitor usa imagem parada para não competir com a leitura */}
      {!pathname.startsWith('/ler/') && (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <ShaderBackground />
          <Ambiente />
        </div>
      )}
      <Suspense fallback={<Carregando tela />}>
        <Routes>
          <Route path="/" element={<Porta />} />
          <Route path="/entrar" element={<Visitante><Entrar /></Visitante>} />
          <Route path="/cadastro" element={<Visitante><Cadastro /></Visitante>} />
          <Route path="/esqueci-senha" element={<Visitante><Esqueci /></Visitante>} />
          <Route path="/nova-senha" element={<NovaSenha />} />
          <Route path="/privacidade" element={<Privacidade />} />
          <Route path="/termos" element={<Termos />} />
          <Route path="/presente" element={<Protegida><Abertura /></Protegida>} />
          <Route element={<Protegida aposPresente><Layout /></Protegida>}>
            <Route path="/inicio" element={<Inicio />} />
            <Route path="/presentes" element={<MeusPresentes />} />
            <Route path="/perfil" element={<Perfil />} />
          </Route>
          <Route path="/ler/:id" element={<Protegida aposPresente><Leitor /></Protegida>} />
          <Route path="*" element={
            <main className="grid min-h-svh place-content-center justify-items-center gap-6 p-8 text-center">
              <h1 className="titulo text-4xl">Esta página não existe.</h1>
              <Link to="/" className="btn btn-preto">Voltar ao começo</Link>
            </main>
          } />
        </Routes>
      </Suspense>
    </>
  )
}
