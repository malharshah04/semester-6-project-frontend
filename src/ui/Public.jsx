import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { PiGithubLogo } from "react-icons/pi";
import { Link, NavLink } from "react-router-dom";
import { useSession } from "../lib/session.jsx";
import { Avatar, Mark, spring, Swap } from "./bits.jsx";

export function PublicNav({ over = false }) {
  const { user } = useSession();
  return (
    <header className={`public-nav${over ? " over" : ""}`}>
      <Link to="/" state={{ intro: true }} className="brand"><Mark /><span>Skillex</span></Link>
      <nav aria-label="Main"><NavLink to="/features">Features</NavLink><NavLink to="/about">About</NavLink>{user ? <Link to={user.role === "admin" ? "/admin" : "/user"} className="nav-cta">Open Skillex</Link> : <><NavLink to="/login">Sign in</NavLink><Link to="/signup" className="nav-cta">Join</Link></>}</nav>
    </header>
  );
}

export const PublicFooter = () => (
  <footer className="public-footer">
    <div className="brand"><Mark /><span>Skillex</span></div>
    <nav aria-label="More"><Link to="/features">Features</Link><Link to="/about">About</Link><a href="https://github.com/malharshah04/skillex-web"><PiGithubLogo aria-hidden="true" /> Source code</a></nav>
    <p>Made with love by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
  </footer>
);

const people = [{ name: "Asha K", at: [22, 30] }, { name: "Ravi M", at: [68, 22] }, { name: "Mina D", at: [46, 62] }];

const scenes = [
  { id: "find", title: "Find the right person", text: "Skillex looks for people who teach what you want and want what you teach. Flip through them as cards, a list or a map.",
    show: () => <div className="scene-map">{people.map((person, index) => <motion.div key={person.name} style={{ left: `${person.at[0]}%`, top: `${person.at[1]}%` }} initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: index * 0.12 }}><Avatar person={person} size={58} /></motion.div>)}</div> },
  { id: "chat", title: "Talk before you trade", text: "Write to your connections, join a room for any skill, or start a voice or video call in the browser.",
    show: () => <div className="scene-chat">{["Can you start with chords?", "Yes. Bring any guitar", "And loops for me?"].map((line, index) => <motion.p key={line} className={index % 2 ? "own" : ""} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: index * 0.35 }}>{line}</motion.p>)}</div> },
  { id: "lessons", title: "Practise with lessons", text: "Short videos are sorted by skill. Skillex remembers where you stopped.",
    show: () => <div className="scene-lesson"><motion.i animate={{ scaleX: [0, 0.72] }} transition={{ duration: 1.6, ease: "easeOut" }} /><span>Python, lesson 3</span></div> },
  { id: "trust", title: "Know who you're meeting", text: "After a trade, both people leave a review. Members can also prove who they are for a verified badge, and your exact place is never shown.",
    show: () => <div className="scene-stars">{[0, 1, 2, 3, 4].map((star) => <motion.b key={star} initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ ...spring, delay: star * 0.1 }}>★</motion.b>)}</div> },
];

/** Point at a line, or tap it, and its small scene plays. */
export function Scenes() {
  const [id, setId] = useState("find");
  const scene = scenes.find((item) => item.id === id);
  return (
    <div className="scenes">
      <ul>{scenes.map((item) => <li key={item.id}><button type="button" aria-expanded={id === item.id} onClick={() => setId(item.id)} onPointerEnter={(event) => event.pointerType === "mouse" && setId(item.id)}><h3>{item.title}</h3></button>
        <AnimatePresence initial={false}>{id === item.id && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>{item.text}</motion.p>}</AnimatePresence></li>)}</ul>
      <div className="stage" aria-hidden="true"><div key={id}>{scene.show()}</div></div>
    </div>
  );
}

export const steps = [
  { give: "Guitar", get: "Python", locked: false, title: "Offer", text: "Choose one thing you'll teach and one thing you want back. Add a time and a short message." },
  { give: "Guitar", get: "Python", locked: true, title: "Lock it in", text: "When the other person accepts, the two halves lock together. Now you can chat and call each other." },
  { give: "Guitar", get: "Python", locked: true, done: true, title: "Finish and review", text: "Once you've both had your lesson, mark the trade as finished and say how it went." },
];
export { Swap };
