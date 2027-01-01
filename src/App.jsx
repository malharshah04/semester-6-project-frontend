import { Component, lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Mark } from "./ui/bits.jsx";
import { Loading } from "./ui/Intro.jsx";
import Landing from "./pages/Landing.jsx";

const Shell = lazy(() => import("./ui/Shell.jsx").then((file) => ({ default: file.Shell })));
const page = (load) => lazy(load);
const About = page(() => import("./pages/About.jsx"));
const Features = page(() => import("./pages/Features.jsx"));
const Enter = page(() => import("./pages/Enter.jsx"));
const Home = page(() => import("./pages/Home.jsx"));
const Find = page(() => import("./pages/Find.jsx"));
const Trades = page(() => import("./pages/Trades.jsx"));
const Chat = page(() => import("./pages/Chat.jsx"));
const Lessons = page(() => import("./pages/Lessons.jsx"));
const Posts = page(() => import("./pages/Posts.jsx"));
const Alumni = page(() => import("./pages/Alumni.jsx"));
const Profile = page(() => import("./pages/Profile.jsx"));
const Admin = page(() => import("./pages/Admin.jsx"));

const titles = { "/": "Teach what you know, learn what you don't", "/about": "About", "/features": "Features", "/login": "Sign in", "/signup": "Join", "/user": "Home", "/matching": "Find", "/trades": "Trades", "/chatrooms": "Chat", "/courses": "Lessons", "/createpost": "Posts", "/alumni": "Alumni", "/profile": "Profile", "/admin": "Members", "/managereport": "Reports", "/verified": "Documents" };

class Safety extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    return this.state.broken ? <div className="gate"><Mark size={64} /><h1>This page stopped working</h1><p>Reload it to carry on.</p><button type="button" className="btn main" onClick={() => location.reload()}>Reload</button></div> : this.props.children;
  }
}

const Lost = () => <div className="gate"><Mark size={64} /><h1>There's no page here</h1><p>The address may have changed in the new version.</p><Link className="btn main" to="/">Go to the start</Link></div>;

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { document.title = pathname === "/" ? `Skillex: ${titles["/"].toLowerCase()}` : `${titles[pathname] || "Not found"} | Skillex`; }, [pathname]);
  return (
    <Safety>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/login" element={<Enter key="in" />} />
          <Route path="/signup" element={<Enter key="up" joining />} />
          <Route element={<Shell />}>
            <Route path="/user" element={<Home />} />
            <Route path="/matching" element={<Find />} />
            <Route path="/trades" element={<Trades />} />
            <Route path="/chatrooms" element={<Chat />} />
            <Route path="/courses" element={<Lessons />} />
            <Route path="/createpost" element={<Posts />} />
            <Route path="/alumni" element={<Alumni />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route element={<Shell admin />}>
            <Route path="/admin" element={<Admin view="members" />} />
            <Route path="/managereport" element={<Admin view="reports" />} />
            <Route path="/verified" element={<Admin view="documents" />} />
          </Route>
          <Route path="*" element={<Lost />} />
        </Routes>
      </Suspense>
    </Safety>
  );
}
