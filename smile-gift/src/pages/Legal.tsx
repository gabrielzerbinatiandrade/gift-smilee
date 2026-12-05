import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '../components/Marca'

function Pagina({ titulo, children }: { titulo: string; children: ReactNode }) {
  const navegar = useNavigate()
  return (
    <main className="vidro mx-auto my-4 min-h-svh w-[calc(100%-1.5rem)] max-w-2xl px-5 py-8 sm:px-10">
      <div className="flex items-center justify-between">
        <button className="flex cursor-pointer items-center gap-2 py-3 text-sm" onClick={() => (history.length > 1 ? navegar(-1) : navegar('/'))}><ArrowLeft size={17} /> Voltar</button>
        <Logo />
      </div>
      <h1 className="titulo mt-10 text-4xl">{titulo}</h1>
      <p className="mt-2 text-sm text-cinza">Atualizado em dezembro de 2026.</p>
      <div className="mt-8 space-y-4 leading-relaxed [&_h2]:pt-4 [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </main>
  )
}

export const Privacidade = () => (
  <Pagina titulo="Política de privacidade">
    <p>Esta política explica como o SMILE GIFT, da comunidade SMILE (smilecorp.com.br), trata seus dados, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
    <h2>O que coletamos</h2>
    <ul><li>Nome completo e e-mail.</li><li>Senha, armazenada apenas de forma criptografada pelo serviço de autenticação.</li><li>Datas de criação da conta e de último acesso.</li><li>Seu progresso de leitura (página, percentual e conclusão) e a data em que abriu o presente.</li></ul>
    <h2>Para que usamos</h2>
    <p>Somente para criar e proteger sua conta, liberar os materiais e lembrar onde você parou. Não usamos rastreadores de publicidade e não inscrevemos você em campanhas de marketing sem autorização específica.</p>
    <h2>Com quem compartilhamos</h2>
    <p>Os dados ficam no Supabase, nosso fornecedor de banco de dados, autenticação e arquivos, com o projeto hospedado na região de São Paulo. Fornecedores de hospedagem e de envio de e-mail processam o necessário para o serviço funcionar. Não vendemos dados.</p>
    <h2>Armazenamento no aparelho</h2>
    <p>Guardamos no seu navegador a sessão de acesso, para você não precisar entrar toda vez. Sair da conta apaga essa sessão.</p>
    <h2>Seus direitos</h2>
    <p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e revogar consentimentos, pelos canais oficiais da SMILE em smilecorp.com.br. O nome pode ser corrigido em “Meu perfil”.</p>
    <h2>Por quanto tempo</h2>
    <p>Enquanto sua conta existir, ou pelo prazo exigido por lei.</p>
  </Pagina>
)

export const Termos = () => (
  <Pagina titulo="Termos de uso">
    <p>Ao criar uma conta no SMILE GIFT, você concorda com estes termos.</p>
    <h2>O presente</h2>
    <p>O SMILE GIFT dá acesso gratuito a materiais educativos da comunidade SMILE.</p>
    <h2>Sua conta</h2>
    <p>A conta é pessoal. Mantenha sua senha em segredo e informe dados verdadeiros.</p>
    <h2>Uso dos materiais</h2>
    <p>Você pode ler e baixar os materiais para uso próprio. Revender, redistribuir ou publicar o conteúdo sem autorização da SMILE não é permitido.</p>
    <h2>Sem promessa de resultado</h2>
    <p>Os materiais são educativos. Eles não garantem vendas, ganhos, alcance nem qualquer resultado.</p>
    <h2>Mudanças</h2>
    <p>Os conteúdos e estes termos podem ser atualizados. A data no topo indica a versão atual.</p>
  </Pagina>
)
