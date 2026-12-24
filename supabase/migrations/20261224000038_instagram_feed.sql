-- Latest @coachkhoj Instagram posts for the homepage, fetched inside the database.
-- The access token never leaves the database: no API route or browser can read it.
create extension if not exists pg_net with schema extensions;

create table if not exists public.instagram_feed (
  id smallint primary key default 1 check (id = 1),
  access_token text,
  token_set_at timestamptz,
  token_refreshed_at timestamptz,
  posts jsonb not null default '[]'::jsonb,
  fetched_at timestamptz,
  last_error text,
  pending_media bigint,
  pending_refresh bigint
);
alter table public.instagram_feed enable row level security;   -- no policies: not readable through the API
revoke all on public.instagram_feed from anon, authenticated;
insert into public.instagram_feed (id) values (1) on conflict do nothing;

-- Public: the posts only.
create or replace function public.instagram_posts() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(posts, '[]'::jsonb) from public.instagram_feed where id = 1;
$$;
revoke execute on function public.instagram_posts() from public;
grant execute on function public.instagram_posts() to anon, authenticated;

-- Start a request (runs asynchronously through pg_net).
create or replace function public.instagram_request(p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
declare tok text; rid bigint;
begin
  select access_token into tok from public.instagram_feed where id = 1;
  if tok is null then return; end if;
  if p_kind = 'media' then
    rid := net.http_get('https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=5&access_token=' || tok, timeout_milliseconds := 15000);
    update public.instagram_feed set pending_media = rid where id = 1;
  elsif p_kind = 'refresh' then
    rid := net.http_get('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' || tok, timeout_milliseconds := 15000);
    update public.instagram_feed set pending_refresh = rid where id = 1;
  end if;
end $$;
revoke execute on function public.instagram_request(text) from public, anon, authenticated;

-- Pick up finished responses: save posts (safe fields only) or the refreshed token.
create or replace function public.instagram_collect() returns void
language plpgsql security definer set search_path = '' as $$
declare f public.instagram_feed; r record; body jsonb;
begin
  select * into f from public.instagram_feed where id = 1;
  if f.pending_media is not null then
    select status_code, content into r from net._http_response where id = f.pending_media;
    if found then
      begin body := r.content::jsonb; exception when others then body := null; end;
      if r.status_code = 200 and body ? 'data' then
        update public.instagram_feed set
          posts = coalesce((
            select jsonb_agg(jsonb_build_object(
                     'id', p->>'id',
                     'caption', left(coalesce(p->>'caption', ''), 300),
                     'type', p->>'media_type',
                     'image', case when p->>'media_type' = 'VIDEO' then p->>'thumbnail_url' else p->>'media_url' end,
                     'url', p->>'permalink',
                     'at', p->>'timestamp') order by p->>'timestamp' desc)
              from jsonb_array_elements(body->'data') p
             where (p->>'permalink') like 'https://www.instagram.com/%'), '[]'::jsonb),
          fetched_at = now(), last_error = null, pending_media = null
        where id = 1;
      else
        update public.instagram_feed set last_error = 'media ' || coalesce(r.status_code::text, '?') || ': ' || left(coalesce(body #>> '{error,message}', r.content, ''), 200), pending_media = null where id = 1;
      end if;
    end if;
  end if;
  if f.pending_refresh is not null then
    select status_code, content into r from net._http_response where id = f.pending_refresh;
    if found then
      begin body := r.content::jsonb; exception when others then body := null; end;
      if r.status_code = 200 and body ? 'access_token' then
        update public.instagram_feed set access_token = body->>'access_token', token_refreshed_at = now(), pending_refresh = null where id = 1;
      else
        update public.instagram_feed set last_error = 'refresh ' || coalesce(r.status_code::text, '?') || ': ' || left(coalesce(body #>> '{error,message}', ''), 200), pending_refresh = null where id = 1;
      end if;
    end if;
  end if;
end $$;
revoke execute on function public.instagram_collect() from public, anon, authenticated;

-- Admin: paste the token (stored, never shown again) and see the status.
create or replace function public.instagram_set_token(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_module('content') then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_token is null or length(btrim(p_token)) < 40 or btrim(p_token) ~ '\s' then raise exception 'That does not look like an access token'; end if;
  update public.instagram_feed set access_token = btrim(p_token), token_set_at = now(), token_refreshed_at = now(), last_error = null where id = 1;
  perform public.instagram_request('media');
end $$;
revoke execute on function public.instagram_set_token(text) from public, anon;
grant execute on function public.instagram_set_token(text) to authenticated;

create or replace function public.instagram_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare f public.instagram_feed;
begin
  if not public.has_module('content') then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into f from public.instagram_feed where id = 1;
  return jsonb_build_object('connected', f.access_token is not null, 'token_set_at', f.token_set_at, 'token_refreshed_at', f.token_refreshed_at,
    'fetched_at', f.fetched_at, 'posts', jsonb_array_length(f.posts), 'last_error', f.last_error);
end $$;
revoke execute on function public.instagram_status() from public, anon;
grant execute on function public.instagram_status() to authenticated;

create or replace function public.instagram_disconnect() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_module('content') then raise exception 'not allowed' using errcode = '42501'; end if;
  update public.instagram_feed set access_token = null, posts = '[]'::jsonb, fetched_at = null, last_error = null where id = 1;
end $$;
revoke execute on function public.instagram_disconnect() from public, anon;
grant execute on function public.instagram_disconnect() to authenticated;

-- Hourly fetch (posts' image links expire, so keep them fresh), collect every ten minutes; refresh the token weekly.
select cron.schedule('instagram-fetch', '7 * * * *', $$select public.instagram_request('media')$$);
select cron.schedule('instagram-collect', '*/10 * * * *', $$select public.instagram_collect()$$);
select cron.schedule('instagram-refresh-token', '17 3 * * 0', $$select public.instagram_request('refresh')$$);
