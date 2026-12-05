import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Download, Maximize, Minimize, ZoomIn, ZoomOut } from 'lucide-react'
import fundo from '../assets/fundo.webp'
import { supabase } from '../lib/supabase'
import type { Modulo } from '../lib/library'
import { Girando } from '../components/Campos'
import Ambiente from '../components/Ambiente'

pdfjs.GlobalWorkerOptions.workerSrc = worker

const ZOOMS = [0.75, 1, 1.25, 1.5, 2, 2.5, 3]

export default function Leitor() {
  const { id } = useParams()
  const [modulo, setModulo] = useState<Modulo>()
  const [doc, setDoc] = useState<PDFDocumentProxy>()
  const [arquivo, setArquivo] = useState<Blob>()
  const [pagina, setPagina] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [concluido, setConcluido] = useState(false)
  const [erro, setErro] = useState('')
  const [salvo, setSalvo] = useState(true)
  const [tela, setTela] = useState(false)
  const [area, setArea] = useState({ w: 0, h: 0 })
  const [desenhando, setDesenhando] = useState(true)
  const [textoPagina, setTextoPagina] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const raiz = useRef<HTMLDivElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const toque = useRef<{ x: number; y: number } | null>(null)
  const pendente = useRef<number | null>(null)

  // abre o módulo: dados, progresso salvo e PDF (bucket privado)
  useEffect(() => {
    let vivo = true
    let tarefa: ReturnType<typeof pdfjs.getDocument> | undefined
    setErro(''); setDoc(undefined); setModulo(undefined)
    ;(async () => {
      const [m, p] = await Promise.all([
        supabase.from('modules').select('*').eq('id', id!).maybeSingle(),
        supabase.from('reading_progress').select('current_page, completed').eq('module_id', id!).maybeSingle(),
      ])
      if (!vivo) return
      if (m.error || p.error) return setErro('Não foi possível abrir o conteúdo. Verifique sua conexão.')
      if (!m.data) return setErro('Este conteúdo não existe ou não está publicado.')
      setModulo(m.data)
      setConcluido(p.data?.completed ?? false)
      setPagina(p.data?.current_page ?? 1)
      const f = await supabase.storage.from('ebooks').download(m.data.pdf_path)
      if (!vivo) return
      if (f.error) return setErro('O arquivo deste e-book ainda não está disponível. Tente mais tarde.')
      setArquivo(f.data)
      try {
        tarefa = pdfjs.getDocument({ data: new Uint8Array(await f.data.arrayBuffer()) })
        const d = await tarefa.promise
        if (vivo) setDoc(d)
      } catch {
        if (vivo) setErro('O PDF não pôde ser exibido neste aparelho. Atualize o navegador e tente de novo.')
      }
    })()
    return () => { vivo = false; tarefa?.destroy() }
  }, [id, tentativa])

  const total = doc?.numPages ?? modulo?.page_count ?? 0

  const gravar = useCallback(async (campos: { current_page?: number; completed?: boolean }) => {
    const { error } = await supabase.from('reading_progress').upsert({ module_id: id!, ...campos }, { onConflict: 'user_id,module_id' })
    setSalvo(!error)
    return !error
  }, [id])

  // salva a página atual com um pequeno atraso; ao sair, grava o que faltar
  useEffect(() => {
    if (!doc) return
    pendente.current = pagina
    const t = setTimeout(() => { pendente.current = null; gravar({ current_page: pagina }) }, 600)
    return () => clearTimeout(t)
  }, [doc, pagina, gravar])

  useEffect(() => {
    const despejar = () => {
      if (pendente.current) { gravar({ current_page: pendente.current }); pendente.current = null }
    }
    document.addEventListener('visibilitychange', despejar)
    return () => { document.removeEventListener('visibilitychange', despejar); despejar() }
  }, [gravar])

  useEffect(() => {
    const el = palco.current
    if (!el) return
    const ro = new ResizeObserver(() => setArea({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!doc || !area.w) return
    let tarefa: RenderTask | undefined
    let vivo = true
    setDesenhando(true)
    ;(async () => {
      const pg = await doc.getPage(Math.min(pagina, doc.numPages))
      if (!vivo) return
      const base = pg.getViewport({ scale: 1 })
      const margem = area.w < 640 ? 16 : 48
      const largura = Math.min(area.w - margem, 820)
      // no computador a página inteira cabe na tela; no celular ocupa a largura
      const ajuste = area.w < 640 ? largura / base.width : Math.min(largura / base.width, Math.max(area.h - margem, 520) / base.height)
      const vp = pg.getViewport({ scale: ajuste * zoom })
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5, Math.sqrt(12e6 / (vp.width * vp.height)))
      const c = canvas.current!
      const fora = document.createElement('canvas')
      fora.width = Math.floor(vp.width * dpr); fora.height = Math.floor(vp.height * dpr)
      tarefa = pg.render({ canvas: fora, viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined })
      try { await tarefa.promise } catch { return }
      if (!vivo) return
      c.width = fora.width; c.height = fora.height
      c.style.width = `${vp.width}px`; c.style.height = `${vp.height}px`
      c.getContext('2d')!.drawImage(fora, 0, 0)
      setDesenhando(false)
      const t = await pg.getTextContent()
      if (vivo) setTextoPagina(t.items.map((i) => ('str' in i ? i.str : '')).join(' '))
    })()
    return () => { vivo = false; tarefa?.cancel() }
  }, [doc, pagina, zoom, area])

  const ir = useCallback((n: number) => {
    setPagina((p) => {
      const nova = Math.max(1, Math.min(total || 1, p + n))
      if (nova !== p) palco.current?.scrollTo({ top: 0, left: 0 })
      return nova
    })
  }, [total])

  const mudarZoom = (n: number) => setZoom((z) => ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, ZOOMS.indexOf(z) + n))])

  // tela cheia com plano B para o iPhone, que não permite em elementos
  const alternarTela = () => {
    if (!tela) { raiz.current?.requestFullscreen?.().catch(() => {}); setTela(true) }
    else { if (document.fullscreenElement) document.exitFullscreen(); setTela(false) }
  }
  useEffect(() => {
    const mudou = () => { if (!document.fullscreenElement) setTela(false) }
    document.addEventListener('fullscreenchange', mudou)
    return () => document.removeEventListener('fullscreenchange', mudou)
  }, [])

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') ir(1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') ir(-1)
      else if (e.key === 'Escape') setTela(false)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [ir])

  const baixar = () => {
    const url = URL.createObjectURL(arquivo!)
    const a = document.createElement('a')
    a.href = url; a.download = modulo!.pdf_path
    document.body.append(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30_000)
  }

  const concluir = async () => {
    const novo = !concluido
    setConcluido(novo)
    if (!(await gravar({ current_page: pagina, completed: novo }))) setConcluido(!novo)
  }

  const pct = total ? Math.round((pagina / total) * 100) : 0
  const icone = 'grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-[var(--raio)] transition hover:bg-black/[.05] active:scale-95 disabled:cursor-default disabled:opacity-30'

  return (
    <div ref={raiz} className="fixed inset-0 flex flex-col bg-white bg-cover bg-center" style={{ backgroundImage: `url(${fundo})` }}>
      <div aria-hidden className="contents"><Ambiente /></div>
      <header className="barra-vidro relative z-10 flex items-center gap-2 px-2 py-1.5 shadow-[0_10px_30px_-24px_rgba(0,0,0,.6)] sm:px-4">
        <Link to="/presentes" className="flex h-11 shrink-0 items-center gap-2 px-2 text-sm font-medium" aria-label="Meus presentes, voltar">
          <ArrowLeft size={19} /><span className="hidden sm:inline">Meus presentes</span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-center text-sm font-semibold">{modulo?.title}</h1>
        <button className={icone} onClick={baixar} disabled={!arquivo} aria-label="Baixar PDF" title="Baixar PDF"><Download size={19} /></button>
        <button className={icone} onClick={alternarTela} aria-pressed={tela} aria-label={tela ? 'Sair da tela cheia' : 'Ler em tela cheia'} title="Tela cheia">
          {tela ? <Minimize size={19} /> : <Maximize size={19} />}
        </button>
      </header>
      <div role="progressbar" aria-label="Posição na leitura" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-[3px] bg-black/10">
        <div className="h-full bg-gradient-to-r from-[#6a6a72] to-tinta transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>

      <div
        ref={palco} className="relative z-[1] flex-1 overflow-auto overscroll-contain" tabIndex={0} role="region" aria-label="Página do e-book"
        onTouchStart={(e) => { toque.current = e.touches.length === 1 && zoom <= 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null }}
        onTouchEnd={(e) => {
          if (!toque.current) return
          const dx = e.changedTouches[0].clientX - toque.current.x
          const dy = e.changedTouches[0].clientY - toque.current.y
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) ir(dx < 0 ? 1 : -1)
        }}
      >
        {erro ? (
          <div className="grid h-full place-content-center justify-items-center gap-5 p-8 text-center" role="alert">
            <p className="max-w-sm">{erro}</p>
            <button className="btn btn-preto" onClick={() => setTentativa(tentativa + 1)}>Tentar de novo</button>
          </div>
        ) : (
          <>
            {(!doc || desenhando) && <div className="pointer-events-none absolute inset-0 grid place-items-center"><Girando rotulo="Abrindo página" /></div>}
            <div className="flex min-h-full w-max min-w-full items-start justify-center p-2 sm:p-6">
              <canvas ref={canvas} aria-hidden className={`rounded-[4px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,.08),0_30px_60px_-28px_rgba(0,0,0,.55)] transition-opacity duration-500 ${doc ? (desenhando ? 'opacity-50' : '') : 'opacity-0'}`} />
            </div>
            <div className="sr-only" aria-live="polite">{`Página ${pagina} de ${total}. ${textoPagina}`}</div>
          </>
        )}
      </div>

      <div className="barra-vidro relative z-10 border-t border-linha px-2 shadow-[0_-12px_30px_-26px_rgba(0,0,0,.6)] pb-[max(.5rem,env(safe-area-inset-bottom))] pt-1.5 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-4">
        <div className="flex items-center justify-center sm:order-2">
          <button className={icone} onClick={() => ir(-1)} disabled={!doc || pagina <= 1} aria-label="Página anterior"><ChevronLeft /></button>
          <span className="min-w-[7.5rem] text-center text-sm tabular-nums" data-testid="pagina">Página {pagina} de {total || '…'}</span>
          <button className={icone} onClick={() => ir(1)} disabled={!doc || pagina >= total} aria-label="Próxima página"><ChevronRight /></button>
        </div>
        <div className="flex items-center justify-between gap-2 sm:contents">
          <div className="flex items-center sm:order-1">
            <button className={icone} onClick={() => mudarZoom(-1)} disabled={zoom === ZOOMS[0]} aria-label="Diminuir zoom"><ZoomOut size={19} /></button>
            <button className="h-11 w-14 cursor-pointer text-xs tabular-nums" onClick={() => setZoom(1)} aria-label={`${Math.round(zoom * 100)}%, voltar ao zoom original`}>{Math.round(zoom * 100)}%</button>
            <button className={icone} onClick={() => mudarZoom(1)} disabled={zoom === ZOOMS[ZOOMS.length - 1]} aria-label="Aumentar zoom"><ZoomIn size={19} /></button>
          </div>
          <button onClick={concluir} disabled={!doc} aria-pressed={concluido} className={`btn !min-h-11 !px-4 !text-sm sm:order-3 ${concluido ? 'btn-linha' : 'btn-preto'}`}>
            {concluido ? <><Check size={17} aria-hidden /> Concluído</> : 'Marcar como concluído'}
          </button>
        </div>
        {!salvo && <p role="alert" className="w-full pt-1 text-center text-xs text-fita sm:order-4 sm:w-auto">Progresso não salvo. Verifique sua conexão.</p>}
      </div>
    </div>
  )
}
