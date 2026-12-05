import { Link } from 'react-router-dom'
import { Divisor } from './Marca'

export default function Rodape() {
  return (
    <footer className="border-t border-white bg-gradient-to-b from-white/55 to-white/85 px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-12 text-center shadow-[0_-1px_0_rgba(0,0,0,.06)]">
      <Divisor className="mx-auto mb-7 max-w-md" />
      <p className="titulo text-2xl">SMILE GIFT</p>
      <p className="mt-3 text-sm font-medium">“Diferentes máscaras. Um único propósito.”</p>
      <p className="mt-1 text-sm text-cinza">“Um presente para aqueles que decidiram sair do comum.”</p>
      <p className="mt-7 text-xs text-cinza">© 2026 SMILE. Todos os direitos reservados.</p>
      <p className="mt-2 flex justify-center gap-5 text-xs text-cinza">
        <Link className="elo inline-flex min-h-11 items-center px-2" to="/privacidade">Privacidade</Link>
        <Link className="elo inline-flex min-h-11 items-center px-2" to="/termos">Termos de uso</Link>
      </p>
    </footer>
  )
}
