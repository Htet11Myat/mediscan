const MEDICINES = [
    {
        barcode: "8901234567890",
        name: "Paracetamol 500 mg",
        use: "Pain and fever",
        ingredient: "Paracetamol"
    },
    {
        barcode: "8901234567906",
        name: "Cetirizine 10 mg",
        use: "Allergy relief",
        ingredient: "Cetirizine"
    },
    {
        barcode: "8901234567913",
        name: "Antacid chewable tablets",
        use: "Heartburn relief",
        ingredient: "Calcium carbonate"
    }
];

const HISTORY_KEY = "mediscan_history";

function normalizeCode(code) {
  return String(code).trim().replace(/^0+/, "");
}
 
function findMedicine(code) {
  const wanted = normalizeCode(code);
  return MEDICINES.find(function (m) {
    return normalizeCode(m.barcode) === wanted;
  });
}
 
function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch (error) {
    return [];
  }
}
 
/* entry = { code, name, use, found } */
function saveHistory(entry) {
  const list = getHistory().filter(function (item) {
    return item.code !== entry.code;
  });
  list.unshift(Object.assign({}, entry, { time: Date.now() }));
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 50)));
  } catch (error) {
    /* storage full or blocked: ignore, the app still works */
  }
}