import { tr, digits, displayRecord, errorText } from "../lib/language";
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
  authenticate,
  householdDemoPin,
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
          <h1>{tr("Household unavailable")}</h1>
          <p>
            {tr(
              "The house may have been removed or may still be saved on the device where it was created.",
            )}
          </p>
          <Btn onClick={() => go(admin ? "households" : "login")}>
            {tr(admin ? "Return to register" : "Return to sign-in")}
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
          <ArrowLeft size={15} /> {tr("Household register")}
        </button>
      )}
      <PageHead
        title={tr("House #{no}", { no: digits(h.no) })}
        sub={tr("{owner} · Ward {ward} · {address}, Sonwadi", {
          owner: displayRecord(h.owner),
          ward: digits(h.ward),
          address: displayRecord(h.address),
        })}
        action={
          admin && (
            <Btn tone="soft" onClick={() => go("qr/" + h.id)}>
              <QrCode size={16} /> {tr("Nameplate")}
            </Btn>
          )
        }
      />
      <div className="tabs" aria-label={tr("Household sections")}>
        {tabs.map(([key, title]) => (
          <button
            className={key === tab ? "active" : ""}
            key={key}
            aria-current={key === tab ? "page" : undefined}
            onClick={() => onTab(key)}
          >
            {tr(title)}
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
                    <Pencil size={14} /> {tr("Edit")}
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
                  ...(admin
                    ? [["Resident demo PIN", householdDemoPin(h)]]
                    : []),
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
                      name: tr("House {no}", { no: digits(h.no) }),
                    })
                  }
                >
                  <Trash2 size={14} /> {tr("Delete household")}
                </button>
              )}
            </div>
          </Panel>
          <Panel className="balance-panel">
            <span className="icon-tile ochre">
              <Wallet size={20} />
            </span>
            <h2>{tr("Outstanding dues")}</h2>
            <strong className="big-amount">{money(due(h))}</strong>
            <p>
              {tr("Financial year")} {digits(fiscalYear)}
            </p>
            <Status house={h} />
            <Btn onClick={() => onTab("taxes")}>{tr("View tax statement")}</Btn>
          </Panel>
        </div>
      )}
      {tab === "residents" && (
        <Panel>
          <SectionHead
            title={tr("Household residents ({count})", {
              count: digits(h.people.length),
            })}
            action={
              admin && (
                <Btn onClick={() => edit({ kind: "person", houseId: h.id })}>
                  <Plus size={15} /> {tr("Add resident")}
                </Btn>
              )
            }
          />
          <div className="list-items">
            {h.people.map((p, i) => (
              <div className="list-row" key={p.id}>
                <Avatar name={p.name} idx={i} />
                <div className="list-text">
                  <b>{displayRecord(p.name)}</b>
                  <small>
                    {tr(p.relation)} · {tr("Age")} {digits(p.age)}
                    {p.ration ? tr(" · On ration card") : ""}
                  </small>
                </div>
                {admin && (
                  <>
                    <button
                      aria-label={tr("Edit {name}", {
                        name: displayRecord(p.name),
                      })}
                      className="icon-btn"
                      onClick={() =>
                        edit({ kind: "person", houseId: h.id, id: p.id })
                      }
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      aria-label={tr("Delete {name}", {
                        name: displayRecord(p.name),
                      })}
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
              <Empty>
                {tr("No residents have been recorded for this house.")}
              </Empty>
            )}
          </div>
        </Panel>
      )}
      {tab === "taxes" && (
        <div className="stack">
          <Panel>
            <SectionHead
              title="Tax assessment"
              sub={tr("FY {year} · Illustrative Panchayat rates", {
                year: digits(fiscalYear),
              })}
              action={<Status house={h} />}
            />
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{tr("Tax")}</th>
                    <th>{tr("Assessed")}</th>
                    <th>{tr("Paid")}</th>
                    <th>{tr("Balance")}</th>
                  </tr>
                </thead>
                <tbody>
                  {taxTypes.map((t, i) => (
                    <tr key={t}>
                      <td>{tr(t)}</td>
                      <td>{money(h.taxes[i])}</td>
                      <td>{money(h.taxes[i] - outstanding(h)[i])}</td>
                      <td>{money(outstanding(h)[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="tax-total">
              <b>{tr("Total outstanding")}</b>
              <b>{money(due(h))}</b>
            </div>
            <div className="pad-x pad-b action-row">
              {due(h) > 0 && (
                <Btn onClick={() => pay(h)}>
                  <Wallet size={15} /> {tr("Pay taxes")}
                </Btn>
              )}
              <Btn tone="soft" onClick={() => run(() => demandPdf(h))}>
                <Download size={15} /> {tr("Tax statement")}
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
                      aria-label={tr("Download receipt {id}", { id: r.id })}
                      onClick={() => run(() => receiptPdf(h, r))}
                    >
                      <Download size={15} /> {tr("Receipt")}
                    </Btn>
                  </div>
                ))}
              </div>
            ) : (
              <Empty>{tr("Receipts appear here after a demo payment.")}</Empty>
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
              <h2>{tr("Ration provisions")}</h2>
              <InfoRows
                items={[
                  ["Ration category", h.card],
                  ["Enrolled members", h.people.filter((p) => p.ration).length],
                  [
                    "Monthly NFSA allocation",
                    ["AAY", "PHH"].includes(h.card)
                      ? tr("{count} kg foodgrains", {
                          count: digits(rationKg(h)),
                        })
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
                {tr("Official ration information")} <ExternalLink size={14} />
              </a>
            </div>
          </Panel>
          <Panel>
            <div className="pad">
              <span className="icon-tile sage">
                <HeartPulse />
              </span>
              <h2>{tr("Medical insurance")}</h2>
              <p>{tr("Mahatma Jyotirao Phule Jan Arogya Yojana")}</p>
              <InfoRows items={[["Demo enrolment status", h.health]]} />
              <p>
                {tr(
                  "Check covered treatment and empanelled hospitals with the scheme office.",
                )}
              </p>
              <a
                className="source-link"
                href="https://www.jeevandayee.gov.in/"
                target="_blank"
                rel="noreferrer"
              >
                {tr("Official scheme portal")} <ExternalLink size={14} />
              </a>
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}
export function Login({ houseId, onLogin, staff = false, reason = "" }) {
  const [no, setNo] = useState(""),
    [pin, setPin] = useState(""),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const view = await authenticate({ staff, houseId, number: no, pin });
      onLogin(view);
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }
  return (
    <div className="login-wrap">
      <Panel className="login-card">
        <span className="icon-tile sage">
          <House size={24} />
        </span>
        <h1>{tr(staff ? "Super admin sign-in" : "Resident sign-in")}</h1>
        <p>
          {tr(
            reason ||
              (staff
                ? "Manage village records, nameplates and resident complaints."
                : "Access your family, household services and complaints."),
          )}
        </p>
        <form className="form-stack" onSubmit={submit}>
          {!staff && !houseId && (
            <Field
              label="House number"
              value={no}
              onChange={setNo}
              required
              maxLength={16}
              autoComplete="username"
              placeholder={tr("e.g. 799")}
            />
          )}
          <Field
            label="Demo PIN"
            value={pin}
            onChange={setPin}
            required
            type="password"
            inputMode="numeric"
            minLength={4}
            maxLength={6}
            pattern="[0-9०-९]{4,6}"
            autoComplete="current-password"
          />
          {err && (
            <p className="error" role="alert">
              {errorText(err)}
            </p>
          )}
          <Btn type="submit" disabled={busy}>
            <LogIn size={16} />
            {tr(busy ? "Signing in…" : "Sign in")}
          </Btn>
        </form>
        <div className="notice">
          {tr(
            staff
              ? "Use the super admin demo PIN supplied by the presenter."
              : !houseId || houseId === "sw-799"
                ? "Demo household 799 · PIN 1234."
                : "Enter the resident PIN issued for this house.",
          )}
        </div>
      </Panel>
    </div>
  );
}
