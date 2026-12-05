import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { curva } from '../lib/motion'

/** Entrada suave quando o bloco chega à tela. */
export default function Revelar({ children, className, atraso = 0 }: { children: ReactNode; className?: string; atraso?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: atraso, ease: curva }}
    >
      {children}
    </motion.div>
  )
}
