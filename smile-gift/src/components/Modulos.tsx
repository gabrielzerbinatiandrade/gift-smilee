import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useBiblioteca, type Modulo, type Progresso } from '../lib/library'

export function Barra({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <div role="progressbar" aria-label={rotulo} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100} className="h-1 w-full overflow-hidden rounded-full bg-black/10 shadow-[inset_0_1px_2px_rgba(0,0,0,.08)]">
      <motion.div className="h-full rounded-full bg-gradient-to-r from-[#55555c] to-tinta" initial={false} animate={{ width: `${valor}%` }} transition={{ duration: 0.5 }} />
    </div>
  )
}

function Item({ m, p, n }: { m: Modulo; p?: Progresso; n: number }) {
  const acao = p?.completed ? 'Revisar conteúdo' : p ? 'Continuar leitura' : 'Acessar conteúdo'
  const pct = p?.progress_percent ?? 0
  return (
    <motion.li
      className="vidro group flex flex-col p-4 transition-shadow duration-500 sm:p-5 [@media(hover:hover)]:hover:shadow-[var(--brilho-topo),var(--borda),var(--sombra-alta)]"
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay: (n % 3) * 0.12, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <Link to={`/ler/${m.id}`} tabIndex={-1} aria-hidden className="moldura block transition-[transform,box-shadow] duration-500 ease-out [@media(hover:hover)]:group-hover:-translate-y-1.5">
        <span className="relative block overflow-hidden">
        <img
          src={m.cover_image} srcSet={`${m.cover_image.replace('.webp', '-p.webp')} 543w, ${m.cover_image} 1086w`}
          sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 92vw"
          alt="" width={1086} height={1448} loading="lazy"
          className="aspect-[3/4] h-auto w-full transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-[1.025]"
        />
          {/* luz que percorre a capa no hover */}
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_38%,rgba(255,255,255,.34)_50%,transparent_62%)] transition-transform duration-1000 ease-out [@media(hover:hover)]:group-hover:translate-x-full" />
        </span>
      </Link>
      <p className="mt-6 flex items-center justify-between px-1 text-[.78rem] tracking-[.02em] text-cinza">
        <span>Módulo {n + 1}, {m.category.toLowerCase()}</span>
        {p?.completed && <span className="flex items-center gap-1 font-semibold text-tinta"><Check size={15} aria-hidden /> Concluído</span>}
      </p>
      <h3 className="titulo mt-2.5 px-1 text-[1.8rem]">{m.title}</h3>
      <p className="mt-3 flex-1 px-1 text-[.92rem] leading-[1.65] text-cinza">{m.description}</p>
      <div className="mt-6 flex items-center gap-3 px-1">
        <Barra valor={pct} rotulo={`Progresso de leitura: ${m.title}`} />
        <span className="w-10 text-right text-xs tabular-nums text-cinza">{pct}%</span>
      </div>
      <Link to={`/ler/${m.id}`} className={`btn mt-4 w-full ${p?.completed ? 'btn-linha' : 'btn-preto'}`}>
        {acao}<span className="sr-only">: {m.title}</span>
      </Link>
    </motion.li>
  )
}

export default function Presentes({ titulo: Titulo = 'h2' }: { titulo?: 'h1' | 'h2' }) {
  const { modulos, progresso, estado, carregar } = useBiblioteca()
  return (
    <section aria-labelledby="presentes">
      <Titulo id="presentes" className="titulo scroll-mt-24 text-[clamp(2.5rem,7vw,3.6rem)]">Seus presentes</Titulo>
      <p className="mt-3 max-w-md leading-relaxed text-cinza">Materiais preparados pelos administradores para os membros da comunidade.</p>
      {estado === 'erro' ? (
        <div className="vidro mt-10 p-8" role="alert">
          <p>Seus presentes não carregaram. Verifique sua conexão.</p>
          <button className="btn btn-linha mt-5" onClick={carregar}>Tentar de novo</button>
        </div>
      ) : estado === 'ok' && modulos.length === 0 ? (
        <p className="vidro mt-10 p-8">Ainda não há conteúdos publicados. Volte em breve.</p>
      ) : (
        <ul className="mx-auto mt-10 grid max-w-sm gap-x-6 gap-y-8 sm:max-w-none sm:grid-cols-2 lg:grid-cols-3" aria-busy={estado === 'carregando'}>
          {estado === 'carregando'
            ? [0, 1, 2].map((i) => (
                <li key={i} aria-hidden className="vidro p-5"><div className="esqueleto aspect-[3/4]" /><div className="esqueleto mt-5 h-7 w-3/4" /><div className="esqueleto mt-3 h-14" /></li>
              ))
            : modulos.map((m, i) => <Item key={m.id} m={m} p={progresso[m.id]} n={i} />)}
        </ul>
      )}
    </section>
  )
}
