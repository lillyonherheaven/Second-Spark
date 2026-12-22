import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/folio.css";
import "./styles/detail.css";
import "./styles/settings.css";
import "./styles/motion.css";

createRoot(document.getElementById("root")!).render(<App />);
