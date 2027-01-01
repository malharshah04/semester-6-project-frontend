import "@fontsource-variable/anybody/standard.css";
import "@fontsource-variable/instrument-sans/index.css";
import { MotionConfig } from "framer-motion";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { SessionProvider } from "./lib/session.jsx";
import "./styles.css";
import { NoticeProvider } from "./ui/bits.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter><NoticeProvider><SessionProvider><App /></SessionProvider></NoticeProvider></BrowserRouter>
    </MotionConfig>
  </StrictMode>,
);
