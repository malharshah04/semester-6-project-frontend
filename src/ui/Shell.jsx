import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { PiBell, PiChatCircleText, PiFiles, PiFlag, PiGraduationCap, PiHandshake, PiHouse, PiImages, PiMapTrifold, PiMoon, PiPlayCircle, PiSignOut, PiSun, PiUser, PiUsers } from "react-icons/pi";
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api, onSlow, post } from "../lib/api.js";
import { LiveProvider, useEvent } from "../lib/live.jsx";
import { ago, useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { Avatar, Failed, Mark, spring, useNotices, Waiting } from "./bits.jsx";

const Calls = lazy(() => import("./Calls.jsx"));

const memberLinks = [
  ["/user", "Home", PiHouse], ["/matching", "Find", PiMapTrifold], ["/trades", "Trades", PiHandshake], ["/chatrooms", "Chat", PiChatCircleText],
  ["/courses", "Lessons", PiPlayCircle], ["/createpost", "Posts", PiImages], ["/alumni", "Alumni", PiGraduationCap], ["/profile", "Profile", PiUser],
];
const adminLinks = [["/admin", "Members", PiUsers], ["/managereport", "Reports", PiFlag], ["/verified", "Documents", PiFiles]];

export function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const turn = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  };
  return <button type="button" className="icon" onClick={turn} aria-label={theme === "dark" ? "Use light colours" : "Use dark colours"}>{theme === "dark" ? <PiSun /> : <PiMoon />}</button>;
}

export function SlowNotice() {
  const [slow, setSlow] = useState(false);
  useEffect(() => onSlow(setSlow), []);
  return <AnimatePresence>{slow && <motion.p className="slow" role="status" initial={{ y: -50 }} animate={{ y: 0 }} exit={{ y: -50 }}>Waking up the server. The first visit can take a minute.</motion.p>}</AnimatePresence>;
}

function Bell() {
  const news = useLoad("/me/notifications");
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const { say } = useNotices();
  const navigate = useNavigate();
  const unread = (news.data || []).filter((item) => !item.read).length;
  useEvent("notification", (item) => {
    news.setData((before) => [item, ...(before || [])]);
    say(item.message, "good", { label: "Open", run: () => navigate(item.link) });
  });
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (event.key === "Escape" || (event.type === "pointerdown" && !box.current?.contains(event.target))) setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  const toggle = () => {
    setOpen(!open);
    if (open) news.setData((before) => (before || []).map((item) => ({ ...item, read: true })));
    else if (unread) post("/me/notifications/read").catch(() => {});
  };
  return (
    <div className="bell" ref={box}>
      <button type="button" className="icon" onClick={toggle} aria-expanded={open} aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}>
        <motion.span key={unread} animate={unread ? { rotate: [0, -16, 14, -8, 0] } : {}} transition={{ duration: 0.5 }}><PiBell /></motion.span>{unread > 0 && <b className="dot">{unread}</b>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="news" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
            <h2>Notifications</h2>
            {news.data?.length ? <ul>{news.data.map((item) => <li key={item.id}><Link to={item.link} className={item.read ? "" : "new"} onClick={() => setOpen(false)}>{item.message}<small>{ago(item.at)}</small></Link></li>)}</ul> : <p className="soft">{news.error || "Requests, trades and comments show up here."}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Frame({ links, member }) {
  const { user, signOut } = useSession();
  const { pathname } = useLocation();
  const main = useRef(null);
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    document.querySelector(".rail .active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (member) api("/chat/people").then((people) => setUnread(people.reduce((sum, person) => sum + person.unread, 0))).catch(() => {});
  }, [pathname, member]);
  useEvent("message", (message) => { if (message.from !== user.id && pathname !== "/chatrooms") setUnread((number) => number + 1); });
  const page = links.find(([to]) => to === pathname)?.[1] || "";
  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to the page</a>
      <nav className="rail" aria-label="Main">
        <Link to={links[0][0]} className="brand"><Mark /><span>Skillex</span></Link>
        <ul>
          {links.map(([to, name, Icon]) => (
            <li key={to}><NavLink to={to}>
              {({ isActive }) => <>{isActive && <motion.i layoutId="here" transition={spring} />}<Icon aria-hidden="true" /><span>{name}</span>{to === "/chatrooms" && unread > 0 && !isActive && <b className="dot">{unread}<span className="sr"> unread</span></b>}</>}
            </NavLink></li>
          ))}
        </ul>
      </nav>
      <header className="top">
        <p className="top-title">{page}</p>
        <ThemeButton />
        {member && <Bell />}
        {member && <Link to="/profile" className="me" aria-label="Your profile"><Avatar person={user} size={36} /></Link>}
        <button type="button" className="icon" onClick={signOut} aria-label="Sign out" title="Sign out"><PiSignOut /></button>
      </header>
      <motion.main id="main" ref={main} tabIndex={-1} key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}>
        <Suspense fallback={<Waiting />}><Outlet /></Suspense>
      </motion.main>
    </div>
  );
}

/** Opens a page only for signed-in people with the right role. */
export function Shell({ admin = false }) {
  const { user, state, error, check } = useSession();
  const { pathname, search } = useLocation();
  if (state === "checking") return <div className="gate"><SlowNotice /><motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}><Mark size={72} /></motion.div><p>Signing you in</p></div>;
  if (state === "failed") return <div className="gate"><Failed error={error} retry={check} /></div>;
  if (!user) return <Navigate to="/login" state={{ next: pathname + search }} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/user" replace />;
  if (!admin && user.id === "admin-id") return <Navigate to="/admin" replace />;
  return (
    <LiveProvider>
      <SlowNotice />
      <Suspense fallback={null}>{admin ? <Frame links={adminLinks} /> : <Calls><Frame links={memberLinks} member /></Calls>}</Suspense>
    </LiveProvider>
  );
}
