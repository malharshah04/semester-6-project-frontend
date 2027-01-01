import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, post, setToken } from "./api.js";

const Session = createContext(null);
export const useSession = () => useContext(Session);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [state, setState] = useState(getToken() ? "checking" : "ready"); // checking, ready or failed
  const [error, setError] = useState("");

  const signOut = useCallback(() => {
    setToken("");
    localStorage.removeItem("userData");
    setUser(null);
    setState("ready");
    import("./firebase.js").then((firebase) => firebase.leave());
  }, []);

  const check = useCallback(async () => {
    setState("checking");
    try {
      setUser(await api("/me"));
      setState("ready");
    } catch (problem) {
      if (problem.status === 401 || problem.status === 403) return signOut();
      setError(problem.message);
      setState("failed");
    }
  }, [signOut]);

  useEffect(() => { if (getToken()) check(); }, [check]);
  useEffect(() => {
    window.addEventListener("signed-out", signOut);
    return () => window.removeEventListener("signed-out", signOut);
  }, [signOut]);

  const enter = useCallback((session) => {
    setToken(session.token);
    setUser(session.user);
    setState("ready");
    return session.user;
  }, []);

  const value = useMemo(() => ({
    user, state, error, check, signOut, update: setUser,
    /** Turns a Firebase sign-in into a Skillex session. */
    start: async (token, details) => enter(await post("/auth/session", { token, ...details })),
    startAdmin: async (email, password) => enter(await post("/auth/admin", { email, password })),
  }), [user, state, error, check, signOut, enter]);

  return <Session.Provider value={value}>{children}</Session.Provider>;
}
