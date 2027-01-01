import { useRef, useState } from "react";
import { PiChatCircleText, PiFlag, PiMapPin, PiStarFill, PiUserCheck, PiUserPlus } from "react-icons/pi";
import { Link } from "react-router-dom";
import { post, remove } from "../lib/api.js";
import { count, first, useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { Avatar, burst, Button, Dialog, Field, Loaded, Name, Rating, Swap, useNotices } from "./bits.jsx";

export function FollowButton({ person, onChange, small = false }) {
  const [busy, setBusy] = useState(false);
  const { say, fail } = useNotices();
  const act = async () => {
    setBusy(true);
    try {
      if (person.link === "asked-you") { await post(`/people/${person.id}/accept`); onChange({ ...person, link: "none", friend: true }); say(`You and ${first(person.name)} can chat now.`); }
      else onChange(person.link === "none" ? await post(`/people/${person.id}/follow`) : await remove(`/people/${person.id}/follow`));
    } catch (error) { fail(error); } finally { setBusy(false); }
  };
  const words = { none: "Connect", requested: "Requested", following: "Connected", "asked-you": "Accept" };
  return <Button kind={person.link === "asked-you" ? "main" : "plain"} className={small ? "small" : ""} busy={busy} onClick={act} title={person.link === "requested" ? "Take the request back" : person.link === "following" ? "Stop following" : undefined}>{person.link === "none" || person.link === "asked-you" ? <PiUserPlus /> : <PiUserCheck />}{words[person.link]}</Button>;
}

/** Pick one skill each, and the two pieces lock. */
export function OfferDialog({ person, onClose, onSent }) {
  const { user } = useSession();
  const { say, fail } = useNotices();
  const [give, setGive] = useState(person.match?.youTeach[0] || (user.teaches.length === 1 ? user.teaches[0] : ""));
  const [get, setGet] = useState(person.match?.theyTeach[0] || (person.teaches.length === 1 ? person.teaches[0] : ""));
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const pieces = useRef(null);
  const send = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await post("/trades", { to: person.id, give, get, when, note });
      burst(pieces.current);
      say(`Your offer is on its way to ${first(person.name)}.`);
      onSent?.();
      onClose();
    } catch (error) { fail(error); setBusy(false); }
  };
  const choice = (list, value, set, tone) => <div className="chips">{list.map((word) => <button type="button" key={word} className={`chip ${tone}${value === word ? " on" : ""}`} aria-pressed={value === word} onClick={() => set(word)}>{word}</button>)}</div>;
  return (
    <Dialog open onClose={onClose} title={`Trade with ${first(person.name)}`}>
      <form onSubmit={send} className="stack">
        <div ref={pieces}><Swap give={give} get={get} locked={Boolean(give && get)} /></div>
        <fieldset><legend>What will you teach?</legend>
          {user.teaches.length ? choice(user.teaches, give, setGive, "teach") : <p>Add what you can teach in <Link to="/profile">your profile</Link> first.</p>}
        </fieldset>
        <fieldset><legend>What do you want to learn from {first(person.name)}?</legend>
          {person.teaches.length ? choice(person.teaches, get, setGet, "learn") : <p className="soft">{first(person.name)} hasn't added any skills yet.</p>}
        </fieldset>
        <Field label="When suits you? (optional)">{(props) => <input {...props} type="datetime-local" value={when} onChange={(event) => setWhen(event.target.value)} />}</Field>
        <Field label="Message (optional)">{(props) => <textarea {...props} rows={3} maxLength={400} value={note} onChange={(event) => setNote(event.target.value)} placeholder="How long you've done it, online or in person…" />}</Field>
        <div className="row end"><Button kind="plain" onClick={onClose}>Cancel</Button><Button type="submit" busy={busy} disabled={!give || !get}>Send offer</Button></div>
      </form>
    </Dialog>
  );
}

export const Skills = ({ person }) => (
  <div className="skills">
    <div><h3>Teaches</h3>{person.teaches.length ? <ul className="chips">{person.teaches.map((word) => <li key={word} className="chip teach on">{word}</li>)}</ul> : <p className="soft">Nothing yet</p>}</div>
    <div><h3>Wants to learn</h3>{person.learns.length ? <ul className="chips">{person.learns.map((word) => <li key={word} className="chip learn on">{word}</li>)}</ul> : <p className="soft">Nothing yet</p>}</div>
  </div>
);

export function PersonDialog({ id, onClose, onChange }) {
  const found = useLoad(`/people/${id}`);
  const [offer, setOffer] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const { say, fail } = useNotices();
  const change = (person) => { found.setData((before) => ({ ...before, ...person })); onChange?.(person); };
  const report = async (event) => {
    event.preventDefault();
    try { await post(`/people/${id}/report`, { reason }); say("Thanks. An admin will look at it."); setReporting(false); } catch (error) { fail(error); }
  };
  if (offer) return <OfferDialog person={found.data} onClose={onClose} />;
  return (
    <Dialog open onClose={onClose} title={found.data?.name || "Member"} wide>
      <Loaded from={found}>{(person) => (
        <div className="stack">
          <div className="who"><Avatar person={person} size={84} online={person.online} />
            <div><p className="facts"><Rating person={person} /><span>{count(person.trades, "trade")}</span><span>{count(person.followers, "follower")}</span>{person.isVerified && <Name person={{ name: "Verified", isVerified: true }} />}</p>
              {(person.area || person.km !== null) && <p className="soft"><PiMapPin aria-hidden="true" /> {[person.area, person.km !== null && `${person.km} km away`].filter(Boolean).join(", ")}</p>}
              <p>{person.bio || <span className="soft">No bio yet.</span>}</p></div>
          </div>
          <Skills person={person} />
          {person.match.inCommon.length > 0 && <p>You both like {person.match.inCommon.join(", ")}.</p>}
          <div className="row"><Button onClick={() => setOffer(true)}>Offer a trade</Button><FollowButton person={person} onChange={change} />
            {person.friend && <Link className="btn plain" to={`/chatrooms?with=${person.id}`} onClick={onClose}><PiChatCircleText />Chat</Link>}</div>
          {person.reviews.length > 0 && <section><h3>Reviews</h3><ul className="reviews">{person.reviews.map((review, index) => <li key={index}><b>{review.name}</b> <span className="rating"><PiStarFill aria-hidden="true" />{review.stars}</span><p>{review.text}</p></li>)}</ul></section>}
          {reporting ? <form onSubmit={report} className="stack"><Field label="What happened?">{(props) => <textarea {...props} required rows={2} maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} />}</Field><div className="row"><Button type="submit" kind="danger">Send report</Button><Button kind="plain" onClick={() => setReporting(false)}>Cancel</Button></div></form>
            : <button type="button" className="text-button soft" onClick={() => setReporting(true)}><PiFlag aria-hidden="true" /> Report {first(person.name)}</button>}
        </div>
      )}</Loaded>
    </Dialog>
  );
}
