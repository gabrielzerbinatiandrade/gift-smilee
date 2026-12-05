-- Ja aplicada no projeto smile-gift (imjauiskkjymwaphzuif). Use apenas para recriar do zero.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text not null,
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);
create table public.modules (
  id text primary key,
  title text not null,
  description text not null,
  category text not null,
  cover_image text not null,
  pdf_path text not null unique,
  page_count int not null check (page_count > 0),
  display_order int not null,
  is_published boolean not null default true
);
create table public.reading_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  module_id text not null references public.modules(id) on delete cascade,
  current_page int not null default 1,
  furthest_page int not null default 1,
  progress_percent int not null default 0,
  completed boolean not null default false,
  last_accessed_at timestamptz not null default now(),
  primary key (user_id, module_id)
);
create index reading_progress_module_idx on public.reading_progress(module_id);

alter table public.profiles enable row level security;
alter table public.modules enable row level security;
alter table public.reading_progress enable row level security;

revoke all on public.profiles, public.modules, public.reading_progress from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, last_activity_at) on public.profiles to authenticated;
grant select on public.modules to authenticated;
grant select, insert on public.reading_progress to authenticated;
grant update (user_id, module_id, current_page, furthest_page, completed) on public.reading_progress to authenticated;

create policy "perfil: ler o proprio" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "perfil: atualizar o proprio" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "modulos publicados" on public.modules for select to authenticated using (is_published);
create policy "progresso: ler o proprio" on public.reading_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progresso: criar o proprio" on public.reading_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progresso: atualizar o proprio" on public.reading_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- progresso calculado no servidor
create function public.normalize_progress() returns trigger language plpgsql set search_path = '' as $$
declare total int;
begin
  select page_count into total from public.modules where id = new.module_id;
  new.current_page := least(greatest(new.current_page, 1), total);
  new.furthest_page := least(greatest(new.furthest_page, new.current_page, case when tg_op = 'UPDATE' then old.furthest_page else 1 end), total);
  new.progress_percent := case when new.completed then 100 else round(new.furthest_page * 100.0 / total) end;
  new.last_accessed_at := now();
  return new;
end $$;
create trigger reading_progress_normalize before insert or update on public.reading_progress
  for each row execute function public.normalize_progress();

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, left(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), 120), coalesce(new.email, ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.sync_user_email() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email_changed after update of email on auth.users for each row execute function public.sync_user_email();
revoke execute on function public.handle_new_user(), public.sync_user_email(), public.normalize_progress() from public, anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ebooks', 'ebooks', false, 20971520, array['application/pdf']);
create policy "ebooks: membros autenticados" on storage.objects for select to authenticated
  using (bucket_id = 'ebooks' and exists (select 1 from public.modules m where m.pdf_path = storage.objects.name and m.is_published));

insert into public.modules (id, title, description, category, cover_image, pdf_path, page_count, display_order) values
('roteiro-7-dias', 'Roteiro dos 7 primeiros dias', 'Um dia por página, do nicho à primeira decisão: o que fazer, quanto tempo leva e o erro mais comum de cada dia.', 'Primeiros passos', '/capas/roteiro-7-dias.webp', 'roteiro-7-primeiros-dias.pdf', 9, 1),
('12-erros', 'Os 12 erros que derrubam uma conta dark no primeiro mês', 'Doze motivos pelos quais uma conta anônima trava, do mais comum ao mais raro, com o que fazer e como consertar.', 'Estratégia', '/capas/12-erros.webp', 'os-12-erros-conta-dark.pdf', 9, 2),
('metas-comissoes', 'Planilha de metas e comissões', 'Transforma uma meta mensal em número de vendas e de visualizações, com as fórmulas e três cenários de conversão.', 'Planejamento', '/capas/metas-comissoes.webp', 'planilha-metas-e-comissoes.pdf', 4, 3);
