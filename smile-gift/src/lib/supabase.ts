import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const configurado = Boolean(url && key)

// Lido antes do cliente limpar o endereço: links de e-mail voltam com dados no "#".
const hash = new URLSearchParams(window.location.hash.slice(1))
export const marcaRecuperacao = {
  ler: () => { try { return sessionStorage.getItem('smile-recuperando') === '1' } catch { return false } },
  gravar: (v: boolean) => { try { v ? sessionStorage.setItem('smile-recuperando', '1') : sessionStorage.removeItem('smile-recuperando') } catch { /* armazenamento bloqueado */ } },
}
export const linkDeRecuperacao = hash.get('type') === 'recovery' || marcaRecuperacao.ler()
if (linkDeRecuperacao) marcaRecuperacao.gravar(true)
export const erroDoLink = hash.get('error_code') ?? hash.get('error')

export const supabase = createClient(url || 'http://localhost', key || 'sem-chave', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
})
