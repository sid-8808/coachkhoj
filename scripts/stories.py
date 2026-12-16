"""Builds supabase/seed/coach_stories.sql from the stories below.
Original write-ups in CoachKhoj's own words; facts checked against the listed sources (Dec 2026)."""
from pathlib import Path

STORIES = [
 dict(slug="ramakant-achrekar-the-coin-on-the-stumps", subject="Ramakant Achrekar", sport=1,
  title="Ramakant Achrekar: the coin on the stumps",
  excerpt="A Shivaji Park coach with no fancy facilities shaped Sachin Tendulkar and a generation of Mumbai cricketers.",
  body="""Ramakant Achrekar never played much top-level cricket. His legacy was built on the dusty nets of Shivaji Park in Mumbai, where he ran the Kamath Memorial Cricket Club and coached boys who arrived with little more than a bat.

One of them was an 11-year-old named Sachin Tendulkar. Achrekar would place a one-rupee coin on top of the stumps during net sessions. Any bowler who dismissed the boy kept the coin; if Sachin survived the session, the coin was his. Tendulkar later said those coins were among his most treasured possessions.

Achrekar's method was simple: play matches, lots of them, every day. He would ferry his students between grounds on his scooter so they could bat in more than one game. Out of that relentless routine came not just Tendulkar but Vinod Kambli, Pravin Amre, Ajit Agarkar, Chandrakant Pandit and Ramesh Powar.

He received the Dronacharya Award in 1990 and the Padma Shri in 2010, and died in January 2019. His story is a reminder that a coach doesn't need a stadium, only time, discipline and belief in a child.

**What coaches can take from it:** match time beats theory. Small, honest rewards build hunger.

### Sources
- [ESPNcricinfo – Ramakant Achrekar obituary](https://www.espncricinfo.com/)
- [Wikipedia – Ramakant Achrekar](https://en.wikipedia.org/wiki/Ramakant_Achrekar)
"""),
 dict(slug="pullela-gopichand-mortgaged-his-house", subject="Pullela Gopichand", sport=3,
  title="Pullela Gopichand: the coach who mortgaged his house",
  excerpt="An All England champion bet his own home on building an academy, and changed Indian badminton.",
  body="""After winning the All England title in 2001, Pullela Gopichand could have cashed in on fame. Instead he set out to build what India didn't have: a world-class badminton academy.

Money was the problem. Land in Hyderabad's Gachibowli was allotted, but construction funding fell short. Gopichand mortgaged his family home, raising roughly ₹3 crore to keep the project alive, before a business backer stepped in. The Pullela Gopichand Badminton Academy opened in 2008.

He then became famous for discipline: 4 a.m. starts, strict diets, and personally standing on court for hours every day. The results speak for themselves: Saina Nehwal's Olympic bronze in 2012, P.V. Sindhu's Olympic silver in 2016 and bronze in 2021, plus Kidambi Srikanth and Parupalli Kashyap rising to the world's top tier.

Today he remains India's chief national badminton coach.

**What coaches can take from it:** a coach can build the system, not just the player. Sacrifice by the coach earns the athlete's trust.

### Sources
- [Olympics.com – Pullela Gopichand profile](https://olympics.com/)
- [Business Standard – Gopichand academy story](https://www.business-standard.com/)
"""),
 dict(slug="mahavir-singh-phogat-daughters-into-champions", subject="Mahavir Singh Phogat", sport=14,
  title="Mahavir Singh Phogat: a village akhara for his daughters",
  excerpt="Defying ridicule in rural Haryana, he trained his daughters and nieces into international wrestlers.",
  body="""In Balali village in Haryana's Bhiwani district, around the turn of the millennium, wrestling was a boys' sport. Mahavir Singh Phogat, a former wrestler who had trained under the great Chandgi Ram, decided his daughters would wrestle too.

The village mocked him. Girls cutting their hair short, wrestling boys in the mud pit, running at dawn: it broke every local norm. Phogat kept going, training Geeta, Babita, Ritu and Sangeeta, and later his nieces Vinesh and Priyanka.

Geeta became the first Indian woman wrestler to win Commonwealth Games gold (2010) and to qualify for the Olympics. Babita and Vinesh followed with major medals. Phogat received the Dronacharya Award in 2016, and the family's story reached millions through the film *Dangal*.

**What coaches can take from it:** talent is everywhere; opportunity isn't. Sometimes the coach's biggest job is refusing to accept the limits others set.

### Sources
- [Olympics.com – The Phogat sisters](https://olympics.com/)
- [Wikipedia – Mahavir Singh Phogat](https://en.wikipedia.org/wiki/Mahavir_Singh_Phogat)
"""),
 dict(slug="john-wooden-pyramid-of-success", subject="John Wooden", sport=None,
  title="John Wooden: success is peace of mind",
  excerpt="UCLA's basketball coach waited 16 years for his first title, then won ten in twelve seasons.",
  body="""John Wooden arrived at UCLA in 1948. For his first 16 seasons there, he won no national titles. What he did have was a framework he had finished writing the same year he arrived: the **Pyramid of Success**, a set of building blocks such as industriousness, enthusiasm, self-control and team spirit.

Wooden defined success not as winning, but as the peace of mind that comes from knowing you did your best to become the best you could be. He taught players how to put on socks properly to avoid blisters. Details first.

The titles came eventually, and then they didn't stop: from 1964 to 1975 his teams won 10 NCAA championships in 12 years, including seven in a row, and at one point an 88-game winning streak.

**What coaches can take from it:** define success by effort and growth, and results tend to follow. Patience is part of the method.

### Sources
- [UCLA Newsroom – John Wooden](https://newsroom.ucla.edu/)
- [Fox Business – Wooden's Pyramid of Success](https://www.foxbusiness.com/)
"""),
 dict(slug="herb-brooks-miracle-on-ice", subject="Herb Brooks", sport=None,
  title="Herb Brooks: the Miracle on Ice",
  excerpt="A team of college players beat the mighty Soviet Union at the 1980 Winter Olympics.",
  body="""In 1980 the Soviet Union's ice hockey team was the best in the world, made up of seasoned veterans. The United States team that Herb Brooks assembled was mostly college players, averaging around 22 years old against the Soviets' 27.

Brooks had been the last player cut from the 1960 US team that won gold. Two decades later he built his squad around fitness, chemistry and a hybrid style borrowed from European hockey. He was demanding to the point of being disliked, deliberately making himself the common enemy so his players would unite.

On 22 February 1980 at Lake Placid, the US beat the USSR 4-3. Two days later they beat Finland to win gold. The match became known as the "Miracle on Ice".

**What coaches can take from it:** the best team beats a team of the best. A coach can choose to carry the pressure so the players don't have to.

### Sources
- [Wikipedia – Miracle on Ice](https://en.wikipedia.org/wiki/Miracle_on_Ice)
- [History.com – Miracle on Ice](https://www.history.com/)
"""),
 dict(slug="pat-summitt-never-a-losing-season", subject="Pat Summitt", sport=None,
  title="Pat Summitt: 38 seasons, never a losing one",
  excerpt="Hired at 22, she built Tennessee women's basketball into a dynasty, and every player who stayed graduated.",
  body="""Pat Summitt became head coach of the University of Tennessee women's basketball team in 1974, aged just 22. She washed the team uniforms herself and drove the team van.

Over 38 seasons she won 1,098 games and eight national championships, and never had a losing season. The statistic she was proudest of was different: every player who completed her eligibility under Summitt graduated.

In 2011 she announced she had early-onset Alzheimer's disease. She coached one more season, stepped down in 2012, and spent her remaining years raising awareness through her foundation. She died in 2016.

**What coaches can take from it:** the scoreboard isn't the only measure. Summitt coached people first, and the wins followed.

### Sources
- [NPR – Pat Summitt](https://www.npr.org/)
- [ESPN – Pat Summitt](https://www.espn.com/)
"""),
 dict(slug="sir-alex-ferguson-nearly-sacked", subject="Sir Alex Ferguson", sport=2,
  title="Sir Alex Ferguson: the manager who was nearly sacked",
  excerpt="After a slow start at Manchester United, he went on to win 38 trophies in 26 years.",
  body="""Before Manchester United, Alex Ferguson had already done something remarkable: at Aberdeen he broke the dominance of the Glasgow giants, winning three Scottish titles and the 1983 European Cup Winners' Cup.

He joined United in November 1986. Results were poor for years, and by the late 1980s many fans and pundits expected him to be dismissed. Behind the scenes he was rebuilding the club's youth system and scouting network.

The patience paid off. In 1993 United won their first league title in 26 years. By the time Ferguson retired in 2013, he had won 38 trophies with the club, including 13 league titles and two Champions League crowns, while developing players like Ryan Giggs, David Beckham and Paul Scholes.

**What coaches can take from it:** long-term building often looks like failure at first. Invest in youth and structure, not just the next match.

### Sources
- [UEFA – Sir Alex Ferguson](https://www.uefa.com/)
- [Manchester United – Sir Alex Ferguson](https://www.manutd.com/)
"""),
 dict(slug="ken-carter-locked-the-gym", subject="Ken Carter", sport=None,
  title="Ken Carter: locking the gym on an unbeaten team",
  excerpt="A high-school coach benched his undefeated team until their grades improved.",
  body="""In January 1999, Ken Carter's Richmond High School basketball team in California was 13-0. Then he padlocked the gym.

At the start of the season every player had signed a contract promising to keep a minimum grade average (2.3), attend classes and sit in the front row. Many weren't keeping their word, and that included Carter's own son. So Carter cancelled practices and forfeited games until grades came up.

He faced fierce criticism from parents and the community. He held firm. The players studied in the library instead of the gym, grades improved, and the team returned to the court. Several went on to college. The story became the 2005 film *Coach Carter*.

**What coaches can take from it:** a coach's job extends beyond the game. Rules only mean something if they apply to everyone, including the coach's own family.

### Sources
- [Wikipedia – Ken Carter](https://en.wikipedia.org/wiki/Ken_Carter)
- [Lehigh University – Coach Ken Carter talk](https://www.lehigh.edu/)
"""),
 dict(slug="jim-valvano-dont-ever-give-up", subject="Jim Valvano", sport=None,
  title="Jim Valvano: don't ever give up",
  excerpt="An underdog title in 1983, and a speech a decade later that still raises money for cancer research.",
  body="""In 1983 Jim Valvano's North Carolina State team weren't supposed to win the NCAA basketball championship. They survived a run of close games and then beat a heavily favoured Houston side with a last-second dunk. Valvano's dash across the court looking for someone to hug became one of sport's most famous images.

Ten years later, Valvano was dying of cancer. At the 1993 ESPY Awards he gave a speech urging people to laugh, think and feel something every day, and never give up. He announced the V Foundation for Cancer Research that night.

He died less than two months later, on 28 April 1993. The foundation he started has since funded hundreds of millions of dollars in research.

**What coaches can take from it:** belief is contagious. A coach's influence can outlast any trophy.

### Sources
- [Wikipedia – Jim Valvano](https://en.wikipedia.org/wiki/Jim_Valvano)
- [ESPN – Jimmy V's ESPYs speech](https://www.espn.com/)
"""),
 dict(slug="eddie-jones-brave-blossoms-brighton", subject="Eddie Jones", sport=None,
  title="Eddie Jones: Japan's miracle in Brighton",
  excerpt="Japan hadn't won a Rugby World Cup match in 24 years. Then they beat South Africa.",
  body="""Before 2015, Japan had won only one Rugby World Cup match in their history, back in 1991. South Africa were two-time world champions.

Eddie Jones took over Japan in 2012 and built a punishing programme: multiple training sessions a day, starting before dawn, with a playing style based on speed and fitness to make up for size. He told his players to stop copying other nations and play a game that suited Japanese strengths.

On 19 September 2015 in Brighton, trailing late, Japan turned down a kick at goal that would have earned a draw and went for the win. Karne Hesketh scored in the corner after the clock had passed 80 minutes. Japan won 34-32, one of the biggest upsets in the sport's history.

**What coaches can take from it:** build a style around your athletes' real strengths, and train them to be brave when it matters.

### Sources
- [World Rugby – Japan v South Africa 2015](https://www.world.rugby/)
- [ESPN – The Brighton Miracle](https://www.espn.com/)
"""),
]

def dq(s: str) -> str:
    return "$ck$" + s + "$ck$"

rows = []
for i, s in enumerate(STORIES):
    sport = "null" if s["sport"] is None else str(s["sport"])
    rows.append(
        f"({dq(s['slug'])}, {dq(s['title'])}, {dq(s['excerpt'])}, {dq(s['body'].strip())}, {sport}, "
        f"'published', now() - interval '{i} minutes', 'story', {dq(s['subject'])})")
sql = ("-- 10 motivational coach stories (original write-ups, facts checked Dec 2026)\n"
       "insert into public.posts (slug, title, excerpt, body_md, sport_id, status, published_at, kind, subject_name) values\n"
       + ",\n".join(rows) + "\non conflict (slug) do nothing returning slug;\n")
Path(__file__).resolve().parent.parent.joinpath("supabase/seed/coach_stories.sql").write_text(sql)
print(len(sql))
