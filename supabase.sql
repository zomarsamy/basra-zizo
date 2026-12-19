create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now()
);
create unique index profiles_username_key on public.profiles (lower(username));

create table public.stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  games int not null default 0, wins int not null default 0, losses int not null default 0,
  ties int not null default 0, basras int not null default 0, streak int not null default 0, best_streak int not null default 0
);

create table public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references auth.users(id) on delete cascade,
  addressee uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee),
  unique (requester, addressee)
);

alter table public.profiles enable row level security;
alter table public.stats enable row level security;
alter table public.friendships enable row level security;

grant select, update on public.profiles to authenticated;
grant select on public.stats to authenticated;
grant select, insert, update, delete on public.friendships to authenticated;

create policy "profiles_read" on public.profiles for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "stats_read" on public.stats for select to authenticated using (true);
create policy "fr_read" on public.friendships for select to authenticated using (requester = auth.uid() or addressee = auth.uid());
create policy "fr_insert" on public.friendships for insert to authenticated with check (requester = auth.uid() and status = 'pending');
create policy "fr_accept" on public.friendships for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid());
create policy "fr_delete" on public.friendships for delete to authenticated using (requester = auth.uid() or addressee = auth.uid());

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'username'), ''), 'player' || substr(new.id::text, 1, 6)));
  insert into public.stats (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
