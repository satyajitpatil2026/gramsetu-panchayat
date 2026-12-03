import { tr, digits, displayRecord, graphemes } from "./language";
import QRCode from "qrcode";
import {
  taxTypes,
  outstanding,
  total,
  day,
  fiscalYear,
  village,
  money,
} from "./register";
export const documents = [
  {
    id: "assembly",
    title: "Gram Sabha meeting notice",
    category: "Gram Sabha",
    date: "2026-11-28",
    summary: "Agenda for the village general assembly on 10 December.",
    sections: [
      [
        "Meeting details",
        "10 December 2026, 10:00 am",
        "Gram Panchayat Hall, Sonwadi · Satara district",
      ],
      [
        "Agenda",
        "1. Read and approve the previous meeting minutes.",
        "2. Review village water supply and sanitation works.",
        "3. Present the tax collection statement for 2026–27.",
        "4. Hear questions from residents and record proposed works.",
      ],
      [
        "Participation",
        "All village residents are invited to attend this demonstration meeting. Bring your house number for household-specific enquiries.",
      ],
    ],
  },
  {
    id: "minutes",
    title: "Gram Sabha meeting minutes",
    category: "Gram Sabha",
    date: "2026-11-12",
    summary: "Recorded decisions on water supply and the household register.",
    sections: [
      [
        "Session",
        "12 November 2026 · Gram Panchayat Hall, Sonwadi",
        "Chair: Sarpanch · Recorded by the Gram Sevak",
      ],
      [
        "Recorded decisions",
        "The assembly approved the previous minutes.",
        "The water committee will present a maintenance estimate at the next session.",
        "Ward members will verify household entries before the December meeting.",
      ],
      [
        "Follow-up",
        "The Gram Sevak will publish the next agenda and circulate ward-level updates.",
      ],
    ],
  },
  {
    id: "budget",
    title: "Village development budget",
    category: "Finance",
    date: "2026-10-20",
    summary: "Illustrative allocations for village services in 2026–27.",
    sections: [
      ["Budget period", "1 April 2026 to 31 March 2027"],
      [
        "Proposed allocations",
        "Water supply and repairs — INR 4,00,000",
        "Sanitation and waste collection — INR 2,50,000",
        "Road and streetlight works — INR 3,00,000",
        "Administrative services — INR 50,000",
      ],
      ["Total proposed budget", "INR 10,00,000. All amounts are illustrative."],
    ],
  },
  {
    id: "ration",
    title: "Ration collection guide",
    category: "Resident services",
    date: "2026-10-06",
    summary: "A household guide to ration categories and monthly provisions.",
    sections: [
      [
        "Monthly allocation",
        "AAY: 35 kg of foodgrains per eligible household.",
        "PHH: 5 kg of foodgrains per enrolled person.",
      ],
      [
        "At the fair price shop",
        "Check the current allocation, collection dates and required documents with your local fair price shop.",
      ],
      [
        "Reference",
        "Maharashtra Food, Civil Supplies and Consumer Protection Department",
        "mahafood.gov.in/en/national-food-security-act-2013/",
      ],
    ],
  },
];
export const houseUrl = (h) =>
  location.origin +
  location.pathname +
  "#/resident/" +
  encodeURIComponent(h.id);
export const qrData = (h) =>
  QRCode.toDataURL(houseUrl(h), {
    width: 560,
    margin: 4,
    errorCorrectionLevel: "M",
    color: { dark: "#472036", light: "#ffffff" },
  });
async function fonts() {
  await Promise.all([
    document.fonts.load('500 16px "DM Sans Variable"'),
    document.fonts.load(
      '500 16px "Noto Sans Devanagari Variable"',
      "ग्रामपंचायत",
    ),
  ]);
}
const type = (size, weight = 450) =>
  weight +
  " " +
  size +
  'px "DM Sans Variable","Noto Sans Devanagari Variable",sans-serif';
function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}
function lines(ctx, text, width) {
  const result = [];
  let line = "";
  for (const token of String(text).split(/\s+/)) {
    if (ctx.measureText(line + " " + token).width > width && line) {
      result.push(line);
      line = "";
    }
    for (const char of graphemes(token)) {
      if (ctx.measureText(line + char).width > width) {
        result.push(line);
        line = "";
      }
      line += char;
    }
    line += " ";
  }
  if (line.trim()) result.push(line.trim());
  return result;
}
export async function documentPdf(title, sections, filename) {
  const [{ jsPDF }] = await Promise.all([import("jspdf"), fonts()]);
  const pdf = new jsPDF({ compress: true }),
    w = 1240,
    h = 1754;
  let c,
    ctx,
    y,
    pg = 0;
  function start() {
    [c, ctx] = canvas(w, h);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#9b2a59";
    ctx.fillRect(0, 0, w, 16);
    ctx.font = type(34, 750);
    ctx.fillText(tr("GramSetu"), 82, 104);
    ctx.font = type(24);
    ctx.fillStyle = "#57645d";
    ctx.fillText(
      tr("Sonwadi Gram Panchayat   /   Satara, Maharashtra"),
      82,
      151,
    );
    y = 245;
    pg++;
  }
  function finish() {
    ctx.font = type(23);
    ctx.fillStyle = "#59675c";
    ctx.fillText(tr("Fictional demonstration document · GramSetu"), 82, h - 80);
    ctx.fillText(digits(pg), w - 108, h - 80);
    if (pg > 1) pdf.addPage();
    pdf.addImage(
      c.toDataURL("image/png"),
      "PNG",
      0,
      0,
      210,
      297,
      undefined,
      "FAST",
    );
  }
  function write(value, size, bold = false) {
    ctx.font = type(size, bold ? 700 : 450);
    const wrapped = lines(ctx, tr(value), w - 164);
    for (const line of wrapped) {
      if (y > h - 175) {
        finish();
        start();
      }
      ctx.fillStyle = bold ? "#552138" : "#3c2b36";
      ctx.font = type(size, bold ? 700 : 450);
      ctx.fillText(line, 82, y);
      y += size * 1.55;
    }
  }
  start();
  write(title, 49, true);
  for (const [heading, ...rows] of sections) {
    y += 35;
    write(heading, 30, true);
    for (const row of rows) write(row, 27);
  }
  finish();
  pdf.save(filename + ".pdf");
}
export const demandPdf = (h) =>
  documentPdf(
    "Household tax statement",
    [
      [
        "Property",
        tr("House {no} · Ward {ward}", {
          no: digits(h.no),
          ward: digits(h.ward),
        }),
        displayRecord(h.owner),
        displayRecord(h.address) + ", " + tr(village),
      ],
      [
        tr("Assessment year {year}", { year: digits(fiscalYear) }),
        ...taxTypes.map((name, i) =>
          tr("{tax} — assessed {assessed} · due {due}", {
            tax: tr(name),
            assessed: money(h.taxes[i]),
            due: money(outstanding(h)[i]),
          }),
        ),
      ],
      ["Balance due", money(total(outstanding(h)))],
      [
        "Assessment basis",
        "Illustrative local assessment for demonstration. Actual rates are set by the applicable Panchayat.",
      ],
    ],
    "house-" + h.no + "-statement",
  );
export const receiptPdf = (h, r) =>
  documentPdf(
    "Demo payment receipt",
    [
      [
        tr("Receipt {id}", { id: r.id }),
        day(r.date),
        tr("House {no} · {owner}", {
          no: digits(h.no),
          owner: displayRecord(h.owner),
        }),
      ],
      [
        "Payment details",
        ...taxTypes.flatMap((k, i) =>
          r.amounts[i] ? [tr(k) + " — " + money(r.amounts[i])] : [],
        ),
        tr("Total received: {amount}", { amount: money(total(r.amounts)) }),
      ],
      ["Payment method", "Simulated payment · No money was transferred."],
    ],
    "receipt-" + r.id,
  );
export async function platePdf(h) {
  const [{ jsPDF }, src] = await Promise.all([
    import("jspdf"),
    qrData(h),
    fonts(),
  ]);
  const img = new Image();
  img.src = src;
  await img.decode();
  const [c, ctx] = canvas(1560, 840);
  ctx.fillStyle = "#692748";
  ctx.fillRect(0, 0, 1560, 840);
  ctx.strokeStyle = "#c7ae70";
  ctx.lineWidth = 5;
  ctx.strokeRect(28, 28, 1504, 784);
  for (const [x, y] of [
    [52, 52],
    [1508, 52],
    [52, 788],
    [1508, 788],
  ]) {
    ctx.fillStyle = "#d2ba83";
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff7de";
  ctx.font = type(52, 700);
  ctx.fillText("सोनवाडी ग्रामपंचायत", 780, 115);
  ctx.font = type(28);
  ctx.fillText(tr("SONWADI GRAM PANCHAYAT · SATARA, MAHARASHTRA"), 780, 171);
  ctx.strokeStyle = "#a38e61";
  ctx.lineWidth = 2;
  for (const y of [200, 680]) {
    ctx.beginPath();
    ctx.moveTo(72, y);
    ctx.lineTo(1488, y);
    ctx.stroke();
  }
  ctx.drawImage(img, 97, 242, 388, 388);
  ctx.textAlign = "left";
  ctx.fillStyle = "#d1bd8b";
  ctx.font = type(28, 650);
  ctx.fillText(tr("HOUSE NUMBER"), 550, 272);
  ctx.fillStyle = "white";
  ctx.font = type(74, 700);
  ctx.fillText(digits(h.no), 550, 360, 900);
  ctx.font = type(40, 600);
  ctx.fillText(displayRecord(h.owner), 550, 447, 920);
  ctx.font = type(32);
  ctx.fillText(
    tr("Ward {ward}", { ward: digits(h.ward) }) +
      "  ·  " +
      displayRecord(h.address),
    550,
    510,
    920,
  );
  ctx.fillText(
    tr("{families} household(s)  ·  {people} resident(s)", {
      families: digits(h.families),
      people: digits(h.people.length),
    }),
    550,
    565,
    920,
  );
  ctx.fillText(
    tr("Ration category  ·  {card}", { card: tr(h.card) }),
    550,
    620,
    920,
  );
  ctx.textAlign = "center";
  ctx.font = type(30, 600);
  ctx.fillText(tr("Scan for household services and tax payments"), 780, 742);
  ctx.font = type(22);
  ctx.fillText(tr("GramSetu · Demonstration nameplate"), 780, 784);
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [208, 112],
    compress: true,
  });
  pdf.addImage(
    c.toDataURL("image/png"),
    "PNG",
    0,
    0,
    208,
    112,
    undefined,
    "FAST",
  );
  pdf.save("nameplate-" + h.no + ".pdf");
}
