import { useId, useState, type InputHTMLAttributes } from 'react'
import { Check, CircleAlert, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { regrasSenha } from '../lib/errors'

type Props = InputHTMLAttributes<HTMLInputElement> & { rotulo: string; erro?: string }

export function Campo({ rotulo, erro, type = 'text', ...p }: Props) {
  const id = useId()
  const [ver, setVer] = useState(false)
  const senha = type === 'password'
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[.82rem] font-semibold tracking-[.01em]">{rotulo}</label>
      <div className="relative">
        <input
          id={id} className={`campo ${senha ? 'pr-14' : ''}`} type={senha && ver ? 'text' : type}
          aria-invalid={!!erro} aria-describedby={[erro && `${id}-e`, p.autoComplete === 'new-password' && 'regras-senha'].filter(Boolean).join(' ') || undefined} {...p}
        />
        {senha && (
          <button
            type="button" onClick={() => setVer(!ver)}
            aria-label={ver ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={ver}
            className="absolute right-1 top-1 grid h-[2.85rem] w-11 cursor-pointer place-items-center rounded-lg text-cinza transition-colors hover:bg-black/5 hover:text-tinta"
          >
            {ver ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>
      {erro && <p id={`${id}-e`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-fita"><CircleAlert size={15} className="mt-0.5 shrink-0" aria-hidden />{erro}</p>}
    </div>
  )
}

export function RegrasSenha({ senha }: { senha: string }) {
  return (
    <ul id="regras-senha" className="-mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[.8rem]" aria-label="Requisitos da senha">
      {regrasSenha.map((r) => {
        const ok = r.ok(senha)
        return (
          <li key={r.texto} className={`flex items-center gap-1 ${ok ? 'text-tinta' : 'text-cinza'}`}>
            <Check size={14} className={ok ? '' : 'opacity-40'} aria-hidden />
            {r.texto}<span className="sr-only">{ok ? ' (atendido)' : ' (falta)'}</span>
          </li>
        )
      })}
    </ul>
  )
}

export function Aviso({ tipo = 'erro', children }: { tipo?: 'erro' | 'ok'; children: React.ReactNode }) {
  return (
    <div
      role={tipo === 'erro' ? 'alert' : 'status'}
      className={`rounded-[var(--raio)] border border-linha border-l-2 bg-white/85 px-4 py-3 text-sm leading-relaxed shadow-[0_10px_22px_-18px_rgba(0,0,0,.4)] ${tipo === 'erro' ? 'border-l-fita' : 'border-l-tinta'}`}
    >
      {children}
    </div>
  )
}

export const Girando = ({ rotulo }: { rotulo?: string }) => (
  <span className="inline-flex items-center gap-2" role="status">
    <LoaderCircle className="animate-spin" size={18} aria-hidden />
    {rotulo ?? <span className="sr-only">Carregando</span>}
  </span>
)
