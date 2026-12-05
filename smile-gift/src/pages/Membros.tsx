import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { primeiroNome, useAuth } from '../lib/auth'
import { surgir } from '../lib/motion'
import Banner from '../components/Banner'
import { Cantos, Mascara } from '../components/Marca'
import Presentes from '../components/Modulos'
import Revelar from '../components/Revelar'

export function Inicio() {
  const { perfil, sessao } = useAuth()
  const nome = primeiroNome(perfil, sessao)
  return (
    <div className="mx-auto max-w-6xl px-5">
      <section className="grid items-end gap-7 py-12 sm:py-20 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <motion.h1 className="titulo text-[clamp(2rem,min(10.4vw,5.6vw+1.2rem),4.4rem)]" {...surgir()}>
          {nome && <span className="block break-words">{nome},</span>}
          este presente é <span className="block"><span className="faixa">apenas o começo.</span></span>
        </motion.h1>
        <motion.div {...surgir(0.12)}>
          <p className="max-w-md leading-[1.7] text-[#38383d] sm:text-lg">
            Nós, administradores da SMILE, preparamos esses materiais especialmente para quem faz parte da nossa comunidade.
          </p>
          <button type="button" className="btn btn-preto mt-7 w-full sm:w-auto"
            onClick={() => document.getElementById('presentes')?.scrollIntoView({ behavior: 'smooth' })}>
            Ver meus presentes <ArrowDown size={17} aria-hidden />
          </button>
        </motion.div>
      </section>

      <Banner />

      <div className="py-24"><Presentes /></div>

      <Revelar className="mx-auto mb-24 max-w-2xl">
      <section aria-labelledby="carta" className="vidro vidro-fosco px-6 py-12 text-center leading-[1.7] sm:px-14 sm:py-16">
        <Cantos />
        <Mascara className="mx-auto h-12" />
        <h2 id="carta" className="titulo mt-5 text-3xl sm:text-4xl">Estamos construindo algo muito maior.</h2>
        <p className="mt-5 leading-relaxed">E queremos que você faça parte dessa evolução.</p>
        <p className="mt-3 leading-relaxed">Quanto mais nossa comunidade cresce, mais oportunidades, conhecimentos e experiências podemos compartilhar.</p>
        <p className="mt-3 leading-relaxed">Isso é apenas uma pequena amostra do que está por vir.</p>
        <p className="mt-7 text-sm font-semibold">Administradores da SMILE</p>
      </section>
      </Revelar>
    </div>
  )
}

export function MeusPresentes() {
  return <div className="mx-auto max-w-6xl px-5 py-12 pb-24 sm:py-16"><Presentes titulo="h1" /></div>
}
