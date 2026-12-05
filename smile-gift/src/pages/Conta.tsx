import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../lib/auth'
import { erroDoLink, supabase } from '../lib/supabase'
import { emailValido, mensagem, senhaValida } from '../lib/errors'
import { Aviso, Campo, Girando, RegrasSenha } from '../components/Campos'
import { Cantos, Carregando, Divisor, Mascara } from '../components/Marca'
import { curva } from '../lib/motion'

/** Leva o foco ao primeiro campo com erro. */
const focarErro = () => requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())

function Moldura({ titulo, texto, children }: { titulo: string; texto?: string; children: ReactNode }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-5 py-8">
      <motion.div
        key={titulo} className="vidro vidro-fosco w-full max-w-[27.5rem] px-6 py-9 sm:px-11 sm:py-11"
        initial={{ opacity: 0, y: 22, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.85, ease: curva }}
      >
        <Cantos />
        <Link to="/" aria-label="SMILE GIFT, tela inicial" className="mx-auto block w-fit"><Mascara className="h-12" /></Link>
        <p className="espacado mt-3 pl-[.32em] text-center text-[.66rem] font-semibold">Smile Gift</p>
        <h1 className="titulo mt-6 text-center text-[clamp(2.1rem,9.4vw,2.7rem)]">{titulo}</h1>
        {texto && <p className="mx-auto mt-3 max-w-[34ch] text-center text-[.95rem] leading-relaxed text-cinza">{texto}</p>}
        <div className="mt-9">{children}</div>
      </motion.div>
      <Divisor className="mt-8 w-full max-w-[18rem]" />
      <p className="mt-3 text-center text-xs font-medium">Diferentes máscaras. Um único propósito.</p>
    </main>
  )
}

/** Contagem regressiva para reenvios de e-mail. */
function useEspera() {
  const [s, setS] = useState(0)
  useEffect(() => {
    if (!s) return
    const t = setTimeout(() => setS(s - 1), 1000)
    return () => clearTimeout(t)
  }, [s])
  return [s, () => setS(60)] as const
}

function ConfirmeEmail({ email }: { email: string }) {
  const [espera, iniciar] = useEspera()
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'erro'; texto: string }>()
  useEffect(iniciar, []) // eslint-disable-line

  const reenviar = async () => {
    iniciar()
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${location.origin}/inicio` } })
    setAviso(error ? { tipo: 'erro', texto: mensagem(error) } : { tipo: 'ok', texto: 'Se houver um cadastro pendente, enviamos um novo link.' })
  }

  return (
    <Moldura titulo="Confira seu e-mail.">
      <div className="space-y-5 text-center">
        <p className="leading-relaxed">Se <strong className="break-all">{email}</strong> ainda não tiver conta, você receberá um link para confirmar o cadastro. Toque nele para abrir seu presente.</p>
        <p className="text-sm leading-relaxed text-cinza">Já tem conta? <Link className="elo text-tinta" to="/entrar">Entre</Link> ou <Link className="elo text-tinta" to="/esqueci-senha">recupere a senha</Link>.</p>
        <p className="text-sm text-cinza">Não chegou? Olhe a pasta de spam.</p>
        {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}
        <button className="btn btn-linha w-full" onClick={reenviar} disabled={espera > 0}>
          {espera > 0 ? `Reenviar em ${espera}s` : 'Reenviar e-mail'}
        </button>
        <Link to="/entrar" className="elo inline-block py-2 text-sm">Já confirmei, quero entrar</Link>
      </div>
    </Moldura>
  )
}

export function Cadastro() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<Record<string, string>>({})
  const [geral, setGeral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const novos: Record<string, string> = {}
    if (nome.trim().split(/\s+/).length < 2) novos.nome = 'Informe seu nome e sobrenome.'
    if (!email.trim()) novos.email = 'Informe seu e-mail.'
    else if (!emailValido(email)) novos.email = 'Confira o e-mail. Exemplo: voce@exemplo.com'
    if (!senha) novos.senha = 'Crie uma senha.'
    else if (!senhaValida(senha)) novos.senha = 'A senha ainda não atende aos requisitos.'
    setErros(novos); setGeral('')
    if (Object.keys(novos).length) return focarErro()

    setEnviando(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password: senha,
      options: { data: { full_name: nome.trim().slice(0, 120) }, emailRedirectTo: `${location.origin}/inicio` },
    })
    setEnviando(false)
    // E-mail já cadastrado recebe a mesma tela de um cadastro novo.
    if (error && error.code !== 'user_already_exists') return setGeral(mensagem(error))
    if (!data.session) setEnviado(true)
  }

  if (enviado) return <ConfirmeEmail email={email.trim()} />

  return (
    <Moldura titulo="Seu presente está esperando por você." texto="Crie sua conta para desbloquear os conteúdos exclusivos que a SMILE preparou para você.">
      <form onSubmit={enviar} noValidate className="space-y-5">
        <Campo rotulo="Nome completo" autoComplete="name" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} erro={erros.nome} required />
        <Campo rotulo="E-mail" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} erro={erros.email} required />
        <Campo rotulo="Senha" type="password" autoComplete="new-password" maxLength={72} value={senha} onChange={(e) => setSenha(e.target.value)} erro={erros.senha} required />
        <RegrasSenha senha={senha} />
        {geral && <Aviso>{geral}</Aviso>}
        <button className="btn btn-preto w-full" disabled={enviando}>{enviando ? <Girando rotulo="Criando sua conta" /> : 'Desbloquear meu presente'}</button>
        <p className="text-center text-xs leading-relaxed text-cinza">
          Ao criar a conta, você concorda com os <Link className="elo" to="/termos">Termos de uso</Link> e a <Link className="elo" to="/privacidade">Política de privacidade</Link>.
        </p>
      </form>
      <p className="mt-7 border-t border-linha pt-5 text-center text-sm">Já possui uma conta? <Link className="elo inline-block py-2 font-semibold" to="/entrar">Entrar</Link></p>
    </Moldura>
  )
}

export function Entrar() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<Record<string, string>>({})
  const [geral, setGeral] = useState(erroDoLink ? 'Esse link expirou ou já foi usado. Entre com sua senha ou peça um novo.' : '')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const novos: Record<string, string> = {}
    if (!emailValido(email)) novos.email = 'Informe um e-mail válido.'
    if (!senha) novos.senha = 'Informe sua senha.'
    setErros(novos); setGeral('')
    if (Object.keys(novos).length) return focarErro()
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    // No sucesso, a rota de visitante redireciona sozinha para a área de membros.
    if (error) { setGeral(mensagem(error)); setEnviando(false) }
  }

  return (
    <Moldura titulo="Seu lugar na SMILE." texto="Entre para abrir o presente que os administradores prepararam para a comunidade.">
      <form onSubmit={enviar} noValidate className="space-y-5">
        <Campo rotulo="E-mail" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} erro={erros.email} required />
        <Campo rotulo="Senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} erro={erros.senha} required />
        <div className="-mt-2 text-right"><Link className="elo inline-block py-2 text-sm" to="/esqueci-senha">Esqueci minha senha</Link></div>
        {geral && <Aviso>{geral}</Aviso>}
        <button className="btn btn-preto w-full" disabled={enviando}>{enviando ? <Girando rotulo="Entrando" /> : 'Entrar'}</button>
      </form>
      <div className="mt-7 border-t border-linha pt-6 text-center">
        <p className="mb-3 text-sm">Primeira vez por aqui?</p>
        <Link className="btn btn-linha w-full" to="/cadastro">Criar uma conta</Link>
      </div>
    </Moldura>
  )
}

export function Esqueci() {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [geral, setGeral] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [espera, iniciar] = useEspera()

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setGeral(''); setEnviado(false)
    if (!emailValido(email)) { setErro('Informe um e-mail válido.'); return focarErro() }
    setErro(''); setEnviando(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/nova-senha` })
    setEnviando(false); iniciar()
    if (error) setGeral(mensagem(error)); else setEnviado(true)
  }

  return (
    <Moldura titulo="Recuperar acesso." texto="Informe seu e-mail e enviaremos um link para criar uma nova senha.">
      <form onSubmit={enviar} noValidate className="space-y-5">
        <Campo rotulo="E-mail" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} erro={erro} required />
        {enviado && <Aviso tipo="ok">Se houver uma conta com esse e-mail, o link chega em alguns minutos.</Aviso>}
        {geral && <Aviso>{geral}</Aviso>}
        <button className="btn btn-preto w-full" disabled={enviando || espera > 0}>
          {enviando ? <Girando rotulo="Enviando" /> : espera > 0 ? `Enviar de novo em ${espera}s` : 'Enviar link'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm"><Link className="elo inline-block py-2" to="/entrar">Voltar para entrar</Link></p>
    </Moldura>
  )
}

export function NovaSenha() {
  const { carregando, sessao, recuperando, fimDaRecuperacao } = useAuth()
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [geral, setGeral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navegar = useNavigate()

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setGeral('')
    if (!senhaValida(senha)) { setErro('A senha ainda não atende aos requisitos.'); return focarErro() }
    setErro(''); setEnviando(true)
    const { error } = await supabase.auth.updateUser({ password: senha })
    if (error) { setEnviando(false); return setGeral(mensagem(error)) }
    await supabase.auth.signOut({ scope: 'others' })
    navegar('/', { replace: true })
    fimDaRecuperacao()
  }

  if (carregando) return <Carregando tela />
  if (!sessao) {
    return (
      <Moldura titulo="Link expirado." texto="Peça um novo link para criar sua senha.">
        <Link to="/esqueci-senha" className="btn btn-preto w-full">Pedir novo link</Link>
      </Moldura>
    )
  }
  // Sem o link de recuperação, a troca é feita no perfil, que pede a senha atual.
  if (!recuperando) return <Navigate to="/perfil" replace />
  return (
    <Moldura titulo="Crie uma nova senha.">
      <form onSubmit={enviar} noValidate className="space-y-5">
        <Campo rotulo="Nova senha" type="password" autoComplete="new-password" maxLength={72} value={senha} onChange={(e) => setSenha(e.target.value)} erro={erro} required />
        <RegrasSenha senha={senha} />
        {geral && <Aviso>{geral}</Aviso>}
        <button className="btn btn-preto w-full" disabled={enviando}>{enviando ? <Girando rotulo="Salvando" /> : 'Salvar nova senha'}</button>
      </form>
    </Moldura>
  )
}
