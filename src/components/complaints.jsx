import { tr, digits, displayRecord, errorText } from "../lib/language";
import React, { useState } from "react";
import { MessageSquare, Plus, Send } from "lucide-react";
import { PageHead, Panel, Field, Btn, go } from "./common";
import {
  complaintCategories,
  complaintStatuses,
  day,
  submitComplaint,
  setComplaintStatus,
} from "../lib/register";
export function ComplaintForm({ house, done }) {
  const [category, choose] = useState(complaintCategories[0]),
    [location, setLocation] = useState(house?.address || ""),
    [details, setDetails] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function send(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await submitComplaint({ category, location, details });
      done("Complaint submitted to the Panchayat.");
      go("complaints");
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <>
      <PageHead
        title="Raise a complaint"
        sub={tr(
          "Report a local issue to the Panchayat · House #{no} · Ward {ward}",
          { no: digits(house.no), ward: digits(house.ward) },
        )}
      />
      <Panel className="account-panel">
        <form className="pad form-stack" onSubmit={send}>
          <Field
            label="Issue category"
            options={complaintCategories}
            value={category}
            onChange={choose}
          />
          <Field
            label="Location or landmark"
            required
            maxLength={100}
            value={displayRecord(location)}
            onChange={setLocation}
          />
          <div className="field">
            <label htmlFor="complaint-details">
              {tr("Describe the issue")}
            </label>
            <textarea
              id="complaint-details"
              className="control"
              rows={5}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              required
              minLength={5}
              maxLength={1200}
              placeholder={tr(
                "For example, the streetlight outside the village hall has stopped working.",
              )}
            />
          </div>
          {error && (
            <p role="alert" className="error">
              {errorText(error)}
            </p>
          )}
          <div className="action-row">
            <Btn type="submit" disabled={busy}>
              <Send size={15} />
              {tr(busy ? "Submitting…" : "Submit complaint")}
            </Btn>
            <Btn type="button" tone="soft" onClick={() => go("complaints")}>
              {tr("My complaints")}
            </Btn>
          </div>
        </form>
      </Panel>
    </>
  );
}
export function Complaints({ items, admin, run, notify }) {
  const [filter, setFilter] = useState("All statuses");
  const rows = items.filter(
    (c) => filter === "All statuses" || c.status === filter,
  );
  return (
    <>
      <PageHead
        title={admin ? "Complaint inbox" : "My complaints"}
        sub={
          admin
            ? "Review resident reports and update their progress."
            : "Track issues reported by your household."
        }
        action={
          !admin && (
            <Btn onClick={() => go("new-complaint")}>
              <Plus size={16} /> {tr("Raise a complaint")}
            </Btn>
          )
        }
      />
      <Panel>
        <div className="toolbar">
          <select
            aria-label={tr("Filter complaints by status")}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["All statuses", ...complaintStatuses].map((s) => (
              <option key={s} value={s}>
                {tr(s)}
              </option>
            ))}
          </select>
        </div>
        {rows.map((c) => (
          <article className="complaint-row" key={c.id}>
            <div className="complaint-heading">
              <h2>{tr(c.category)}</h2>
              <span className="complaint-status">{tr(c.status)}</span>
            </div>
            <small>
              {tr("House #")}
              {digits(c.houseNo)} · {tr("Ward")} {digits(c.ward)} ·{" "}
              {day(c.created)}
            </small>
            <p>
              <b>{displayRecord(c.location)}</b>
            </p>
            <p>{c.details}</p>
            {admin && (
              <label className="status-edit">
                {tr("Update status")}
                <select
                  aria-label={tr("Status for {location}", {
                    location: displayRecord(c.location),
                  })}
                  value={c.status}
                  onChange={(e) => {
                    const next = e.target.value;
                    run(async () => {
                      await setComplaintStatus(c.id, next);
                      notify("Complaint status updated.");
                    });
                  }}
                >
                  {complaintStatuses.map((s) => (
                    <option key={s} value={s}>
                      {tr(s)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </article>
        ))}
        {!rows.length && (
          <div className="empty">
            <MessageSquare size={23} />
            <p>
              {tr(
                items.length
                  ? "No complaints match this status."
                  : admin
                    ? "Submitted resident complaints will appear here."
                    : "Your household has no complaints yet.",
              )}
            </p>
          </div>
        )}
      </Panel>
    </>
  );
}
