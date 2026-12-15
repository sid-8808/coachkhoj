-- Launch guides for the blog. Edit or unpublish from Supabase Studio.

insert into public.posts (slug, title, excerpt, body_md, status, published_at) values
(
  'how-to-choose-a-sports-coach-for-your-child',
  'How to choose a sports coach for your child',
  'Seven checks that matter more than the academy''s banner: certification, ratio, progression, safety and fit.',
  $md$
Picking a coach is one of the biggest decisions in a young athlete's journey. A good coach builds skill, confidence and a habit of showing up. A poor fit can make a child quit a sport they love.

## 1. Check certification, then check the coaching itself

Federation or recognised certifications (for example NIS, BWF, AIFF/AFC, World Athletics) show a coach has studied the craft. They are a floor, not a ceiling. Ask to watch a session before you sign up.

## 2. Ask about the coach-to-athlete ratio

For beginners, small groups learn faster. Ask how many athletes are on court or field per coach in the batch your child would join.

## 3. Ask how progress is measured

A good coach can tell you what your child should be able to do in three months, and how they will check it.

## 4. Look for safety basics

Warm-ups, cool-downs, hydration breaks, first aid on site, and a clear policy on how adults interact with children. Do not compromise on this.

## 5. Match the goal

A coach who prepares state-level juniors may not be the right fit for a seven-year-old trying a sport for fun, and the reverse is also true.

## 6. Book a trial

Most coaches offer a trial session. Use it. Watch how the coach speaks to athletes who are struggling, not only to the best player in the group.

## 7. Talk to other parents

Ask parents whose children have trained there for a year or more. Their view is worth more than any advertisement.

You can search verified coaches by sport and city on CoachKhoj and send an enquiry for free.
$md$,
  'published', now()
),
(
  'why-every-coach-needs-a-free-coachkhoj-profile',
  'Why every coach needs a free CoachKhoj profile',
  'Parents search online before they call. A complete profile puts your experience in front of them, free.',
  $md$
Most parents now search online before they ever visit a ground or academy. If your coaching is not online, you are invisible to them.

## What you get, free

- A public profile page with your sport, city, experience, certifications and achievements
- A place on the sport and city pages parents find through search
- Enquiries sent straight to you, with no commission
- A chance to be featured as **Coach of the Day**

## You stay in control

Nothing about you is published until you choose to publish it. You can edit or unpublish your profile at any time, and you can ask us to remove any page about you.

## How to stand out

1. Add a clear photo of you coaching.
2. List your certifications and the year you earned them.
3. Add achievements with a link to a public source, such as a federation result.
4. State your fee range honestly. Parents trust coaches who are upfront.
5. Reply to enquiries within a day.

[Create your free profile](/login?next=/dashboard) in under five minutes.
$md$,
  'published', now()
)
on conflict (slug) do nothing;
