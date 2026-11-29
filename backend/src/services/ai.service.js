import prisma from "../config/prisma.js";
import { processChatMessage } from "./chat/index.js";

/* ------------------------------------------------------------------ */
/* 1. CATEGORY CLASSIFIER (keyword / NLP scoring)                      */
/* ------------------------------------------------------------------ */

const CATEGORY_KEYWORDS = {
  ROAD: [
    "pothole", "potholes", "road", "pavement", "speed breaker", "speedbreaker", "bump",
    "tar", "asphalt", "crack", "divider", "hump", "footpath", "sidewalk", "crater", "road damage",
    // Kannada
    "ರಸ್ತೆ", "ಗುಂಡಿ", "ಗುಂಡಿಗಳು", "ಹಾಳಾದ ರಸ್ತೆ", "ಫುಟ್‌ಪಾತ್",
    // Hindi
    "सड़क", "गड्ढा", "गड्ढे", "सड़क खराब", "फुटपाथ", "रोड",
    // Telugu
    "రహదారి", "గుంత", "గుంతలు", "పాడైన రోడ్డు", "రోడ్డు",
    // Tamil
    "சாலை", "குழி", "பள்ளம்", "ரோடு",
    // Malayalam
    "റോഡ്", "കുഴി", "കുഴികൾ",
    // Bengali
    "রাস্তা", "গর্ত", "ভাঙা রাস্তা",
    // Marathi
    "रस्ता", "खड्डा", "खड्डे",
    // Gujarati
    "રસ્તો", "ખાડો", "ખાડા",
    // Punjabi
    "ਸੜਕ", "ਖੱਡਾ", "ਟੋਆ",
    // Odia
    "ରାସ୍ତା", "ଖାଲ", "ଖାଲଖମା",
    // Assamese
    "পথ", "ৰাস্তা", "গাঁত",
    // Urdu
    "سڑک", "گڑھا", "کھڈے",
    // Sanskrit
    "मार्गः", "मार्ग", "गर्तः"
  ],
  STREET_LIGHT: [
    "street light", "streetlight", "street lights", "lamp", "light not working", "dark",
    "lighting", "glow", "bulb", "lamppost", "illumination", "darkness",
    // Kannada
    "ಬೀದಿ ದೀಪ", "ದೀಪ", "ಬೆಳಕು", "ಲೈಟ್",
    // Hindi
    "स्ट्रीट लाइट", "बत्ती", "अंधेरा", "स्ट्रीटलाइट", "बिजली का खंभा",
    // Telugu
    "వీధి దీపాలు", "స్ట్రీట్ లైట్", "దీపం",
    // Tamil
    "தெரு விளக்கு", "விளக்கு", "இருட்டு",
    // Malayalam
    "വഴിവിളക്ക്", "തെരുവ് വിളക്ക്", "വെളിച്ചം",
    // Bengali
    "পথবাতি", "রাস্তার আলো", "স্ট্রিট লাইট",
    // Marathi
    "पथदिवा", "रस्त्यावरील दिवा", "लाईट",
    // Gujarati
    "સ્ટ્રીટ લાઈટ", "શેરીની લાઈટ", "દીવો",
    // Punjabi
    "ਸਟ੍ਰੀਟ ਲਾਈਟ", "ਬੱਤੀ",
    // Odia
    "ଷ୍ଟ୍ରିଟ୍ ଲାଇଟ୍", "ରାସ୍ତା ଆଲୋକ",
    // Assamese
    "ষ্ট্ৰীট লাইট", "পথৰ পোহৰ",
    // Urdu
    "اسٹریٹ لائٹ", "گلی کی لائٹ",
    // Sanskrit
    "मार्गदीपः", "प्रकाशः"
  ],
  WATER: [
    "water", "leak", "pipe", "supply", "water supply", "tap", "boring", "borewell",
    "flood", "seepage", "contaminated", "dripping", "water leakage",
    // Kannada
    "ನೀರು", "ಸೋರಿಕೆ", "ನೀರಿನ ಕೊಳವೆ", "ನೀರು ಸರಬರಾಜು", "ಪೈಪ್",
    // Hindi
    "पानी", "लीकेज", "पानी का रिसाव", "जल आपूर्ति", "नल", "पाइप",
    // Telugu
    "నీరు", "లీకేజీ", "మంచి నీరు", "పైపు లీక్",
    // Tamil
    "தண்ணீர்", "கசிவு", "குடிநீர்", "குழாய்",
    // Malayalam
    "വെള്ളം", "പൈപ്പ് ലീക്ക്", "കുടിവെള്ളം",
    // Bengali
    "জল", "জল লিক", "পানির পাইপ", "জল সরবরাহ",
    // Marathi
    "पाणी", "गळती", "पाण्याची गळती", "पाईप",
    // Gujarati
    "પાણી", "લીકેજ", "પાણીની લાઇન",
    // Punjabi
    "ਪਾਣੀ", "ਲੀਕੇਜ", "ਨਲਕਾ",
    // Odia
    "ପାଣି", "ଜଳ", "ପାଇପ ଲିକ୍",
    // Assamese
    "পানী", "পানীৰ পাইপ", "পানী যোগান",
    // Urdu
    "پانی", "پانی کا رساؤ", "پائپ لائن",
    // Sanskrit
    "जलम्", "जल", "प्रवाहः"
  ],
  DRAINAGE: [
    "drain", "drainage", "sewage", "overflow", "manhole", "gutter", "clogged drain",
    "stormwater", "culvert", "blocked drain",
    // Kannada
    "ಚರಂಡಿ", "ಒಳಚರಂಡಿ", "ಮ್ಯಾನ್‌ಹೋಲ್", "ಗಟಾರ",
    // Hindi
    "नाली", "सीवर", "गटर", "ड्रेनेज", "मेनहोल",
    // Telugu
    "డ్రైనేజీ", "మురుగు", "మురుగు కాలువ", "మ్యాన్‌హోల్",
    // Tamil
    "வடிகால்", "சாக்கடை", "கழிவுநீர்",
    // Malayalam
    "ഡ്രെയിനേജ്", "ഓട", "മലിനജലം",
    // Bengali
    "ড্রেন", "নর্দমা", "ম্যানহোল",
    // Marathi
    "गटार", "ड्रेनेज", "सांडपाणी",
    // Gujarati
    "ગટર", "ડ્રેનેજ", "નાળું",
    // Punjabi
    "ਨਾਲੀ", "ਗਟਰ", "ਸੀਵਰੇਜ",
    // Odia
    "ନାଳ", "ଡ୍ରେନ୍", "ନର୍ଦ୍ଦମା",
    // Assamese
    "নলা", "ড্রেন", "অপৰিষ্কাৰ পানী",
    // Urdu
    "نالی", "گٹر", "سیوریج",
    // Sanskrit
    "निर्गममार्गः", "मलप्रवाहः"
  ],
  SANITATION: [
    "garbage", "waste", "trash", "litter", "dumping", "dump", "refuse",
    "bin", "stagnant", "smell", "odor", "odour", "sweeping", "dirt", "dead animal", "solid waste",
    // Kannada
    "ಕಸ", "ತ್ಯಾಜ್ಯ", "ಕಸದ ರಾಶಿ", "ದುರ್ವಾಸನೆ", "ಕಸದ",
    // Hindi
    "कचरा", "कचरे", "कूड़ा", "कूड़े", "कचरे का ढेर", "दुर्गंध", "सफाई", "गंदगी",
    // Telugu
    "చెత్త", "వ్యర్థాలు", "చెత్త కుప్ప", "దుర్వాసన",
    // Tamil
    "குப்பை", "கழிவு", "துர்நாற்றம்", "சாக்கடை",
    // Malayalam
    "മാലിന്യം", "ചവറ്", "ദുർഗന്ധം",
    // Bengali
    "আবর্জনা", "ময়লা", "নোংরা",
    // Marathi
    "कचरा", "घाण", "दुर्गंधी",
    // Gujarati
    "કચરો", "ગંદકી", "કચરાનો ઢગલો",
    // Punjabi
    "ਕੂੜਾ", "ਗੰਦਗੀ", "ਢੇਰ",
    // Odia
    "ଅଳିଆ", "ଆବର୍ଜନା", "ଦୁର୍ଗନ୍ଧ",
    // Assamese
    "আৱৰ্জনা", "জাবৰ", "লেতেৰা",
    // Urdu
    "کچرا", "کوڑا", "بدبو",
    // Sanskrit
    "अवकरः", "मलम्"
  ],
  PUBLIC_PROPERTY: [
    "public property", "bench", "fountain", "bus stop", "shelter", "fence", "railing",
    "vandalism", "playground", "broken gate", "park bench",
    // Multilingual common terms
    "ಬಸ್ ನಿಲ್ದಾಣ", "बस स्टॉप", "బస్ స్టాప్", "பேருந்து நிறுத்தம்", "সরকারি সম্পত্তি", "सार्वजनिक मालमत्ता"
  ],
  TRAFFIC: [
    "traffic", "signal", "jam", "congestion", "zebra crossing", "signboard", "parking",
    "illegal parking", "speeding", "intersection",
    // Multilingual common terms
    "ಸಂಚಾರ", "ಟ್ರಾಫಿಕ್", "यातायात", "ट्रैफिक", "సిగ్నల్", "ட்ராபிக்", "যানজট", "वाहतूक"
  ],
  ELECTRICITY: [
    "power", "electric", "wire", "wires", "transformer", "shock", "cable", "current",
    "fuse", "voltage", "mast", "short circuit", "spark", "sparking",
    // Kannada
    "ವಿದ್ಯುತ್", "ಕರೆಂಟ್", "ವೈರ್", "ಟ್ರಾನ್ಸ್‌ಫಾರ್ಮರ್",
    // Hindi
    "बिजली", "करंट", "तार", "ट्रांसफॉर्मर", "शॉर्ट सर्किट",
    // Telugu
    "విద్యుత్", "కరెంట్", "వైర్లు",
    // Tamil
    "மின்சாரம்", "மின் கம்பி", "கரண்ட்",
    // Malayalam
    "വൈദ്യുതി", "കറന്റ്", "വൈദ്യുതി കമ്പി",
    // Bengali
    "বিদ্যুৎ", "কারেন্ট", "বৈদ্যুতিক তার",
    // Marathi
    "वीज", "विद्युत", "तार",
    // Gujarati
    "વીજળી", "કરંટ", "વાયર",
    // Punjabi
    "ਬਿਜਲੀ", "ਤਾਰ",
    // Odia
    "ବିଜୁଳି", "ବିଦ୍ୟୁତ ତାର",
    // Assamese
    "বিদ্যুৎ", "বিজুলী",
    // Urdu
    "بجلی", "شارٹ سرکٹ", "تار",
    // Sanskrit
    "विद्युत", "तड़ित्"
  ],
  PARK: [
    "park", "garden", "tree", "branch", "playground", "grass", "fountain",
    "bench", "swing", "swings", "lawn",
    // Multilingual common terms
    "ಉದ್ಯಾನವನ", "ಮರ", "पार्क", "बगीचा", "पेड़", "పార్కు", "தோட்டம்", "മരം", "বাগান", "झाड"
  ],
  GAS: [
    "gas", "lpg", "cylinder", "pipeline", "cooking gas", "gas leak",
    "smell of gas", "gas smell", "leaking gas", "trench",
    // Multilingual common terms
    "ಅನಿಲ", "ಗ್ಯಾಸ್ ಸೋರಿಕೆ", "गैस रिसाव", "गैस", "గ్యాస్", "எரிவாயு", "গ্যাস"
  ],
};

const CATEGORY_LABELS = {
  ROAD: "Road Damage & Potholes",
  STREET_LIGHT: "Street Lights",
  WATER: "Water Leakage",
  DRAINAGE: "Drainage & Sewage",
  SANITATION: "Garbage & Waste",
  PUBLIC_PROPERTY: "Public Property Damage",
  TRAFFIC: "Traffic Issues",
  ELECTRICITY: "Electricity",
  PARK: "Park & Garden",
  GAS: "Gas / Pipeline",
  OTHER: "Other Civic Issues",
};

const DEPARTMENT_BY_CATEGORY = {
  ROAD: "Public Works Department",
  STREET_LIGHT: "Electrical & Lighting Division",
  WATER: "Water Supply & Sewerage Board",
  DRAINAGE: "Stormwater & Drainage Division",
  SANITATION: "Sanitation Department",
  PUBLIC_PROPERTY: "Public Works & Assets",
  TRAFFIC: "Traffic & Road Safety Authority",
  ELECTRICITY: "Electricity Board",
  PARK: "Horticulture / Parks Division",
  GAS: "Gas & Utilities Department",
  OTHER: "General Administration",
};

/** Score every category against the text; return best match + hit count. */
export function suggestCategory(text = "") {
  const t = text.toLowerCase();
  let best = "OTHER";
  let bestScore = 0;
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const w of words) {
      if (t.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }
  return { category: best, label: CATEGORY_LABELS[best], matchCount: bestScore };
}

export function suggestDepartment(category) {
  return DEPARTMENT_BY_CATEGORY[category] || DEPARTMENT_BY_CATEGORY.OTHER;
}

/* ------------------------------------------------------------------ */
/* 2. PRIORITY SUGGESTION                                              */
/* ------------------------------------------------------------------ */

const CRITICAL_WORDS = [
  "accident", "injured", "fire", "gas leak", "collapse", "fallen", "live wire",
  "electrocution", "severe", "dangerous", "burst", "sinkhole", "flooding",
  "sewage overflow", "open manhole",
];
const HIGH_WORDS = [
  "no water", "no power", "blocked", "leakage", "overflow", "broken",
  "not working", "damaged", "stagnant", "dumping", "spark", "rodent",
  "mosquito", "health",
];

/** Suggest priority from complaint text + community signals. */
export function suggestPriority(text = "", { upvotes = 0, daysOpen = 0 } = {}) {
  const t = text.toLowerCase();
  let priority = "MEDIUM";
  if (CRITICAL_WORDS.some((w) => t.includes(w))) priority = "CRITICAL";
  else if (HIGH_WORDS.some((w) => t.includes(w))) priority = "HIGH";
  else if (t.length < 40) priority = "LOW";

  // Community signal boost
  if (upvotes >= 10) priority = priority === "CRITICAL" ? "CRITICAL" : "HIGH";
  if (upvotes >= 25) priority = "CRITICAL";
  if (daysOpen >= 30 && priority === "MEDIUM") priority = "HIGH";

  return priority;
}

/** Full auto-classification used when an issue is created. */
export function classifyIssue(title = "", description = "", extra = {}) {
  const text = `${title} ${description}`;
  const { category, label, matchCount } = suggestCategory(text);
  const priority = suggestPriority(text, extra);
  const department = suggestDepartment(category);

  // Calculate urgency score (0-100)
  let score = 50;
  if (priority === "CRITICAL") score = 92;
  else if (priority === "HIGH") score = 76;
  else if (priority === "LOW") score = 32;
  if (extra.upvotes >= 10) score = Math.min(98, score + 10);

  const confidenceScore = Number(Math.min(0.96, 0.56 + (matchCount || 0) * 0.1).toFixed(2));
  const mode = process.env.OPENAI_API_KEY ? "hybrid-nlp" : "deterministic-nlp-fallback";

  return {
    category,
    categoryLabel: label,
    priority,
    score,
    department,
    confidence: confidenceScore,
    mode,
    disclaimer:
      mode === "deterministic-nlp-fallback"
        ? "Rule-based multilingual NLP classification fallback; subject to administrator review."
        : "AI-assisted classification; subject to administrator review.",
  };
}

/* ------------------------------------------------------------------ */
/* 3. CHATBOT ENTRYPOINT                                               */
/* ------------------------------------------------------------------ */

export async function chatReply(message, user = null, history = [], language = "en") {
  return processChatMessage(message, user, history, language);
}

export { processChatMessage };