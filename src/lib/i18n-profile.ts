// Hindi and Marathi for the coach profile form. Keys are the English text shown by default.
export type Lang = "en" | "hi" | "mr";
export const LANGS: [Lang, string][] = [
  ["en", "English"],
  ["hi", "हिंदी"],
  ["mr", "मराठी"],
];

const D: Record<string, [string, string]> = {
  // [Hindi, Marathi]
  "Profile sections": ["प्रोफ़ाइल के भाग", "प्रोफाइलचे भाग"],
  Basics: ["बुनियादी जानकारी", "मूलभूत माहिती"],
  "Where & how": ["कहाँ और कैसे", "कुठे आणि कसे"],
  Record: ["रिकॉर्ड", "कामगिरी"],
  "Links & contact": ["लिंक और संपर्क", "लिंक आणि संपर्क"],
  "Where and how you coach": ["आप कहाँ और कैसे कोचिंग देते हैं", "तुम्ही कुठे आणि कसे प्रशिक्षण देता"],
  "Links and contact": ["लिंक और संपर्क", "लिंक आणि संपर्क"],
  "Profile photo": ["प्रोफ़ाइल फ़ोटो", "प्रोफाइल फोटो"],
  "Full name *": ["पूरा नाम *", "पूर्ण नाव *"],
  "Main sport *": ["मुख्य खेल *", "मुख्य खेळ *"],
  "Choose…": ["चुनें…", "निवडा…"],
  "Olympic sports": ["ओलंपिक खेल", "ऑलिंपिक खेळ"],
  Esports: ["ई-स्पोर्ट्स", "ई-स्पोर्ट्स"],
  Headline: ["एक पंक्ति में परिचय", "एका ओळीत ओळख"],
  "One line parents will see first, e.g. “BWF Level 2 coach training juniors for state events”.": [
    "माता-पिता सबसे पहले यही पढ़ेंगे, जैसे “BWF लेवल 2 कोच, जूनियर खिलाड़ियों को राज्य स्तर के लिए तैयार करता हूँ”।",
    "पालक सर्वात आधी हेच वाचतील, उदा. “BWF लेव्हल 2 प्रशिक्षक, ज्युनियर खेळाडूंना राज्यस्तरीय स्पर्धांसाठी तयार करतो”.",
  ],
  "About you": ["आपके बारे में", "तुमच्याबद्दल"],
  City: ["शहर", "शहर"],
  "Area / ground": ["इलाका / मैदान", "परिसर / मैदान"],
  "e.g. Andheri West": ["जैसे अंधेरी पश्चिम", "उदा. अंधेरी पश्चिम"],
  "Years coaching": ["कोचिंग के वर्ष", "प्रशिक्षणाची वर्षे"],
  Languages: ["भाषाएँ", "भाषा"],
  "Comma separated": ["अल्पविराम से अलग करें", "स्वल्पविरामाने वेगळ्या करा"],
  Formats: ["कोचिंग का तरीका", "प्रशिक्षणाचा प्रकार"],
  "Who you coach": ["आप किसे सिखाते हैं", "तुम्ही कोणाला शिकवता"],
  "Fee from (₹)": ["फ़ीस कम से कम (₹)", "फी किमान (₹)"],
  "Fee up to (₹)": ["फ़ीस ज़्यादा से ज़्यादा (₹)", "फी कमाल (₹)"],
  Per: ["प्रति", "प्रति"],
  Month: ["महीना", "महिना"],
  Session: ["सत्र", "सत्र"],
  Hour: ["घंटा", "तास"],
  "Academies and clubs where you coach": ["अकादमी और क्लब जहाँ आप कोचिंग देते हैं", "तुम्ही जिथे प्रशिक्षण देता त्या अकादमी आणि क्लब"],
  "One per line: academy | city | area | your role | website (optional). List every place you coach.": [
    "हर पंक्ति में एक: अकादमी | शहर | इलाका | आपकी भूमिका | वेबसाइट (वैकल्पिक)। हर जगह लिखें जहाँ आप कोचिंग देते हैं।",
    "प्रत्येक ओळीत एक: अकादमी | शहर | परिसर | तुमची भूमिका | वेबसाइट (ऐच्छिक). तुम्ही जिथे जिथे प्रशिक्षण देता ती सर्व ठिकाणे लिहा.",
  ],
  "Playing career": ["खिलाड़ी के रूप में करियर", "खेळाडू म्हणून कारकीर्द"],
  "One or two lines, e.g. 'Played Ranji Trophy for Maharashtra'": ["एक-दो पंक्तियाँ, जैसे 'महाराष्ट्र के लिए रणजी ट्रॉफी खेली'", "एक-दोन ओळी, उदा. 'महाराष्ट्रासाठी रणजी ट्रॉफी खेळलो'"],
  Achievements: ["उपलब्धियाँ", "यश"],
  "One per line: year | achievement | public link (optional)": ["हर पंक्ति में एक: वर्ष | उपलब्धि | सार्वजनिक लिंक (वैकल्पिक)", "प्रत्येक ओळीत एक: वर्ष | यश | सार्वजनिक लिंक (ऐच्छिक)"],
  Certifications: ["प्रमाणपत्र", "प्रमाणपत्रे"],
  "One per line: certificate | issuer | year": ["हर पंक्ति में एक: प्रमाणपत्र | जारी करने वाला | वर्ष", "प्रत्येक ओळीत एक: प्रमाणपत्र | देणारी संस्था | वर्ष"],
  Website: ["वेबसाइट", "वेबसाइट"],
  Email: ["ईमेल", "ईमेल"],
  "We send enquiry alerts here.": ["पूछताछ की सूचना यहाँ भेजेंगे।", "चौकशीची सूचना इथे पाठवू."],
  "Share my email": ["मेरा ईमेल दिखाएँ", "माझा ईमेल दाखवा"],
  Phone: ["फ़ोन", "फोन"],
  "Share my phone": ["मेरा फ़ोन नंबर दिखाएँ", "माझा फोन नंबर दाखवा"],
  "Sharing your contact details is your choice": ["संपर्क जानकारी दिखाना आपकी मर्ज़ी है", "संपर्क माहिती दाखवायची की नाही हे तुम्ही ठरवा"],
  "Your email and phone are private by default. Parents can always reach you through the enquiry form without seeing them. Choose for each one whether to share it. You can change or withdraw this at any time, and we record each choice with the date.": [
    "आपका ईमेल और फ़ोन शुरू में निजी रहते हैं। माता-पिता इन्हें देखे बिना पूछताछ फ़ॉर्म से आप तक पहुँच सकते हैं। हर एक के लिए चुनें कि दिखाना है या नहीं। आप इसे कभी भी बदल या वापस ले सकते हैं, और हम हर पसंद को तारीख के साथ दर्ज करते हैं।",
    "तुमचा ईमेल आणि फोन सुरुवातीला खाजगी असतात. पालक ते न पाहता चौकशी फॉर्मद्वारे तुमच्यापर्यंत पोहोचू शकतात. प्रत्येकासाठी दाखवायचे की नाही ते निवडा. तुम्ही हे कधीही बदलू किंवा मागे घेऊ शकता, आणि आम्ही प्रत्येक निवड तारखेसह नोंदवतो.",
  ],
  "Live preview: how parents see you in search": ["लाइव प्रीव्यू: सर्च में माता-पिता आपको ऐसे देखेंगे", "थेट पूर्वावलोकन: शोधात पालक तुम्हाला असे पाहतील"],
  "Profile strength": ["प्रोफ़ाइल कितनी पूरी है", "प्रोफाइल किती पूर्ण आहे"],
  "Feature me as Coach of the Day": ["मुझे 'आज के कोच' में दिखाएँ", "मला 'आजचा प्रशिक्षक' मध्ये दाखवा"],
  "I am 18 or older.": ["मेरी उम्र 18 वर्ष या उससे अधिक है।", "माझे वय 18 वर्षे किंवा जास्त आहे."],
  "These details are accurate and I agree to publish them on CoachKhoj.": ["यह जानकारी सही है और मैं इसे CoachKhoj पर प्रकाशित करने के लिए सहमत हूँ।", "ही माहिती अचूक आहे आणि ती CoachKhoj वर प्रसिद्ध करण्यास मी सहमत आहे."],
  Save: ["सेव करें", "सेव्ह करा"],
  "Saving…": ["सेव हो रहा है…", "सेव्ह होत आहे…"],
  "Publish my profile": ["मेरी प्रोफ़ाइल प्रकाशित करें", "माझे प्रोफाइल प्रसिद्ध करा"],
  "Unpublish (hide from public)": ["अप्रकाशित करें (सबसे छिपाएँ)", "अप्रकाशित करा (सर्वांपासून लपवा)"],
  "Private 1-on-1": ["निजी, अकेले", "खाजगी, एकट्याला"],
  "Group batches": ["ग्रुप बैच", "गट बॅच"],
  Online: ["ऑनलाइन", "ऑनलाइन"],
  Camps: ["कैंप", "शिबिरे"],
  "Kids (5–12)": ["बच्चे (5–12)", "मुले (5–12)"],
  "Teens (13–17)": ["किशोर (13–17)", "किशोर (13–17)"],
  Adults: ["वयस्क", "प्रौढ"],
  "Competitive athletes": ["प्रतियोगी खिलाड़ी", "स्पर्धक खेळाडू"],
  "Form language": ["फ़ॉर्म की भाषा", "फॉर्मची भाषा"],
};

export function translator(lang: Lang) {
  if (lang === "en") return (s: string) => s;
  const i = lang === "hi" ? 0 : 1;
  return (s: string) => D[s]?.[i] ?? s;
}

/** Remembers the chosen form language for next time. */
export function saveLang(l: Lang) {
  document.cookie = `ck_lang=${l}; path=/; max-age=31536000; samesite=lax`;
}
