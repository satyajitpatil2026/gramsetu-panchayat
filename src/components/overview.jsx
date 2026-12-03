import { tr, digits } from "../lib/language";
import React from "react";
import {
  MessageSquare,
  House,
  Users,
  Wallet,
  Clock3,
  Plus,
  MapPin,
  QrCode,
  FileText,
  Landmark,
  HandHeart,
  ChevronRight,
} from "lucide-react";
import { Btn, Panel, SectionHead, Nameplate, HouseTable, go } from "./common";
import { due, collected, total, number, money } from "../lib/register";
export function Overview({ data, addHouse }) {
  const houses = data.houses,
    people = total(houses.map((h) => h.people.length)),
    pending = houses.filter((h) => due(h) > 0).length;
  const cards = [
    [
      "Households",
      number(houses.length),
      tr("Across {count} village wards", {
        count: digits(new Set(houses.map((h) => h.ward)).size),
      }),
      House,
      "sage",
      "households",
    ],
    [
      "Residents",
      number(people),
      "In the village register",
      Users,
      "blue",
      "residents",
    ],
    [
      "Tax collected",
      money(total(houses.map(collected))),
      "Financial year 2026–27",
      Wallet,
      "ochre",
      "taxes",
    ],
    [
      "Outstanding dues",
      money(total(houses.map(due))),
      tr("{count} households with dues", { count: number(pending) }),
      Clock3,
      "rose",
      "taxes/pending",
    ],
  ];
  const newest = [...houses].sort((a, b) => b.updated.localeCompare(a.updated));
  const featured = newest.find((h) => due(h) > 0) || newest[0];
  return (
    <>
      <div className="village-hero">
        <img className="village-art" src="./village.webp" alt="" />
        <div className="hero-text">
          <div className="hero-location">
            <MapPin size={14} /> {tr("Sonwadi, Satara district")}
          </div>
          <h1>{tr("Village overview")}</h1>
          <p>
            {tr("Your household records and village services at a glance.")}
          </p>
          <Btn onClick={addHouse}>
            <Plus size={16} /> {tr("Add household")}
          </Btn>
        </div>
      </div>
      <div className="stats-grid">
        {cards.map(([name, value, sub, Icon, c, route]) => (
          <button className="stat" onClick={() => go(route)} key={name}>
            <div className="stat-title">
              <span className={"icon-tile " + c}>
                <Icon size={18} />
              </span>
              {tr(name)}
            </div>
            <strong>{value}</strong>
            <small>{tr(sub)}</small>
          </button>
        ))}
      </div>
      <button className="inbox-shortcut" onClick={() => go("complaints")}>
        <span className="icon-tile sage">
          <MessageSquare size={20} />
        </span>
        <span>
          <b>{tr("Resident complaint inbox")}</b>
          <small>
            {tr("{open} open · {count} total", {
              open: number(
                data.complaints.filter((c) => c.status !== "Resolved").length,
              ),
              count: number(data.complaints.length),
            })}
          </small>
        </span>
        <ChevronRight size={17} />
      </button>
      <div className="dashboard-grid">
        <Panel className="registry-panel">
          <SectionHead
            title="Recent households"
            sub="Latest entries in the village register"
            action={
              <button className="text-btn" onClick={() => go("households")}>
                {tr("View all")} <ChevronRight size={14} />
              </button>
            }
          />
          <HouseTable
            houses={newest.slice(0, 5)}
            onHouse={(h) => go("house/" + h.id)}
          />
        </Panel>
        <Panel className="qr-panel">
          <SectionHead
            title="Digital nameplate"
            sub="A scannable identity for each house"
            action={<QrCode className="quiet-icon" size={20} />}
          />
          {featured ? (
            <div className="plate-mount">
              <Nameplate house={featured} />
            </div>
          ) : (
            <p className="notice">
              {tr("Add a household to preview its nameplate.")}
            </p>
          )}
          <Btn
            tone="soft"
            onClick={() => go(featured ? "qr/" + featured.id : "qr")}
          >
            <QrCode size={15} /> {tr("Open QR studio")}
          </Btn>
        </Panel>
      </div>
      <section className="services-section">
        <h2>{tr("Village services")}</h2>
        <div className="service-grid">
          {[
            [
              FileText,
              "Document library",
              "Gram Sabha notices and records",
              "docs",
              "blue",
            ],
            [
              HandHeart,
              "Government benefits",
              "Ration and health schemes",
              "benefits",
              "sage",
            ],
            [
              Landmark,
              "Panchayat members",
              "Elected members and officials",
              "officials",
              "ochre",
            ],
          ].map(([Icon, name, sub, r, c]) => (
            <button key={r} className="service" onClick={() => go(r)}>
              <span className={"icon-tile " + c}>
                <Icon size={20} />
              </span>
              <span>
                <b>{tr(name)}</b>
                <small>{tr(sub)}</small>
              </span>
              <ChevronRight size={15} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
