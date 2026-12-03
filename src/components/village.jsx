import { tr, digits, displayRecord } from "../lib/language";
import React from "react";
import {
  MapPin,
  Building2,
  Users,
  Map,
  Medal,
  ShieldCheck,
  Award,
  FileText,
  HandHeart,
  Landmark,
  Download,
  ArrowRight,
} from "lucide-react";
import { Panel, PageHead, SectionHead, Btn, go } from "./common";
import { number } from "../lib/register";
import { documents, documentPdf } from "../lib/documents";

const honourIcons = { Sport: Medal, Service: ShieldCheck };
export function VillageHome({ data, session, edit, remove }) {
  const resident = session.role === "resident",
    admin = session.role === "admin";
  return (
    <>
      <section className="village-hero public-hero">
        <img
          className="village-art"
          src="./village.webp"
          alt={tr("Illustrated village in the foothills of Satara")}
        />
        <div className="hero-text">
          <div className="hero-location">
            <MapPin size={15} />
            {tr("Satara district, Maharashtra")}
          </div>
          <h1>{tr("Gram Panchayat Sonwadi")}</h1>
          <p>
            {tr(
              "Village life, local decisions and services for Sonwadi residents.",
            )}
          </p>
          <div className="action-row">
            <Btn
              onClick={() =>
                go(
                  admin
                    ? "overview"
                    : resident
                      ? "resident/" + session.houseId
                      : "login",
                )
              }
            >
              {tr(
                admin
                  ? "Open admin dashboard"
                  : resident
                    ? "My household"
                    : "Resident sign-in",
              )}
            </Btn>
            <Btn tone="soft" onClick={() => go("panchayat")}>
              {tr("About the Panchayat")}
            </Btn>
            {session.role === "guest" && (
              <a href="#/login/staff" className="text-btn">
                {tr("Super admin sign-in")}
              </a>
            )}
          </div>
        </div>
      </section>
      <div className="village-numbers">
        {[
          [Building2, data.villageStats.houses, "Households"],
          [Users, data.villageStats.residents, "Residents"],
          [Map, data.villageStats.wards, "Wards"],
        ].map(([Icon, n, label]) => (
          <div key={label}>
            <Icon size={21} />
            <strong>{number(n)}</strong>
            <span>{tr(label)}</span>
          </div>
        ))}
      </div>
      <section className="honours-section">
        <SectionHead
          title="Village achievements"
          sub="Illustrative honours from the Sonwadi demonstration village."
          action={
            admin && (
              <Btn tone="soft" onClick={() => edit({ kind: "honour" })}>
                {tr("Add achievement")}
              </Btn>
            )
          }
        />
        <div className="honours-grid">
          {data.honours.map(({ id, field, name, achievement }) => {
            const Icon = honourIcons[field] || Award;
            return (
              <Panel key={id}>
                <div className="pad">
                  <div className="honour-kind">
                    <Icon size={19} />
                    {tr(field)}
                  </div>
                  <h3>{displayRecord(name)}</h3>
                  <p>{tr(achievement)}</p>
                  {admin && (
                    <div className="action-row honour-actions">
                      <button
                        className="text-btn"
                        onClick={() => edit({ kind: "honour", id })}
                      >
                        {tr("Edit")}
                      </button>
                      <button
                        className="remove-link"
                        onClick={() => remove({ kind: "honour", id, name })}
                      >
                        {tr("Delete")}
                      </button>
                    </div>
                  )}
                </div>
              </Panel>
            );
          })}
          {!data.honours.length && (
            <p>{tr("No village honours have been published yet.")}</p>
          )}
        </div>
      </section>
      <section className="services-section">
        <h2>{tr("Village services")}</h2>
        <div className="service-grid">
          {[
            [
              Landmark,
              "Village budget",
              "Annual allocations and expenditure plan",
              "budget",
            ],
            [
              FileText,
              "Gram Sabha documents",
              "Meeting notices, agendas and minutes",
              "docs",
            ],
            [
              HandHeart,
              "Government benefits",
              "Ration provisions and health schemes",
              "benefits",
            ],
          ].map(([Icon, title, desc, route]) => (
            <button className="service" onClick={() => go(route)} key={route}>
              <span className="icon-tile sage">
                <Icon size={19} />
              </span>
              <span>
                <b>{tr(title)}</b>
                <small>{tr(desc)}</small>
              </span>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
export function PublicPanchayat({ data }) {
  return (
    <>
      <PageHead
        title="About the Gram Panchayat"
        sub="Sonwadi · Satara district, Maharashtra"
      />
      <div className="detail-grid">
        <Panel>
          <div className="pad">
            <h2>{tr("Serving Sonwadi")}</h2>
            <p>
              {tr(
                "The Panchayat looks after village water supply, drainage, street lighting and local roads. Residents can raise issues with the office and follow the progress of their complaints.",
              )}
            </p>
            <div className="action-row">
              <Btn tone="soft" onClick={() => go("docs")}>
                {tr("Gram Sabha documents")}
              </Btn>
              <Btn tone="soft" onClick={() => go("budget")}>
                {tr("View the budget")}
              </Btn>
            </div>
          </div>
        </Panel>
        <Panel>
          <SectionHead title="Your representatives" />
          {data.officials.map((o) => (
            <div className="list-row" key={o.id}>
              <div className="list-text">
                <b>{displayRecord(o.name)}</b>
                <small>
                  {tr(o.role)} ·{" "}
                  {o.ward === "Village-wide"
                    ? tr(o.ward)
                    : tr("Ward {ward}", { ward: digits(o.ward) })}
                </small>
              </div>
            </div>
          ))}
          {!data.officials.length && (
            <p className="pad">
              {tr("The office has yet to publish its directory.")}
            </p>
          )}
        </Panel>
      </div>
    </>
  );
}
export function Budget({ run }) {
  const doc = documents.find((d) => d.id === "budget");
  return (
    <>
      <PageHead
        title="Village budget"
        sub="Proposed development allocations · Financial year 2026–27"
        action={
          <Btn
            onClick={() =>
              run(() => documentPdf(doc.title, doc.sections, doc.id))
            }
          >
            <Download size={16} /> {tr("Download budget")}
          </Btn>
        }
      />
      <Panel>
        <div className="pad">
          <h2>{tr("Total proposed budget")}</h2>
          <strong className="big-amount">₹{number(1000000)}</strong>
          <p>{tr("Illustrative annual allocations for Sonwadi.")}</p>
        </div>
        <div className="list-items">
          {doc.sections[1].slice(1).map((line) => {
            const [label, amount] = line.split(" — INR ");
            return (
              <div className="list-row" key={label}>
                <span className="list-text">{tr(label)}</span>
                <b>₹{digits(amount)}</b>
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}
