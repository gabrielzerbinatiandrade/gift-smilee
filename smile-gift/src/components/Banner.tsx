import { motion } from 'framer-motion'
import { curva } from '../lib/motion'
import { Cantos, Divisor } from './Marca'

/** Capa oficial em moldura. A arte não recebe recorte, filtro nem texto por cima. */
export default function Banner() {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.15, ease: curva }}
    >
      <div className="relative">
        <Cantos />
        <div className="moldura !rounded-[var(--raio-g)] !p-[clamp(6px,1vw,12px)] [&_img]:!rounded-[10px]">
          <img
            src="/marca/capa-smile.webp" srcSet="/marca/capa-smile-p.webp 900w, /marca/capa-smile.webp 1567w"
            sizes="(min-width: 1152px) 1096px, 100vw" width={1567} height={1004} fetchPriority="high"
            alt="Capa oficial da SMILE: quatro integrantes mascarados, de boina e terno, em uma rua antiga"
            className="block aspect-[1567/1004] h-auto w-full"
          />
        </div>
      </div>
      <figcaption className="mt-6">
        <Divisor />
        <p className="titulo mt-3 text-center text-xl sm:text-2xl">Diferentes máscaras. Um único propósito.</p>
      </figcaption>
    </motion.figure>
  )
}
