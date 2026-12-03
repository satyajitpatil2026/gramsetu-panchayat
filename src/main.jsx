import {
  tr,
  getLanguage,
  subscribeLanguage,
  setLanguage,
  localizeValidation,
  clearValidation,
  errorText,
} from "./lib/language";
import React, {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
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
  Languages,
  MessageSquare,
  LogIn,
} from "lucide-react";
import { getRegister, subscribe, day, endSession } from "./lib/register";
import { Brand, Btn, Panel, go } from "./components/common";
import {
  Dialog,
  DialogContent,
  DialogNavigationContext,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog";
import { BottomNavigation, Profile } from "./components/bottom-navigation";
import { VillageHome, PublicPanchayat, Budget } from "./components/village";
import { ComplaintForm, Complaints } from "./components/complaints";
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
      ["complaints", "Complaint inbox", MessageSquare],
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
  "new-complaint": "Raise a complaint",
  panchayat: "Gram Panchayat",
  budget: "Village budget",
  restricted: "Access restricted",
});
const route = () =>
  location.hash.slice(1).replace(/^\//, "").split("/").filter(Boolean);
const adminRoutes = [
  "overview",
  "households",
  "residents",
  "taxes",
  "qr",
  "workspace",
  "house",
  "add-household",
];
function viewRoute(requested, session, id) {
  if (requested === "officials" && session.role !== "admin") return "panchayat";
  if (requested === "overview" && session.role === "guest") return "home";
  if (adminRoutes.includes(requested) && session.role !== "admin")
    return session.role === "guest" ? "login" : "restricted";
  if (requested === "resident") {
    if (session.role !== "resident") return "login";
    if (id && id !== session.houseId) return "restricted";
  }
  if (["new-complaint", "complaints"].includes(requested)) {
    if (session.role === "guest") return "login";
    if (session.role === "admin") return "complaints";
  }
  return requested;
}
const narrowScreen = window.matchMedia("(max-width: 900px)");
function App() {
  const language = useSyncExternalStore(subscribeLanguage, getLanguage);
  const [path, changePath] = useState(route),
    [view, setView] = useState({ session: { role: "guest" }, data: null }),
    [loadError, setLoadError] = useState(""),
    [modal, setModal] = useState(null),
    [drawer, setDrawer] = useState(false),
    [mobile, setMobile] = useState(narrowScreen.matches),
    [collapsed, collapse] = useState(false),
    [toast, setToast] = useState(null),
    toggleRef = useRef(),
    timer = useRef(),
    main = useRef();
  const { session, data } = view;
  const [r = "home", id, tab] = path;
  const viewRequest = useRef(0);
  useEffect(() => {
    setModal(null);
    setDrawer(false);
  }, [session.role, session.houseId]);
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
        const revision = ++viewRequest.current;
        const d = await getRegister();
        if (current && revision === viewRequest.current) {
          setView(d);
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
  function signIn(next) {
    viewRequest.current++;
    setView(next);
    if (next.session.role === "admin")
      go(adminRoutes.includes(r) ? path.join("/") : "overview");
    else
      go(
        ["new-complaint", "complaints"].includes(r)
          ? r
          : "resident/" + next.session.houseId,
      );
  }
  async function signOut() {
    viewRequest.current++;
    setView({ session: { role: "guest" }, data: null });
    setModal(null);
    setDrawer(false);
    go("home");
    try {
      setView(await endSession());
    } catch (e) {
      setLoadError(e.message);
    }
  }
  const admin = session.role === "admin",
    resident = session.role === "resident";
  const chosenRoute = viewRoute(r, session, id);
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
  const householdRoute = admin
    ? "households"
    : resident
      ? "resident/" + session.houseId
      : r === "resident" && id
        ? "resident/" + id
        : "login";
  const navGroups = admin
    ? groups
    : [
        [
          "Village",
          [
            ["home", "Village home", House],
            ["panchayat", "Gram Panchayat", Landmark],
            ["budget", "Village budget", Wallet],
            ["docs", "Document library", FileText],
            ["benefits", "Government benefits", HandHeart],
          ],
        ],
        resident
          ? [
              "Resident services",
              [
                [householdRoute, "My household", Users],
                ["complaints", "My complaints", MessageSquare],
              ],
            ]
          : [
              "Sign in",
              [
                ["login", "Resident sign-in", UserRound],
                ["login/staff", "Super admin sign-in", LogIn],
              ],
            ],
      ];
  const bottomActive = {
    overview: "home",
    home: "home",
    households: "households",
    house: "households",
    resident: "households",
    officials: "panchayat",
    budget: "budget",
    "new-complaint": "add",
    complaints: admin ? undefined : "add",
    profile: "profile",
    login: "profile",
    "add-household": "add",
  }[chosenRoute];
  const bottomNav = (
    <BottomNavigation
      staff={admin}
      home={admin ? "overview" : "home"}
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
            <b>{tr("Sonwadi")}</b>
            <small>{tr("Gram Panchayat")}</small>
          </div>
        </div>
        <nav aria-label={tr("Village menu")}>
          {navGroups.map(([label, items]) => (
            <div className="nav-group" key={label}>
              <h3>{tr(label)}</h3>
              {items.map(([key, name, Icon]) => (
                <a
                  href={"#/" + key}
                  aria-current={
                    (
                      key.startsWith("login")
                        ? chosenRoute === "login" &&
                          key === (id === "staff" ? "login/staff" : "login")
                        : active === key.split("/")[0]
                    )
                      ? "page"
                      : undefined
                  }
                  className={
                    (
                      key.startsWith("login")
                        ? chosenRoute === "login" &&
                          key === (id === "staff" ? "login/staff" : "login")
                        : active === key.split("/")[0]
                    )
                      ? "active"
                      : ""
                  }
                  key={key}
                  onClick={() => setDrawer(false)}
                >
                  <Icon size={18} />
                  <span>{tr(name)}</span>
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bottom">
          {admin && (
            <a href="#/home" className="portal-link">
              <Landmark size={17} /> {tr("Public village page")}{" "}
              <ExternalLink size={13} />
            </a>
          )}
          {admin && (
            <a href="#/workspace" className="demo-link">
              <FlaskConical size={14} /> {tr("Demo workspace")}
            </a>
          )}
          <div className="identity">
            <span className="admin-avatar">
              {tr(admin ? "AD" : session.role === "resident" ? "RS" : "GP")}
            </span>
            <div>
              <b>
                {tr(
                  admin
                    ? "Super admin"
                    : session.role === "resident"
                      ? "Resident"
                      : "Guest",
                )}
              </b>
              <small>
                {tr(admin ? "Panchayat office" : "Citizen services")}
              </small>
            </div>
            {session.role !== "guest" && (
              <button
                className="icon-btn"
                aria-label={tr("Sign out")}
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
  const title =
    chosenRoute === "complaints" && resident
      ? "My complaints"
      : titles[chosenRoute] || "Page unavailable";
  useEffect(() => {
    document.title = tr(title) + " · " + tr("GramSetu");
  }, [title, language]);
  const addHouse = () => edit({ kind: "house" });
  let content;
  if (!data)
    content = (
      <Panel>
        <div className="pad">
          {loadError ? (
            <>
              <h2>{tr("Unable to open the demo register")}</h2>
              <p>{errorText(loadError)}</p>
              <Btn onClick={() => location.reload()}>{tr("Retry")}</Btn>
            </>
          ) : (
            <p>{tr("Opening the village register…")}</p>
          )}
        </div>
      </Panel>
    );
  else if (chosenRoute === "login") {
    const staff =
      (r === "login" && id === "staff") ||
      (adminRoutes.includes(r) && r !== "overview");
    content = (
      <Login
        key={r + "/" + id}
        houseId={r === "resident" ? id : null}
        staff={staff}
        onLogin={signIn}
        reason={
          ["new-complaint", "complaints"].includes(r)
            ? "Sign in to report an issue or track your household’s complaints."
            : ""
        }
      />
    );
  } else if (chosenRoute === "restricted")
    content = (
      <Panel>
        <div className="pad">
          <h1>{tr("Access restricted")}</h1>
          <p>
            {tr(
              "Your resident account opens your own household and family records.",
            )}
          </p>
          <Btn onClick={() => go(householdRoute)}>
            {tr("Open my household")}
          </Btn>
        </div>
      </Panel>
    );
  else if (chosenRoute === "new-complaint")
    content = <ComplaintForm house={data.houses[0]} done={notify} />;
  else if (chosenRoute === "complaints")
    content = (
      <Complaints
        items={data.complaints}
        admin={admin}
        run={run}
        notify={notify}
      />
    );
  else if (chosenRoute === "budget") content = <Budget run={run} />;
  else if (chosenRoute === "panchayat")
    content = <PublicPanchayat data={data} />;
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
      <VillageHome data={data} session={session} edit={edit} remove={remove} />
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
    const hid = admin ? id : session.houseId,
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
          <h1>{tr("Page unavailable")}</h1>
          <Btn onClick={() => go("overview")}>{tr("Open overview")}</Btn>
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
      <div
        className={"app " + (collapsed ? "sidebar-collapsed" : "")}
        onInvalidCapture={localizeValidation}
        onInputCapture={clearValidation}
      >
        <a
          href="#main-content"
          className="skip-link"
          onClick={(e) => {
            e.preventDefault();
            main.current?.focus();
          }}
        >
          {tr("Skip to content")}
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
            <DialogTitle className="sr-only">
              {tr("Village navigation")}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {tr("Choose a village service.")}
            </DialogDescription>
            {navigation()}
          </DialogContent>
        </Dialog>
        <div className="main-shell">
          <header className="topbar">
            <button
              ref={toggleRef}
              className="icon-btn sidebar-toggle"
              aria-label={tr("Toggle navigation")}
              aria-expanded={mobile ? drawer : !collapsed}
              onClick={() => (mobile ? setDrawer(true) : collapse(!collapsed))}
            >
              <PanelLeft size={18} />
            </button>
            <i className="top-rule" />
            <span className="crumb-first">
              {tr(admin ? "Workspace" : "Village portal")}
            </span>
            <ChevronRight size={13} className="crumb-arrow" />
            <b className="crumb-last">{tr(title)}</b>
            <div className="top-right">
              <label className="language-control">
                <Languages aria-hidden="true" size={16} />
                <select
                  aria-label="Language / भाषा"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option lang="en" value="en">
                    English
                  </option>
                  <option lang="mr" value="mr">
                    मराठी
                  </option>
                </select>
              </label>
              <span className="header-date">
                <CalendarDays size={15} />
                {day(new Date())}
              </span>
              <span className="demo-badge">
                <i /> {tr("Demo mode")}
              </span>
            </div>
          </header>
          <main id="main-content" ref={main} tabIndex="-1">
            {content}
          </main>
          <footer className="footer">
            <span>{tr("GramSetu · Sonwadi Gram Panchayat")}</span>
            <span>{tr("Satara, Maharashtra")}</span>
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
            {toast.bad ? errorText(toast.message) : tr(toast.message)}
            <button
              aria-label={tr("Dismiss message")}
              onClick={() => setToast(null)}
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </DialogNavigationContext.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
