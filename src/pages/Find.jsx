import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { PiArrowCounterClockwise, PiCrosshair, PiHandshake, PiMapPin, PiX } from "react-icons/pi";
import { Link } from "react-router-dom";
import { put } from "../lib/api.js";
import { useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { SKILLS } from "../lib/words.js";
import { Avatar, Button, Empty, Loaded, Name, Rating, Swap, Tabs, useNotices, Waiting } from "../ui/bits.jsx";
import { FollowButton, OfferDialog, PersonDialog } from "../ui/Person.jsx";

const Atlas = lazy(() => import("../ui/Atlas.jsx"));

const reason = ({ match }) => match.twoWay ? "You can teach each other" : match.theyTeach.length ? `Teaches ${match.theyTeach.join(", ")}, which you want` : match.youTeach.length ? `Wants to learn ${match.youTeach.join(", ")} from you` : match.inCommon.length ? `You both like ${match.inCommon.join(", ")}` : "Someone new";
const where = (person) => [person.area, person.km !== null && `${person.km} km away`].filter(Boolean).join(", ");

function Card({ person, top, depth, onGo, onOpen }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-14, 14]);
  const yes = useTransform(x, [30, 130], [0, 1]), no = useTransform(x, [-130, -30], [1, 0]);
  return (
    <motion.article className="swipe" style={{ x, rotate, zIndex: 5 - depth }} drag={top ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.8} aria-hidden={!top} inert={!top}
      initial={{ scale: 0.9, y: 40, opacity: 0 }} animate={{ scale: 1 - depth * 0.05, y: depth * 18, opacity: 1 }} variants={{ leave: (way) => ({ x: way * 520, rotate: way * 24, opacity: 0, transition: { duration: 0.3 } }) }} exit="leave"
      onDragEnd={(event, info) => { if (Math.abs(info.offset.x) > 130 || Math.abs(info.velocity.x) > 700) onGo(info.offset.x > 0 ? 1 : -1); }}>
      <motion.b className="stamp yes" style={{ opacity: yes }}>Trade</motion.b><motion.b className="stamp no" style={{ opacity: no }}>Skip</motion.b>
      <header><Avatar person={person} size={76} online={person.online} /><div><h2><Name person={person} /></h2><p className="facts"><Rating person={person} />{where(person) && <span><PiMapPin aria-hidden="true" />{where(person)}</span>}</p></div></header>
      <Swap give={person.match.youTeach[0] || person.learns[0] || "Your skill"} get={person.match.theyTeach[0] || person.teaches[0] || "Ask them"} locked={person.match.twoWay} giveLabel={person.match.youTeach.length ? "You teach" : "They want"} getLabel={person.match.theyTeach.length ? "You learn" : "They teach"} />
      <p className="why">{reason(person)}</p>
      <p className="swipe-bio">{person.bio}</p>
      <button type="button" className="text-button" onClick={onOpen}>See full profile</button>
    </motion.article>
  );
}

function Deck({ people, onOffer, onOpen }) {
  const [at, setAt] = useState(0), [way, setWay] = useState(1);
  const key = people.map((person) => person.id).join();
  useEffect(() => setAt(0), [key]);
  const person = people[at];
  const go = (next) => { setWay(next); if (next > 0) onOffer(person); setAt((now) => now + 1); };
  const latest = useRef(go);
  useEffect(() => { latest.current = go; });
  useEffect(() => {
    const press = (event) => { if (person && !event.target.closest("input,textarea,select,dialog,[role=tab]") && ["ArrowLeft", "ArrowRight"].includes(event.key)) latest.current(event.key === "ArrowRight" ? 1 : -1); };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [person]);
  return (
    <div className="deck">
      <div className="deck-cards"><AnimatePresence custom={way}>{people.slice(at, at + 3).map((item, depth) => <Card key={item.id} person={item} top={depth === 0} depth={depth} onGo={go} onOpen={() => onOpen(item.id)} />)}</AnimatePresence>
        {!person && <Empty title="You've seen everyone"><p>Change the filters, or go through them again.</p><Button kind="plain" onClick={() => setAt(0)}><PiArrowCounterClockwise />Start again</Button></Empty>}</div>
      {person && <><div className="deck-buttons"><button type="button" className="round big bad" onClick={() => go(-1)} aria-label={`Skip ${person.name}`}><PiX /></button>{at > 0 && <button type="button" className="round" onClick={() => setAt(at - 1)} aria-label="Back to the last person"><PiArrowCounterClockwise /></button>}<button type="button" className="round big good" onClick={() => go(1)} aria-label={`Offer ${person.name} a trade`}><PiHandshake /></button></div>
        <p className="soft">Drag a card right to offer a trade, left to skip. Arrow keys work too.</p></>}
    </div>
  );
}

export default function Find() {
  const { user, update } = useSession();
  const { say, fail } = useNotices();
  const [view, setView] = useState("cards"), [skill, setSkill] = useState(""), [area, setArea] = useState(""), [km, setKm] = useState(0);
  const [query, setQuery] = useState("/people"), [open, setOpen] = useState(null), [offer, setOffer] = useState(null), [placing, setPlacing] = useState(false);
  const people = useLoad(query);
  useEffect(() => {
    const timer = setTimeout(() => { const search = new URLSearchParams(); if (skill.trim()) search.set("skill", skill.trim()); if (area.trim()) search.set("area", area.trim()); if (km) search.set("km", km); setQuery(`/people${search.size ? `?${search}` : ""}`); }, 300);
    return () => clearTimeout(timer);
  }, [skill, area, km]);
  const locate = () => {
    if (!navigator.geolocation) return say("This browser can't share your location.", "bad");
    setPlacing(true);
    return navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try { update(await put("/me", { place: { lat: coords.latitude, lng: coords.longitude } })); await people.reload(); say("Distances are up to date. Others only see your rough area."); } catch (error) { fail(error); } finally { setPlacing(false); }
    }, () => { setPlacing(false); say("Allow location in your browser to see distances.", "bad"); }, { timeout: 15000 });
  };
  const change = (person) => people.setData((list) => list.map((item) => (item.id === person.id ? { ...item, ...person } : item)));
  return (
    <div className="find">
      <div className="head"><h1>Find your trade</h1><Tabs label="View" value={view} onChange={setView} tabs={[{ id: "cards", name: "Cards" }, { id: "list", name: "List" }, { id: "map", name: "Map" }]} /></div>
      <div className="filters">
        <input aria-label="Skill" list="skills" value={skill} onChange={(event) => setSkill(event.target.value)} placeholder="Any skill" /><datalist id="skills">{SKILLS.map((word) => <option key={word} value={word} />)}</datalist>
        <input aria-label="Area" value={area} onChange={(event) => setArea(event.target.value)} placeholder="Any area" />
        <select aria-label="Distance" value={km} onChange={(event) => setKm(Number(event.target.value))} disabled={!user.place}><option value={0}>Any distance</option>{[2, 5, 10, 25, 50].map((far) => <option key={far} value={far}>Within {far} km</option>)}</select>
        <Button kind="plain" busy={placing} onClick={locate}><PiCrosshair />{user.place ? "Update my location" : "Use my location"}</Button>
      </div>
      {!user.teaches.length || !user.learns.length ? <p className="tip">Matches get better when <Link to="/profile">your profile</Link> says what you teach and what you want to learn.</p> : null}
      <Loaded from={people} empty={<Empty title="Nobody fits yet"><p>Try another skill or a wider area.</p></Empty>}>{(list) => view === "cards" ? <Deck people={list} onOffer={setOffer} onOpen={setOpen} />
        : view === "list" ? <ul className="people">{list.map((person, index) => <motion.li key={person.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.04 }}>
          <button type="button" className="person-button" onClick={() => setOpen(person.id)}><Avatar person={person} size={54} online={person.online} /><span><Name person={person} /><small>{where(person) || reason(person)}</small></span></button>
          <p>{person.teaches.length ? <>Teaches <b>{person.teaches.slice(0, 3).join(", ")}</b></> : "No skills yet"}</p><p>{person.learns.length ? <>Wants <b>{person.learns.slice(0, 3).join(", ")}</b></> : ""}</p>
          <div className="row"><FollowButton small person={person} onChange={change} /><Button className="small" onClick={() => setOffer(person)}>Offer</Button></div></motion.li>)}</ul>
        : <Suspense fallback={<Waiting />}>{list.some((person) => person.place) || user.place ? <Atlas me={user.place} km={km} points={list.filter((person) => person.place).map((person) => ({ ...person, tone: person.match.theyTeach.length ? "learn" : "quiet" }))}>{(person) => <div className="popup"><b>{person.name}</b><p>{reason(person)}</p><Button className="small" onClick={() => setOpen(person.id)}>Open profile</Button></div>}</Atlas> : <Empty title="No places to show"><p>Share your location to start the map.</p></Empty>}</Suspense>}</Loaded>
      {open && <PersonDialog id={open} onClose={() => setOpen(null)} onChange={change} />}
      {offer && <OfferDialog person={offer} onClose={() => setOffer(null)} />}
    </div>
  );
}
