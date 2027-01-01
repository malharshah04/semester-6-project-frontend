import { motion } from "framer-motion";
import { useState } from "react";
import { PiCaretDown, PiCaretUp } from "react-icons/pi";
import { post, put, remove } from "../lib/api.js";
import { ago, count, dayName, useLoad } from "../lib/load.js";
import { Button, Empty, Loaded, Name, useNotices } from "../ui/bits.jsx";

function Documents() {
  const files = useLoad("/admin/documents");
  const { say, fail, ask } = useNotices();
  const decide = async (file, approved) => {
    if (!approved && !(await ask("Reject this document?", `The file is deleted and ${file.name} is asked for a clearer one.`, "Reject"))) return;
    try { await post("/admin/documents", { path: file.path, approved }); files.setData((list) => list.filter((item) => item.path !== file.path)); say(approved ? `${file.name} is verified.` : "Document rejected."); } catch (error) { fail(error); }
  };
  return <><h1>Documents to check</h1><Loaded from={files} empty={<Empty title="Nothing to check"><p>New documents show up here.</p></Empty>}>{(list) => <ul className="lines big-lines">{list.map((file) => <motion.li layout key={file.path} className="line-person"><div><b>{file.name}</b><small>{file.email}, sent {ago(file.at)}</small></div><div className="row"><a className="btn plain small" href={file.url} target="_blank" rel="noreferrer">Open PDF</a><Button className="small" onClick={() => decide(file, true)}>Verify</Button><Button kind="quiet" className="small" onClick={() => decide(file, false)}>Reject</Button></div></motion.li>)}</ul>}</Loaded></>;
}

function Members({ reports }) {
  const all = useLoad("/admin");
  const { say, fail, ask } = useNotices();
  const [search, setSearch] = useState(""), [sort, setSort] = useState({ key: reports ? "reports" : "name", down: reports });
  const change = (next) => all.setData((data) => ({ ...data, users: data.users.map((user) => (user.id === next.id ? next : user)) }));
  const act = async (work, text) => { try { change(await work()); say(text); } catch (error) { fail(error); } };
  const block = async (user) => {
    if (!user.isBlocked && !(await ask(`Block ${user.name}?`, "They're signed out and can't come back until you unblock them.", "Block"))) return;
    await act(() => put(`/admin/users/${user.id}/block`, { blocked: !user.isBlocked }), user.isBlocked ? `${user.name} can sign in again.` : `${user.name} is blocked.`);
  };
  const erase = async (user) => {
    if (!(await ask(`Delete ${user.name}?`, "The account and its sign-in are removed for good. This can't be undone.", "Delete account"))) return;
    try { await remove(`/admin/users/${user.id}`); all.setData((data) => ({ ...data, users: data.users.filter((item) => item.id !== user.id) })); say("Account deleted."); } catch (error) { fail(error); }
  };
  const columns = [["name", "Member"], ["area", "Area"], ["createdAt", "Joined"], ["trades", "Trades"], ["reports", "Reports"]];
  return <><div className="head"><h1>{reports ? "Reports" : "Members"}</h1><input aria-label="Search members" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or email" /></div>
    <Loaded from={all}>{({ users, totals }) => {
      const list = users.filter((user) => (!reports || user.reports > 0) && `${user.name} ${user.email}`.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => (sort.down ? -1 : 1) * (typeof a[sort.key] === "number" ? a[sort.key] - b[sort.key] : a[sort.key].localeCompare(b[sort.key])));
      return <><dl className="totals">{[["Members", users.length], ["Verified", totals.verified], ["Trades", totals.trades], ["Open reports", users.filter((user) => user.reports && user.status !== "completed").length], ["Documents", totals.documents]].map(([name, number]) => <div key={name}><dd>{number}</dd><dt>{name}</dt></div>)}</dl>
        {list.length ? <div className="table"><table><thead><tr>{columns.map(([key, name]) => <th key={key} aria-sort={sort.key === key ? (sort.down ? "descending" : "ascending") : undefined}><button type="button" onClick={() => setSort({ key, down: sort.key === key ? !sort.down : false })}>{name}{sort.key === key && (sort.down ? <PiCaretDown aria-hidden="true" /> : <PiCaretUp aria-hidden="true" />)}</button></th>)}{reports && <th>Latest reason</th>}<th>Actions</th></tr></thead>
          <tbody>{list.map((user) => <tr key={user.id} className={user.isBlocked ? "blocked" : ""}><td><Name person={user} /><small>{user.email}{user.isBlocked ? ", blocked" : ""}</small></td><td>{user.area}</td><td>{user.createdAt && dayName(user.createdAt)}</td><td>{user.trades}</td><td>{user.reports}{reports && user.status === "completed" ? ", closed" : ""}</td>{reports && <td>{user.reason}</td>}
            <td><div className="row">{reports && user.status !== "completed" && <Button className="small" onClick={() => act(() => post(`/admin/users/${user.id}/resolve`), "Report closed.")}>Close report</Button>}<Button kind="plain" className="small" onClick={() => block(user)}>{user.isBlocked ? "Unblock" : "Block"}</Button><Button kind="quiet" className="small" onClick={() => erase(user)}>Delete</Button></div></td></tr>)}</tbody></table></div>
          : <Empty title={reports ? "No reports" : "Nobody found"}><p>{reports ? `${count(users.length, "member")} and no complaints.` : "Try another name."}</p></Empty>}</>;
    }}</Loaded></>;
}

export default function Admin({ view }) {
  return view === "documents" ? <Documents /> : <Members key={view} reports={view === "reports"} />;
}
