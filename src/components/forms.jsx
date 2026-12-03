import React, { useState } from "react";
import { Btn, Field, Modal } from "./common";
import {
  cardTypes,
  roles,
  wards,
  outstanding,
  taxTypes,
  money,
  total,
  findHouse,
  payHousehold,
  saveHouse,
  updateRegister,
} from "../lib/register";
export function Editor({ form, data, close, done }) {
  const house = data.houses.find((h) => h.id === form.houseId);
  const existing =
    form.kind === "house"
      ? house
      : form.kind === "person"
        ? house?.people.find((p) => p.id === form.id)
        : (form.kind === "honour" ? data.honours : data.officials).find(
            (o) => o.id === form.id,
          );
  const [values, setValues] = useState(() => {
    if (form.kind === "house")
      return existing
        ? {
            no: existing.no,
            owner: existing.owner,
            ward: existing.ward,
            address: existing.address,
            property: existing.property,
            families: existing.families,
            card: existing.card,
            health: existing.health,
          }
        : {
            no: "",
            owner: "",
            ward: "01",
            address: "",
            property: "Residential",
            families: 1,
            card: "PHH",
            health: "Review pending",
          };
    if (form.kind === "honour")
      return existing
        ? { ...existing }
        : { name: "", field: "Sport", achievement: "" };
    if (form.kind === "person")
      return existing
        ? { ...existing }
        : { name: "", age: "", relation: "Head", ration: true };
    return existing
      ? { ...existing }
      : { name: "", role: "Ward member", ward: "01" };
  });
  const [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const bind = (k) => ({
    value: values[k],
    onChange: (v) => setValues({ ...values, [k]: v }),
  });
  const noun = {
    house: "household",
    person: "resident",
    official: "Panchayat member",
    honour: "achievement",
  }[form.kind];
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const v = Object.fromEntries(
        Object.entries(values).map(([k, s]) => [
          k,
          typeof s === "string" ? s.trim() : s,
        ]),
      );
      if (Object.values(v).some((x) => x === ""))
        throw Error("Complete each field with a value.");
      await updateRegister((d) => {
        if (form.kind === "house") {
          v.families = Number(v.families);
          saveHouse(d, v, form.houseId);
          return;
        }
        if (form.kind === "person") v.age = Number(v.age);
        const target =
          form.kind === "person" ? findHouse(d, form.houseId) : null;
        const list = target
          ? target.people
          : form.kind === "honour"
            ? d.honours
            : d.officials;
        if (form.id) {
          const i = list.findIndex((x) => x.id === form.id);
          if (i < 0)
            throw Error(
              "This record was removed. Close this form and select another record.",
            );
          list[i] = { ...v, id: form.id };
        } else list.push({ ...v, id: crypto.randomUUID() });
        if (target) target.updated = new Date().toISOString();
      });
      done((existing ? "Updated " : "Added ") + noun + ".");
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }
  return (
    <Modal
      title={(existing ? "Edit " : "Add ") + noun}
      sub={
        form.kind === "person"
          ? "House " + house?.no + " · " + house?.owner
          : "Changes are saved in this browser’s demo register."
      }
      close={close}
    >
      <form onSubmit={submit} className="form-stack">
        {form.kind === "house" ? (
          <>
            <div className="field-grid">
              <Field
                label="House number"
                {...bind("no")}
                required
                maxLength={16}
              />
              <Field label="Ward" {...bind("ward")} options={wards} />
            </div>
            <Field
              label="Owner name"
              {...bind("owner")}
              required
              maxLength={70}
            />
            <Field
              label="Locality or address"
              {...bind("address")}
              required
              maxLength={100}
            />
            <div className="field-grid">
              <Field
                label="Property type"
                options={["Residential", "Mixed use", "Commercial"]}
                {...bind("property")}
              />
              <Field
                label="Households at address"
                type="number"
                min="1"
                max="100"
                required
                {...bind("families")}
              />
              <Field
                label="Ration category"
                options={cardTypes}
                {...bind("card")}
              />
              <Field
                label="Health scheme record"
                options={["Enrolled (demo)", "Review pending", "No record"]}
                {...bind("health")}
              />
            </div>
          </>
        ) : (
          <>
            <Field
              label="Full name"
              required
              maxLength={70}
              {...bind("name")}
            />
            {form.kind === "person" ? (
              <>
                <div className="field-grid">
                  <Field
                    label="Age in years"
                    type="number"
                    min="0"
                    max="125"
                    required
                    {...bind("age")}
                  />
                  <Field
                    label="Relationship"
                    options={[
                      "Head",
                      "Spouse",
                      "Child",
                      "Parent",
                      "Relative",
                      "Other",
                    ]}
                    {...bind("relation")}
                  />
                </div>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={values.ration}
                    onChange={(e) =>
                      setValues({ ...values, ration: e.target.checked })
                    }
                  />{" "}
                  Listed on the ration card
                </label>
              </>
            ) : form.kind === "honour" ? (
              <>
                <Field
                  label="Category"
                  {...bind("field")}
                  options={[
                    "Sport",
                    "Service",
                    "Community",
                    "Education",
                    "Arts",
                  ]}
                />
                <Field
                  label="Achievement"
                  required
                  maxLength={160}
                  {...bind("achievement")}
                />
              </>
            ) : (
              <div className="field-grid">
                <Field label="Office" {...bind("role")} options={roles} />
                <Field
                  label="Ward"
                  {...bind("ward")}
                  options={["Village-wide", ...wards]}
                />
              </div>
            )}
          </>
        )}
        {err && (
          <p role="alert" className="error">
            {err}
          </p>
        )}
        <div className="form-end">
          <Btn type="button" tone="soft" onClick={close}>
            Cancel
          </Btn>
          <Btn disabled={busy} type="submit">
            {busy ? "Saving…" : "Save " + noun}
          </Btn>
        </div>
      </form>
    </Modal>
  );
}
export function DeleteRecord({ form, close, done }) {
  const [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try {
      await updateRegister((d) => {
        if (form.kind === "house") {
          findHouse(d, form.houseId);
          d.houses = d.houses.filter((h) => h.id !== form.houseId);
        } else if (form.kind === "person") {
          const h = findHouse(d, form.houseId);
          h.people = h.people.filter((p) => p.id !== form.id);
          h.updated = new Date().toISOString();
        } else if (form.kind === "honour")
          d.honours = d.honours.filter((o) => o.id !== form.id);
        else d.officials = d.officials.filter((o) => o.id !== form.id);
      });
      done("Record deleted.");
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }
  return (
    <Modal
      title={"Delete " + form.name + "?"}
      sub={
        form.kind === "house"
          ? "This removes the household, its residents, assessments and receipts from this demo register."
          : "This removes the selected record from this demo register."
      }
      close={close}
    >
      {err && <p className="error">{err}</p>}
      <div className="form-end">
        <Btn tone="soft" onClick={close}>
          Cancel
        </Btn>
        <Btn tone="danger" onClick={remove} disabled={busy}>
          Delete record
        </Btn>
      </div>
    </Modal>
  );
}
export function Payment({ house, close, done }) {
  const [owed] = useState(() => outstanding(house)),
    [selected, setSelected] = useState(() =>
      owed.flatMap((v, i) => (v ? [i] : [])),
    ),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState("");
  async function confirm() {
    setBusy(true);
    try {
      await payHousehold(house.id, selected, owed);
      done("Demo payment recorded. Your receipt is ready.");
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }
  return (
    <Modal
      title="Pay household taxes"
      sub={"House " + house.no + " · " + house.owner + " · FY 2026–27"}
      close={close}
    >
      <div className="form-stack">
        {taxTypes.map(
          (k, i) =>
            owed[i] > 0 && (
              <label className="pay-line" key={k}>
                <input
                  type="checkbox"
                  checked={selected.includes(i)}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, i]
                        : selected.filter((j) => j !== i),
                    )
                  }
                />
                {k}
                <b>{money(owed[i])}</b>
              </label>
            ),
        )}
        <p className="notice">
          This is a simulated payment. No money will be transferred.
        </p>
        {err && (
          <p role="alert" className="error">
            {err}
          </p>
        )}
        <Btn disabled={busy || !selected.length || !!err} onClick={confirm}>
          Confirm demo payment · {money(total(selected.map((i) => owed[i])))}
        </Btn>
      </div>
    </Modal>
  );
}
