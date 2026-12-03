import { tr } from "../lib/language";
import React from "react";
import {
  House,
  Building2,
  Plus,
  Landmark,
  CircleUserRound,
  Wallet,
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
    ["households", staff ? "Households" : "Household", Building2, household],
    [
      "add",
      staff ? "Add household" : "Complaint",
      Plus,
      staff ? "add-household" : "new-complaint",
    ],
    staff
      ? ["panchayat", "Panchayat", Landmark, "officials"]
      : ["budget", "Budget", Wallet, "budget"],
    ["profile", "Profile", CircleUserRound, "profile"],
  ];
  return (
    <nav
      aria-label={tr("Bottom navigation")}
      className={"bottom-nav" + (collapsed ? " expanded" : "")}
    >
      <div className="bottom-nav-items">
        {destinations.map(([key, label, Icon, destination]) => (
          <a
            key={key}
            href={"#/" + destination}
            className={key === "add" ? "bottom-add" : undefined}
            aria-label={tr(
              key === "add" && staff ? "Add a household" : undefined,
            )}
            aria-current={active === key ? "page" : undefined}
            onClick={dismiss}
          >
            <span className="bottom-icon">
              <Icon aria-hidden="true" size={21} />
            </span>
            <span>{tr(label)}</span>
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
            {tr(
              guest
                ? "Guest access"
                : staff
                  ? "Super admin"
                  : "Resident account",
            )}
          </h2>
          {guest ? (
            <p>
              {tr(
                "Sign in to open your household record or the staff workspace.",
              )}
            </p>
          ) : (
            <InfoRows
              items={[
                ["Workspace", "Sonwadi Gram Panchayat"],
                ["Signed in as", staff ? "Super admin" : "Resident"],
                ...(!staff && household
                  ? [
                      ["House number", household.no],
                      ["Ward", household.ward],
                      ["Family members", household.people.length],
                      ["Owner", household.owner],
                    ]
                  : []),
              ]}
            />
          )}
          <div className="action-row">
            {guest ? (
              <>
                <Btn onClick={() => go("login")}>{tr("Resident sign-in")}</Btn>
                <Btn tone="soft" onClick={() => go("login/staff")}>
                  {tr("Super admin sign-in")}
                </Btn>
              </>
            ) : (
              <Btn tone="soft" onClick={signOut}>
                {tr("Sign out")}
              </Btn>
            )}
          </div>
        </div>
      </Panel>
    </>
  );
}
