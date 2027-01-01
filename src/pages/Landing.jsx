import { animate, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PiArrowsHorizontal, PiArrowsVertical } from "react-icons/pi";
import { useLocation, useNavigate } from "react-router-dom";
import { wake } from "../lib/api.js";
import { SKILLS } from "../lib/words.js";
import { Button, burst } from "../ui/bits.jsx";
import { Intro } from "../ui/Intro.jsx";
import { PublicFooter, PublicNav, Scenes, steps, Swap } from "../ui/Public.jsx";

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const examples = { teach: ["Guitar", "Marathi", "Excel", "Yoga"], learn: ["Python", "Baking", "Chess", "Spanish"] };

function Ask({ label, kind, value, onChange }) {
  const [turn, setTurn] = useState(0);
  useEffect(() => { const timer = setInterval(() => setTurn((now) => now + 1), 2200); return () => clearInterval(timer); }, []);
  return <label className="ask"><span>{label}</span><input list="all-skills" value={value} onChange={(event) => onChange(event.target.value)} placeholder={examples[kind][turn % 4]} maxLength={60} /></label>;
}

/** Two halves of one trade. Drag the edge and the words stretch to fill their side. */
function Hero({ covered }) {
  const navigate = useNavigate();
  const box = useRef(null), teach = useRef(null), learn = useRef(null), sizes = useRef(null), dragging = useRef(false);
  const target = useMotionValue(0.5);
  const share = useSpring(target, { stiffness: 160, damping: 20 });
  const [give, setGive] = useState(""), [get, setGet] = useState("");
  const [now, setNow] = useState(50);

  useLayoutEffect(() => {
    const draw = (x) => {
      const { tall, width, natural } = sizes.current;
      box.current.style.setProperty("--x", x);
      [[teach.current, x], [learn.current, 1 - x]].forEach(([word, part], index) => {
        if (tall) { word.style.fontVariationSettings = `"wdth" ${Math.round(70 + part * 80)}, "wght" ${Math.round(300 + part * 600)}`; return; }
        const room = width * part - (index ? 130 : 90);
        const [thin, wide] = natural[index];
        word.style.fontVariationSettings = `"wdth" ${clamp(50 + ((room - thin) / (wide - thin)) * 100, 50, 150).toFixed(1)}, "wght" 800`;
      });
    };
    const measure = () => {
      const { width, height } = box.current.getBoundingClientRect();
      const tall = width < 760;
      const natural = [teach.current, learn.current].map((word) => [50, 150].map((wdth) => { word.style.fontVariationSettings = `"wdth" ${wdth}, "wght" 800`; return word.offsetWidth; }));
      sizes.current = { tall, width, height, natural };
      draw(share.get());
    };
    measure();
    document.fonts.ready.then(() => box.current && measure());
    const watch = new ResizeObserver(measure);
    watch.observe(box.current);
    const off = share.on("change", draw);
    const say = target.on("change", (x) => setNow(Math.round(x * 100)));
    return () => { watch.disconnect(); off(); say(); };
  }, [share, target]);

  // One small nudge shows that the edge moves.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const show = animate(target, [0.5, 0.64, 0.38, 0.5], { duration: 2.6, delay: covered ? 2.2 : 0.5, ease: "easeInOut" });
    return () => show.stop();
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (event) => {
    if (!dragging.current) return;
    const area = box.current.getBoundingClientRect();
    target.set(clamp(sizes.current.tall ? (event.clientY - area.top) / area.height : (event.clientX - area.left) / area.width, 0.3, 0.7));
  };
  const keys = (event) => {
    const step = { ArrowLeft: -0.05, ArrowUp: -0.05, ArrowRight: 0.05, ArrowDown: 0.05 }[event.key];
    if (step) { event.preventDefault(); target.set(clamp(target.get() + step, 0.3, 0.7)); }
  };
  const go = (event) => {
    event.preventDefault();
    target.set(0.5);
    burst(box.current.querySelector(".edge"));
    const query = new URLSearchParams();
    if (give.trim()) query.set("teach", give.trim());
    if (get.trim()) query.set("learn", get.trim());
    setTimeout(() => navigate(`/signup${query.size ? `?${query}` : ""}`), 420);
  };

  return (
    <form className="hero" ref={box} onSubmit={go} onPointerMove={move} onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}>
      <PublicNav over />
      <div className="half teach"><p className="big"><span ref={teach}>Teach</span></p><p className="sub">what you know</p><Ask label="I can teach" kind="teach" value={give} onChange={setGive} /></div>
      <div className="half learn"><p className="big"><span ref={learn}>Learn</span></p><p className="sub">what you don't</p><Ask label="I want to learn" kind="learn" value={get} onChange={setGet} /><Button type="submit">Find my trade</Button></div>
      <div className="edge" role="slider" tabIndex={0} aria-label="Move the edge between teach and learn" aria-valuemin={30} aria-valuemax={70} aria-valuenow={now} onKeyDown={keys}
        onPointerDown={(event) => { dragging.current = true; event.currentTarget.parentElement.setPointerCapture(event.pointerId); }}><PiArrowsHorizontal className="wide-only" /><PiArrowsVertical className="tall-only" /></div>
      <datalist id="all-skills">{SKILLS.map((skill) => <option key={skill} value={skill} />)}</datalist>
    </form>
  );
}

function Steps() {
  const [step, setStep] = useState(0);
  return (
    <section className="steps">
      <div className="steps-stage"><div><Swap {...steps[step]} /><motion.p aria-hidden="true" animate={{ opacity: steps[step].done ? 1 : 0, y: steps[step].done ? 0 : 16 }}>★★★★★</motion.p></div></div>
      <div><h2>One trade, three moves</h2>
        <ol>{steps.map((item, index) => <motion.li key={item.title} className={index === step ? "now" : ""} onViewportEnter={() => setStep(index)} viewport={{ margin: "-45% 0px -45% 0px" }}><button type="button" onClick={() => setStep(index)}><h3>{item.title}</h3></button><p>{item.text}</p></motion.li>)}</ol></div>
    </section>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { key, state } = useLocation();
  // Plays on the first visit, and each time someone clicks the logo.
  const [played, setPlayed] = useState(() => calm || (!state?.intro && sessionStorage.getItem("intro") === "seen") ? key : "");
  const playing = !calm && played !== key;
  useEffect(() => { wake(); }, []);
  useEffect(() => { sessionStorage.setItem("intro", "seen"); window.scrollTo(0, 0); }, [key]);
  return (
    <div className="public">
      {playing && <Intro key={key} onDone={() => setPlayed(key)} />}
      <main><h1 className="sr">Skillex. Teach what you know, learn what you don't.</h1>
        <Hero covered={playing} />
        <Steps />
        <section className="wrap"><h2>Everything around the trade</h2><Scenes /></section>
        <section className="last"><h2>No money. Just skills.</h2><Button kind="ink" onClick={() => navigate("/signup")}>Join Skillex</Button></section>
      </main>
      <PublicFooter />
    </div>
  );
}
