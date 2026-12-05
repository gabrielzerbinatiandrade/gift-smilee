/** Um só vocabulário de movimento para o app inteiro. */
export const curva = [0.2, 0.7, 0.2, 1] as const
export const tempo = { curto: 0.25, medio: 0.55, longo: 0.9 }
export const surgir = (atraso = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: tempo.medio, delay: atraso, ease: curva },
})
