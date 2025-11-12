import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerServiceWorker } from "./registerSW";

createRoot(document.getElementById("root")!).render(<App />);

// Only register service worker in production to avoid MIME type issues in development
// In dev mode, the SW tries to cache /assets/*.js files that don't exist yet
if (import.meta.env.PROD) {
  registerServiceWorker();
}
