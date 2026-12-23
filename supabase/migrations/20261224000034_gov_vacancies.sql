-- Government coaching vacancies: curated links to official notifications, hidden after their closing date.
create table public.gov_vacancies (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (length(title) between 4 and 160),
  body        text not null check (length(body) between 2 and 160),   -- recruiting authority
  location    text check (length(location) <= 120),
  sports      text check (length(sports) <= 300),
  posts       integer check (posts is null or posts between 1 and 10000),
  pay         text check (length(pay) <= 120),
  opens_on    date,
  closes_on   date not null,
  apply_url   text not null check (apply_url ~* '^https?://'),
  source_url  text check (source_url is null or source_url ~* '^https?://'),
  note        text check (length(note) <= 300),
  created_at  timestamptz not null default now()
);
alter table public.gov_vacancies enable row level security;
create policy "open vacancies are public" on public.gov_vacancies for select to anon, authenticated
  using (closes_on >= (now() at time zone 'Asia/Kolkata')::date);
create policy "staff manage vacancies" on public.gov_vacancies for all to authenticated
  using ((select public.has_module('jobs'))) with check ((select public.has_module('jobs')));

insert into public.gov_vacancies (title, body, location, sports, posts, pay, opens_on, closes_on, apply_url, source_url, note) values
 ('Sports Coach (engagement basis), Advt 18/2026', 'Himachal Pradesh Rajya Chayan Aayog (HPRCA), Hamirpur', 'Himachal Pradesh',
  'Taekwondo, Judo, Table Tennis, Chess, Handball', 5, '₹25,000 a month, 10 months a year', '2026-12-21', '2027-01-15',
  'https://hprca.hp.gov.in', 'https://quicksarkari.com/hprca-sports-coach-recruitment-2026/', 'Age 18–45. Complete OTR registration first.'),
 ('Junior Coach (Job Trainee), Advt 19/2026', 'Himachal Pradesh Rajya Chayan Aayog (HPRCA), Hamirpur', 'Himachal Pradesh',
  'Gym fitness, Swimming, Wrestling, Table Tennis and more', 14, '₹23,000 a month (job trainee)', '2026-12-22', '2027-01-18',
  'https://hprca.hp.gov.in', 'https://www.freejobalert.com/articles/hprca-recruitment-2026-junior-coach-job-trainee-3091765', 'Graduate with a coaching diploma in the sport.'),
 ('Sports Coach', 'Central University of Rajasthan (CURAJ)', 'Ajmer, Rajasthan',
  null, 9, null, '2026-10-21', '2026-12-31',
  'https://www.curaj.ac.in', 'https://www.freejobalert.com/articles/curaj-sports-coach-recruitment-2026-apply-online-for-8-posts-3075255', 'Apply online by 31 Dec; hard copy must reach the university by 5 Jan 2027.'),
 ('Head Coach – Swimming', 'Directorate of Youth Affairs & Sports (DYAS)', null,
  'Swimming', 1, null, '2026-12-28', '2027-01-15',
  'https://www.freejobalert.com/articles/dyas-head-coach-swimming-recruitment-2026-3093673', 'https://www.freejobalert.com/articles/dyas-head-coach-swimming-recruitment-2026-3093673', 'Offline applications during office hours. Check the notification for the state and address.');
