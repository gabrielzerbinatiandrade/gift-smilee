import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, LogOut } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { mensagem, senhaValida } from '../lib/errors'
import { useBiblioteca } from '../lib/library'
import { Aviso, Campo, Girando, RegrasSenha } from '../components/Campos'
import { Barra } from '../components/Modulos'
import Revelar from '../components/Revelar'

type Retorno = { tipo: 'ok' | 'erro'; texto: string } | undefined

const Bloco = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <Revelar className="mb-5">
    <section className="vidro px-5 py-8 sm:px-8 md:grid md:grid-cols-[13rem_1fr] md:gap-10">
      <h2 className="titulo mb-6 text-2xl md:mb-0">{titulo}</h2>
      <div className="min-w-0 max-w-md">{children}</div>
    </section>
  </Revelar>
)

export default function Perfil() {
  const { perfil, sessao, recarregarPerfil, sair } = useAuth()
  const { modulos, progresso, geral, estado, carregar } = useBiblioteca()
  const email = sessao!.user.email!
  const [nome, setNome] = useState('')
  const [retNome, setRetNome] = useState<Retorno>()
  const [salvandoNome, setSalvandoNome] = useState(false)
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')
  const [retSenha, setRetSenha] = useState<Retorno>()
  const [salvandoSenha, setSalvandoSenha] = useState(false)
  const concluidos = modulos.filter((m) => progresso[m.id]?.completed)

  useEffect(() => { if (perfil) setNome(perfil.full_name) }, [perfil])

  const salvarNome = async (e: FormEvent) => {
    e.preventDefault()
    const v = nome.trim()
    if (v.length < 2) return setRetNome({ tipo: 'erro', texto: 'Informe seu nome.' })
    setSalvandoNome(true); setRetNome(undefined)
    const { data, error } = await supabase.from('profiles').update({ full_name: v }).eq('id', sessao!.user.id).select('id')
    if (!error && data?.length) {
      await supabase.auth.updateUser({ data: { full_name: v } })
      await recarregarPerfil()
      setRetNome({ tipo: 'ok', texto: 'Nome salvo.' })
    } else setRetNome({ tipo: 'erro', texto: mensagem(error) })
    setSalvandoNome(false)
  }

  const trocarSenha = async (e: FormEvent) => {
    e.preventDefault()
    if (!atual) return setRetSenha({ tipo: 'erro', texto: 'Informe sua senha atual.' })
    if (!senhaValida(nova)) return setRetSenha({ tipo: 'erro', texto: 'A nova senha ainda não atende aos requisitos.' })
    setSalvandoSenha(true); setRetSenha(undefined)
    const conferir = await supabase.auth.signInWithPassword({ email, password: atual })
    const error = conferir.error ?? (await supabase.auth.updateUser({ password: nova })).error
    setSalvandoSenha(false)
    if (error) return setRetSenha({ tipo: 'erro', texto: conferir.error?.code === 'invalid_credentials' ? 'A senha atual está incorreta.' : mensagem(error) })
    await supabase.auth.signOut({ scope: 'others' })
    setAtual(''); setNova('')
    setRetSenha({ tipo: 'ok', texto: 'Senha alterada. Os outros aparelhos foram desconectados.' })
  }

  const redefinirPorEmail = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/nova-senha` })
    setRetSenha(error ? { tipo: 'erro', texto: mensagem(error) } : { tipo: 'ok', texto: `Enviamos um link para ${email}.` })
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 pb-20 sm:py-16">
      <h1 className="titulo text-[clamp(3rem,10vw,4.2rem)]">Meu perfil</h1>
      <dl className="mt-6 mb-10 space-y-1">
        <dt className="sr-only">Nome completo</dt><dd className="text-xl font-semibold break-words">{perfil?.full_name ?? <span className="esqueleto inline-block h-6 w-48" />}</dd>
        <dt className="sr-only">E-mail</dt><dd className="text-cinza break-all">{email}</dd>
      </dl>

      <Bloco titulo="Sua leitura">
        {estado === 'erro' ? (
          <div role="alert"><p>Não foi possível carregar seu progresso.</p><button className="btn btn-linha mt-4" onClick={carregar}>Tentar de novo</button></div>
        ) : estado === 'carregando' ? <div className="esqueleto h-24" /> : (
          <>
            <p className="titulo text-6xl tabular-nums">{geral}%</p>
            <p className="mb-4 mt-1 text-sm text-cinza">{concluidos.length} de {modulos.length} módulos concluídos</p>
            <Barra valor={geral} rotulo="Progresso geral" />
            {concluidos.length === 0 ? (
              <p className="mt-6 text-sm text-cinza">Nenhum módulo concluído ainda. <Link className="elo text-tinta" to="/presentes">Abrir meus presentes</Link></p>
            ) : (
              <ul className="mt-6 divide-y divide-linha">
                {concluidos.map((m) => (
                  <li key={m.id}><Link to={`/ler/${m.id}`} className="flex items-center gap-3 py-3 text-sm hover:underline"><Check size={17} aria-hidden />{m.title}</Link></li>
                ))}
              </ul>
            )}
          </>
        )}
      </Bloco>

      <Bloco titulo="Seu nome">
        <form onSubmit={salvarNome} noValidate className="space-y-4">
          <Campo rotulo="Nome completo" autoComplete="name" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} />
          {retNome && <Aviso tipo={retNome.tipo}>{retNome.texto}</Aviso>}
          <button className="btn btn-preto" disabled={salvandoNome || nome.trim() === perfil?.full_name}>{salvandoNome ? <Girando rotulo="Salvando" /> : 'Salvar nome'}</button>
        </form>
      </Bloco>

      <Bloco titulo="Sua senha">
        <form onSubmit={trocarSenha} noValidate className="space-y-4">
          <Campo rotulo="Senha atual" type="password" autoComplete="current-password" value={atual} onChange={(e) => setAtual(e.target.value)} />
          <Campo rotulo="Nova senha" type="password" autoComplete="new-password" maxLength={72} value={nova} onChange={(e) => setNova(e.target.value)} />
          <RegrasSenha senha={nova} />
          {retSenha && <Aviso tipo={retSenha.tipo}>{retSenha.texto}</Aviso>}
          <button className="btn btn-preto" disabled={salvandoSenha}>{salvandoSenha ? <Girando rotulo="Salvando" /> : 'Alterar senha'}</button>
        </form>
        <button onClick={redefinirPorEmail} className="elo mt-4 cursor-pointer py-2 text-sm">Esqueci a senha atual: redefinir por e-mail</button>
      </Bloco>

      <div className="pt-5">
        <Link to="/presente" className="btn btn-linha mr-3 mb-3">Rever a abertura</Link>
        <button className="btn btn-linha" onClick={async () => { await sair(); window.location.replace('/') }}><LogOut size={17} aria-hidden /> Sair da conta</button>
      </div>
    </div>
  )
}
