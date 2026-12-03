import { tr, digits, displayRecord, getLanguage } from "../lib/language";
import React, { useState, useEffect, useId } from "react";
import { Landmark, ChevronRight, Search, ScanQrCode } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { initials, taxStatus } from "../lib/register";
import { qrData } from "../lib/documents";
export const go = (route) => {
  location.hash = "/" + route;
};
export function Btn({ tone = "primary", className = "", children, ...rest }) {
  return (
    <Button className={"btn " + tone + " " + className} {...rest}>
      {children}
    </Button>
  );
}
export function Panel({ className = "", children, ...rest }) {
  return (
    <Card className={"panel " + className} {...rest}>
      {children}
    </Card>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <div className="brandmark">
        <Landmark size={23} />
      </div>
      <div>
        <b>{tr("GramSetu")}</b>
        {getLanguage() === "en" && <small lang="mr">ग्रामसेतू</small>}
      </div>
    </div>
  );
}
export function SectionHead({ title, sub, action }) {
  return (
    <div className="section-head">
      <div>
        <h2>{tr(title)}</h2>
        {sub && <p>{tr(sub)}</p>}
      </div>
      {action}
    </div>
  );
}
export function PageHead({ title, sub, action }) {
  return (
    <div className="page-head">
      <div>
        <h1>{tr(title)}</h1>
        {sub && <p>{tr(sub)}</p>}
      </div>
      {action}
    </div>
  );
}
export function Status({ house }) {
  const status = taxStatus(house);
  return (
    <Badge className={"status " + status.toLowerCase().replace(" ", "-")}>
      <i />
      {tr(status)}
    </Badge>
  );
}
export function Avatar({ name, idx = 0 }) {
  return (
    <span aria-hidden="true" className={"avatar shade-" + (idx % 5)}>
      {initials(displayRecord(name))}
    </span>
  );
}
export function Empty({ children }) {
  return (
    <div className="empty">
      <Search size={24} />
      <p>{children}</p>
    </div>
  );
}
export function Field({ label, options, value, onChange, ...props }) {
  const id = useId();
  return (
    <div className="field">
      <Label htmlFor={id}>{tr(label)}</Label>
      {options ? (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...props}
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {/^\d+$/.test(o) ? digits(o) : tr(o)}
            </option>
          ))}
        </select>
      ) : (
        <Input
          id={id}
          className="control"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...props}
        />
      )}
    </div>
  );
}
export function Modal({ title, sub, close, children }) {
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent className="modal">
        <DialogTitle>{tr(title)}</DialogTitle>
        <DialogDescription>
          {tr(sub || "Update the village demonstration register.")}
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function SearchBox({
  value,
  onChange,
  placeholder = "Search households…",
}) {
  return (
    <div className="searchbox">
      <Search size={17} />
      <Input
        aria-label={tr(placeholder)}
        placeholder={tr(placeholder)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
export function HouseTable({ houses, onHouse, finance = false }) {
  return houses.length ? (
    <div className="table-scroll">
      <table className="register-table">
        <thead>
          <tr>
            <th>{tr("Household")}</th>
            <th>{tr("Ward")}</th>
            <th className="member-col">
              {tr(finance ? "Balance" : "Members")}
            </th>
            <th>{tr("Tax status")}</th>
            <th aria-label={tr("Open record")} />
          </tr>
        </thead>
        <tbody>
          {houses.map((h, i) => (
            <tr key={h.id} onClick={() => onHouse(h)}>
              <td>
                <div className="person-cell">
                  <Avatar name={h.owner} idx={i} />
                  <div>
                    <button
                      className="record-link"
                      onClick={(e) => {
                        e.stopPropagation();
                        onHouse(h);
                      }}
                    >
                      {displayRecord(h.owner)}
                    </button>
                    <small>
                      {tr("House #")}
                      {digits(h.no)}
                    </small>
                  </div>
                </div>
              </td>
              <td>{digits(h.ward)}</td>
              <td className="member-col">
                {finance ? finance(h) : digits(h.people.length)}
              </td>
              <td>
                <Status house={h} />
              </td>
              <td>
                <ChevronRight size={14} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty>{tr("No households match your search.")}</Empty>
  );
}
export function Nameplate({ house: h, full = false }) {
  const [qr, setQR] = useState("");
  useEffect(() => {
    let current = true;
    setQR("");
    qrData(h).then((src) => {
      if (current) setQR(src);
    });
    return () => {
      current = false;
    };
  }, [h.id]);
  return (
    <div className={"plate " + (full ? "full" : "")}>
      <span className="screw tl" />
      <span className="screw tr" />
      <span className="screw bl" />
      <span className="screw br" />
      <div className="plate-border">
        <div className="plate-head">
          <Landmark size={15} />
          <strong lang="mr">सोनवाडी ग्रामपंचायत</strong>
        </div>
        <div className="plate-region">
          {tr("SATARA DISTRICT · MAHARASHTRA")}
        </div>
        <div className="plate-body">
          {qr ? (
            <img
              src={qr}
              alt={tr("Scannable QR for house {no}", { no: digits(h.no) })}
            />
          ) : (
            <div className="qr-wait" />
          )}
          <div>
            <small>{tr("HOUSE NO.")}</small>
            <strong>{digits(h.no)}</strong>
            <b>{displayRecord(h.owner)}</b>
            <span>
              {tr("Ward")} {digits(h.ward)} · {displayRecord(h.address)}
            </span>
            {full && (
              <span>
                {tr("{families} household(s) · {people} residents · {card}", {
                  families: digits(h.families),
                  people: digits(h.people.length),
                  card: tr(h.card),
                })}
              </span>
            )}
          </div>
        </div>
        <div className="plate-foot">
          <ScanQrCode size={12} /> {tr("Scan for household services")}
        </div>
      </div>
    </div>
  );
}
export function Pager({ page, setPage, count, size = 12 }) {
  const pages = Math.max(1, Math.ceil(count / size));
  return (
    <div className="pager">
      <span>
        {count
          ? tr("{start}–{end} of {count}", {
              start: digits((page - 1) * size + 1),
              end: digits(Math.min(page * size, count)),
              count: digits(count),
            })
          : tr("0 results")}
      </span>
      <div>
        <Btn tone="soft" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          {tr("Previous")}
        </Btn>
        <Btn
          tone="soft"
          disabled={page >= pages}
          onClick={() => setPage(page + 1)}
        >
          {tr("Next")}
        </Btn>
      </div>
    </div>
  );
}
export function InfoRows({ items }) {
  return (
    <dl className="info-rows">
      {items.map(([a, b]) => (
        <div key={a}>
          <dt>{tr(a)}</dt>
          <dd>
            {typeof b === "number" || /^\d+$/.test(b)
              ? digits(b)
              : tr(displayRecord(b))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
