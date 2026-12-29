-- Support Meta "Unified login" system-user tokens (EAA...) alongside Instagram-login tokens (IG...).
-- EAA tokens use graph.facebook.com with the Instagram account id; they never expire, so no refresh.

alter table public.instagram_feed
  add column if not exists ig_user_id text,
  add column if not exists pending_lookup bigint;

create or replace function public.instagram_request(p_kind text)
returns void language plpgsql security definer set search_path to '' as $function$
declare tok text; igid text; rid bigint; fb boolean;
begin
  select access_token, ig_user_id into tok, igid from public.instagram_feed where id = 1;
  if tok is null then return; end if;
  fb := left(tok, 3) = 'EAA';
  if p_kind = 'media' then
    if fb and igid is null then
      rid := net.http_get('https://graph.facebook.com/v21.0/me/assigned_instagram_accounts?fields=id,username&access_token=' || tok, timeout_milliseconds := 15000);
      update public.instagram_feed set pending_lookup = rid where id = 1;
    elsif fb then
      rid := net.http_get('https://graph.facebook.com/v21.0/' || igid || '/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=5&access_token=' || tok, timeout_milliseconds := 15000);
      update public.instagram_feed set pending_media = rid where id = 1;
    else
      rid := net.http_get('https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=5&access_token=' || tok, timeout_milliseconds := 15000);
      update public.instagram_feed set pending_media = rid where id = 1;
    end if;
  elsif p_kind = 'refresh' and not fb then
    rid := net.http_get('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' || tok, timeout_milliseconds := 15000);
    update public.instagram_feed set pending_refresh = rid where id = 1;
  end if;
end $function$;

create or replace function public.instagram_collect()
returns void language plpgsql security definer set search_path to '' as $function$
declare f public.instagram_feed; r record; body jsonb; acct jsonb;
begin
  select * into f from public.instagram_feed where id = 1;
  if f.pending_lookup is not null then
    select status_code, content into r from net._http_response where id = f.pending_lookup;
    if found then
      begin body := r.content::jsonb; exception when others then body := null; end;
      select a into acct from jsonb_array_elements(coalesce(body->'data', '[]'::jsonb)) a
       order by (a->>'username' = 'coachkhoj') desc limit 1;
      if r.status_code = 200 and acct is not null then
        update public.instagram_feed set ig_user_id = acct->>'id', pending_lookup = null where id = 1;
        perform public.instagram_request('media');
      else
        update public.instagram_feed set last_error = 'lookup ' || coalesce(r.status_code::text, '?') || ': ' || left(coalesce(body #>> '{error,message}', 'no Instagram account assigned to this token'), 200), pending_lookup = null where id = 1;
      end if;
    end if;
    select * into f from public.instagram_feed where id = 1;
  end if;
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
end $function$;

create or replace function public.instagram_set_token(p_token text)
returns void language plpgsql security definer set search_path to '' as $function$
begin
  if not public.has_module('content') then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_token is null or length(btrim(p_token)) < 40 or btrim(p_token) ~ '\s' then raise exception 'That does not look like an access token'; end if;
  update public.instagram_feed set access_token = btrim(p_token), ig_user_id = null, pending_lookup = null,
    token_set_at = now(), token_refreshed_at = now(), last_error = null where id = 1;
  perform public.instagram_request('media');
end $function$;

-- Re-run the fetch for the token already saved.
update public.instagram_feed set last_error = null, pending_media = null where id = 1;
select public.instagram_request('media');
