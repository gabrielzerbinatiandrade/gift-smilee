-- Ja aplicada no projeto smile-gift.
alter table public.profiles add column gift_opened_at timestamptz;
grant update (gift_opened_at) on public.profiles to authenticated;

alter policy "perfil: ler o proprio" on public.profiles
  using ((select auth.uid()) = id and coalesce((select auth.jwt())->>'is_anonymous', 'false') <> 'true');
alter policy "perfil: atualizar o proprio" on public.profiles
  using ((select auth.uid()) = id and coalesce((select auth.jwt())->>'is_anonymous', 'false') <> 'true')
  with check ((select auth.uid()) = id);
alter policy "modulos publicados" on public.modules
  using (is_published and coalesce((select auth.jwt())->>'is_anonymous', 'false') <> 'true');
alter policy "ebooks: membros autenticados" on storage.objects
  using (bucket_id = 'ebooks' and coalesce((select auth.jwt())->>'is_anonymous', 'false') <> 'true'
    and exists (select 1 from public.modules m where m.pdf_path = storage.objects.name and m.is_published));
alter policy "progresso: criar o proprio" on public.reading_progress
  with check ((select auth.uid()) = user_id and exists (select 1 from public.modules m where m.id = module_id));
alter policy "progresso: atualizar o proprio" on public.reading_progress
  with check ((select auth.uid()) = user_id and exists (select 1 from public.modules m where m.id = module_id));

create function public.guard_profile() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.full_name is distinct from old.full_name then
    new.full_name := btrim(new.full_name);
    if char_length(new.full_name) < 2 then raise exception 'nome invalido' using errcode = '23514'; end if;
  end if;
  if new.last_activity_at is distinct from old.last_activity_at then new.last_activity_at := now(); end if;
  if new.gift_opened_at is distinct from old.gift_opened_at then
    new.gift_opened_at := coalesce(old.gift_opened_at, now());
  end if;
  return new;
end $$;
revoke execute on function public.guard_profile() from public, anon, authenticated;
create trigger profiles_guard before update on public.profiles for each row execute function public.guard_profile();
