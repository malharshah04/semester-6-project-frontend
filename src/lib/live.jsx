import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_URL, getToken } from "./api.js";

const Live = createContext({ socket: null, online: new Set() });
export const useLive = () => useContext(Live);

/** Runs a handler each time the server sends this event. */
export function useEvent(name, handler) {
  const { socket } = useLive();
  const latest = useRef(handler);
  useEffect(() => { latest.current = handler; });
  useEffect(() => {
    if (!socket) return undefined;
    const run = (...args) => latest.current(...args);
    socket.on(name, run);
    return () => socket.off(name, run);
  }, [socket, name]);
}

export function LiveProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [online, setOnline] = useState(() => new Set());

  useEffect(() => {
    const live = io(API_URL, { auth: (send) => send({ token: getToken() }) });
    live.on("online", (ids) => setOnline(new Set(ids)));
    live.on("presence", ({ id, online: here }) => setOnline((before) => {
      const next = new Set(before);
      if (here) next.add(id); else next.delete(id);
      return next;
    }));
    setSocket(live);
    return () => live.close();
  }, []);

  const value = useMemo(() => ({ socket, online }), [socket, online]);
  return <Live.Provider value={value}>{children}</Live.Provider>;
}
