

const CATEGORIES = {
  pain:     { label: "Pain & fever",   color: "#2f6fd6" },
  allergy:  { label: "Allergy",        color: "#7b5ad6" },
  stomach:  { label: "Stomach",        color: "#1fa37a" },
  throat:   { label: "Cough & throat", color: "#e08a1e" },
  vitamins: { label: "Vitamins",       color: "#c99700" },
  skin:     { label: "Skin",           color: "#d64f7a" }
};

const SOURCE_NOTE = "Sample content for the demo. Not a real medicine database.";


const MEDICINES = [
  {
    base: "890123456789", name: "Paracetamol 500 mg", form: "Tablets", cat: "pain",
    ingredient: "Paracetamol",
    use: "Relief of mild to moderate pain and fever",
    warnings: "Do not take with other medicines that contain paracetamol. Ask a pharmacist first if you have liver problems.",
    storage: "Keep in a cool, dry place, away from children.",
    keywords: ["headache", "fever", "pain", "toothache", "cold", "flu", "acetaminophen"]
  },
  {
    base: "890123456790", name: "Cetirizine 10 mg", form: "Tablets", cat: "allergy",
    ingredient: "Cetirizine",
    use: "Relief of hay fever and allergy symptoms such as sneezing and itchy eyes",
    warnings: "May cause drowsiness. Take care when driving. Ask a pharmacist first if you are pregnant or have kidney problems.",
    storage: "Keep in a cool, dry place, away from children.",
    keywords: ["allergy", "hay fever", "sneezing", "itchy eyes", "runny nose", "antihistamine"]
  },
  {
    base: "890123456791", name: "Antacid chewable tablets", form: "Chewable tablets", cat: "stomach",
    ingredient: "Calcium carbonate",
    use: "Relief of heartburn and indigestion",
    warnings: "Ask a doctor if symptoms last more than two weeks. Ask a pharmacist if you take other medicines.",
    storage: "Keep the pack closed in a dry place.",
    keywords: ["heartburn", "indigestion", "acid", "stomach ache", "reflux"]
  },
  {
    base: "890123456792", name: "Ibuprofen 200 mg", form: "Tablets", cat: "pain",
    ingredient: "Ibuprofen",
    use: "Relief of pain, inflammation and fever",
    warnings: "Take with food. Ask a pharmacist first if you have stomach ulcers, asthma, or heart or kidney problems.",
    storage: "Keep in a cool, dry place, away from children.",
    keywords: ["headache", "fever", "pain", "period pain", "muscle ache", "inflammation", "nsaid"]
  },
  {
    base: "890123456793", name: "Loratadine 10 mg", form: "Tablets", cat: "allergy",
    ingredient: "Loratadine",
    use: "Relief of hay fever and allergy symptoms",
    warnings: "Ask a pharmacist first if you have liver problems, or if you are pregnant or breastfeeding.",
    storage: "Keep in a cool, dry place, away from children.",
    keywords: ["allergy", "hay fever", "sneezing", "rash", "hives", "antihistamine"]
  },
  {
    base: "890123456794", name: "Aspirin dispersible 300 mg", form: "Dispersible tablets", cat: "pain",
    ingredient: "Acetylsalicylic acid (aspirin)",
    use: "Relief of mild pain and fever",
    warnings: "Not for children under 16. Ask a pharmacist first if you have stomach ulcers or asthma.",
    storage: "Keep in a dry place, away from children.",
    keywords: ["headache", "fever", "pain", "cold", "flu"]
  },
  {
    base: "890123456795", name: "Simethicone 40 mg", form: "Chewable tablets", cat: "stomach",
    ingredient: "Simethicone",
    use: "Relief of trapped wind and bloating",
    warnings: "Ask a pharmacist if symptoms do not improve, or if you are giving it to a baby.",
    storage: "Keep in a cool, dry place.",
    keywords: ["wind", "gas", "bloating", "stomach ache", "colic"]
  },
  {
    base: "890123456796", name: "Oral rehydration salts", form: "Powder sachets", cat: "stomach",
    ingredient: "Glucose, sodium chloride, potassium chloride, sodium citrate",
    use: "Replaces water and salts lost with diarrhoea",
    warnings: "Mix only with the amount of clean water shown on the pack. Get medical help if symptoms are severe or last more than a few days.",
    storage: "Store sachets in a dry place. Use a made-up drink within the time on the pack.",
    keywords: ["diarrhoea", "diarrhea", "dehydration", "vomiting", "upset stomach", "ors"]
  },
  {
    base: "890123456797", name: "Throat lozenges", form: "Lozenges", cat: "throat",
    ingredient: "Amylmetacresol, dichlorobenzyl alcohol",
    use: "Relief of sore throat and mouth irritation",
    warnings: "Check the age limit on the pack. See a doctor if the sore throat lasts more than a few days.",
    storage: "Keep the pack closed in a cool, dry place.",
    keywords: ["sore throat", "throat", "cough", "cold", "hoarse"]
  },
  {
    base: "890123456798", name: "Vitamin C 500 mg", form: "Tablets", cat: "vitamins",
    ingredient: "Ascorbic acid (vitamin C)",
    use: "Food supplement to support your daily vitamin C intake",
    warnings: "Do not go over the daily amount on the pack. A supplement does not replace a varied diet.",
    storage: "Keep the container closed in a cool, dry place.",
    keywords: ["vitamin", "supplement", "immune", "ascorbic acid"]
  },
  {
    base: "890123456799", name: "Hydrocortisone cream 1%", form: "Cream", cat: "skin",
    ingredient: "Hydrocortisone",
    use: "Relief of itching and mild skin irritation",
    warnings: "For use on the skin only. Keep away from the eyes. Ask a pharmacist before using it on the face or on children.",
    storage: "Keep the cap on tightly. Store below the temperature on the pack.",
    keywords: ["itch", "itchy skin", "rash", "eczema", "insect bite", "dermatitis", "cream"]
  },
  {
    base: "890123456800", name: "Calamine lotion", form: "Lotion", cat: "skin",
    ingredient: "Calamine, zinc oxide",
    use: "Soothes itchy or irritated skin",
    warnings: "For use on the skin only. Keep away from the eyes. Stop using it if your skin gets worse.",
    storage: "Shake well before use. Keep in a cool place.",
    keywords: ["itch", "itchy skin", "rash", "sunburn", "chickenpox", "insect bite", "lotion"]
  }
];


function withCheckDigit(base) {
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(base[i]) * (i % 2 === 0 ? 1 : 3);
  return base + ((10 - (sum % 10)) % 10);
}

MEDICINES.forEach(function (m) {
  m.barcode = withCheckDigit(m.base);
});

function normalizeCode(code) {
  return String(code).trim().replace(/^0+/, "");
}

function findMedicine(code) {
  const wanted = normalizeCode(code);
  return MEDICINES.find(function (m) {
    return normalizeCode(m.barcode) === wanted;
  });
}


function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function timeLabel(time) {
  const d = new Date(time);
  const now = new Date();
  const clock = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const days = Math.round(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()) -
     new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000
  );
  if (days === 0) return "Today, " + clock;
  if (days === 1) return "Yesterday, " + clock;
  return d.toLocaleDateString([], { day: "numeric", month: "short" }) + ", " + clock;
}


function packArt(color) {
  const c = color || "#2f6fd6";
  let pills = "";
  [22, 31, 40].forEach(function (x) {
    [14, 23, 32].forEach(function (y) {
      pills += '<circle cx="' + x + '" cy="' + y + '" r="3.6" fill="' + c + '"/>' +
               '<circle cx="' + (x - 1) + '" cy="' + (y - 1) + '" r="1.1" fill="#fff" opacity=".7"/>';
    });
  });
  return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<g transform="rotate(-16 32 28)"><rect x="14" y="6" width="34" height="38" rx="5" fill="#e3eaf4" stroke="#b9c6d8"/>' + pills + '</g>' +
    '<rect x="5" y="30" width="38" height="26" rx="4" fill="' + c + '"/>' +
    '<rect x="5" y="30" width="38" height="8" rx="4" fill="#fff" opacity=".25"/>' +
    '<rect x="10" y="43" width="15" height="3" rx="1.5" fill="#fff"/>' +
    '<rect x="10" y="49" width="24" height="2.5" rx="1.2" fill="#fff" opacity=".7"/></svg>';
}

function artFor(medicine) {
  return packArt(medicine ? CATEGORIES[medicine.cat].color : "#8a94a6");
}


const HISTORY_KEY = "mediscan_history";

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function setHistory(list) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch (error) {
  }
}

function saveHistory(entry) {
  const list = getHistory().filter(function (item) {
    return item.code !== entry.code;
  });
  list.unshift(Object.assign({}, entry, { time: Date.now() }));
  setHistory(list.slice(0, 50));
}


const FAVS_KEY = "mediscan_favs";

function getFavs() {
  try {
    return JSON.parse(localStorage.getItem(FAVS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function isFav(code) {
  return getFavs().indexOf(code) !== -1;
}

function toggleFav(code) {
  let favs = getFavs();
  const now = favs.indexOf(code) === -1;
  favs = now ? favs.concat(code) : favs.filter(function (c) { return c !== code; });
  try {
    localStorage.setItem(FAVS_KEY, JSON.stringify(favs));
  } catch (error) { /* ignore */ }
  return now;
}
