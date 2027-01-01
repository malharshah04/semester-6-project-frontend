import { Link } from "react-router-dom";
import { PublicFooter, PublicNav, Swap } from "../ui/Public.jsx";

export default function About() {
  return (
    <div className="public">
      <PublicNav />
      <main className="wrap prose">
        <h1>Everyone can teach something</h1>
        <div className="about-swap"><Swap give="What you're good at" get="What you're curious about" locked /></div>
        <p className="lead">Skillex is a place to trade lessons. You don't pay for a course. You teach someone what you know, and they teach you what they know.</p>
        <h2>Why it exists</h2>
        <p>Skillex began as a college project in Mumbai. Students around us already knew guitar, Python, Marathi or video editing, but there was no easy way to find each other and swap.</p>
        <h2>How it stays fair</h2>
        <p>A trade always has two sides, and both people have to say yes. When it's over, both leave a review. Your email, phone number and exact location stay private.</p>
        <h2>Who makes it</h2>
        <p>Skillex is designed and built by <a href="https://github.com/malharshah04">Malhar Shah</a>. The code for the web app is <a href="https://github.com/malharshah04/skillex-web">open to read on GitHub</a>.</p>
        <p><Link className="btn main" to="/signup">Join Skillex</Link></p>
      </main>
      <PublicFooter />
    </div>
  );
}
