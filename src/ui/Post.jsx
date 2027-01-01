import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PiChatCircle, PiHeart, PiHeartFill, PiImage, PiPaperPlaneRightFill, PiTrash, PiX } from "react-icons/pi";
import { post as send, remove, sendFile } from "../lib/api.js";
import { ago, first } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { Avatar, Button, burst, Name, useNotices } from "./bits.jsx";

export function Composer({ onPosted }) {
  const { user } = useSession();
  const { say, fail } = useNotices();
  const [text, setText] = useState(""), [tags, setTags] = useState(""), [file, setFile] = useState(null), [over, setOver] = useState(false), [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState("");
  const input = useRef(null);
  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const take = (next) => {
    setOver(false);
    if (!next) return;
    if (!/^(image|video)\//.test(next.type)) return say("Choose a picture or a video.", "bad");
    if (next.size > 25 * 1024 * 1024) return say("Files can be up to 25 MB.", "bad");
    return setFile(next);
  };
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      onPosted(await sendFile("/posts", file, { text, tags }));
      setText(""); setTags(""); setFile(null);
      say("Posted.");
    } catch (error) { fail(error); } finally { setBusy(false); }
  };
  return (
    <form className={`composer${over ? " over" : ""}`} onSubmit={submit} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(event) => { event.preventDefault(); take(event.dataTransfer.files[0]); }}>
      <div className="composer-row"><Avatar person={user} /><textarea aria-label="New post" rows={2} maxLength={1500} value={text} onChange={(event) => setText(event.target.value)} placeholder="What did you learn or teach?" /></div>
      {preview && file && <div className="preview">{file.type.startsWith("video") ? <video src={preview} controls /> : <img src={preview} alt="Your upload" />}<button type="button" className="icon" onClick={() => setFile(null)} aria-label="Remove the file"><PiX /></button></div>}
      {(text || file) && <input aria-label="Tags" value={tags} onChange={(event) => setTags(event.target.value)} maxLength={200} placeholder="#tags (optional)" />}
      <div className="row between"><button type="button" className="text-button" onClick={() => input.current.click()}><PiImage aria-hidden="true" />Picture or video</button><input ref={input} type="file" accept="image/*,video/*" hidden onChange={(event) => { take(event.target.files[0]); event.target.value = ""; }} />
        <Button type="submit" busy={busy} disabled={!text.trim() && !file}>Post</Button></div>
    </form>
  );
}

export function Post({ item, onChange, onRemove, onPerson }) {
  const { fail, ask } = useNotices();
  const [open, setOpen] = useState(false), [comment, setComment] = useState(""), [busy, setBusy] = useState(false), [pop, setPop] = useState(0);
  const heart = useRef(null);
  const path = `/posts/${item.author.id}/${item.id}`;
  const like = async () => {
    const turned = { ...item, liked: !item.liked, likes: item.likes + (item.liked ? -1 : 1) };
    onChange(turned);
    if (turned.liked) burst(heart.current);
    try { onChange(await send(`${path}/like`)); } catch (error) { onChange(item); fail(error); }
  };
  const double = () => { setPop((now) => now + 1); if (!item.liked) like(); };
  const reply = async (event) => {
    event.preventDefault();
    setBusy(true);
    try { onChange(await send(`${path}/comments`, { text: comment })); setComment(""); } catch (error) { fail(error); } finally { setBusy(false); }
  };
  const drop = async () => {
    if (!(await ask("Delete this post?", "The post, its picture and its comments will be gone for good.", "Delete post"))) return;
    try { await remove(`/posts/${item.id}`); onRemove(item); } catch (error) { fail(error); }
  };
  return (
    <motion.article layout="position" className="post" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
      <header><button type="button" className="person-button" onClick={() => !item.mine && onPerson?.(item.author.id)} disabled={item.mine || !onPerson}><Avatar person={item.author} /><span><Name person={item.author} /><small>{ago(item.at)}</small></span></button>
        {item.mine && onRemove && <button type="button" className="icon" onClick={drop} aria-label="Delete post"><PiTrash /></button>}</header>
      {item.text && <p className="post-text">{item.text}</p>}
      {item.media && <div className="media" onDoubleClick={double}>{item.media.kind === "video" ? <video src={item.media.url} controls preload="metadata" /> : <img src={item.media.url} alt={item.text ? `Picture with the post: ${item.text.slice(0, 80)}` : `Picture by ${item.author.name}`} loading="lazy" />}
        <AnimatePresence>{pop > 0 && <motion.span key={pop} initial={{ scale: 0, opacity: 1 }} animate={{ scale: 1.4, opacity: 0 }} transition={{ duration: 0.7 }}><PiHeartFill /></motion.span>}</AnimatePresence></div>}
      {item.tags.length > 0 && <p className="tags">{item.tags.map((tag) => <span key={tag}>#{tag}</span>)}</p>}
      <div className="row"><button type="button" ref={heart} className={`text-button${item.liked ? " liked" : ""}`} onClick={like} aria-pressed={item.liked} aria-label={`Like, ${item.likes} so far`}>{item.liked ? <PiHeartFill /> : <PiHeart />}{item.likes}</button>
        <button type="button" className="text-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Comments, ${item.comments.length}`}><PiChatCircle />{item.comments.length}</button></div>
      <AnimatePresence initial={false}>{open && (
        <motion.div className="comments" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
          <ul>{item.comments.map((line, index) => <li key={index}><b>{first(line.name)}</b> {line.text}</li>)}</ul>
          <form onSubmit={reply} className="with-button"><input aria-label="Write a comment" value={comment} onChange={(event) => setComment(event.target.value)} maxLength={500} placeholder="Write a comment" /><button type="submit" className="icon" disabled={busy || !comment.trim()} aria-label="Send comment"><PiPaperPlaneRightFill /></button></form>
        </motion.div>)}</AnimatePresence>
    </motion.article>
  );
}

export function PostList({ from, onPerson, canDelete = false }) {
  const change = (next) => from.setData((list) => list.map((item) => (item.id === next.id ? next : item)));
  const drop = (gone) => from.setData((list) => list.filter((item) => item.id !== gone.id));
  return <div className="posts"><AnimatePresence initial={false}>{from.data.map((item) => <Post key={item.id} item={item} onChange={change} onRemove={canDelete ? drop : undefined} onPerson={onPerson} />)}</AnimatePresence></div>;
}
