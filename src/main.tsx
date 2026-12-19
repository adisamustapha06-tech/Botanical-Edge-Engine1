import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import "./index.css";

declare global {
  interface Window {
    __BEE_OFFLINE_READY__?: boolean;
  }
}

registerSW({
  immediate: true,
  onOfflineReady() {
    window.__BEE_OFFLINE_READY__ = true;
    window.dispatchEvent(new CustomEvent("bee-offline-ready"));
  },
  onNeedRefresh() {
    window.dispatchEvent(new CustomEvent("bee-sw-update"));
  },
});

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
