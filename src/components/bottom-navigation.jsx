import React from "react";
import {
  House,
  Building2,
  Plus,
  Landmark,
  CircleUserRound,
} from "lucide-react";
import { Btn, Panel, PageHead, InfoRows, go } from "./common";

export function BottomNavigation({
  staff,
  home,
  household,
  active,
  dismiss,
  collapsed,
}) {
  const destinations = [
    ["home", "Home", House, home],
    ["households", staff ? "Households" : "My house", Building2, household],
    ["add", "Add household", Plus, "add-household"],
    ["panchayat", "Panchayat", Landmark, "officials"],
    ["profile", "Profile", CircleUserRound, "profile"],
  ];
  return (
    <nav
      aria-label="Bottom navigation"
      className={"bottom-nav" + (collapsed ? " expanded" : "")}
    >
      <div className="bottom-nav-items">
        {destinations.map(([key, label, Icon, destination]) => (
          <a
            key={key}
            href={"#/" + destination}
            className={key === "add" ? "bottom-add" : undefined}
            aria-label={key === "add" ? "Add a household" : undefined}
            aria-current={active === key ? "page" : undefined}
            onClick={dismiss}
          >
            <span className="bottom-icon">
              <Icon aria-hidden="true" size={21} />
            </span>
            <span>{label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

export function Profile({ session, household, signOut }) {
  const staff = session.role === "admin";
  const guest = session.role === "guest";
  return (
    <>
      <PageHead title="Profile" sub="Your access to Sonwadi Gram Panchayat." />
      <Panel className="account-panel">
        <div className="pad">
          <h2>
            {guest
              ? "Guest access"
              : staff
                ? "Panchayat administrator"
                : "Resident account"}
          </h2>
          {guest ? (
            <p>Sign in to open your household record or the staff workspace.</p>
          ) : (
            <InfoRows
              items={[
                ["Workspace", "Sonwadi Gram Panchayat"],
                ["Signed in as", staff ? "Panchayat staff" : "Resident"],
                ...(!staff && household
                  ? [
                      ["House number", household.no],
                      ["Owner", household.owner],
                    ]
                  : []),
              ]}
            />
          )}
          <div className="action-row">
            {guest ? (
              <>
                <Btn onClick={() => go("login")}>Resident sign-in</Btn>
                <Btn tone="soft" onClick={() => go("login/staff")}>
                  Staff sign-in
                </Btn>
              </>
            ) : (
              <Btn tone="soft" onClick={signOut}>
                Sign out
              </Btn>
            )}
          </div>
        </div>
      </Panel>
    </>
  );
}

export function ResidentHome({ householdRoute, signedIn }) {
  return (
    <>
      <PageHead
        title="Sonwadi Gram Panchayat"
        sub="Resident services · Satara district, Maharashtra"
      />
      <div className="stack">
        <Panel>
          <div className="pad">
            <h2>Household services</h2>
            <p>
              View family records, check ration provisions and pay household
              dues.
            </p>
            <Btn onClick={() => go(householdRoute)}>
              {signedIn ? "Open my household" : "Resident sign-in"}
            </Btn>
          </div>
        </Panel>
        <Panel>
          <div className="pad">
            <h2>Village services</h2>
            <div className="action-row">
              <Btn tone="soft" onClick={() => go("docs")}>
                Document library
              </Btn>
              <Btn tone="soft" onClick={() => go("benefits")}>
                Government benefits
              </Btn>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
