import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";

// Apply persisted theme before render to avoid flash
try {
  const theme = localStorage.getItem("theme");
  if (theme === "light") document.documentElement.classList.add("light");
  else document.documentElement.classList.remove("light");
} catch {}

// Offline caching: only on the real site. In previews/iframes a cached old copy
// of the app can mix with new code and blank the screen, so remove it there.
if ("serviceWorker" in navigator) {
  const host = window.location.hostname;
  const isPreview =
    window.self !== window.top ||
    host.includes("id-preview--") ||
    host.includes("lovableproject.com") ||
    host === "localhost";
  if (isPreview || import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
  } else {
    window.addEventListener("load", () => {
      const base = import.meta.env.BASE_URL;
      navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {});
    });
  }
}

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
