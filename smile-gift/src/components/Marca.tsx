export const Mascara = ({ className = 'h-9' }: { className?: string }) => (
  <img src="/marca/mascara.png" alt="" width={192} height={198} className={`w-auto ${className}`} />
)

export const Logo = ({ className = '' }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <Mascara className="h-7" />
    <span className="titulo text-[1.35rem] leading-none">SMILE GIFT</span>
  </span>
)

/** Fio, máscara, fio: o mesmo gesto das capas do Kit Dark. */
export const Divisor = ({ className = '' }: { className?: string }) => (
  <div aria-hidden className={`flex items-center gap-4 ${className}`}>
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-black/35" />
    <Mascara className="h-5" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-black/35" />
  </div>
)

/** Cantoneiras, como na capa do Roteiro. */
export const Cantos = () => (
  <span aria-hidden className="pointer-events-none">
    {['-left-2 -top-2 border-l border-t', '-right-2 -top-2 border-r border-t', '-bottom-2 -left-2 border-b border-l', '-bottom-2 -right-2 border-b border-r'].map((c) => (
      <span key={c} className={`absolute h-5 w-5 border-tinta/45 ${c}`} />
    ))}
  </span>
)

export const Carregando = ({ tela = false }: { tela?: boolean }) => (
  <div role="status" className={`grid place-items-center ${tela ? 'min-h-svh' : 'py-16'}`}>
    <span className="carregador"><Mascara className="pulsar h-10" /></span>
    <span className="sr-only">Carregando</span>
  </div>
)
