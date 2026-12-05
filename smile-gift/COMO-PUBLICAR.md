# SMILE GIFT: como colocar no ar

## Situação atual
| Item | Estado |
|---|---|
| Projeto Supabase `smile-gift` (São Paulo) | Criado |
| Tabelas, regras de acesso (RLS), bucket privado `ebooks`, 3 módulos | Aplicados |
| Chave pública no arquivo `.env` | Preenchida |
| Envio dos 3 PDFs para o Storage | **Falta (passo 1)** |
| Endereços de redirecionamento, regra de senha, e-mail próprio | **Falta (passos 2 a 4)** |
| Hospedagem | **Falta (passo 5)** |
| Login e e-mails testados no Supabase real | **Falta (passo 6)** |

Painel: https://supabase.com/dashboard/project/imjauiskkjymwaphzuif

## 1. Enviar os PDFs
Storage > `ebooks` > Upload. Envie os 3 arquivos de `materiais-para-supabase/` na raiz do bucket, **sem mudar os nomes**:
- roteiro-7-primeiros-dias.pdf
- os-12-erros-conta-dark.pdf
- planilha-metas-e-comissoes.pdf

Mantenha o bucket privado.

## 2. Endereços (Authentication > URL Configuration)
- Site URL: o endereço final, por exemplo `https://gift.smilecorp.com.br` (sugestão)
- Redirect URLs: `https://SEU-ENDERECO/inicio` e `https://SEU-ENDERECO/nova-senha`

Não use curingas amplos (`**`) em produção.

Sem isso, os links de confirmação e de recuperação não voltam para o site.

## 3. Login (Authentication > Sign In / Providers > Email)
- Deixe "Confirm email" ligado.
- Minimum password length: 8. Requisito: letras e números (igual ao formulário).
- Mantenha **"Allow anonymous sign-ins" desligado**.
- Ligue **"Secure password change"** (pede reautenticação para trocar a senha em sessão antiga) e teste a troca de senha no perfil depois.
- Se disponível no seu plano, ligue a proteção contra senhas vazadas.
- Ligue a verificação em duas etapas na **sua** conta do Supabase e da hospedagem.

## 4. E-mail próprio (obrigatório antes de divulgar)
O envio padrão do Supabase só entrega para os e-mails da equipe do projeto e tem limite baixo por hora.
Visitantes **não receberiam** a confirmação.
Configure um SMTP (Resend, Brevo etc.) em Authentication > Emails > SMTP Settings.
Depois ajuste o limite em Authentication > Rate Limits (com SMTP próprio ele começa em 30 por hora).

Textos para Authentication > Emails > Templates:

**Confirm sign up** (assunto: `Confirme seu e-mail para abrir seu presente`)
```html
<p>Seu presente da SMILE está quase desbloqueado.</p>
<p><a href="{{ .ConfirmationURL }}">Confirmar meu e-mail</a></p>
```
**Reset password** (assunto: `Crie uma nova senha`)
```html
<p>Você pediu para redefinir sua senha no SMILE GIFT.</p>
<p><a href="{{ .ConfirmationURL }}">Criar nova senha</a></p>
<p>Se não foi você, ignore esta mensagem.</p>
```

## 5. Publicar
**HostGator / cPanel:** extraia `smile-gift-site.zip` na raiz do domínio ou subdomínio. Confira que o arquivo oculto `.htaccess` foi junto. Ative o SSL.

**Vercel / Netlify / Cloudflare Pages:** build `npm run build`, pasta `dist`, e cadastre as duas variáveis de `.env.example` com os valores do `.env`.

O site precisa ficar na raiz do endereço, não em uma subpasta.

Para a imagem aparecer ao compartilhar o link, preencha `VITE_SITE_URL=https://SEU-ENDERECO` no `.env` e gere de novo (`npm run build`). O zip entregue foi gerado sem isso.

Se trocar de projeto Supabase, troque também o endereço dentro de `Content-Security-Policy` em `vercel.json`, `public/_headers` e `public/.htaccess`.

Depois de publicar, confira os cabeçalhos em https://securityheaders.com

## 6. Teste real (10 minutos)
1. No celular, crie uma conta com um e-mail que não seja o seu de administrador.
2. Confirme pelo e-mail, abra o presente e entre na área de membros. Saia, entre de novo: o presente não deve repetir (dá para rever pelo perfil).
3. Abra os 3 e-books, mude de página, saia e volte: deve continuar de onde parou.
4. Baixe um PDF.
5. Teste "Esqueci minha senha".
6. Teste também pelo navegador interno do Instagram.

## Rodar no computador
`npm install` e `npm run dev`. Para testar e-mails localmente, adicione `http://localhost:5173/**` em Redirect URLs.

## Bom saber
- Projeto gratuito do Supabase pausa após cerca de 7 dias sem uso. Para campanha no ar, acompanhe ou assine um plano.
- **Qualquer pessoa com o link pode criar conta e baixar os PDFs.** Se for só para membros, é preciso um código de convite ou aprovação manual (mudança no app e no banco).
- Limite de tentativas de login e e-mail é feito pelo Supabase. Para barrar robôs, ligue o CAPTCHA (exige um pequeno ajuste no app).
- Capas, banner e presente ficam junto do site (carregam mais rápido); só os PDFs ficam no Storage privado.
- Política de privacidade e Termos são textos iniciais: revise e inclua razão social e um e-mail de contato.
- LGPD: não há exclusão de conta pelo próprio membro. Atenda pedidos em Authentication > Users (apagar o usuário apaga perfil e progresso).
- A sessão fica no armazenamento do navegador (padrão do Supabase). A proteção contra roubo por script é a política de conteúdo dos cabeçalhos: não adicione scripts externos sem revisar.

## Novo e-book
1. Envie o PDF para o bucket `ebooks`.
2. Coloque a capa (3:4) em `public/capas/nome.webp` e `nome-p.webp` e publique de novo.
3. Insira uma linha na tabela `modules`.
