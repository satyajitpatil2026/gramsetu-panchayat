import marathi from "./mr.json";

const preference = "gramsetu-language";
function readLanguage() {
  try {
    return localStorage.getItem(preference) === "mr" ? "mr" : "en";
  } catch {
    return "en";
  }
}
let language = readLanguage();
const listeners = new Set();
export const getLanguage = () => language;
export const locale = () => (language === "mr" ? "mr-IN" : "en-IN");
export function subscribeLanguage(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function applyLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  for (const field of document.querySelectorAll("input,select,textarea")) {
    if (field.validity.customError) field.setCustomValidity("");
  }
  for (const listener of listeners) listener();
}
document.documentElement.lang = language;
window.addEventListener("storage", (event) => {
  if (event.key === preference || event.key === null)
    applyLanguage(readLanguage());
});
export function setLanguage(next) {
  if (!["en", "mr"].includes(next)) return;
  try {
    localStorage.setItem(preference, next);
  } catch {
    /* Still switch for this visit. */
  }
  applyLanguage(next);
}
export function digits(value) {
  const text = String(value);
  return language === "mr"
    ? text.replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)])
    : text;
}
export const latinDigits = (value) =>
  String(value).replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
export function tr(source, values = {}) {
  if (typeof source !== "string") return source;
  const message =
    language === "mr" && Object.hasOwn(marathi, source)
      ? marathi[source]
      : source;
  if (!Object.keys(values).length) return message;
  return message.replace(/\{(\w+)\}/g, (match, key) =>
    Object.hasOwn(values, key) ? values[key] : match,
  );
}

export function errorText(message) {
  if (language === "mr" && !Object.hasOwn(marathi, message))
    return tr("Could not complete the action. Please retry.");
  return tr(message);
}

const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("mr", { granularity: "grapheme" })
    : null;
export function* graphemes(value) {
  if (!segmenter) {
    yield* value;
    return;
  }
  for (const item of segmenter.segment(value)) yield item.segment;
}

const names = {
  Sunita: "सुनीता",
  Rajesh: "राजेश",
  Anita: "अनिता",
  Vijay: "विजय",
  Meena: "मीना",
  Santosh: "संतोष",
  Lata: "लता",
  Suresh: "सुरेश",
  Savita: "सविता",
  Ganesh: "गणेश",
  Asha: "आशा",
  Kiran: "किरण",
  Madhavi: "माधवी",
  Amol: "अमोल",
  Jyoti: "ज्योती",
  Nilesh: "नीलेश",
  Pallavi: "पल्लवी",
  Rohan: "रोहन",
  Vaishali: "वैशाली",
  Sachin: "सचिन",
  Manisha: "मनीषा",
  Anil: "अनिल",
  Sneha: "स्नेहा",
  Ashok: "अशोक",
  Vaidehi: "वैदेही",
  Nikhil: "निखिल",
  Meera: "मीरा",
  Vandana: "वंदना",
  Prakash: "प्रकाश",
  Swati: "स्वाती",
  Patil: "पाटील",
  Jadhav: "जाधव",
  Shinde: "शिंदे",
  Pawar: "पवार",
  More: "मोरे",
  Deshmukh: "देशमुख",
  Chavan: "चव्हाण",
  Kadam: "कदम",
  Salunkhe: "साळुंखे",
  Kulkarni: "कुलकर्णी",
  Mane: "माने",
  Gaikwad: "गायकवाड",
  Bhosale: "भोसले",
  Sawant: "सावंत",
  Sutar: "सुतार",
  Gurav: "गुरव",
  Mali: "माळी",
  Kale: "काळे",
};
const places = {
  Gaothan: "गावठाण",
  "Patil Wasti": "पाटील वस्ती",
  "Bazaar Peth": "बाजारपेठ",
  "Mandir Road": "मंदिर रस्ता",
  "Shivaji Nagar": "शिवाजी नगर",
  "Phule Wasti": "फुले वस्ती",
};
// Localise known demo spellings in the presentation layer. Keep free text and record keys intact.
export function displayRecord(value) {
  if (language !== "mr" || typeof value !== "string") return value;
  if (Object.hasOwn(places, value)) return places[value];
  const parts = value.split(" ");
  if (parts.length === 2 && parts.every((p) => Object.hasOwn(names, p)))
    return parts.map((p) => names[p]).join(" ");
  return value;
}
export function matchesSearch(query, ...values) {
  const normal = (v) =>
    latinDigits(v).trim().normalize("NFC").toLocaleLowerCase();
  const term = normal(query);
  return values.some((v) =>
    [v, displayRecord(v), tr(v)].some((text) => normal(text).includes(term)),
  );
}
export function clearValidation(event) {
  if (event.target.setCustomValidity) event.target.setCustomValidity("");
}
export function localizeValidation(event) {
  const field = event.target;
  if (!field.validity) return;
  field.setCustomValidity("");
  if (language !== "mr" || field.validity.valid) return;
  const message = field.validity.valueMissing
    ? "Please complete this field."
    : field.type === "password"
      ? "Please enter a valid PIN."
      : field.validity.tooShort
        ? "Please enter a longer description."
        : "Please check this value.";
  field.setCustomValidity(tr(message));
}
