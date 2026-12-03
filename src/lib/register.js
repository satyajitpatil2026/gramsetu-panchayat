import { locale, latinDigits, graphemes } from "./language";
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
export const money = (amount) => "₹" + Number(amount).toLocaleString(locale());
export const number = (amount) => Number(amount).toLocaleString(locale());
export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .map((part) => graphemes(part).next().value)
    .join("")
    .toUpperCase();
export const day = (date) =>
  new Date(date).toLocaleDateString(locale(), {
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
const demoHonours = [
  {
    id: "honour-sport",
    field: "Sport",
    name: "Vaidehi Jadhav",
    achievement: "District wrestling gold medallist",
  },
  {
    id: "honour-service",
    field: "Service",
    name: "Nikhil Shinde",
    achievement: "Recognised for service in the armed forces",
  },
  {
    id: "honour-community",
    field: "Community",
    name: "Meera Pawar",
    achievement: "Village award for water conservation",
  },
];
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
const sessionKey = "gramsetu-demo-ticket-v2";
const guest = Object.freeze({ role: "guest" });

async function transaction(write, operation) {
  const [db, base] = await Promise.all([database(), initial()]);
  return new Promise((resolve, reject) => {
    const tx = db.transaction("register", "readwrite"),
      store = tx.objectStore("register");
    let result, failure;
    let replacedRevision = false;
    const ticket = sessionStorage.getItem(sessionKey);
    const auth = store.get(ticket ? "session/" + ticket : "guest");
    const get = store.get("village");
    get.onsuccess = () => {
      try {
        const record = get.result;
        // An already-open tab adopts a revision installed by a newer tab.
        replacedRevision =
          !!record && !joinedRegister && record.version !== base.version;
        const fresh = !record || replacedRevision;
        const data = fresh ? structuredClone(base.data) : record.data;
        data.complaints ??= [];
        data.honours ??= structuredClone(demoHonours);
        const session = auth.result || guest;
        const valid =
          session.role !== "resident" ||
          data.houses.some((h) => h.id === session.houseId);
        result = operation(data, valid ? session : guest, store, ticket);
        if (write || fresh)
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
      if (write || replacedRevision) {
        channel?.postMessage("update");
        window.dispatchEvent(new Event(eventName));
      }
      resolve(result);
    };
    tx.onabort = () =>
      reject(failure || tx.error || Error("The register could not be saved."));
    tx.onerror = () => reject(failure || tx.error);
  });
}
function requireAdmin(session) {
  if (session.role !== "admin") throw Error("Super admin sign-in is required.");
}
function scopedRegister(data, session) {
  const villageStats = {
    houses: data.houses.length,
    residents: total(data.houses.map((h) => h.people.length)),
    wards: new Set(data.houses.map((h) => h.ward)).size,
  };
  if (session.role === "admin") return { ...data, villageStats };
  const resident = session.role === "resident";
  return {
    villageStats,
    officials: data.officials,
    honours: data.honours,
    houses: resident ? data.houses.filter((h) => h.id === session.houseId) : [],
    complaints: resident
      ? data.complaints.filter((c) => c.houseId === session.houseId)
      : [],
  };
}
export const getRegister = () =>
  transaction(false, (data, session) => ({
    session,
    data: scopedRegister(data, session),
  }));
// Public demonstration credentials are stable so a printed QR also works on a new device.
export function householdDemoPin(h) {
  if (h.id === "sw-799") return "1234";
  const seed = /^sw-(\d+)$/.exec(h.id);
  const code = seed
    ? Number(seed[1]) * 7919
    : [...h.id].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 0);
  return String(100000 + (code % 900000));
}
export async function authenticate({ staff, houseId, number, pin }) {
  const token = crypto.randomUUID();
  await transaction(false, (data, previous, store, oldTicket) => {
    let account;
    if (staff) {
      if (latinDigits(pin) !== "2026")
        throw Error("Incorrect super admin PIN.");
      account = { role: "admin" };
    } else {
      const h = houseId
        ? data.houses.find((x) => x.id === houseId)
        : data.houses.find(
            (x) =>
              latinDigits(x.no).toLowerCase() ===
              latinDigits(number).trim().toLowerCase(),
          );
      if (!h || householdDemoPin(h) !== latinDigits(pin))
        throw Error(
          "The house and PIN do not match. Check your details and try again.",
        );
      account = { role: "resident", houseId: h.id };
    }
    if (oldTicket) store.delete("session/" + oldTicket);
    store.put(account, "session/" + token);
  });
  sessionStorage.setItem(sessionKey, token);
  return getRegister();
}
export async function endSession() {
  const ticket = sessionStorage.getItem(sessionKey);
  sessionStorage.removeItem(sessionKey);
  if (ticket)
    await transaction(false, (_data, _session, store) =>
      store.delete("session/" + ticket),
    );
  channel?.postMessage("update");
  return getRegister();
}
export const updateRegister = (change) =>
  transaction(true, (data, session) => {
    requireAdmin(session);
    change(data);
  });
export function payHousehold(id, selected, expected) {
  return transaction(true, (data, session) => {
    if (
      session.role !== "admin" &&
      !(session.role === "resident" && session.houseId === id)
    )
      throw Error("Sign in to your household to make a demo payment.");
    pay(data, id, selected, expected);
  });
}
export const complaintCategories = [
  "Street lighting",
  "Drainage & sewage",
  "Water supply",
  "Waste collection",
  "Roads",
  "Other",
];
export const complaintStatuses = ["Submitted", "In progress", "Resolved"];
export function submitComplaint({ category, location, details }) {
  return transaction(true, (data, session) => {
    if (session.role !== "resident")
      throw Error("Resident sign-in is required.");
    const h = findHouse(data, session.houseId);
    const description = details.trim(),
      place = location.trim();
    if (
      !complaintCategories.includes(category) ||
      !place ||
      place.length > 100 ||
      description.length < 5 ||
      description.length > 1200
    )
      throw Error(
        "Enter a location and 5–1,200 characters describing the issue.",
      );
    const id = crypto.randomUUID(),
      date = new Date().toISOString();
    data.complaints.unshift({
      id,
      houseId: h.id,
      houseNo: h.no,
      ward: h.ward,
      category,
      location: place,
      details: description,
      status: "Submitted",
      created: date,
      updated: date,
    });
    return id;
  });
}
export function setComplaintStatus(id, status) {
  return updateRegister((data) => {
    const c = data.complaints.find((item) => item.id === id);
    if (!c || !complaintStatuses.includes(status))
      throw Error("This complaint could not be updated.");
    c.status = status;
    c.updated = new Date().toISOString();
  });
}
export function findHouse(data, id) {
  const h = data.houses.find((x) => x.id === id);
  if (!h) throw Error("This household is no longer in the register.");
  return h;
}
export function saveHouse(data, values, id) {
  if (
    data.houses.some(
      (x) =>
        latinDigits(x.no).toLowerCase() ===
          latinDigits(values.no).toLowerCase() && x.id !== id,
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
