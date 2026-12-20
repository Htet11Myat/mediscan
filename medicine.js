// 1. Data for the 5 medicines
const medicines = {
  prospan: {
    name: "Prospan Syrup",
    form: "Syrup",
    ingredients: "Ivy leaf dry extract (Hedera helix), 35 mg per 5 ml.",
    usedFor: "Relieving cough and loosening mucus in chesty coughs and bronchitis.",
    warnings: "Do not use if allergic to ivy or related plants. Keep out of reach of children. Ask a doctor before giving to young children, or if pregnant or breastfeeding.",
    storage: "Do not store above 25°C. Use within 6 months of opening."
  },
  iberet: {
    name: "Iberet Folic 500",
    form: "Tablets",
    ingredients: "Ferrous sulfate 525 mg (105 mg iron), vitamin C 500 mg, folic acid 800 mcg, vitamin B12 and other B vitamins.",
    usedFor: "Treating and preventing iron deficiency, including during pregnancy.",
    warnings: "Not for people with pernicious anaemia, thalassemia or iron overload. Not for children. Iron overdose in children can be fatal, so keep out of reach. Can cause dark stools. Swallow whole.",
    storage: "Store below 30°C, away from children."
  },
  prograf: {
    name: "Prograf 5mg",
    form: "Capsules",
    ingredients: "Tacrolimus 5 mg.",
    usedFor: "Preventing rejection of transplanted organs (such as kidney, liver or heart).",
    warnings: "Prescription only. Weakens the immune system, which raises the risk of infections. Do not use if allergic to tacrolimus or macrolide antibiotics. Never switch brands or forms without your doctor.",
    storage: "Keep in the original package, in a dry place, away from moisture, heat and light."
  },
  amoclan: {
    name: "Amoclan 1 GM",
    form: "Tablets",
    ingredients: "Amoxicillin 875 mg and clavulanic acid 125 mg.",
    usedFor: "Bacterial infections such as chest, sinus, ear, skin and urinary infections. Does not work for colds or flu.",
    warnings: "Do not use if allergic to penicillin. Tell your doctor about liver problems. Stop and seek help for a rash or severe diarrhea. May reduce the effect of birth control pills.",
    storage: "Store in a dry place at room temperature, away from children."
  },
  zomax: {
    name: "Zomax 500",
    form: "Tablets",
    ingredients: "Azithromycin 500 mg.",
    usedFor: "Bacterial infections of the throat, sinuses, chest, ears and skin.",
    warnings: "Do not use if allergic to azithromycin or erythromycin. Tell your doctor about liver or heart rhythm problems, or if you take warfarin. Seek medical advice for severe diarrhea.",
    storage: "Store at room temperature (20–25°C), away from heat and moisture."
  }
};

// 2. Fill the page with one medicine
function showMedicine(key) {
  const m = medicines[key];
  if (!m) return;

  document.getElementById("name").textContent = m.name;
  document.getElementById("form").textContent = m.form;
  document.getElementById("ingredients").textContent = m.ingredients;
  document.getElementById("usedFor").textContent = m.usedFor;
  document.getElementById("warnings").textContent = m.warnings;
  document.getElementById("storage").textContent = m.storage;
}

// 3. Show a medicine when the page loads (change "prospan" to test others)
const params = new URLSearchParams(window.location.search);
const chosen = params.get("medicine") || "prospan";
showMedicine(chosen);