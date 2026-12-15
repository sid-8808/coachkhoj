-- Break ties between consent records written in the same instant: the later row wins.
create or replace view public.my_consents
with (security_invoker = true) as
  select distinct on (purpose) purpose, granted, notice_version, created_at
    from public.consent_log
   where user_id = auth.uid()
   order by purpose, created_at desc, id desc;
