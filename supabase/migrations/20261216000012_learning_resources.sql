-- Learn hub: curated free online courses for coaches. Rule: free to take AND free certificate.
create table public.learning_resources (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  provider      text not null,
  topic         text not null check (topic in ('general', 'safety', 'sport')),
  sport_id      smallint references public.sports (id),
  languages     text[] not null default array['English'],
  duration      text,
  description   text not null,
  certificate   text not null default 'Free certificate on completion',
  audience_note text,
  url           text not null,
  last_checked  date not null default current_date,
  sort_order    smallint not null default 100,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
alter table public.learning_resources enable row level security;
create policy "learning resources are public" on public.learning_resources
  for select to anon, authenticated using (active);
create trigger learning_resources_updated_at before update on public.learning_resources
  for each row execute function public.set_updated_at();

insert into public.learning_resources (title, provider, topic, sport_id, languages, duration, description, certificate, audience_note, url, sort_order) values
('How to Coach Kids', 'U.S. Olympic & Paralympic Committee, Nike and Aspen Institute Project Play', 'general', null, array['English','Spanish'], '30 minutes',
 'The basics of coaching children aged 6 to 12: planning safe, fun practices that keep kids coming back.', 'Downloadable certificate of completion', null,
 'https://www.howtocoachkids.org', 10),
('HEADS UP to Youth Sports: Online Concussion Training', 'U.S. Centers for Disease Control and Prevention (CDC)', 'safety', null, array['English'], 'About 30 minutes',
 'How to spot a possible concussion, what to do next, and when an athlete can safely return to play.', 'Printable certificate (via CDC TRAIN account)', null,
 'https://www.cdc.gov/heads-up/training/youth-sports.html', 20),
('FIFA Guardians Safeguarding Essentials', 'FIFA and The Open University', 'safety', null, array['English','French','Spanish'], 'Self-paced',
 'Why safeguarding children is everyone''s responsibility and how to act on a concern. Open to coaches from any sport.', 'FIFA certificate of completion and digital badge', null,
 'https://www.open.edu/openlearncreate/course/view.php?id=11774', 30),
('Safeguarding Essentials', 'World Athletics', 'safety', null, array['English','French','Spanish','Portuguese','Chinese','Arabic','Russian'], '90 minutes',
 'A basic awareness course on safeguarding in sport: what it is, why it matters and how to respond to concerns.', 'Free certificate on completion', null,
 'https://worldathletics.org/athletics-better-world/safeguarding', 40),
('ADEL for Coaches of High Performance', 'World Anti-Doping Agency (WADA)', 'safety', null, array['English'], 'Self-paced',
 'Anti-doping rules and a coach''s responsibilities, so your athletes never fail a test by accident.', 'Certificate after passing the final test', null,
 'https://adel.wada-ama.org/learn/courses/39/adel-for-coaches-of-high-performance-english', 50),
('Talented Athletes Competing at Major Events (TAME), Hindi', 'World Anti-Doping Agency (WADA), via NADA India', 'safety', null, array['Hindi'], 'Self-paced',
 'Anti-doping basics in Hindi, written for athletes. Take it yourself and share it with your athletes before competitions.', 'Certificate after passing the final test', 'Written for athletes',
 'https://adel.wada-ama.org/learn/courses/1343/pramukha-spardhaom-mem-pratispardha-karane-vale-pratibhasali-ethalita-tame-hindi', 55),
('Concussion Management for the General Public', 'World Rugby Passport', 'safety', null, array['English','French','Spanish'], 'Under 1 hour',
 'Recognise and remove: how to identify a suspected concussion in any contact sport.', 'Certificate of completion emailed', null,
 'https://passport.world.rugby/', 60),
('ICC Coaching Foundation Certificate', 'International Cricket Council (ICC)', 'sport', 1, array['English','Tamil','Sinhala','Arabic','French','German','Indonesian','Portuguese','Spanish'], 'Six short modules',
 'The first step on the ICC coaching pathway: the game, safety and inclusion, and how to support beginner players.', 'Certificate of completion after all six modules', null,
 'https://www.icc-cricket.com/about/development/training-and-education', 70),
('Shuttle Time Online Component', 'Badminton World Federation (BWF)', 'sport', 3, array['English','French','Spanish'], 'Self-paced',
 'How to teach badminton to groups of children: managing groups, simplified rules and running a competition.', 'Downloadable certificate', 'Written for school teachers and community coaches',
 'https://shuttletime.bwfbadminton.com/', 80),
('Rugby Ready', 'World Rugby Passport', 'sport', 35, array['English','French','Spanish'], 'Self-paced',
 'Good practice for safe rugby: preparing players, the environment and the techniques of contact.', 'Certificate of completion emailed', null,
 'https://passport.world.rugby/', 90),
('Start Hockey', 'International Hockey Federation (FIH) Academy', 'sport', 11, array['English'], 'Self-paced',
 'An overview of the game of hockey and the roles around it, ending with a self-test quiz.', 'Downloadable certificate after the quiz', null,
 'https://academy.fih.hockey/course/hockey', 100);
