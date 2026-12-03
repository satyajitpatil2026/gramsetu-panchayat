import { tr, digits, displayRecord, matchesSearch } from "../lib/language";
import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  House,
  FileText,
  Wheat,
  HeartPulse,
  ExternalLink,
  Copy,
} from "lucide-react";
import {
  Btn,
  Panel,
  SectionHead,
  PageHead,
  HouseTable,
  Nameplate,
  SearchBox,
  Avatar,
  Empty,
  Pager,
  InfoRows,
  go,
} from "./common";
import { documents, documentPdf, houseUrl, platePdf } from "../lib/documents";
import {
  wards,
  due,
  taxStatus,
  money,
  day,
  exportRegister,
} from "../lib/register";
export function Registers({ data, view, addHouse, filter = "" }) {
  const [query, q] = useState(""),
    [ward, w] = useState("All wards"),
    [status, s] = useState(filter === "pending" ? "With dues" : "All statuses"),
    [page, p] = useState(1);
  const finance = view === "taxes",
    people = view === "residents",
    term = query.trim().toLowerCase();
  let matches = data.houses.filter(
    (h) =>
      (ward === "All wards" || ward === h.ward) &&
      (!finance ||
        status === "All statuses" ||
        (status === "With dues" ? due(h) > 0 : taxStatus(h) === "Paid")),
  );
  const searchHouse = (h) =>
    matchesSearch(
      term,
      h.no,
      h.owner,
      h.address,
      "house " + h.no,
      tr("House {no}", { no: h.no }),
    );
  const records = people
    ? matches.flatMap((h) =>
        h.people
          .filter((x) => searchHouse(h) || matchesSearch(term, x.name))
          .map((x) => ({ house: h, person: x })),
      )
    : matches.filter(searchHouse);
  const size = 12,
    actual = Math.min(page, Math.max(1, Math.ceil(records.length / size))),
    slice = records.slice((actual - 1) * size, actual * size);
  return (
    <>
      <PageHead
        title={
          finance
            ? "Tax collections"
            : people
              ? "Resident register"
              : "Household register"
        }
        sub={
          finance
            ? "Review assessments, outstanding dues and payment receipts."
            : people
              ? "Find residents and open their household record."
              : "Search and manage houses across all village wards."
        }
        action={
          !finance &&
          !people && (
            <Btn onClick={addHouse}>
              <Plus size={16} /> {tr("Add household")}
            </Btn>
          )
        }
      />
      <Panel>
        <div className="toolbar">
          <SearchBox
            value={query}
            onChange={(v) => {
              q(v);
              p(1);
            }}
            placeholder={
              people
                ? "Search residents or house number…"
                : "Search by name, house or locality…"
            }
          />
          <select
            aria-label={tr("Filter by ward")}
            value={ward}
            onChange={(e) => {
              w(e.target.value);
              p(1);
            }}
          >
            <option value="All wards">{tr("All wards")}</option>
            {wards.map((x) => (
              <option key={x} value={x}>
                {tr("Ward")} {digits(x)}
              </option>
            ))}
          </select>
          {finance && (
            <select
              aria-label={tr("Filter by payment status")}
              value={status}
              onChange={(e) => {
                s(e.target.value);
                p(1);
              }}
            >
              {["All statuses", "With dues", "Paid"].map((x) => (
                <option key={x} value={x}>
                  {tr(x)}
                </option>
              ))}
            </select>
          )}
        </div>
        {people ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{tr("Resident")}</th>
                  <th>{tr("House")}</th>
                  <th>{tr("Ward")}</th>
                  <th>{tr("Age")}</th>
                </tr>
              </thead>
              <tbody>
                {slice.map(({ house: h, person: x }, i) => (
                  <tr
                    key={x.id}
                    onClick={() => go("house/" + h.id + "/residents")}
                  >
                    <td>
                      <div className="person-cell">
                        <Avatar name={x.name} idx={i} />
                        <button
                          className="record-link"
                          onClick={() => go("house/" + h.id + "/residents")}
                        >
                          {displayRecord(x.name)}
                        </button>
                      </div>
                    </td>
                    <td>#{digits(h.no)}</td>
                    <td>{digits(h.ward)}</td>
                    <td>{digits(x.age)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!records.length && (
              <Empty>{tr("No residents match your search.")}</Empty>
            )}
          </div>
        ) : (
          <HouseTable
            houses={slice}
            finance={finance ? (h) => money(due(h)) : false}
            onHouse={(h) => go("house/" + h.id + (finance ? "/taxes" : ""))}
          />
        )}
        <Pager page={actual} setPage={p} count={records.length} />
      </Panel>
      {finance && (
        <p className="footnote">
          {tr(
            "FY 2026–27 · Illustrative assessments for property, water, sanitation and lighting.",
          )}{" "}
          <a
            href="https://www.indiacode.nic.in/bitstream/123456789/19645/3/maharashtra_village_panchayats.pdf"
            target="_blank"
            rel="noreferrer"
          >
            {tr("Maharashtra Village Panchayats Act, section 124")}
          </a>
        </p>
      )}
    </>
  );
}
export function Officials({ data, edit, remove, canManage }) {
  return (
    <>
      <PageHead
        title="Panchayat members"
        sub="Sonwadi Gram Panchayat · Satara district, Maharashtra"
        action={
          canManage && (
            <Btn onClick={() => edit({ kind: "official" })}>
              <Plus size={16} /> {tr("Add member")}
            </Btn>
          )
        }
      />
      <Panel>
        <div className="list-items">
          {data.officials.map((o, i) => (
            <div className="list-row" key={o.id}>
              <Avatar name={o.name} idx={i} />
              <div className="list-text">
                <b>{displayRecord(o.name)}</b>
                <small>
                  {tr(o.role)} ·{" "}
                  {o.ward === "Village-wide"
                    ? tr(o.ward)
                    : tr("Ward {ward}", { ward: digits(o.ward) })}
                </small>
              </div>
              {canManage && (
                <>
                  <button
                    className="icon-btn"
                    aria-label={tr("Edit {name}", {
                      name: displayRecord(o.name),
                    })}
                    onClick={() => edit({ kind: "official", id: o.id })}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-btn danger-icon"
                    aria-label={tr("Delete {name}", {
                      name: displayRecord(o.name),
                    })}
                    onClick={() =>
                      remove({ kind: "official", id: o.id, name: o.name })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
            </div>
          ))}
          {!data.officials.length && (
            <Empty>{tr("No Panchayat members have been added.")}</Empty>
          )}
        </div>
      </Panel>
    </>
  );
}
export function Library({ run }) {
  const [query, q] = useState("");
  const list = documents.filter((x) =>
    matchesSearch(query, x.title, x.category),
  );
  return (
    <>
      <PageHead
        title="Document library"
        sub="Download Gram Sabha notices, meeting minutes and village service guides."
      />
      <Panel>
        <div className="toolbar">
          <SearchBox
            value={query}
            onChange={q}
            placeholder={tr("Search documents…")}
          />
        </div>
        <div className="list-items">
          {list.map((d) => (
            <div className="list-row" key={d.id}>
              <span className="icon-tile ochre">
                <FileText size={21} />
              </span>
              <div className="list-text">
                <b>{tr(d.title)}</b>
                <small>
                  {tr(d.category)} · {day(d.date)}
                </small>
                <p>{tr(d.summary)}</p>
              </div>
              <Btn
                tone="soft"
                aria-label={tr("Download {title} PDF", { title: tr(d.title) })}
                onClick={() =>
                  run(() => documentPdf(d.title, d.sections, d.id))
                }
              >
                <Download size={15} />
                <span className="optional">{tr("PDF")}</span>
              </Btn>
            </div>
          ))}
          {!list.length && (
            <Empty>{tr("No documents match your search.")}</Empty>
          )}
        </div>
      </Panel>
    </>
  );
}
export function Benefits() {
  return (
    <>
      <PageHead
        title="Government benefits"
        sub="Ration provisions and health scheme information for village households."
      />
      <div className="benefit-grid">
        <Panel>
          <div className="pad">
            <span className="icon-tile ochre">
              <Wheat />
            </span>
            <h2>{tr("Foodgrain entitlements")}</h2>
            <p>
              {tr(
                "Under the National Food Security Act, AAY households receive 35 kg of foodgrains per month. PHH members receive 5 kg per enrolled person per month.",
              )}
            </p>
            <a
              className="source-link"
              href="https://mahafood.gov.in/en/national-food-security-act-2013/"
              target="_blank"
              rel="noreferrer"
            >
              {tr("Maharashtra Food Department")} <ExternalLink size={14} />
            </a>
          </div>
        </Panel>
        <Panel>
          <div className="pad">
            <span className="icon-tile sage">
              <HeartPulse />
            </span>
            <h2>{tr("Health assurance")}</h2>
            <p>
              {tr(
                "Mahatma Jyotirao Phule Jan Arogya Yojana supports treatment at empanelled hospitals. Check the official portal for covered procedures, eligibility and hospital details.",
              )}
            </p>
            <a
              className="source-link"
              href="https://www.jeevandayee.gov.in/"
              target="_blank"
              rel="noreferrer"
            >
              {tr("MJPJAY scheme portal")} <ExternalLink size={14} />
            </a>
          </div>
        </Panel>
      </div>
    </>
  );
}
export function Studio({ data, initialId, run, notify }) {
  const [search, setSearch] = useState(""),
    [id, setId] = useState(
      initialId ||
        data.houses.find((h) => due(h) > 0)?.id ||
        data.houses[0]?.id,
    );
  const h = data.houses.find((x) => x.id === id),
    found = data.houses.filter((x) =>
      matchesSearch(search, x.no, x.owner, x.address),
    );
  return (
    <>
      <PageHead
        title="QR nameplate studio"
        sub="Select a household and download a print-ready nameplate for its entrance."
      />
      <div className="studio-grid">
        <Panel>
          <SectionHead title="Choose a household" />
          <div className="pad-x">
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder={tr("Search by house or owner…")}
            />
          </div>
          <div className="house-picker">
            {found.slice(0, 50).map((x) => (
              <button
                key={x.id}
                className={x.id === id ? "chosen" : ""}
                onClick={() => setId(x.id)}
              >
                <House size={17} />
                <span>
                  <b>
                    {tr("House #")}
                    {digits(x.no)}
                  </b>
                  <small>
                    {displayRecord(x.owner)} · {tr("Ward")} {digits(x.ward)}
                  </small>
                </span>
              </button>
            ))}
            {found.length > 50 && (
              <p className="footnote">
                {tr("Showing the first 50 matches. Search for another house.")}
              </p>
            )}
            {!found.length && <Empty>{tr("No matching houses.")}</Empty>}
          </div>
        </Panel>
        <Panel>
          <SectionHead
            title="Nameplate preview"
            sub="208 × 112 mm · Landscape PDF"
          />
          {h ? (
            <>
              <div className="plate-mount studio-mount">
                <Nameplate house={h} full />
              </div>
              <div className="pad">
                <InfoRows
                  items={[
                    ["Property type", h.property],
                    ["Households at address", h.families],
                    ["Registered residents", h.people.length],
                    ["Ration category", h.card],
                  ]}
                />
                <div className="action-row">
                  <Btn onClick={() => run(() => platePdf(h))}>
                    <Download size={15} /> {tr("Download PDF")}
                  </Btn>
                  <Btn
                    tone="soft"
                    onClick={() =>
                      run(async () => {
                        await navigator.clipboard.writeText(houseUrl(h));
                        notify("Household link copied.");
                      })
                    }
                  >
                    <Copy size={15} /> {tr("Copy link")}
                  </Btn>
                  <a
                    className="text-btn"
                    href={houseUrl(h)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {tr("Test scan")} <ExternalLink size={14} />
                  </a>
                </div>
                <p className="footnote">
                  {tr(
                    "The QR contains the house link. A published register makes newly added houses available on other devices.",
                  )}
                </p>
              </div>
            </>
          ) : (
            <Empty>{tr("Choose a household to create its nameplate.")}</Empty>
          )}
        </Panel>
      </div>
    </>
  );
}
export function DemoInfo({ data }) {
  return (
    <>
      <PageHead
        title="Demo workspace"
        sub="A fictional village register for presentations and walkthroughs."
      />
      <Panel>
        <div className="pad">
          <h2>{tr("Where edits are saved")}</h2>
          <p>
            {tr(
              "Changes persist after refresh and appear in other tabs of this browser. Each device starts from the published village register. Use fictional household details throughout the demo.",
            )}
          </p>
          <h2>{tr("Share a revised register")}</h2>
          <p>
            {tr("Download the updated register, replace")}{" "}
            <code>public/register.json</code>{" "}
            {tr("in the GitHub repository, and commit to")} <code>main</code>
            {tr(
              ". GitHub Pages deploys it automatically. Refresh the site on each device to load the new published version, which replaces that device’s earlier demo edits. Printed house links stay the same.",
            )}
          </p>
          <Btn tone="soft" onClick={() => exportRegister(data)}>
            <Download size={16} /> {tr("Export demo register")}
          </Btn>
        </div>
      </Panel>
    </>
  );
}
