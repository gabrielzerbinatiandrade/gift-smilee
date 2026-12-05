import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Modulo = {
  id: string; title: string; description: string; category: string
  cover_image: string; pdf_path: string; page_count: number; display_order: number
}
export type Progresso = {
  module_id: string; current_page: number; progress_percent: number; completed: boolean; last_accessed_at: string
}

export function useBiblioteca() {
  const [modulos, setModulos] = useState<Modulo[]>([])
  const [progresso, setProgresso] = useState<Record<string, Progresso>>({})
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  const carregar = useCallback(async () => {
    setEstado('carregando')
    const [m, p] = await Promise.all([
      supabase.from('modules').select('*').order('display_order'),
      supabase.from('reading_progress').select('module_id, current_page, progress_percent, completed, last_accessed_at'),
    ])
    if (m.error || p.error) return setEstado('erro')
    setModulos(m.data as Modulo[])
    setProgresso(Object.fromEntries((p.data as Progresso[]).map((x) => [x.module_id, x])))
    setEstado('ok')
  }, [])

  useEffect(() => { carregar() }, [carregar])

  const geral = modulos.length
    ? Math.round(modulos.reduce((s, m) => s + (progresso[m.id]?.progress_percent ?? 0), 0) / modulos.length)
    : 0

  return { modulos, progresso, estado, geral, carregar }
}
