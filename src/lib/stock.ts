// Free Unsplash photos (Unsplash License: free to use, no permission needed; credit given anyway).
// Equipment/venue/anonymous action shots only: no famous athletes, no photos of the real coaches we write about.
export type StockPhoto = { id: string; handle: string; alt: string };

const P = (id: string, handle: string, alt: string): StockPhoto => ({ id, handle, alt });

export const SPORT_PHOTOS: Record<string, StockPhoto> = {
  cricket: P("photo-1759733841123-b8e1d75ee45c", "sudhakarchandra", "Cricket stumps on a grassy field"),
  football: P("photo-1522778119026-d647f0596c20", "viennachanges", "Football pitch"),
  hockey: P("photo-1734159319354-b9ead78dd441", "lpanaino", "Players in a field hockey game"),
  "ice-hockey": P("photo-1768309793461-39ed3736e937", "nikita_pishchugin", "Ice hockey on an outdoor rink"),
  badminton: P("photo-1626721105368-a69248e93b32", "stero", "Shuttlecock resting on a badminton net"),
  tennis: P("photo-1547934045-2942d193cb49", "aleksandarkyng", "Tennis court from above"),
  squash: P("photo-1740813402046-08ec3e0ce5d2", "captainthanda", "Empty squash court with glass back wall"),
  "table-tennis": P("photo-1646978567314-32cfd5a8854e", "inkiipow", "Table tennis paddles and ball on a blue table"),
  basketball: P("photo-1546519638-68e109498ffc", "markusspiske", "Basketball under the hoop"),
  volleyball: P("photo-1666901356149-93f2eb3ba5a2", "oskaycaglar", "Volleyball on an indoor court"),
  rugby: P("photo-1676972523246-2ff4125551fb", "arcallle", "Rugby ball on the grass"),
  baseball: P("photo-1582650448629-3c854f356544", "rocinante_11", "Baseball on green grass"),
  softball: P("photo-1503766587563-7cf366650cd9", "2mduffel", "Diamond field with chalk lines"),
  golf: P("photo-1632946269126-0f8edbe8b068", "mk__s", "Golf ball on a green"),
  boxing: P("photo-1779369958758-97376feb5aaa", "smithsonian", "Red boxing gloves"),
  wrestling: P("photo-1771909720903-c4567a890a6f", "artosuraj", "Empty indoor arena with wrestling mat"),
  judo: P("photo-1782849159378-a068078370bf", "kosti_2", "Judo athletes grappling on a mat"),
  karate: P("photo-1656653121475-e33829581294", "nguyenhung190402", "Martial artist tightening a black belt"),
  taekwondo: P("photo-1767971162450-9477017b2cb1", "fightersgermany", "Two fighters in a martial arts match"),
  archery: P("photo-1776847651583-1d804b5cc339", "gabigi", "Archery targets with arrows in the bullseye"),
  athletics: P("photo-1474546652694-a33dd8161d66", "austris_a", "Running track lanes"),
  javelin: P("photo-1780642207268-44f94bccf510", "andr1_aeschli", "Athlete throwing a javelin at sunset"),
  swimming: P("photo-1730244548329-4ae2f4fcaa7c", "msmenzyk", "Indoor swimming pool lanes"),
  rowing: P("photo-1762717563605-a8c0f11a296c", "croccol", "Rowing team on the water at sunset"),
  sailing: P("photo-1501771924607-209f42a6e7e4", "karlacar", "Sailboats racing on the water"),
  cycling: P("photo-1534787238916-9ba6764efd4f", "xokvictor", "Cyclist on a winding road"),
  weightlifting: P("photo-1620188526357-ff08e03da266", "eduardocanophotoco", "Barbell on a gym floor"),
  gymnastics: P("photo-1505619730259-b1288d154955", "overide", "Gymnast mid-jump"),
  fencing: P("photo-1505619656705-59ebc350b547", "overide", "Two fencers in a bout"),
  skating: P("photo-1578057183197-423269e14014", "havasuartist", "Roller skates"),
  climbing: P("photo-1759928222798-63e73f690563", "ryunosuke_kikuno", "Climber on a colourful bouldering wall"),
  "horse-riding": P("photo-1553284965-83fd3e82fa5a", "helenalopesph", "White horse running"),
  handball: P("photo-1553627220-92f0446b6a5f", "mbobetic", "Handball goal"),
};

export const HERO_PHOTO = P("photo-1508802244473-e256cb053485", "heyquilia", "Young football team listening to their coach");

// Per-story overrides so stories in the same sport don't repeat a photo.
const STORY_PHOTOS: Record<string, StockPhoto> = {
  "john-wooden-pyramid-of-success": P("photo-1587960184060-aa880aabdd04", "firedorange717", "Basketball court markings from above"),
  "pat-summitt-never-a-losing-season": P("photo-1504450758481-7338eba7524a", "jcgellidon", "Packed basketball arena"),
  "ken-carter-locked-the-gym": P("photo-1577416412292-747c6607f055", "lgnwvr", "Empty gym with a single basketball hoop"),
  "herb-brooks-miracle-on-ice": SPORT_PHOTOS["ice-hockey"],
};

export function storyPhoto(slug: string, sport?: string | null): StockPhoto | null {
  return STORY_PHOTOS[slug] ?? sportPhoto(sport);
}

export function sportPhoto(slug?: string | null): StockPhoto | null {
  return (slug && SPORT_PHOTOS[slug]) || null;
}

export function photoUrl(p: StockPhoto, w = 1200) {
  return `https://images.unsplash.com/${p.id}?auto=format&fit=crop&w=${w}&q=70`;
}

export function photoCredit(p: StockPhoto) {
  return { name: `@${p.handle}`, url: `https://unsplash.com/@${p.handle}?utm_source=coachkhoj&utm_medium=referral` };
}
