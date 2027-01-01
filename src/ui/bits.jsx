import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { PiSealCheckFill, PiStarFill, PiX } from "react-icons/pi";

export const spring = { type: "spring", stiffness: 420, damping: 32 };

export function Mark({ size = 30 }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="757 403 325 316" aria-hidden="true">
      <path className="mark-a" d="M826 411h53l49 91v98L817 715h-56l148-153z" />
      <path className="mark-b" d="M980 407h98v52h-92v201h92v51h-98l-40-43q-6-16-6-36V487q0-20 7-32z" />
    </svg>
  );
}

/** The heart of Skillex: two pieces that lock together when both sides agree. */
export function Swap({ give, get, locked = false, small = false, giveLabel = "You teach", getLabel = "You learn" }) {
  const apart = locked ? 0 : small ? 5 : 9;
  return (
    <div className={`swap${small ? " small" : ""}`}>
      <motion.div className="piece teach" animate={{ x: -apart }} transition={spring} initial={false}>
        <small>{giveLabel}</small><b>{give || "Pick a skill"}</b>
      </motion.div>
      <motion.div className="piece learn" animate={{ x: apart }} transition={spring} initial={false}>
        <small>{getLabel}</small><b>{get || "Pick a skill"}</b>
      </motion.div>
    </div>
  );
}

/** Small pieces fly out from the middle of an element. */
export function burst(element) {
  if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = element.getBoundingClientRect();
  for (let i = 0; i < 18; i++) {
    const bit = document.createElement("i");
    bit.className = `bit ${i % 2 ? "a" : "b"}`;
    bit.style.left = `${box.left + box.width / 2}px`;
    bit.style.top = `${box.top + box.height / 2}px`;
    document.body.append(bit);
    const angle = (i / 18) * Math.PI * 2, far = 70 + Math.random() * 90;
    bit.animate(
      [{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(angle) * far}px,${Math.sin(angle) * far + 40}px) rotate(${Math.random() * 400 - 200}deg) scale(.3)`, opacity: 0 }],
      { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.15,.7,.3,1)" },
    ).onfinish = () => bit.remove();
  }
}

export function Avatar({ person, size = 44, online = false }) {
  const [broken, setBroken] = useState("");
  const name = person?.name || "?";
  const letters = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const tone = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 3;
  return (
    <span className="avatar" style={{ "--size": `${size}px` }} aria-hidden="true">
      <span className={`face tone${tone}`}>
        {person?.photo && broken !== person.photo ? <img src={person.photo} alt="" onError={() => setBroken(person.photo)} /> : letters}
      </span>
      {online && <i className="online" />}
    </span>
  );
}

export const Name = ({ person }) => <span className="name">{person.name}{person.isVerified && <PiSealCheckFill className="seal" title="Verified" aria-label="Verified" />}</span>;
export const Rating = ({ person }) => person.rating ? <span className="rating"><PiStarFill aria-hidden="true" />{person.rating}<span className="sr"> out of 5</span></span> : <span className="soft">New</span>;

export function Button({ kind = "main", busy = false, className = "", children, ...rest }) {
  return <button type="button" className={`btn ${kind} ${className}`} disabled={busy || rest.disabled} aria-busy={busy || undefined} {...rest}>{busy ? <><span className="dots" aria-hidden="true"><i /><i /><i /></span><span className="sr">Working</span></> : children}</button>;
}

export function Field({ label, hint, error, children }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, "aria-describedby": error || hint ? `${id}-note` : undefined, "aria-invalid": error ? true : undefined })}
      {(error || hint) && <p id={`${id}-note`} className={error ? "bad" : "soft"}>{error || hint}</p>}
    </div>
  );
}

/** Type to search, press Enter to add. Suggestions are only a start. */
export function Picker({ label, hint, kind = "skill", value, onChange, options, tone = "teach", max = 40, shown = 10 }) {
  const [text, setText] = useState("");
  const id = useId();
  const has = (word) => value.some((item) => item.toLowerCase() === word.toLowerCase());
  const query = text.trim();
  const found = options.filter((word) => !has(word) && word.toLowerCase().includes(query.toLowerCase())).slice(0, shown);
  const addWord = (word) => { if (word && !has(word) && value.length < max) onChange([...value, options.find((item) => item.toLowerCase() === word.toLowerCase()) || word.slice(0, 60)]); setText(""); };
  return (
    <div className={`picker ${tone}`}>
      <label htmlFor={id}>{label}</label>
      {hint && <p className="soft">{hint}</p>}
      {value.length > 0 && <ul className="chips picked">{value.map((word) => <motion.li layout key={word} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><button type="button" className="chip on" onClick={() => onChange(value.filter((item) => item !== word))} aria-label={`Remove ${word}`}>{word}<PiX aria-hidden="true" /></button></motion.li>)}</ul>}
      <input id={id} value={text} onChange={(event) => setText(event.target.value)} placeholder={`Type ${kind === "interest" ? "an" : "a"} ${kind} and press Enter`} autoComplete="off" maxLength={60}
        onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addWord(query); } }} />
      <ul className="chips">
        {found.map((word) => <li key={word}><button type="button" className="chip" onClick={() => addWord(word)}>{word}</button></li>)}
        {query && !options.some((word) => word.toLowerCase() === query.toLowerCase()) && !has(query) && <li><button type="button" className="chip" onClick={() => addWord(query)}>Add “{query}”</button></li>}
      </ul>
    </div>
  );
}

export function Dialog({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const box = ref.current;
    if (open && box && !box.open) box.showModal();
  }, [open]);
  if (!open) return null;
  return (
    <dialog ref={ref} className={wide ? "wide" : ""} aria-label={title} onCancel={(event) => { event.preventDefault(); onClose(); }} onMouseDown={(event) => event.target === ref.current && onClose()}>
      <div className="dialog-body">
        <header><h2>{title}</h2><button type="button" className="icon" onClick={onClose} aria-label="Close"><PiX /></button></header>
        {children}
      </div>
    </dialog>
  );
}

const Notices = createContext(null);
export const useNotices = () => useContext(Notices);

/** Short messages at the bottom, and questions before something can't be undone. */
export function NoticeProvider({ children }) {
  const [list, setList] = useState([]);
  const [question, setQuestion] = useState(null);
  const next = useRef(0);
  const say = useCallback((text, kind = "good", action) => {
    const id = ++next.current;
    setList((before) => [...before.slice(-2), { id, text, kind, action }]);
    setTimeout(() => setList((before) => before.filter((item) => item.id !== id)), kind === "bad" ? 7000 : 4500);
  }, []);
  const ask = useCallback((title, text, yes) => new Promise((done) => setQuestion({ title, text, yes, done })), []);
  const answer = (value) => { question.done(value); setQuestion(null); };
  const value = useMemo(() => ({ say, ask, fail: (error) => say(error.message, "bad") }), [say, ask]);
  return (
    <Notices.Provider value={value}>
      {children}
      <div className="notices" role="status" aria-live="polite">
        <AnimatePresence>
          {list.map((item) => (
            <motion.div layout key={item.id} className={`notice ${item.kind}`} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }} transition={spring}>
              <span>{item.text}</span>{item.action && <button type="button" onClick={item.action.run}>{item.action.label}</button>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Dialog open={Boolean(question)} onClose={() => answer(false)} title={question?.title || ""}>
        <p>{question?.text}</p>
        <div className="row end"><Button kind="plain" onClick={() => answer(false)}>Keep it</Button><Button kind="danger" onClick={() => answer(true)}>{question?.yes}</Button></div>
      </Dialog>
    </Notices.Provider>
  );
}

export const Empty = ({ title, children }) => <div className="empty"><div className="empty-pieces" aria-hidden="true"><i /><i /></div><h3>{title}</h3>{children}</div>;
export const Waiting = ({ rows = 3 }) => <div className="waiting" role="status"><span className="sr">Loading</span>{Array.from({ length: rows }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>;
export const Failed = ({ error, retry }) => <div className="empty"><h3>This didn't load</h3><p>{error}</p><Button kind="plain" onClick={retry}>Try again</Button></div>;

/** Shows the right thing while a page is loading, broken or empty. */
export function Loaded({ from, rows, empty, children }) {
  if (from.data === null) return from.error ? <Failed error={from.error} retry={from.reload} /> : <Waiting rows={rows} />;
  return empty && from.data.length === 0 ? empty : children(from.data);
}

export function Tabs({ tabs, value, onChange, label }) {
  const id = useId();
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map(({ id: key, name, count }) => (
        <button key={key} type="button" role="tab" aria-selected={value === key} onClick={() => onChange(key)}>
          {value === key && <motion.i layoutId={`tab${id}`} transition={spring} />}
          <span>{name}{count > 0 && <em>{count}</em>}</span>
        </button>
      ))}
    </div>
  );
}
