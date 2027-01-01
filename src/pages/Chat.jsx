import { AnimatePresence, motion } from "framer-motion";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PiArrowLeft, PiHash, PiPaperPlaneRightFill, PiPhone, PiTrash, PiVideoCamera } from "react-icons/pi";
import { Link, useSearchParams } from "react-router-dom";
import { post, remove } from "../lib/api.js";
import { useEvent, useLive } from "../lib/live.jsx";
import { clock, count, dayName, first, useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { Avatar, Empty, Loaded, Name, spring, Tabs, useNotices } from "../ui/bits.jsx";
import { useCall } from "../ui/Calls.jsx";
import { PersonDialog } from "../ui/Person.jsx";

/** One conversation: a person or a skill room. */
function Talk({ path, room, person, title, children, onRead, onPerson }) {
  const { user } = useSession();
  const { socket } = useLive();
  const { fail } = useNotices();
  const list = useLoad(path);
  const [text, setText] = useState(""), [typing, setTyping] = useState("");
  const end = useRef(null), told = useRef(0), quiet = useRef(0);
  const append = (message) => list.setData((before) => (before || []).some((item) => item.id === message.id) ? before : [...(before || []).filter((item) => !(item.sending && item.text === message.text && item.from === message.from)), message]);

  useEvent("message", (message) => {
    if (!person || message.with !== person.id) return;
    append(message);
    setTyping("");
    if (message.from === person.id) { onRead(); post(`${path}/read`).catch(() => {}); }
  });
  useEvent("room:message", (message) => { if (room && message.room === room) { append(message); setTyping(""); } });
  useEvent("chat:cleared", ({ with: id }) => person?.id === id && list.setData([]));
  useEvent("typing", ({ id, name, room: where }) => {
    if (id === user.id || (room ? where !== room : id !== person.id || where)) return;
    setTyping(first(name));
    clearTimeout(quiet.current);
    quiet.current = setTimeout(() => setTyping(""), 2500);
  });
  useEffect(() => () => clearTimeout(quiet.current), []);
  useEffect(() => {
    if (!room || !socket) return undefined;
    const enter = () => socket.emit("room:join", room);
    enter();
    socket.on("connect", enter);
    return () => { socket.off("connect", enter); socket.emit("room:leave", room); };
  }, [room, socket]);
  useEffect(() => { if (list.data) onRead?.(); }, [list.data === null]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (end.current) end.current.parentElement.scrollTop = end.current.parentElement.scrollHeight; }, [list.data, typing]);

  const write = (event) => {
    setText(event.target.value);
    if (Date.now() - told.current > 1500) { told.current = Date.now(); socket?.emit("typing", room ? { room } : { to: person.id }); }
  };
  const send = async (event) => {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    const draft = { id: `draft-${Date.now()}`, from: user.id, name: user.name, text: body, at: new Date().toISOString(), sending: true };
    append(draft);
    setText("");
    try {
      const saved = await post(path, { text: body });
      list.setData((before) => { const rest = before.filter((item) => item.id !== draft.id); return rest.some((item) => item.id === saved.id) ? rest : [...rest, saved]; });
    } catch (error) {
      list.setData((before) => before.filter((item) => item.id !== draft.id));
      setText(body);
      fail(error);
    }
  };
  return (
    <section className="talk" aria-label={title}>
      <header>{children(list)}</header>
      <div className="lines-box" role="log" aria-live="polite">
        <Loaded from={list} empty={<Empty title="No messages yet"><p>Write the first one.</p></Empty>}>{(messages) => messages.map((message, index) => {
          const before = messages[index - 1], own = message.from === user.id, day = dayName(message.at);
          const joined = before && before.from === message.from && dayName(before.at) === day && new Date(message.at) - new Date(before.at) < 3e5;
          return <Fragment key={message.id}>{(!before || dayName(before.at) !== day) && <p className="day"><span>{day}</span></p>}
            <motion.div className={`bubble${own ? " own" : ""}${joined ? " joined" : ""}${message.sending ? " sending" : ""}`} initial={index > messages.length - 3 ? { opacity: 0, scale: 0.85, y: 12 } : false} animate={{ opacity: 1, scale: 1, y: 0 }} transition={spring}>
              {room && !own && !joined && <button type="button" onClick={() => onPerson(message.from)}>{message.name}</button>}<p>{message.text}</p><time dateTime={message.at}>{clock(message.at)}</time></motion.div></Fragment>;
        })}</Loaded>
        <AnimatePresence>{typing && <motion.p className="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><span className="dots" aria-hidden="true"><i /><i /><i /></span>{typing} is writing</motion.p>}</AnimatePresence>
        <div ref={end} />
      </div>
      <form className="writer" onSubmit={send}><input aria-label="Message" value={text} onChange={write} placeholder={room ? `Message the ${room} room` : `Message ${first(person.name)}`} maxLength={room ? 1000 : 2000} autoComplete="off" /><button type="submit" className="round good" disabled={!text.trim()} aria-label="Send"><PiPaperPlaneRightFill /></button></form>
    </section>
  );
}

export default function Chat() {
  const [query, setQuery] = useSearchParams();
  const people = useLoad("/chat/people"), rooms = useLoad("/chat/rooms");
  const { online } = useLive();
  const { ask, fail } = useNotices();
  const call = useCall();
  const withId = query.get("with"), room = query.get("room");
  const [tab, setTab] = useState(room ? "rooms" : "people"), [search, setSearch] = useState(""), [open, setOpen] = useState(null);
  const person = people.data?.find((item) => item.id === withId);
  const read = () => people.setData((list) => list?.map((item) => (item.id === withId ? { ...item, unread: 0 } : item)));
  useEvent("message", (message) => people.setData((list) => list && [...list.map((item) => (item.id === message.with ? { ...item, last: { text: message.text, from: message.from, at: message.at }, unread: message.from === message.with && message.with !== withId ? item.unread + 1 : 0 } : item))].sort((a, b) => (b.last?.at || "").localeCompare(a.last?.at || ""))));
  useEvent("notification", (item) => ["accepted", "trade"].includes(item.kind) && people.reload());
  const clear = async (list) => {
    if (!(await ask("Clear this chat?", `All messages will be deleted for you and ${first(person.name)}. This can't be undone.`, "Clear chat"))) return;
    try { await remove(`/chat/with/${person.id}`); list.setData([]); people.reload(); } catch (error) { fail(error); }
  };
  const found = (name) => name.toLowerCase().includes(search.trim().toLowerCase());
  const back = <button type="button" className="icon back" onClick={() => setQuery({})} aria-label="Back to the list"><PiArrowLeft /></button>;
  return (
    <div className={`chat${withId || room ? " open" : ""}`}>
      <div className="chat-list">
        <h1 className="sr">Chat</h1>
        <Tabs label="Chats" value={tab} onChange={setTab} tabs={[{ id: "people", name: "People", count: (people.data || []).reduce((sum, item) => sum + item.unread, 0) }, { id: "rooms", name: "Rooms" }]} />
        <input aria-label={tab === "people" ? "Search people" : "Search rooms"} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={tab === "people" ? "Search people" : "Search rooms"} />
        {tab === "people" ? <Loaded from={people} empty={<Empty title="Nobody to write to yet"><p>Connect with someone first.</p><Link className="btn main" to="/matching">Find people</Link></Empty>}>{(list) => <ul>{list.filter((item) => found(item.name)).map((item) => <motion.li layout key={item.id}><button type="button" className={`person-button${item.id === withId ? " here" : ""}`} onClick={() => setQuery({ with: item.id })}><Avatar person={item} online={online.has(item.id)} /><span><Name person={item} /><small>{item.last ? `${item.last.from === item.id ? "" : "You: "}${item.last.text}` : "Say hello"}</small></span>{item.unread > 0 && <b className="dot">{item.unread}</b>}</button></motion.li>)}</ul>}</Loaded>
          : <Loaded from={rooms} empty={<Empty title="No rooms yet"><p>Add skills to your profile and their rooms open.</p></Empty>}>{(list) => <ul>{list.filter((item) => found(item.skill)).map((item) => <li key={item.skill}><button type="button" className={`person-button${item.skill === room ? " here" : ""}`} onClick={() => setQuery({ room: item.skill })}><span className={`hash${item.mine ? " mine" : ""}`}><PiHash aria-hidden="true" /></span><span><b>{item.skill}</b><small>{item.members ? count(item.members, "member") : "Open to everyone"}</small></span></button></li>)}</ul>}</Loaded>}
      </div>
      {person ? <Talk key={person.id} path={`/chat/with/${person.id}`} person={person} title={`Chat with ${person.name}`} onRead={read}>{(list) => <>{back}<button type="button" className="person-button" onClick={() => setOpen(person.id)}><Avatar person={person} online={online.has(person.id)} /><span><Name person={person} /><small>{online.has(person.id) ? "Online" : "Offline"}</small></span></button>
        <button type="button" className="icon" onClick={() => call(person, false)} aria-label="Voice call"><PiPhone /></button><button type="button" className="icon" onClick={() => call(person, true)} aria-label="Video call"><PiVideoCamera /></button>{list.data?.length > 0 && <button type="button" className="icon" onClick={() => clear(list)} aria-label="Clear chat"><PiTrash /></button>}</>}</Talk>
        : room ? <Talk key={room} path={`/chat/rooms/${encodeURIComponent(room)}`} room={room} title={`${room} room`} onPerson={setOpen}>{() => <>{back}<span className="hash mine"><PiHash aria-hidden="true" /></span><h2>{room}</h2></>}</Talk>
        : <section className="talk none">{withId && people.data ? <>{back}<Empty title="You aren't connected yet"><p>Connect with this person to chat.</p></Empty></> : <Empty title="Pick a chat"><p>Choose a person, or step into a room.</p></Empty>}</section>}
      {open && <PersonDialog id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
