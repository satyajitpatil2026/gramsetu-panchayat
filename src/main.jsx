import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  House,
  Users,
  Wallet,
  QrCode,
  FileText,
  HandHeart,
  Landmark,
  ChevronRight,
  PanelLeft,
  CalendarDays,
  ExternalLink,
  LogOut,
  UserRound,
  CheckCircle2,
  X,
  FlaskConical,
} from "lucide-react";
import { getRegister, subscribe, day } from "./lib/register";
import { Brand, Btn, Panel, go } from "./components/common";
import {
  Dialog,
  DialogContent,
  DialogNavigationContext,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog";
import {
  BottomNavigation,
  Profile,
  ResidentHome,
} from "./components/bottom-navigation";
import { Overview } from "./components/overview";
import {
  Registers,
  Officials,
  Studio,
  Library,
  Benefits,
  DemoInfo,
} from "./components/sections";
import { Household, Login } from "./components/household";
import { Editor, DeleteRecord, Payment } from "./components/forms";
import "./index.css";
const groups = [
  [
    "Workspace",
    [
      ["overview", "Overview", LayoutDashboard],
      ["households", "Households", House],
      ["residents", "Residents", Users],
      ["taxes", "Tax collections", Wallet],
    ],
  ],
  [
    "Village services",
    [
      ["qr", "QR nameplates", QrCode],
      ["benefits", "Government benefits", HandHeart],
      ["docs", "Document library", FileText],
      ["officials", "Panchayat members", Landmark],
    ],
  ],
];
const titles = Object.fromEntries(
  groups.flatMap(([, items]) => items.map(([r, l]) => [r, l])),
);
Object.assign(titles, {
  house: "Household record",
  resident: "Resident portal",
  login: "Sign in",
  workspace: "Demo workspace",
  profile: "Profile",
  home: "Home",
  "add-household": "Add household",
});
const route = () =>
  location.hash.slice(1).replace(/^\//, "").split("/").filter(Boolean);
function initialSession() {
  try {
    const v = JSON.parse(sessionStorage.getItem("gramsetu-session"));
    if (v) return v;
  } catch {}
  return {
    role: [
      "login",
      "resident",
      "home",
      "profile",
      "add-household",
      "officials",
    ].includes(route()[0])
      ? "guest"
      : "admin",
  };
}
const narrowScreen = window.matchMedia("(max-width: 900px)");
function App() {
  const [path, changePath] = useState(route),
    [session, setSession] = useState(initialSession),
    [data, setData] = useState(null),
    [loadError, setLoadError] = useState(""),
    [modal, setModal] = useState(null),
    [drawer, setDrawer] = useState(false),
    [mobile, setMobile] = useState(narrowScreen.matches),
    [collapsed, collapse] = useState(false),
    [toast, setToast] = useState(null),
    toggleRef = useRef(),
    timer = useRef(),
    main = useRef();
  const [r = "overview", id, tab] = path;
  useEffect(() => {
    sessionStorage.setItem("gramsetu-session", JSON.stringify(session));
  }, [session]);
  useEffect(() => {
    function resize(e) {
      setMobile(e.matches);
      if (!e.matches) setDrawer(false);
    }
    narrowScreen.addEventListener("change", resize);
    return () => narrowScreen.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    function onHash() {
      changePath(route());
      setDrawer(false);
      setModal(null);
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    let current = true;
    async function retrieve() {
      try {
        const d = await getRegister();
        if (current) {
          setData(d);
          setLoadError("");
        }
      } catch (e) {
        if (current) setLoadError(e.message);
      }
    }
    retrieve();
    const unsub = subscribe(retrieve);
    return () => {
      current = false;
      unsub();
    };
  }, []);
  function notify(message, bad = false) {
    setToast({ message, bad });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4800);
  }
  async function run(fn) {
    try {
      await fn();
    } catch (e) {
      notify(e.message || "Could not complete the action. Please retry.", true);
    }
  }
  function auth(role, houseId) {
    const s = { role, houseId };
    setSession(s);
  }
  function signIn(role, houseId) {
    auth(role, houseId);
    go(
      role === "admin"
        ? r === "add-household"
          ? "add-household"
          : "overview"
        : "resident/" + houseId,
    );
  }
  function signOut() {
    auth("guest");
    setDrawer(false);
    setModal(null);
    go("login");
  }
  const publicRoute = r === "resident" || r === "login",
    admin = session.role === "admin" && !publicRoute;
  const chosenRoute =
    !admin &&
    !publicRoute &&
    ![
      "benefits",
      "docs",
      "officials",
      "profile",
      "home",
      "add-household",
    ].includes(r)
      ? session.role === "resident"
        ? "resident"
        : "login"
      : r;
  const accessId = chosenRoute === "resident" ? id || session.houseId : null;
  const residentOpen =
    chosenRoute === "resident" &&
    session.role === "resident" &&
    session.houseId === accessId;
  function edit(form) {
    if (admin) setModal({ type: "edit", ...form });
  }
  function remove(form) {
    if (admin) setModal({ type: "delete", ...form });
  }
  function done(msg) {
    const redirect = modal?.type === "delete" && modal.kind === "house";
    setModal(null);
    notify(msg);
    if (redirect || r === "add-household") go("households");
  }
  const active = chosenRoute === "house" ? "households" : chosenRoute;
  const navGroups = admin
    ? groups
    : [
        [
          "Resident services",
          [
            [
              session.role === "resident"
                ? "resident/" + session.houseId
                : "login",
              session.role === "resident" ? "My household" : "Sign in",
              House,
            ],
            ["benefits", "Government benefits", HandHeart],
            ["docs", "Document library", FileText],
          ],
        ],
      ];
  const staff = session.role === "admin";
  const resident = session.role === "resident";
  const householdRoute = staff
    ? "households"
    : resident
      ? "resident/" + session.houseId
      : r === "resident" && id
        ? "resident/" + id
        : "login";
  const bottomActive = {
    overview: "home",
    home: "home",
    households: "households",
    house: "households",
    resident: "households",
    officials: "panchayat",
    profile: "profile",
    login: "profile",
    "add-household": "add",
  }[chosenRoute];
  const bottomNav = (
    <BottomNavigation
      staff={staff}
      home={staff ? "overview" : "home"}
      household={householdRoute}
      collapsed={collapsed}
      active={
        modal?.kind === "house" && modal.type === "edit" && !modal.houseId
          ? "add"
          : bottomActive
      }
      dismiss={() => {
        setDrawer(false);
        setModal(null);
      }}
    />
  );
  function navigation() {
    return (
      <>
        <Brand />
        <div className="village-selector">
          <span className="village-icon">
            <Landmark size={17} />
          </span>
          <div>
            <b>Sonwadi</b>
            <small>Gram Panchayat</small>
          </div>
        </div>
        <nav aria-label="Village menu">
          {navGroups.map(([label, items]) => (
            <div className="nav-group" key={label}>
              <h3>{label}</h3>
              {items.map(([key, name, Icon]) => (
                <a
                  href={"#/" + key}
                  aria-current={
                    active === key.split("/")[0] ? "page" : undefined
                  }
                  className={active === key.split("/")[0] ? "active" : ""}
                  key={key}
                  onClick={() => setDrawer(false)}
                >
                  <Icon size={18} />
                  <span>{name}</span>
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bottom">
          {admin && (
            <a href="#/login" className="portal-link">
              <UserRound size={17} /> Resident portal <ExternalLink size={13} />
            </a>
          )}
          {admin && (
            <a href="#/workspace" className="demo-link">
              <FlaskConical size={14} /> Demo workspace
            </a>
          )}
          <div className="identity">
            <span className="admin-avatar">
              {admin ? "AD" : session.role === "resident" ? "RS" : "GP"}
            </span>
            <div>
              <b>
                {admin
                  ? "Administrator"
                  : session.role === "resident"
                    ? "Resident"
                    : "Guest"}
              </b>
              <small>{admin ? "Panchayat office" : "Citizen services"}</small>
            </div>
            {session.role !== "guest" && (
              <button
                className="icon-btn"
                aria-label="Sign out"
                onClick={signOut}
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </div>
      </>
    );
  }
  const title = titles[chosenRoute] || "Page unavailable";
  useEffect(() => {
    document.title = title + " · GramSetu";
  }, [title]);
  const addHouse = () => edit({ kind: "house" });
  let content;
  if (!data)
    content = (
      <Panel>
        <div className="pad">
          {loadError ? (
            <>
              <h2>Unable to open the demo register</h2>
              <p>{loadError}</p>
              <Btn onClick={() => location.reload()}>Retry</Btn>
            </>
          ) : (
            <p>Opening the village register…</p>
          )}
        </div>
      </Panel>
    );
  else if (
    (chosenRoute === "add-household" && !admin) ||
    chosenRoute === "login" ||
    (chosenRoute === "resident" && !residentOpen)
  )
    content = (
      <Login
        key={r + "/" + id}
        data={data}
        houseId={r === "resident" ? id : null}
        onLogin={signIn}
        staffDefault={
          r === "add-household" || (r === "login" && id === "staff")
        }
      />
    );
  else if (chosenRoute === "profile")
    content = (
      <Profile
        session={session}
        household={data.houses.find((h) => h.id === session.houseId)}
        signOut={signOut}
      />
    );
  else if (chosenRoute === "home")
    content = (
      <ResidentHome householdRoute={householdRoute} signedIn={resident} />
    );
  else if (chosenRoute === "overview")
    content = <Overview data={data} addHouse={addHouse} />;
  else if (
    ["households", "taxes", "residents", "add-household"].includes(chosenRoute)
  )
    content = (
      <Registers
        key={r + "/" + id}
        data={data}
        view={r === "add-household" ? "households" : r}
        addHouse={addHouse}
        filter={id}
      />
    );
  else if (["house", "resident"].includes(chosenRoute)) {
    const hid = admin ? id : accessId,
      section = ["details", "residents", "taxes", "ration"].includes(tab)
        ? tab
        : "details";
    content = (
      <Household
        h={data.houses.find((x) => x.id === hid)}
        admin={admin}
        tab={section}
        edit={edit}
        remove={remove}
        pay={(h) => setModal({ type: "pay", houseId: h.id })}
        run={run}
        onTab={(value) =>
          go((admin ? "house/" : "resident/") + hid + "/" + value)
        }
      />
    );
  } else if (chosenRoute === "officials")
    content = (
      <Officials data={data} edit={edit} remove={remove} canManage={admin} />
    );
  else if (chosenRoute === "qr")
    content = (
      <Studio key={id} data={data} initialId={id} run={run} notify={notify} />
    );
  else if (chosenRoute === "docs") content = <Library run={run} />;
  else if (chosenRoute === "benefits") content = <Benefits />;
  else if (chosenRoute === "workspace") content = <DemoInfo data={data} />;
  else
    content = (
      <Panel>
        <div className="pad">
          <h1>Page unavailable</h1>
          <Btn onClick={() => go("overview")}>Open overview</Btn>
        </div>
      </Panel>
    );
  const paying =
    modal?.type === "pay"
      ? data?.houses.find((h) => h.id === modal.houseId)
      : null;
  const addFromRoute = !!data && admin && r === "add-household";
  const editor =
    modal?.type === "edit"
      ? modal
      : addFromRoute
        ? { type: "edit", kind: "house" }
        : null;
  function closeEditor() {
    setModal(null);
    if (addFromRoute) go("households");
  }
  return (
    <DialogNavigationContext.Provider value={bottomNav}>
      <div className={"app " + (collapsed ? "sidebar-collapsed" : "")}>
        <a
          href="#main-content"
          className="skip-link"
          onClick={(e) => {
            e.preventDefault();
            main.current?.focus();
          }}
        >
          Skip to content
        </a>
        <aside className="sidebar">{navigation()}</aside>
        <Dialog open={drawer} onOpenChange={setDrawer}>
          <DialogContent
            placement="drawer"
            className="mobile-drawer"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              toggleRef.current?.focus({ preventScroll: true });
            }}
          >
            <DialogTitle className="sr-only">Village navigation</DialogTitle>
            <DialogDescription className="sr-only">
              Choose a village service.
            </DialogDescription>
            {navigation()}
          </DialogContent>
        </Dialog>
        <div className="main-shell">
          <header className="topbar">
            <button
              ref={toggleRef}
              className="icon-btn sidebar-toggle"
              aria-label="Toggle navigation"
              aria-expanded={mobile ? drawer : !collapsed}
              onClick={() => (mobile ? setDrawer(true) : collapse(!collapsed))}
            >
              <PanelLeft size={18} />
            </button>
            <i className="top-rule" />
            <span className="crumb-first">
              {admin ? "Workspace" : "Village portal"}
            </span>
            <ChevronRight size={13} className="crumb-arrow" />
            <b className="crumb-last">{title}</b>
            <div className="top-right">
              <span className="header-date">
                <CalendarDays size={15} />
                {day(new Date())}
              </span>
              <span className="demo-badge">
                <i /> Demo mode
              </span>
            </div>
          </header>
          <main id="main-content" ref={main} tabIndex="-1">
            {content}
          </main>
          <footer className="footer">
            <span>GramSetu · Sonwadi Gram Panchayat</span>
            <span>Satara, Maharashtra</span>
          </footer>
        </div>
        {!drawer && !modal && !addFromRoute && bottomNav}
        {editor && admin && (
          <Editor
            key={[editor.kind, editor.houseId, editor.id].join("/")}
            form={editor}
            data={data}
            close={closeEditor}
            done={done}
          />
        )}
        {modal?.type === "delete" && admin && (
          <DeleteRecord form={modal} close={() => setModal(null)} done={done} />
        )}
        {paying && (
          <Payment house={paying} close={() => setModal(null)} done={done} />
        )}
        {toast && (
          <div className={"toast " + (toast.bad ? "bad" : "")} role="status">
            <CheckCircle2 size={18} />
            {toast.message}
            <button aria-label="Dismiss message" onClick={() => setToast(null)}>
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </DialogNavigationContext.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
