import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { PiMicrophone, PiMicrophoneSlash, PiPhone, PiPhoneDisconnect, PiVideoCamera, PiVideoCameraSlash } from "react-icons/pi";
import { useEvent, useLive } from "../lib/live.jsx";
import { Avatar, useNotices } from "./bits.jsx";

const CallContext = createContext(() => {});
export const useCall = () => useContext(CallContext);

const servers = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }] };

const Screen = ({ stream, ...rest }) => {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.srcObject = stream; }, [stream]);
  return <video ref={ref} autoPlay playsInline {...rest} />;
};

/** Voice and video calls, browser to browser. */
export default function Calls({ children }) {
  const { socket } = useLive();
  const { say } = useNotices();
  const [call, setCall] = useState(null); // { person, video, stage: ringing | incoming | talking }
  const [mine, setMine] = useState(null);
  const [theirs, setTheirs] = useState(null);
  const [muted, setMuted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const live = useRef({ pc: null, stream: null, ice: [], offer: null, with: null });

  const stop = useCallback((tell) => {
    const now = live.current;
    if (tell && now.with) socket?.emit("call:end", { to: now.with, data: {} });
    now.pc?.close();
    now.stream?.getTracks().forEach((track) => track.stop());
    live.current = { pc: null, stream: null, ice: [], offer: null, with: null };
    setCall(null); setMine(null); setTheirs(null); setMuted(false); setHidden(false);
  }, [socket]);
  useEffect(() => () => { live.current.pc?.close(); live.current.stream?.getTracks().forEach((track) => track.stop()); }, []);

  const open = async (to, video) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
    // The call may have ended while the browser asked for permission.
    if (live.current.with !== to) { stream.getTracks().forEach((track) => track.stop()); return null; }
    const pc = new RTCPeerConnection(servers);
    Object.assign(live.current, { pc, stream });
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    pc.onicecandidate = ({ candidate }) => candidate && socket.emit("call:ice", { to, data: candidate });
    pc.ontrack = ({ streams }) => setTheirs(streams[0]);
    pc.onconnectionstatechange = () => { if (pc.connectionState === "failed") { say("The call couldn't connect on this network.", "bad"); stop(true); } };
    setMine(stream);
    return pc;
  };
  const addIce = async () => { const now = live.current; for (const candidate of now.ice.splice(0)) await now.pc.addIceCandidate(candidate).catch(() => {}); };
  const broken = (error) => {
    say(error.name === "NotAllowedError" ? "Allow the microphone and camera in your browser to call." : error.name === "NotFoundError" ? "No microphone or camera was found." : "The call couldn't start.", "bad");
    stop(true);
  };

  const start = useCallback(async (person, video) => {
    if (live.current.with) return;
    live.current.with = person.id;
    setCall({ person, video, stage: "ringing" });
    try {
      const pc = await open(person.id, video);
      if (!pc) return;
      await pc.setLocalDescription(await pc.createOffer());
      socket.emit("call:offer", { to: person.id, data: { sdp: pc.localDescription, video } });
    } catch (error) { broken(error); }
  }, [socket]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = async () => {
    const { offer, with: to } = live.current;
    setCall((now) => ({ ...now, stage: "talking" }));
    try {
      const pc = await open(to, offer.video);
      if (!pc) return;
      await pc.setRemoteDescription(offer.sdp);
      await pc.setLocalDescription(await pc.createAnswer());
      socket.emit("call:answer", { to, data: pc.localDescription });
      await addIce();
    } catch (error) { broken(error); }
  };

  useEvent("call:offer", ({ from, name, data }) => {
    if (!data?.sdp) return;
    if (live.current.with) return socket.emit("call:end", { to: from, data: { reason: "busy" } });
    Object.assign(live.current, { with: from, offer: data, ice: [] });
    setCall({ person: { id: from, name }, video: Boolean(data.video), stage: "incoming" });
  });
  useEvent("call:answer", async ({ from, data }) => {
    if (from !== live.current.with || !live.current.pc) return;
    await live.current.pc.setRemoteDescription(data).catch(broken);
    await addIce();
    setCall((now) => now && { ...now, stage: "talking" });
  });
  useEvent("call:ice", async ({ from, data }) => {
    if (from !== live.current.with) return;
    live.current.ice.push(data);
    if (live.current.pc?.remoteDescription) await addIce();
  });
  useEvent("call:end", ({ from, reason, data }) => {
    if (from !== live.current.with) return;
    const why = reason || data?.reason;
    say(why === "offline" ? "They aren't online right now." : why === "busy" ? "They're on another call." : "The call ended.");
    stop(false);
  });

  const toggle = (kind, set) => live.current.stream?.getTracks().filter((track) => track.kind === kind).forEach((track) => { track.enabled = !track.enabled; set(!track.enabled); });

  return (
    <CallContext.Provider value={start}>
      {children}
      <AnimatePresence>
        {call && (
          <motion.section className={`call ${call.video && theirs ? "with-video" : ""}`} aria-label={`Call with ${call.person.name}`} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
            {theirs && <Screen stream={theirs} className={call.video ? "theirs" : "sr"} />}
            {call.video && mine && <Screen stream={mine} muted className="mine" />}
            <div className="call-who">
              {!(call.video && theirs) && <span className={call.stage === "talking" ? "" : "ring"}><Avatar person={call.person} size={72} /></span>}
              <div><b>{call.person.name}</b><p role="status">{call.stage === "incoming" ? `${call.video ? "Video" : "Voice"} call` : call.stage === "ringing" ? "Calling" : theirs ? "Connected" : "Connecting"}</p></div>
            </div>
            <div className="call-buttons">
              {call.stage === "incoming" ? <button type="button" className="round good" onClick={answer} aria-label="Answer"><PiPhone /></button> : <>
                <button type="button" className="round" onClick={() => toggle("audio", setMuted)} aria-pressed={muted} aria-label="Mute">{muted ? <PiMicrophoneSlash /> : <PiMicrophone />}</button>
                {call.video && <button type="button" className="round" onClick={() => toggle("video", setHidden)} aria-pressed={hidden} aria-label="Turn camera off">{hidden ? <PiVideoCameraSlash /> : <PiVideoCamera />}</button>}
              </>}
              <button type="button" className="round bad" onClick={() => stop(true)} aria-label={call.stage === "incoming" ? "Decline" : "End call"}><PiPhoneDisconnect /></button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </CallContext.Provider>
  );
}
