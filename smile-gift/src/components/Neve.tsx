import { useEffect, useRef } from 'react'

/** Neve discreta em canvas. Parada para quem prefere menos movimento. */
export default function Neve() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, antes = performance.now()
    type Floco = { x: number; y: number; r: number; v: number; f: number; a: number }
    let flocos: Floco[] = []

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = c.clientWidth; h = c.clientHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      flocos = Array.from({ length: Math.min(110, Math.round((w * h) / 11000)) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.4 + 0.7,
        v: Math.random() * 18 + 10, f: Math.random() * 6.28, a: Math.random() * 0.35 + 0.2,
      }))
      desenhar(0)
    }
    const desenhar = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of flocos) {
        p.y += p.v * dt; p.f += dt * 0.7; p.x += Math.sin(p.f) * 8 * dt
        if (p.y > h + 4) { p.y = -4; p.x = Math.random() * w }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.284)
        ctx.fillStyle = `rgba(152,158,170,${p.a})`; ctx.fill()
      }
    }
    const quadro = (agora: number) => {
      desenhar(Math.min((agora - antes) / 1000, 0.05)); antes = agora
      raf = requestAnimationFrame(quadro)
    }
    ajustar()
    window.addEventListener('resize', ajustar)
    if (!parado) raf = requestAnimationFrame(quadro)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', ajustar) }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}
