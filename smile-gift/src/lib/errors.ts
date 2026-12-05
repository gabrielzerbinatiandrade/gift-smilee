/** Traduz erros do Supabase sem expor detalhes internos. */
export function mensagem(erro: unknown): string {
  const e = erro as { code?: string; message?: string; status?: number }
  const texto = `${e?.code ?? ''} ${e?.message ?? ''}`.toLowerCase()
  if (texto.includes('invalid_credentials') || texto.includes('invalid login')) return 'E-mail ou senha incorretos.'
  if (texto.includes('email_not_confirmed') || texto.includes('not confirmed')) return 'Confirme seu e-mail antes de entrar. Procure a mensagem na sua caixa de entrada.'
  if (texto.includes('already registered') || texto.includes('user_already_exists')) return 'Já existe uma conta com este e-mail.'
  if (texto.includes('email_address_not_authorized') || texto.includes('not authorized')) return 'O envio de e-mails ainda não está liberado para este endereço. Avise a equipe SMILE.'
  if (e?.status === 429 || texto.includes('rate limit') || texto.includes('rate_limit')) return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.'
  if (texto.includes('same_password')) return 'A nova senha precisa ser diferente da atual.'
  if (texto.includes('weak_password')) return 'Essa senha é fraca. Escolha uma mais difícil de adivinhar.'
  if (texto.includes('reauthentication')) return 'Por segurança, redefina a senha pelo link enviado ao seu e-mail.'
  if (texto.includes('fetch') || texto.includes('network')) return 'Sem conexão. Verifique sua internet e tente de novo.'
  return 'Não foi possível concluir. Tente de novo em instantes.'
}

export const emailValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export const regrasSenha = [
  { texto: 'Pelo menos 8 caracteres', ok: (s: string) => s.length >= 8 },
  { texto: 'Uma letra', ok: (s: string) => /\p{L}/u.test(s) },
  { texto: 'Um número', ok: (s: string) => /\d/.test(s) },
]
export const senhaValida = (s: string) => regrasSenha.every((r) => r.ok(s))
