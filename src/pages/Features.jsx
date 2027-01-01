import { Link } from "react-router-dom";
import { PublicFooter, PublicNav, Scenes } from "../ui/Public.jsx";

const more = [
  ["Trades", "Offers, running trades and finished ones in one place, each with its two sides."],
  ["Posts", "Show a picture or a short video of what you're learning. Connections can like and comment."],
  ["Live updates", "Messages, requests and trade news arrive without reloading the page."],
  ["Alumni map", "See where former students are and how to reach them."],
  ["Reports and blocking", "Report someone who behaves badly. Admins review it and can block the account."],
  ["Dark colours", "Switch between light and dark at any time."],
];

export default function Features() {
  return (
    <div className="public">
      <PublicNav />
      <main className="wrap">
        <h1>What you can do here</h1>
        <Scenes />
        <dl className="more">{more.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        <p><Link className="btn main" to="/signup">Join Skillex</Link></p>
      </main>
      <PublicFooter />
    </div>
  );
}
