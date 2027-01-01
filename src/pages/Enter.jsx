import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PiEye, PiEyeSlash, PiGoogleLogoBold } from "react-icons/pi";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { wake } from "../lib/api.js";
import { resetPassword, signInWithEmail, signInWithGoogle, signUpWithEmail } from "../lib/firebase.js";
import { useSession } from "../lib/session.jsx";
import { SKILLS } from "../lib/words.js";
import { burst, Button, Field, Mark, Picker, Swap, useNotices } from "../ui/bits.jsx";
import { SlowNotice } from "../ui/Shell.jsx";

const rules = [["8 characters", /.{8}/], ["a capital letter", /[A-Z]/], ["a number", /\d/], ["a symbol", /[^A-Za-z0-9]/]];
const given = (query, name) => (query.get(name) ? [query.get(name).slice(0, 60)] : []);

/** Sign in and join share one page. The left half shows the trade you're setting up. */
export default function Enter({ joining = false }) {
  const { user, start, startAdmin } = useSession();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [query] = useSearchParams();
  const { say } = useNotices();
  const [step, setStep] = useState(joining ? "skills" : "account");
  const [teaches, setTeaches] = useState(given(query, "teach"));
  const [learns, setLearns] = useState(given(query, "learn"));
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [see, setSee] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const pieces = useRef(null), sending = useRef(false);
  const change = (key) => (event) => setForm((before) => ({ ...before, [key]: event.target.value }));
  useEffect(() => { wake(); }, []);

  if (user && !sending.current) return <Navigate to={user.role === "admin" ? "/admin" : state?.next || "/user"} replace />;

  const run = async (kind, work) => {
    setBusy(kind); setError(""); sending.current = true;
    try {
      const person = await work();
      burst(pieces.current);
      setTimeout(() => navigate(person.role === "admin" ? "/admin" : state?.next || (joining ? "/matching" : "/user"), { replace: true }), 350);
    } catch (problem) { setError(problem.message); setBusy(""); sending.current = false; }
  };
  const submit = (event) => {
    event.preventDefault();
    const email = form.email.trim(), { password } = form;
    if (joining) {
      if (!rules.every(([, rule]) => rule.test(password))) return setError("Your password still needs something from the list.");
      return run("email", async () => start(await signUpWithEmail(email, password), { name: form.name, teaches, learns }));
    }
    return run("email", async () => {
      let token;
      try { token = await signInWithEmail(email, password); } catch (problem) {
        if (problem.message !== "The email or password is wrong.") throw problem;
        return startAdmin(email, password).catch((other) => { throw other.status === 401 ? problem : other; });
      }
      return start(token);
    });
  };
  const google = () => run("google", async () => start(await signInWithGoogle(), { teaches, learns }));
  const forgot = async () => {
    if (!form.email.trim()) return setError("Type your email first, then press this again.");
    setError("");
    try { await resetPassword(form.email.trim()); say("If this email has an account, a reset link is on its way."); } catch (problem) { setError(problem.message); }
    return undefined;
  };

  return (
    <div className="enter">
      <SlowNotice />
      <aside>
        <Link to="/" state={{ intro: true }} className="brand"><Mark /><span>Skillex</span></Link>
        <div ref={pieces}><Swap give={teaches[0] || (joining ? "" : "Your skill")} get={learns[0] || (joining ? "" : "Their skill")} locked={joining ? Boolean(teaches.length && learns.length) : Boolean(form.email && form.password)} /></div>
        <p>{joining ? teaches.length && learns.length ? "That's a trade. Now make your account." : "Add one skill on each side to lock the pieces." : "Good to see you again."}</p>
      </aside>
      <main>
        <AnimatePresence mode="wait" initial={false}>
          {step === "skills" ? (
            <motion.section key="skills" className="stack" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
              <h1>What's your trade?</h1>
              <Picker label="I can teach" value={teaches} onChange={setTeaches} options={SKILLS} tone="teach" shown={8} />
              <Picker label="I want to learn" value={learns} onChange={setLearns} options={SKILLS} tone="learn" shown={8} />
              <div className="row"><Button onClick={() => setStep("account")}>Next</Button>{!(teaches.length && learns.length) && <span className="soft">You can also add these later.</span>}</div>
            </motion.section>
          ) : (
            <motion.section key="account" className="stack" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.2 }}>
              <h1>{joining ? "Make your account" : "Sign in"}</h1>
              <Button kind="plain" busy={busy === "google"} disabled={Boolean(busy)} onClick={google}><PiGoogleLogoBold />Continue with Google</Button>
              <p className="or"><span>or use email</span></p>
              <form onSubmit={submit} className="stack">
                {joining && <Field label="Name">{(props) => <input {...props} required maxLength={60} autoComplete="name" value={form.name} onChange={change("name")} />}</Field>}
                <Field label="Email">{(props) => <input {...props} type="email" required autoComplete="email" value={form.email} onChange={change("email")} />}</Field>
                <Field label="Password">{(props) => <div className="with-button"><input {...props} type={see ? "text" : "password"} required autoComplete={joining ? "new-password" : "current-password"} value={form.password} onChange={change("password")} /><button type="button" className="icon" onClick={() => setSee(!see)} aria-label={see ? "Hide password" : "Show password"}>{see ? <PiEyeSlash /> : <PiEye />}</button></div>}</Field>
                {joining && <ul className="rules">{rules.map(([name, rule]) => <li key={name} className={rule.test(form.password) ? "ok" : ""}>{name}<span className="sr">{rule.test(form.password) ? ", done" : ", missing"}</span></li>)}</ul>}
                {error && <p className="bad" role="alert">{error}</p>}
                <div className="row"><Button type="submit" busy={busy === "email"} disabled={Boolean(busy)}>{joining ? "Join Skillex" : "Sign in"}</Button>
                  {joining ? <button type="button" className="text-button" onClick={() => setStep("skills")}>Back to skills</button> : <button type="button" className="text-button" onClick={forgot}>Forgot password?</button>}</div>
              </form>
            </motion.section>
          )}
        </AnimatePresence>
        <p className="soft">{joining ? <>Already a member? <Link to="/login">Sign in</Link></> : <>New here? <Link to="/signup">Join Skillex</Link></>}</p>
      </main>
    </div>
  );
}
