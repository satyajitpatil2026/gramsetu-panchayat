import React, { useState } from "react";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  QrCode,
  Download,
  Wallet,
  House,
  ReceiptText,
  LogIn,
  Wheat,
  HeartPulse,
  ExternalLink,
} from "lucide-react";
import {
  Btn,
  Panel,
  SectionHead,
  PageHead,
  InfoRows,
  Status,
  Avatar,
  Empty,
  Field,
  go,
} from "./common";
import {
  due,
  money,
  day,
  total,
  outstanding,
  taxTypes,
  rationKg,
  fiscalYear,
} from "../lib/register";
import { receiptPdf, demandPdf } from "../lib/documents";
export function Household({
  h,
  tab = "details",
  admin,
  edit,
  remove,
  pay,
  run,
  onTab,
}) {
  if (!h)
    return (
      <Panel>
        <div className="pad">
          <h1>Household unavailable</h1>
          <p>
            The house may have been removed or may still be saved on the device
            where it was created.
          </p>
          <Btn onClick={() => go(admin ? "households" : "login")}>
            Return to {admin ? "register" : "sign-in"}
          </Btn>
        </div>
      </Panel>
    );
  const tabs = [
    ["details", "House details"],
    ["residents", "Residents"],
    ["taxes", "Taxes & receipts"],
    ["ration", "Ration & benefits"],
  ];
  return (
    <>
      {admin && (
        <button className="back-link" onClick={() => go("households")}>
          <ArrowLeft size={15} /> Household register
        </button>
      )}
      <PageHead
        title={"House #" + h.no}
        sub={h.owner + " · Ward " + h.ward + " · " + h.address + ", Sonwadi"}
        action={
          admin && (
            <Btn tone="soft" onClick={() => go("qr/" + h.id)}>
              <QrCode size={16} /> Nameplate
            </Btn>
          )
        }
      />
      <div className="tabs" aria-label="Household sections">
        {tabs.map(([key, title]) => (
          <button
            className={key === tab ? "active" : ""}
            key={key}
            aria-current={key === tab ? "page" : undefined}
            onClick={() => onTab(key)}
          >
            {title}
          </button>
        ))}
      </div>
      {tab === "details" && (
        <div className="detail-grid">
          <Panel>
            <SectionHead
              title="Property record"
              action={
                admin && (
                  <Btn
                    tone="soft"
                    onClick={() => edit({ kind: "house", houseId: h.id })}
                  >
                    <Pencil size={14} /> Edit
                  </Btn>
                )
              }
            />
            <div className="pad-x pad-b">
              <InfoRows
                items={[
                  ["House number", h.no],
                  ["Owner", h.owner],
                  ["Locality", h.address],
                  ["Ward", h.ward],
                  ["Property type", h.property],
                  ["Households at address", h.families],
                  ["Registered residents", h.people.length],
                ]}
              />
              {admin && (
                <button
                  className="remove-link"
                  onClick={() =>
                    remove({
                      kind: "house",
                      houseId: h.id,
                      name: "house " + h.no,
                    })
                  }
                >
                  <Trash2 size={14} /> Delete household
                </button>
              )}
            </div>
          </Panel>
          <Panel className="balance-panel">
            <span className="icon-tile ochre">
              <Wallet size={20} />
            </span>
            <h2>Outstanding dues</h2>
            <strong className="big-amount">{money(due(h))}</strong>
            <p>Financial year {fiscalYear}</p>
            <Status house={h} />
            <Btn onClick={() => onTab("taxes")}>View tax statement</Btn>
          </Panel>
        </div>
      )}
      {tab === "residents" && (
        <Panel>
          <SectionHead
            title={"Household residents (" + h.people.length + ")"}
            action={
              admin && (
                <Btn onClick={() => edit({ kind: "person", houseId: h.id })}>
                  <Plus size={15} /> Add resident
                </Btn>
              )
            }
          />
          <div className="list-items">
            {h.people.map((p, i) => (
              <div className="list-row" key={p.id}>
                <Avatar name={p.name} idx={i} />
                <div className="list-text">
                  <b>{p.name}</b>
                  <small>
                    {p.relation} · Age {p.age}
                    {p.ration ? " · On ration card" : ""}
                  </small>
                </div>
                {admin && (
                  <>
                    <button
                      aria-label={"Edit " + p.name}
                      className="icon-btn"
                      onClick={() =>
                        edit({ kind: "person", houseId: h.id, id: p.id })
                      }
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      aria-label={"Delete " + p.name}
                      className="icon-btn danger-icon"
                      onClick={() =>
                        remove({
                          kind: "person",
                          houseId: h.id,
                          id: p.id,
                          name: p.name,
                        })
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            ))}
            {!h.people.length && (
              <Empty>No residents have been recorded for this house.</Empty>
            )}
          </div>
        </Panel>
      )}
      {tab === "taxes" && (
        <div className="stack">
          <Panel>
            <SectionHead
              title="Tax assessment"
              sub={"FY " + fiscalYear + " · Illustrative Panchayat rates"}
              action={<Status house={h} />}
            />
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Tax</th>
                    <th>Assessed</th>
                    <th>Paid</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {taxTypes.map((t, i) => (
                    <tr key={t}>
                      <td>{t}</td>
                      <td>{money(h.taxes[i])}</td>
                      <td>{money(h.taxes[i] - outstanding(h)[i])}</td>
                      <td>{money(outstanding(h)[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="tax-total">
              <b>Total outstanding</b>
              <b>{money(due(h))}</b>
            </div>
            <div className="pad-x pad-b action-row">
              {due(h) > 0 && (
                <Btn onClick={() => pay(h)}>
                  <Wallet size={15} /> Pay taxes
                </Btn>
              )}
              <Btn tone="soft" onClick={() => run(() => demandPdf(h))}>
                <Download size={15} /> Tax statement
              </Btn>
            </div>
          </Panel>
          <Panel>
            <SectionHead title="Payment receipts" />
            {h.receipts.length ? (
              <div className="list-items">
                {h.receipts.map((r) => (
                  <div className="list-row" key={r.id}>
                    <span className="icon-tile sage">
                      <ReceiptText size={19} />
                    </span>
                    <div className="list-text">
                      <b>{money(total(r.amounts))}</b>
                      <small>
                        {day(r.date)} · {r.id}
                      </small>
                    </div>
                    <Btn
                      tone="soft"
                      aria-label={"Download receipt " + r.id}
                      onClick={() => run(() => receiptPdf(h, r))}
                    >
                      <Download size={15} /> Receipt
                    </Btn>
                  </div>
                ))}
              </div>
            ) : (
              <Empty>Receipts appear here after a demo payment.</Empty>
            )}
          </Panel>
        </div>
      )}
      {tab === "ration" && (
        <div className="benefit-grid">
          <Panel>
            <div className="pad">
              <span className="icon-tile ochre">
                <Wheat />
              </span>
              <h2>Ration provisions</h2>
              <InfoRows
                items={[
                  ["Ration category", h.card],
                  ["Enrolled members", h.people.filter((p) => p.ration).length],
                  [
                    "Monthly NFSA allocation",
                    ["AAY", "PHH"].includes(h.card)
                      ? rationKg(h) + " kg foodgrains"
                      : "No NFSA allocation recorded",
                  ],
                ]}
              />
              <a
                className="source-link"
                href="https://mahafood.gov.in/en/national-food-security-act-2013/"
                target="_blank"
                rel="noreferrer"
              >
                Official ration information <ExternalLink size={14} />
              </a>
            </div>
          </Panel>
          <Panel>
            <div className="pad">
              <span className="icon-tile sage">
                <HeartPulse />
              </span>
              <h2>Medical insurance</h2>
              <p>Mahatma Jyotirao Phule Jan Arogya Yojana</p>
              <InfoRows items={[["Demo enrolment status", h.health]]} />
              <p>
                Check covered treatment and empanelled hospitals with the scheme
                office.
              </p>
              <a
                className="source-link"
                href="https://www.jeevandayee.gov.in/"
                target="_blank"
                rel="noreferrer"
              >
                Official scheme portal <ExternalLink size={14} />
              </a>
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}
export function Login({ data, houseId, onLogin, staffDefault = false }) {
  const h = data.houses.find((x) => x.id === houseId),
    [staff, setStaff] = useState(staffDefault),
    [no, setNo] = useState(h?.no || ""),
    [pin, setPin] = useState(""),
    [err, setErr] = useState("");
  function submit(e) {
    e.preventDefault();
    if (pin !== (staff ? "2026" : "1234")) {
      setErr("Enter the demo PIN displayed below.");
      return;
    }
    const record = staff
      ? null
      : data.houses.find((x) => x.no.toLowerCase() === no.trim().toLowerCase());
    if (!staff && (!record || (houseId && record.id !== houseId))) {
      setErr(
        "This house is unavailable in this browser’s register. Check the number or ask the administrator to publish the updated register.",
      );
      return;
    }
    onLogin(staff ? "admin" : "resident", record?.id);
  }
  return (
    <div className="login-wrap">
      <Panel className="login-card">
        <span className="icon-tile sage">
          <House size={24} />
        </span>
        <h1>{staff ? "Staff sign-in" : "Resident sign-in"}</h1>
        <p>
          {staff
            ? "Open the Gram Panchayat administration workspace."
            : "Sign in to view your household record, ration provisions and tax dues."}
        </p>
        {!houseId && (
          <div className="login-tabs">
            <button
              className={!staff ? "active" : ""}
              onClick={() => {
                setStaff(false);
                setErr("");
                setPin("");
              }}
            >
              Resident
            </button>
            <button
              className={staff ? "active" : ""}
              onClick={() => {
                setStaff(true);
                setErr("");
                setPin("");
              }}
            >
              Panchayat staff
            </button>
          </div>
        )}
        <form className="form-stack" onSubmit={submit}>
          {!staff && (
            <Field
              label="House number"
              value={no}
              onChange={setNo}
              placeholder="e.g. 799"
              required
              readOnly={!!h}
              maxLength={16}
            />
          )}
          <Field
            label="Demo PIN"
            value={pin}
            onChange={setPin}
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            required
            autoComplete="off"
          />
          {err && (
            <p className="error" role="alert">
              {err}
            </p>
          )}
          <Btn type="submit">
            <LogIn size={16} /> Sign in
          </Btn>
        </form>
        <div className="notice">
          {staff
            ? "Staff demo PIN: 2026."
            : h
              ? "Demo PIN: 1234."
              : "Try house 799 with demo PIN 1234."}{" "}
          Use fictional data only.
        </div>
      </Panel>
    </div>
  );
}
