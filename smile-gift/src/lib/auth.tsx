import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { configurado, linkDeRecuperacao, marcaRecuperacao, supabase } from './supabase'

export type Perfil = { id: string; full_name: string; email: string; created_at: string; gift_opened_at: string | null }

type Auth = {
  carregando: boolean
  sessao: Session | null
  perfil: Perfil | null
  perfilPronto: boolean
  recuperando: boolean
  fimDaRecuperacao: () => void
  recarregarPerfil: () => Promise<void>
  marcarPresenteAberto: () => Promise<void>
  sair: () => Promise<void>
}

const Ctx = createContext<Auth>(null!)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Session | null>(null)
  const [carregando, setCarregando] = useState(configurado)
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [consultado, setConsultado] = useState<string>()
  const [recuperando, setRecuperando] = useState(linkDeRecuperacao)
  const id = sessao?.user.id

  useEffect(() => {
    if (!configurado) return
    supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session)
      setCarregando(false)
    })
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      if (evento === 'PASSWORD_RECOVERY') { marcaRecuperacao.gravar(true); setRecuperando(true) }
      setSessao(s)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const recarregarPerfil = useCallback(async () => {
    if (!id) return
    const { data } = await supabase.from('profiles').select('id, full_name, email, created_at, gift_opened_at').eq('id', id).maybeSingle()
    if (data) setPerfil(data)
    setConsultado(id)
  }, [id])

  useEffect(() => {
    setPerfil(null); setConsultado(undefined)
    if (!id) return
    recarregarPerfil()
    supabase.from('profiles').update({ last_activity_at: new Date().toISOString() }).eq('id', id).then()
  }, [id, recarregarPerfil])

  const marcarPresenteAberto = useCallback(async () => {
    if (!id) return
    const agora = new Date().toISOString()
    setPerfil((p) => (p ? { ...p, gift_opened_at: p.gift_opened_at ?? agora } : p))
    // o servidor define a data; falha de rede só faz o presente aparecer de novo no próximo acesso
    await supabase.from('profiles').update({ gift_opened_at: agora }).eq('id', id)
  }, [id])

  const fimDaRecuperacao = useCallback(() => { marcaRecuperacao.gravar(false); setRecuperando(false) }, [])

  const sair = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    // Sem rede, ainda assim encerra a sessão neste aparelho.
    if (error) await supabase.auth.signOut({ scope: 'local' })
    fimDaRecuperacao()
  }, [fimDaRecuperacao])

  return (
    <Ctx.Provider value={{ carregando, sessao, perfil, perfilPronto: !!id && consultado === id, recuperando, fimDaRecuperacao, recarregarPerfil, marcarPresenteAberto, sair }}>
      {children}
    </Ctx.Provider>
  )
}

export function primeiroNome(perfil: Perfil | null, sessao: Session | null) {
  const nome = perfil?.full_name || (sessao?.user.user_metadata?.full_name as string | undefined) || ''
  return nome.trim().split(/\s+/)[0] ?? ''
}
