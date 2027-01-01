import { useState } from "react";
import { Link } from "react-router-dom";
import { useEvent, useLive } from "../lib/live.jsx";
import { count, first, useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { Avatar, Button, Empty, Loaded, Name, Swap } from "../ui/bits.jsx";
import { FollowButton, OfferDialog, PersonDialog } from "../ui/Person.jsx";
import { Composer, PostList } from "../ui/Post.jsx";

function Best({ people, onOffer, onOpen }) {
  const [index, setIndex] = useState(0);
  const person = people[index % people.length];
  return (
    <div className="best">
      <button type="button" className="person-button" onClick={() => onOpen(person.id)}><Avatar person={person} size={64} online={person.online} /><span><Name person={person} /><small>{[person.area, person.km !== null && `${person.km} km away`].filter(Boolean).join(", ") || "Member"}</small></span></button>
      <Swap give={person.match.youTeach[0] || "Your skill"} get={person.match.theyTeach[0]} locked={person.match.twoWay} />
      <div className="row"><Button onClick={() => onOffer(person)}>Offer this trade</Button>{people.length > 1 && <Button kind="plain" onClick={() => setIndex(index + 1)}>Show another</Button>}</div>
    </div>
  );
}

export default function Home() {
  const { user } = useSession();
  const { online } = useLive();
  const people = useLoad("/people"), feed = useLoad("/posts/feed"), trades = useLoad("/trades"), circle = useLoad("/people/connections");
  const [open, setOpen] = useState(null), [offer, setOffer] = useState(null);
  useEvent("trades:changed", trades.reload);
  useEvent("notification", (item) => ["request", "accepted"].includes(item.kind) && circle.reload());
  const ready = user.teaches.length > 0 && user.learns.length > 0;
  const waiting = (trades.data || []).filter((trade) => (trade.status === "proposed" && !trade.sentByMe) || (trade.status === "active" && !trade.finishedByMe) || (trade.status === "done" && !trade.myReview));
  const friends = circle.data ? [...new Map([...circle.data.following, ...circle.data.followers].map((person) => [person.id, person])).values()] : [];
  return (
    <div className="home">
      <h1>Hi {first(user.name)}</h1>
      <section className="best-area" aria-label="Your best match">
        {!ready ? <div className="best"><Swap give={user.teaches[0]} get={user.learns[0]} /><p>Add a skill you can teach and one you want. Then Skillex can find your trade.</p><div className="row"><Link className="btn main" to="/profile">Add my skills</Link></div></div>
          : <Loaded from={people} rows={1}>{(list) => { const good = list.filter((person) => person.match.theyTeach.length); return good.length ? <Best people={good} onOffer={setOffer} onOpen={setOpen} /> : <div className="best"><Swap give={user.teaches[0]} get={user.learns[0]} /><p>Nobody teaches {user.learns[0]} yet. Look through everyone, or add more skills you'd like.</p><div className="row"><Link className="btn main" to="/matching">See everyone</Link></div></div>; }}</Loaded>}
      </section>
      <div className="home-main"><Composer onPosted={(item) => feed.setData((list) => [item, ...(list || [])])} />
        <Loaded from={feed} empty={<Empty title="Your feed is quiet"><p>Posts from you and your connections show up here.</p></Empty>}>{() => <PostList from={feed} onPerson={setOpen} canDelete />}</Loaded></div>
      <aside className="home-side">
        {waiting.length > 0 && <section><h2>Waiting for you</h2><ul className="lines">{waiting.slice(0, 4).map((trade) => <li key={trade.id}><Link to="/trades"><b>{trade.give} for {trade.get}</b><small>{trade.status === "proposed" ? `${trade.with.name} sent an offer` : trade.status === "done" ? `Review ${trade.with.name}` : `Running with ${trade.with.name}`}</small></Link></li>)}</ul></section>}
        {circle.data?.requests.length > 0 && <section><h2>{count(circle.data.requests.length, "request")}</h2><ul className="lines">{circle.data.requests.map((person) => <li key={person.id} className="line-person"><button type="button" className="person-button" onClick={() => setOpen(person.id)}><Avatar person={person} size={38} /><span><Name person={person} /></span></button><FollowButton small person={person} onChange={circle.reload} /></li>)}</ul></section>}
        <section><h2>Connections</h2>{friends.length ? <ul className="lines">{friends.slice(0, 8).map((person) => <li key={person.id}><Link to={`/chatrooms?with=${person.id}`} className="person-button"><Avatar person={person} size={38} online={online.has(person.id)} /><span><Name person={person} /><small>{online.has(person.id) ? "Online" : person.teaches[0] ? `Teaches ${person.teaches[0]}` : ""}</small></span></Link></li>)}</ul> : <p className="soft">{circle.error || "Connect with someone and they'll be here."}</p>}</section>
      </aside>
      {open && <PersonDialog id={open} onClose={() => setOpen(null)} onChange={circle.reload} />}
      {offer && <OfferDialog person={offer} onClose={() => setOffer(null)} onSent={trades.reload} />}
    </div>
  );
}
