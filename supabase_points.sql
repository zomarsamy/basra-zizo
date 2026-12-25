-- نقاط اللاعبين + الأفاتار + لوحة الترتيب (شغّله مرة واحدة في Supabase > SQL Editor)
alter table public.stats add column if not exists points int not null default 0;
alter table public.profiles add column if not exists avatar text not null default '';
alter table public.profiles add column if not exists hide_board boolean not null default false;

create or replace function public.top_players(lim int default 30)
returns table (username text, avatar text, points int, wins int, games int)
language sql security definer set search_path = public as $$
  select p.username, p.avatar, s.points, s.wins, s.games
  from public.stats s join public.profiles p on p.id = s.user_id
  where not p.hide_board
  order by s.points desc, s.wins desc, p.username asc
  limit least(greatest(lim, 1), 50)
$$;
revoke all on function public.top_players(int) from public;
grant execute on function public.top_players(int) to authenticated;
