import { useEffect, useRef } from "react";

const Chevron = () => <svg viewBox="757 403 174 316" aria-hidden="true"><path d="M826 411h53l49 91v98L817 715h-56l148-153z" /></svg>;
const Bracket = () => <svg viewBox="931 403 151 316" aria-hidden="true"><path d="M980 407h98v52h-92v201h92v51h-98l-40-43q-6-16-6-36V487q0-20 7-32z" /></svg>;
const Left = () => <><span className="word"><b>SKILL</b></span><Chevron /></>;
const Right = () => <><Bracket /><span className="word"><b>HANGE</b></span></>;

/** The opening: two halves lock into SkillXchange, then part to show the page. Click or press a key to skip. */
export function Intro({ onDone }) {
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    const end = () => done.current();
    const timer = setTimeout(end, 2300);
    addEventListener("keydown", end);
    return () => { clearTimeout(timer); removeEventListener("keydown", end); };
  }, []);
  return <div className="intro" aria-hidden="true" onPointerDown={() => done.current()}><div className="a"><Left /></div><div className="b"><Right /></div></div>;
}

/** The same logo, repeating while something loads. */
export const Loading = ({ children = "Loading" }) => <div className="gate"><div className="loading-logo" aria-hidden="true"><div className="a"><Left /></div><div className="b"><Right /></div></div><p role="status">{children}</p></div>;
