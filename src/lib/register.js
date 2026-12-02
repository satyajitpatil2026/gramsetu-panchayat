export const village = "Sonwadi";
export const fiscalYear = "2026–27";
export const taxTypes = [
  "Property tax",
  "Water tax",
  "Sanitation cess",
  "Lighting tax",
];
export const cardTypes = ["PHH", "AAY", "Other", "None"];
export const roles = ["Sarpanch", "Upa-Sarpanch", "Gram Sevak", "Ward member"];
export const wards = Array.from({ length: 6 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);
export const localities = [
  "Gaothan",
  "Patil Wasti",
  "Bazaar Peth",
  "Mandir Road",
  "Shivaji Nagar",
  "Phule Wasti",
];
export const money = (amount) => "₹" + Number(amount).toLocaleString("en-IN");
export const number = (amount) => Number(amount).toLocaleString("en-IN");
export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
export const day = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
export const total = (values) => values.reduce((a, b) => a + b, 0);
export function outstanding(h) {
  return h.taxes.map((amount, i) =>
    Math.max(0, amount - total(h.receipts.map((r) => r.amounts[i]))),
  );
}
export const due = (h) => total(outstanding(h));
export const collected = (h) => total(h.receipts.map((r) => total(r.amounts)));
export const taxStatus = (h) =>
  due(h) === 0 ? "Paid" : collected(h) > 0 ? "Part paid" : "Pending";
export const rationKg = (h) =>
  h.card === "AAY"
    ? 35
    : h.card === "PHH"
      ? h.people.filter((p) => p.ration).length * 5
      : 0;
const firstNames = [
  "Sunita",
  "Rajesh",
  "Anita",
  "Vijay",
  "Meena",
  "Santosh",
  "Lata",
  "Suresh",
  "Savita",
  "Ganesh",
  "Asha",
  "Kiran",
  "Madhavi",
  "Amol",
  "Jyoti",
  "Nilesh",
  "Pallavi",
  "Rohan",
  "Vaishali",
  "Sachin",
  "Manisha",
  "Anil",
  "Sneha",
  "Ashok",
];
const lastNames = [
  "Patil",
  "Jadhav",
  "Shinde",
  "Pawar",
  "More",
  "Deshmukh",
  "Chavan",
  "Kadam",
  "Salunkhe",
  "Kulkarni",
  "Mane",
  "Gaikwad",
  "Bhosale",
  "Sawant",
  "Sutar",
  "Gurav",
  "Mali",
  "Shinde",
  "Kale",
];
export function seedRegister() {
  const houses = Array.from({ length: 800 }, (_, i) => {
    const no = String(800 - i).padStart(3, "0"),
      id = "sw-" + no,
      ward = wards[i % 6];
    const last = lastNames[(i + Math.floor(i / 19)) % lastNames.length],
      owner = firstNames[i % firstNames.length] + " " + last;
    const names = Array.from(
      { length: 3 + (i % 3) + (i < 17 ? 1 : 0) },
      (_, j) => ({
        id: id + "-" + j,
        name:
          j === 0
            ? owner
            : firstNames[(i + j * 7) % firstNames.length] + " " + last,
        age:
          j === 0
            ? 35 + (i % 40)
            : j === 1
              ? 33 + (i % 42)
              : j === 2
                ? 9 + (i % 16)
                : 19 + ((i + j) % 44),
        relation:
          j === 0
            ? "Head"
            : j === 1
              ? "Spouse"
              : j === 2
                ? "Child"
                : "Relative",
        ration: true,
      }),
    );
    const taxes = [520 + (i % 7) * 85, 240, 60, 40];
    const amounts = taxes.map((n, j) =>
      i % 7 === 1 ? 0 : i % 7 === 3 && j === 0 ? 0 : n,
    );
    return {
      id,
      no,
      owner,
      ward,
      address: localities[i % 6],
      families: i % 9 === 0 ? 2 : 1,
      property: "Residential",
      card: ["PHH", "AAY", "PHH", "Other", "PHH"][i % 5],
      health: i % 4 === 1 ? "Review pending" : "Enrolled (demo)",
      people: names,
      taxes,
      receipts: total(amounts)
        ? [
            {
              id: "SW26-" + no,
              date:
                "2026-11-" +
                String(1 + (i % 28)).padStart(2, "0") +
                "T09:00:00Z",
              amounts,
            },
          ]
        : [],
      updated: "2026-12-01T10:00:00Z",
    };
  });
  return {
    houses,
    officials: [
      {
        id: "office1",
        name: "Vandana Patil",
        role: "Sarpanch",
        ward: "Village-wide",
      },
      {
        id: "office2",
        name: "Prakash Shinde",
        role: "Upa-Sarpanch",
        ward: "Village-wide",
      },
      {
        id: "office3",
        name: "Swati Kadam",
        role: "Gram Sevak",
        ward: "Village-wide",
      },
      { id: "office4", name: "Anil Pawar", role: "Ward member", ward: "02" },
    ],
  };
}
// Each write reads the latest committed village in one IndexedDB transaction.
let dbPromise, initialPromise;
let joinedRegister = false;
const channel =
  typeof BroadcastChannel === "function"
    ? new BroadcastChannel("gramsetu-register")
    : null;
const eventName = "gramsetu:change";
channel?.addEventListener("message", () =>
  window.dispatchEvent(new Event(eventName)),
);
export function subscribe(fn) {
  window.addEventListener(eventName, fn);
  return () => window.removeEventListener(eventName, fn);
}
function database() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open("gramsetu-demo-v1", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("register");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return dbPromise;
}
function initial() {
  if (!initialPromise)
    initialPromise = fetch(new URL("register.json", document.baseURI), {
      cache: "no-cache",
    })
      .then((r) => {
        if (!r.ok)
          throw Error(
            "The village register could not be loaded. Refresh to retry.",
          );
        return r.json();
      })
      .then((x) => ({ version: x.version, data: x.data || seedRegister() }))
      .catch((e) => {
        initialPromise = null;
        throw e;
      });
  return initialPromise;
}
async function transaction(change) {
  const [db, base] = await Promise.all([database(), initial()]);
  return new Promise((resolve, reject) => {
    const tx = db.transaction("register", "readwrite"),
      store = tx.objectStore("register");
    let data, failure;
    let replacedRevision = false;
    const get = store.get("village");
    get.onsuccess = () => {
      try {
        const record = get.result;
        // An already-open tab adopts a revision installed by a newer tab.
        replacedRevision =
          !!record && !joinedRegister && record.version !== base.version;
        const fresh = !record || replacedRevision;
        data = fresh ? structuredClone(base.data) : record.data;
        if (change) change(data);
        if (change || fresh)
          store.put(
            { version: fresh ? base.version : record.version, data },
            "village",
          );
      } catch (e) {
        failure = e;
        tx.abort();
      }
    };
    tx.oncomplete = () => {
      joinedRegister = true;
      if (change || replacedRevision) {
        channel?.postMessage("update");
        window.dispatchEvent(new Event(eventName));
      }
      resolve(data);
    };
    tx.onabort = () =>
      reject(failure || tx.error || Error("The register could not be saved."));
    tx.onerror = () => reject(failure || tx.error);
  });
}
export const getRegister = () => transaction(null);
export const updateRegister = (change) => transaction(change);
export function findHouse(data, id) {
  const h = data.houses.find((x) => x.id === id);
  if (!h) throw Error("This household is no longer in the register.");
  return h;
}
export function saveHouse(data, values, id) {
  if (
    data.houses.some(
      (x) => x.no.toLowerCase() === values.no.toLowerCase() && x.id !== id,
    )
  )
    throw Error("This house number is already in use.");
  const updated = new Date().toISOString();
  if (id) {
    Object.assign(findHouse(data, id), values, { updated });
    return;
  }
  data.houses.unshift({
    ...values,
    id: crypto.randomUUID(),
    people: [],
    receipts: [],
    taxes: [750, 240, 60, 40],
    updated,
  });
}
export function pay(data, id, selected, expected) {
  const h = findHouse(data, id),
    owed = outstanding(h);
  if (selected.some((i) => owed[i] !== expected[i]) || !selected.length)
    throw Error("The balance changed. Review the current dues before paying.");
  const amounts = owed.map((v, i) => (selected.includes(i) ? v : 0));
  if (!total(amounts)) throw Error("These dues have already been paid.");
  h.receipts.unshift({
    id: "DEMO-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    date: new Date().toISOString(),
    amounts,
  });
  h.updated = new Date().toISOString();
}
export function exportRegister(data) {
  const blob = new Blob(
    [JSON.stringify({ version: crypto.randomUUID(), data }, null, 2)],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob),
    link = document.createElement("a");
  link.href = url;
  link.download = "register.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
