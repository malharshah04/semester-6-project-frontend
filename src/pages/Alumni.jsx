import { lazy, Suspense, useState } from "react";
import { PiEnvelopeSimple, PiMapPin, PiPhone } from "react-icons/pi";
import { useLoad } from "../lib/load.js";
import { Avatar, Empty, Loaded, Waiting } from "../ui/bits.jsx";

const Atlas = lazy(() => import("../ui/Atlas.jsx"));

export default function Alumni() {
  const alumni = useLoad("/library/alumni");
  const [search, setSearch] = useState(""), [chosen, setChosen] = useState(null);
  const contact = (person) => <>{person.email && <a href={`mailto:${person.email}`}><PiEnvelopeSimple aria-hidden="true" />{person.email}</a>}{person.phone && <a href={`tel:${person.phone}`}><PiPhone aria-hidden="true" />{person.phone}</a>}</>;
  return (
    <div>
      <div className="head"><h1>Alumni</h1><input aria-label="Search alumni" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or college" /></div>
      <Loaded from={alumni} empty={<Empty title="No alumni yet"><p>They appear here once they're added.</p></Empty>}>{(list) => {
        const shown = list.filter((person) => `${person.name} ${person.college}`.toLowerCase().includes(search.trim().toLowerCase()));
        const placed = shown.filter((person) => person.place);
        return <div className="alumni"><ul className="lines">{shown.length ? shown.map((person) => <li key={person.id} className={chosen?.id === person.id ? "here" : ""}><div className="person-button"><Avatar person={person} /><span><b>{person.name}</b><small>{person.college}</small></span>{person.place && <button type="button" className="icon" onClick={() => setChosen({ ...person })} aria-label={`Show ${person.name} on the map`}><PiMapPin /></button>}</div><div className="contact">{contact(person)}</div></li>) : <li>Nobody with that name.</li>}</ul>
          {placed.length > 0 && <Suspense fallback={<Waiting />}><Atlas points={placed} chosen={chosen}>{(person) => <div className="popup"><b>{person.name}</b><p>{person.college}</p><div className="contact">{contact(person)}</div></div>}</Atlas></Suspense>}</div>;
      }}</Loaded>
    </div>
  );
}
