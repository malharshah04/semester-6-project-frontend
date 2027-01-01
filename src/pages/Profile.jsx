import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { PiCamera, PiSealCheckFill } from "react-icons/pi";
import { useSearchParams } from "react-router-dom";
import { put, remove, sendFile } from "../lib/api.js";
import { count, useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { HOBBIES, INTERESTS, SKILLS } from "../lib/words.js";
import { Avatar, burst, Button, Empty, Field, Loaded, Name, Picker, Rating, Swap, Tabs, useNotices } from "../ui/bits.jsx";
import { FollowButton, PersonDialog } from "../ui/Person.jsx";

const keys = ["name", "bio", "area", "birthdate", "gender", "mobile", "teaches", "learns", "interests", "hobbies"];
const filled = (value) => (Array.isArray(value) ? value.length > 0 : Boolean(value));

function Edit() {
  const { user, update } = useSession();
  const { say, fail } = useNotices();
  const [form, setForm] = useState(() => Object.fromEntries(keys.map((key) => [key, user[key]])));
  const [busy, setBusy] = useState(false);
  const save = useRef(null);
  const set = (key) => (value) => setForm((before) => ({ ...before, [key]: value?.target ? value.target.value : value }));
  const changed = keys.some((key) => JSON.stringify(form[key]) !== JSON.stringify(user[key]));
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try { const next = await put("/me", form); update(next); setForm(Object.fromEntries(keys.map((key) => [key, next[key]]))); burst(save.current); say("Profile saved."); } catch (error) { fail(error); } finally { setBusy(false); }
  };
  return (
    <form className="edit" onSubmit={submit}>
      <div className="two"><Picker label="I can teach" value={form.teaches} onChange={set("teaches")} options={SKILLS} tone="teach" /><Picker label="I want to learn" value={form.learns} onChange={set("learns")} options={SKILLS} tone="learn" /></div>
      <div className="two">
        <Field label="Name">{(props) => <input {...props} required maxLength={60} value={form.name} onChange={set("name")} />}</Field>
        <Field label="Area">{(props) => <input {...props} maxLength={80} value={form.area} onChange={set("area")} placeholder="Andheri" />}</Field>
      </div>
      <Field label="About you" hint={`${400 - form.bio.length} characters left`}>{(props) => <textarea {...props} rows={3} maxLength={400} value={form.bio} onChange={set("bio")} />}</Field>
      <fieldset className="three"><legend>Only you and admins can see these</legend>
        <Field label="Birthday">{(props) => <input {...props} type="date" value={form.birthdate} onChange={set("birthdate")} />}</Field>
        <Field label="Gender">{(props) => <select {...props} value={form.gender} onChange={set("gender")}><option value="">Not said</option><option>Male</option><option>Female</option><option>Other</option></select>}</Field>
        <Field label="Phone">{(props) => <input {...props} type="tel" maxLength={20} value={form.mobile} onChange={set("mobile")} />}</Field>
      </fieldset>
      <div className="two"><Picker label="Interests" kind="interest" value={form.interests} onChange={set("interests")} options={INTERESTS} tone="quiet" shown={8} /><Picker label="Hobbies" kind="hobby" value={form.hobbies} onChange={set("hobbies")} options={HOBBIES} tone="quiet" shown={8} /></div>
      <div className={`save${changed ? " show" : ""}`} ref={save}><span>{changed ? "You have changes to save." : "Everything is saved."}</span><Button type="submit" busy={busy} disabled={!changed}>Save profile</Button></div>
    </form>
  );
}

function People() {
  const circle = useLoad("/people/connections");
  const { fail } = useNotices();
  const [open, setOpen] = useState(null);
  const act = (work) => async () => { try { await work(); await circle.reload(); } catch (error) { fail(error); } };
  const group = (title, list, buttons) => list.length > 0 && <section><h2>{title}</h2><ul className="lines">{list.map((person) => <li key={person.id} className="line-person"><button type="button" className="person-button" onClick={() => setOpen(person.id)}><Avatar person={person} online={person.online} /><span><Name person={person} /><small>{person.teaches.length ? `Teaches ${person.teaches.slice(0, 3).join(", ")}` : person.area}</small></span></button><div className="row">{buttons(person)}</div></li>)}</ul></section>;
  return (
    <Loaded from={circle}>{({ requests, following, followers, sent }) => requests.length + following.length + followers.length + sent.length === 0 ? <Empty title="No connections yet"><p>People you connect with show up here.</p></Empty> : <div className="stack">
      {group("Requests", requests, (person) => <><FollowButton small person={person} onChange={circle.reload} /><Button kind="quiet" className="small" onClick={act(() => remove(`/people/${person.id}/follower`))}>Decline</Button></>)}
      {group("You follow", following, (person) => <FollowButton small person={person} onChange={circle.reload} />)}
      {group("Followers", followers, (person) => <>{person.link === "none" && <FollowButton small person={person} onChange={circle.reload} />}<Button kind="quiet" className="small" onClick={act(() => remove(`/people/${person.id}/follower`))}>Remove</Button></>)}
      {group("Waiting for an answer", sent, (person) => <FollowButton small person={person} onChange={circle.reload} />)}
      {open && <PersonDialog id={open} onClose={() => setOpen(null)} onChange={circle.reload} />}
    </div>}</Loaded>
  );
}

function Verify() {
  const { user } = useSession();
  const { say, fail } = useNotices();
  const [file, setFile] = useState(null), [busy, setBusy] = useState(false), [sent, setSent] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try { await sendFile("/me/document", file); setSent(true); say("Sent. An admin will check it."); } catch (error) { fail(error); } finally { setBusy(false); }
  };
  if (user.isVerified) return <Empty title="You're verified"><p>The badge shows next to your name.</p></Empty>;
  if (sent) return <Empty title="Your document is being checked"><p>You'll get a notification when it's done.</p></Empty>;
  return <form className="stack narrow" onSubmit={submit}><p>Upload a PDF that shows who you are, such as a college ID. An admin checks it, and then the file is deleted.</p><Field label="PDF, up to 25 MB">{(props) => <input {...props} type="file" accept="application/pdf" required onChange={(event) => setFile(event.target.files[0])} />}</Field><div className="row"><Button type="submit" busy={busy} disabled={!file}>Send for checking</Button></div></form>;
}

export default function Profile() {
  const { user, update } = useSession();
  const { say, fail } = useNotices();
  const [query, setQuery] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const photo = useRef(null);
  const tab = query.get("tab") || "edit";
  const done = keys.filter((key) => filled(user[key])).length + (user.photo ? 1 : 0), part = done / (keys.length + 1);
  const change = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try { update(await sendFile("/me/photo", file)); say("New photo saved."); } catch (error) { fail(error); } finally { setBusy(false); }
  };
  return (
    <div>
      <section className="profile-head">
        <button type="button" className="photo" onClick={() => photo.current.click()} disabled={busy} aria-label="Change your photo"><Avatar person={user} size={116} /><span>{busy ? "Saving" : <PiCamera />}</span></button><input ref={photo} type="file" accept="image/*" hidden onChange={change} />
        <div><h1>{user.name} {user.isVerified && <PiSealCheckFill className="seal" aria-label="Verified" />}</h1><p className="facts"><Rating person={user} /><span>{count(user.trades, "trade")}</span><span>{count(user.followers, "follower")}</span><span>{user.following} following</span></p>
          <div className="meter" role="progressbar" aria-label="Profile filled in" aria-valuenow={Math.round(part * 100)} aria-valuemin={0} aria-valuemax={100}><motion.i animate={{ scaleX: part }} transition={{ type: "spring", stiffness: 90, damping: 18 }} /></div><p className="soft">{part === 1 ? "Your profile is complete." : `${Math.round(part * 100)}% filled in`}</p></div>
        <Swap give={user.teaches[0]} get={user.learns[0]} locked={Boolean(user.teaches.length && user.learns.length)} />
      </section>
      <Tabs label="Profile" value={tab} onChange={(next) => setQuery(next === "edit" ? {} : { tab: next }, { replace: true })} tabs={[{ id: "edit", name: "Details" }, { id: "people", name: "People", count: user.requests }, { id: "verify", name: "Verify" }]} />
      <div className="tab-body">{tab === "people" ? <People /> : tab === "verify" ? <Verify /> : <Edit />}</div>
    </div>
  );
}
