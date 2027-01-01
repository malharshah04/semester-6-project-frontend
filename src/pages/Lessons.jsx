import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PiCheckCircleFill, PiPlayFill } from "react-icons/pi";
import { count, useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { Empty, Loaded } from "../ui/bits.jsx";

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };

function Player({ course, lesson, progress, save, onPick }) {
  const video = useRef(null), last = useRef(0);
  useEffect(() => { video.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [lesson.id]);
  const next = course.lessons[course.lessons.indexOf(lesson) + 1];
  const note = (event, done) => {
    const { currentTime, duration } = event.currentTarget;
    if (!duration || (!done && Math.abs(currentTime - last.current) < 3)) return;
    last.current = currentTime;
    save(lesson.id, { at: done ? 0 : currentTime, part: done ? 1 : Math.max(currentTime / duration, progress[lesson.id]?.part === 1 ? 1 : 0) });
  };
  return (
    <motion.section className="player" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} aria-label={`${course.skill}, lesson ${lesson.number}`}>
      <video ref={video} key={lesson.id} src={lesson.url} controls autoPlay playsInline onLoadedMetadata={(event) => { event.currentTarget.currentTime = progress[lesson.id]?.at || 0; }} onTimeUpdate={(event) => note(event)} onEnded={(event) => { note(event, true); if (next) onPick(next); }} />
      <div><h2>{course.skill}</h2><ol>{course.lessons.map((item) => <li key={item.id}><button type="button" aria-current={item === lesson || undefined} onClick={() => onPick(item)}>{progress[item.id]?.part === 1 ? <PiCheckCircleFill aria-label="Watched" /> : <PiPlayFill aria-hidden="true" />}Lesson {item.number}<i style={{ "--part": progress[item.id]?.part || 0 }} /></button></li>)}</ol></div>
    </motion.section>
  );
}

export default function Lessons() {
  const { user } = useSession();
  const key = `lessons-${user.id}`;
  const courses = useLoad("/library/courses");
  const [progress, setProgress] = useState(() => read(key)), [search, setSearch] = useState(""), [now, setNow] = useState(null);
  const save = (id, value) => setProgress((before) => { const next = { ...before, [id]: value }; localStorage.setItem(key, JSON.stringify(next)); return next; });
  const wanted = new Set(user.learns.map((word) => word.toLowerCase()));
  const open = (course) => setNow({ skill: course.skill, id: (course.lessons.find((lesson) => progress[lesson.id]?.at) || course.lessons.find((lesson) => progress[lesson.id]?.part !== 1) || course.lessons[0]).id });
  return (
    <div>
      <div className="head"><h1>Lessons</h1><input aria-label="Search lessons" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a skill" /></div>
      <Loaded from={courses} empty={<Empty title="No lessons yet"><p>Videos appear here once they're added.</p></Empty>}>{(list) => {
        const course = list.find((item) => item.skill === now?.skill), lesson = course?.lessons.find((item) => item.id === now.id);
        const shown = list.filter((item) => item.skill.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => wanted.has(b.skill.toLowerCase()) - wanted.has(a.skill.toLowerCase()));
        return <><AnimatePresence>{lesson && <Player key={course.skill} course={course} lesson={lesson} progress={progress} save={save} onPick={(item) => setNow({ skill: course.skill, id: item.id })} />}</AnimatePresence>
          {shown.length ? <ul className="courses">{shown.map((item, index) => { const done = item.lessons.reduce((sum, one) => sum + (progress[one.id]?.part || 0), 0) / item.lessons.length; return <motion.li key={item.skill} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.05 }}><button type="button" className={item.skill === now?.skill ? "here" : ""} onClick={() => open(item)} style={{ "--part": done }}><span className="course-name">{item.skill}</span><span>{count(item.lessons.length, "lesson")}{wanted.has(item.skill.toLowerCase()) ? ", on your list" : ""}</span><PiPlayFill aria-hidden="true" /><span className="sr">{Math.round(done * 100)}% watched</span></button></motion.li>; })}</ul> : <Empty title="No lesson with that name" />}</>;
      }}</Loaded>
    </div>
  );
}
