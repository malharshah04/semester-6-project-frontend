import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { PiCalendarBlank, PiChatCircleText, PiStarFill } from "react-icons/pi";
import { Link } from "react-router-dom";
import { post } from "../lib/api.js";
import { useEvent } from "../lib/live.jsx";
import { first, useLoad } from "../lib/load.js";
import { Avatar, burst, Button, Empty, Loaded, Name, Swap, Tabs, useNotices } from "../ui/bits.jsx";
import { PersonDialog } from "../ui/Person.jsx";

function Review({ name, onSend }) {
  const [stars, setStars] = useState(0), [text, setText] = useState("");
  return (
    <form className="review" onSubmit={(event) => { event.preventDefault(); onSend({ stars, text }); }}>
      <fieldset className="stars"><legend>How was {name}?</legend>{[1, 2, 3, 4, 5].map((star) => <label key={star} className={star <= stars ? "on" : ""}><input type="radio" name={`stars-${name}`} value={star} checked={stars === star} onChange={() => setStars(star)} /><PiStarFill aria-hidden="true" /><span className="sr">{star} out of 5</span></label>)}</fieldset>
      <AnimatePresence>{stars > 0 && <motion.div className="with-button" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}><input aria-label="Say a little more" placeholder="Say a little more (optional)" maxLength={300} value={text} onChange={(event) => setText(event.target.value)} /><Button type="submit" className="small">Send</Button></motion.div>}</AnimatePresence>
    </form>
  );
}

const when = (value) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); };

function Trade({ trade, onChange, onOpen }) {
  const { say, fail, ask } = useNotices();
  const [busy, setBusy] = useState("");
  const pieces = useRef(null);
  const name = first(trade.with.name);
  const act = async (step, body, done) => {
    if (step === "cancel" && !(await ask("Cancel this trade?", `${trade.with.name} will see that you cancelled it.`, "Cancel trade"))) return;
    setBusy(step);
    try {
      const next = await post(`/trades/${trade.id}/${step}`, body);
      if (step === "accept" || next.status === "done") burst(pieces.current);
      if (done) say(done);
      // Leave time for the pieces to lock before the card moves.
      onChange({ ...trade, locked: step === "accept" });
      setTimeout(() => onChange(next), step === "accept" ? 700 : 0);
    } catch (error) { fail(error); } finally { setBusy(""); }
  };
  const go = (step, label, kind, done) => <Button kind={kind} busy={busy === step} disabled={Boolean(busy)} onClick={() => act(step, undefined, done)}>{label}</Button>;
  return (
    <motion.li layout className="trade" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }}>
      <header><button type="button" className="person-button" onClick={() => onOpen(trade.with.id)}><Avatar person={trade.with} /><span><Name person={trade.with} /><small>{trade.status === "proposed" ? (trade.sentByMe ? "Waiting for an answer" : "Sent you this offer") : { active: trade.finishedByThem ? `${name} marked it as finished` : trade.finishedByMe ? `Waiting for ${name} to finish` : "Running", done: "Finished", declined: "Declined", cancelled: "Cancelled" }[trade.status]}</small></span></button>
        {trade.when && <p className="soft"><PiCalendarBlank aria-hidden="true" /> {when(trade.when)}</p>}</header>
      <div ref={pieces}><Swap give={trade.give} get={trade.get} locked={trade.locked || ["active", "done"].includes(trade.status)} /></div>
      {trade.note && <blockquote>{trade.note}</blockquote>}
      <div className="row">
        {trade.status === "proposed" && !trade.sentByMe && <>{go("accept", "Accept", "main", `You're trading with ${name}. Say hello in chat.`)}{go("decline", "Decline", "plain")}</>}
        {trade.status === "proposed" && trade.sentByMe && go("cancel", "Take it back", "plain")}
        {trade.status === "active" && <>{!trade.finishedByMe && go("finish", "Mark as finished", "main")}<Link className="btn plain" to={`/chatrooms?with=${trade.with.id}`}><PiChatCircleText />Chat</Link>{!trade.finishedByMe && !trade.finishedByThem && go("cancel", "Cancel", "quiet")}</>}
      </div>
      {trade.status === "done" && (trade.myReview ? <p className="soft">You gave {name} {trade.myReview.stars} out of 5.</p> : <Review name={name} onSend={(body) => act("review", body, "Thanks for the review.")} />)}
      {trade.theirReview && <blockquote><b>{name}:</b> {trade.theirReview.stars} out of 5. {trade.theirReview.text}</blockquote>}
    </motion.li>
  );
}

export default function Trades() {
  const trades = useLoad("/trades");
  const [tab, setTab] = useState(""), [open, setOpen] = useState(null);
  useEvent("trades:changed", trades.reload);
  const groups = { proposed: [], active: [], past: [] };
  (trades.data || []).forEach((trade) => (groups[trade.status] || groups.past).push(trade));
  const shown = tab || (groups.proposed.length ? "proposed" : groups.active.length ? "active" : groups.past.length ? "past" : "proposed");
  const empty = { proposed: ["No open offers", "Find someone and offer them a trade."], active: ["Nothing running", "An accepted offer moves here."], past: ["No finished trades yet", "Finished trades and reviews stay here."] }[shown];
  return (
    <div>
      <div className="head"><h1>Your trades</h1><Tabs label="Trades" value={shown} onChange={setTab} tabs={[{ id: "proposed", name: "Offers", count: groups.proposed.length }, { id: "active", name: "Running", count: groups.active.length }, { id: "past", name: "Past" }]} /></div>
      <Loaded from={trades}>{() => groups[shown].length ? <ul className="trades"><AnimatePresence mode="popLayout">{groups[shown].map((trade) => <Trade key={trade.id} trade={trade} onOpen={setOpen} onChange={(next) => trades.setData((list) => list.map((item) => (item.id === next.id ? next : item)))} />)}</AnimatePresence></ul> : <Empty title={empty[0]}><p>{empty[1]}</p><Link className="btn main" to="/matching">Find a trade</Link></Empty>}</Loaded>
      {open && <PersonDialog id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
