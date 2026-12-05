import { motion } from 'framer-motion'

const capas = [
  { id: 'roteiro-7-dias', left: '14%', top: '-17%', rotate: -10, atraso: 2.05, z: 0, de: '23%' },
  { id: 'metas-comissoes', left: '60%', top: '-17%', rotate: 10, atraso: 2.25, z: 0, de: '-23%' },
  { id: '12-erros', left: '37%', top: '-27%', rotate: 0, atraso: 1.9, z: 1, de: '0%' },
]

/**
 * Presente oficial separado em camadas (corpo, tampa, laço) sobre uma tela 1090x905.
 * Enquanto fechado mostra a arte inteira; ao abrir, troca pelas camadas.
 */
const camada = 'absolute inset-0 h-full w-full select-none'

const particulas = Array.from({ length: 34 }, (_, i) => {
  const t = (i * 0.618) % 1
  return {
    x: (t - 0.5) * 120, y: -(30 + ((i * 37) % 70)), s: 3 + (i % 4) * 1.6,
    atraso: 1.65 + ((i * 13) % 50) / 100, claro: i % 3 !== 0,
  }
})

export default function Presente({ abrindo, direto = false }: { abrindo: boolean; direto?: boolean }) {
  // "direto": pula para o resultado (movimento reduzido ou "Pular animação")
  const t = (delay: number, duration: number) => (direto ? { duration: 0 } : { delay, duration, ease: [0.2, 0.7, 0.2, 1] as const })
  return (
    <div className="relative aspect-[1090/905] w-full">
      <motion.div
        aria-hidden
        className="absolute bottom-[-3%] left-[8%] h-[9%] w-[84%] rounded-[50%] bg-black/25 blur-xl"
        animate={abrindo ? { opacity: 0.8, scale: 1.05 } : { scale: [1, 0.9, 1], opacity: [0.9, 0.6, 0.9] }}
        transition={abrindo ? { duration: 0.6 } : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute inset-0"
        animate={abrindo ? { y: 0, rotate: direto ? 0 : [0, -1.8, 1.8, -1.4, 1.2, -0.6, 0] } : { y: [0, -12, 0], rotate: 0 }}
        transition={abrindo ? { duration: 0.75, ease: 'easeInOut' } : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {!abrindo && <img src="/gift/presente.webp" alt="" draggable={false} className={camada} />}

        {abrindo && (
          <>
            {/* interior da caixa, visível quando a tampa sobe */}
            <svg viewBox="0 0 1090 905" className={camada} aria-hidden>
              <polygon points="109,446 160,372 1010,372 1057,444" fill="#4a0003" />
              <polygon points="109,446 160,390 1010,390 1057,444" fill="#6e0207" />
            </svg>
            {/* os três materiais sobem de dentro da caixa */}
            {capas.map((c) => (
              <motion.img
                key={c.id} src={`/capas/${c.id}-p.webp`} alt="" draggable={false}
                className="absolute aspect-[3/4] w-[26%] bg-white shadow-[0_14px_30px_-10px_rgba(0,0,0,.55)]"
                style={{ left: c.left, zIndex: c.z }}
                initial={{ top: '52%', x: c.de, rotate: 0, scale: 0.85, opacity: 0 }}
                animate={{ top: c.top, x: '0%', rotate: c.rotate, scale: 1, opacity: 1 }}
                transition={t(c.atraso, 1)}
              />
            ))}
            <img style={{ zIndex: 2 }} src="/gift/corpo.webp" alt="" draggable={false} className={camada} />
            {/* luz que sobe de dentro: facho e clarão, ambos somem antes das bordas */}
            <motion.div
              aria-hidden className="absolute left-0 top-[-40%] h-[90%] w-full origin-bottom"
              style={{ background: 'radial-gradient(42% 78% at 50% 94%, rgba(255,255,255,.95) 0%, rgba(255,252,240,.6) 45%, rgba(255,255,255,0) 100%)', maskImage: 'linear-gradient(#000 82%, transparent 98%)' }}
              initial={{ opacity: 0, scaleY: 0.15 }} animate={{ opacity: 1, scaleY: 1 }}
              transition={t(1.55, 0.9)}
            />
            <motion.div
              aria-hidden className="absolute left-[-10%] top-[24%] z-[3] h-[42%] w-[120%]"
              style={{ background: 'radial-gradient(50% 50% at 50% 50%, #fff 0%, #fff 22%, rgba(255,250,235,.7) 48%, rgba(255,255,255,0) 100%)' }}
              initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: [0, 1, 0.35], scale: 1.15 }}
              transition={t(1.65, 1.5)}
            />
            <motion.img
              src="/gift/tampa.webp" alt="" draggable={false} className={`${camada} z-[4]`}
              initial={{ y: '0%', rotate: 0 }}
              animate={{ y: '-72%', x: '-16%', rotate: -19, opacity: [1, 1, 0] }}
              transition={t(1.4, 1.2)}
            />
            <motion.img
              src="/gift/laco.webp" alt="" draggable={false} className={camada}
              style={{ transformOrigin: '52% 30%', zIndex: 5 }}
              initial={{ y: '0%', scaleX: 1, scaleY: 1, opacity: 1 }}
              animate={{ y: ['0%', '-4%', '-52%'], x: ['0%', '0%', '9%'], scaleX: [1, 1.09, 1.14], scaleY: [1, 0.86, 0.8], rotate: [0, 2, 9], opacity: [1, 1, 0] }}
              transition={direto ? { duration: 0 } : { delay: 0.85, duration: 1.35, times: [0, 0.4, 1], ease: 'easeInOut' }}
            />
            {!direto && particulas.map((p, i) => (
              <motion.span
                key={i} aria-hidden
                className="absolute left-1/2 top-[48%] z-[6] rounded-full"
                style={{
                  width: p.s, height: p.s,
                  background: p.claro ? '#fff' : '#b9bec8',
                  boxShadow: '0 0 8px 2px rgba(255,255,255,.9), 0 0 2px rgba(110,110,120,.6)',
                }}
                initial={{ opacity: 0, x: 0, y: 0 }}
                animate={{ opacity: [0, 1, 0], x: `${p.x * 3.6}px`, y: `${p.y * 2.8}px` }}
                transition={{ delay: p.atraso, duration: 1.2, ease: 'easeOut' }}
              />
            ))}
          </>
        )}
      </motion.div>
    </div>
  )
}
