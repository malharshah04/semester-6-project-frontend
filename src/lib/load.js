import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api.js";

/** Loads an address and keeps the result, the error and a way to load it again. */
export function useLoad(path) {
  const [result, setResult] = useState({ data: null, error: "", loading: true });
  const turn = useRef(0);
  const load = useCallback(async () => {
    const mine = ++turn.current;
    if (!path) return;
    setResult((before) => ({ ...before, error: "", loading: true }));
    try {
      const data = await api(path);
      if (mine === turn.current) setResult({ data, error: "", loading: false });
    } catch (error) {
      if (mine === turn.current) setResult((before) => ({ ...before, error: error.message, loading: false }));
    }
  }, [path]);
  useEffect(() => { load(); return () => { turn.current++; }; }, [load]);
  const setData = useCallback((change) => setResult((before) => ({ ...before, data: typeof change === "function" ? change(before.data) : change })), []);
  return { ...result, reload: load, setData };
}

const day = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
export function dayName(value) {
  const date = new Date(value), ago = Math.round((day(new Date()) - day(date)) / 864e5);
  return ago === 0 ? "Today" : ago === 1 ? "Yesterday" : date.toLocaleDateString([], { day: "numeric", month: "long", year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
}
export const clock = (value) => new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
export function ago(value) {
  const minutes = Math.round((Date.now() - new Date(value)) / 6e4);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} h ago`;
  return dayName(value);
}
export const first = (name = "") => name.split(" ")[0];
export const count = (number, one, many = `${one}s`) => `${number} ${number === 1 ? one : many}`;
