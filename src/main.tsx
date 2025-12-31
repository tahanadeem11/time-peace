import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { ErrorBoundary } from "./components/ErrorBoundary";

try {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root element not found");
  }
  createRoot(rootElement).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
} catch (error) {
  console.error("Failed to render app:", error);
  const rootElement = document.getElementById("root");
  if (rootElement) {
    rootElement.innerHTML = `
      <div style="padding: 40px; text-align: center; color: #d4af37; background-color: #0f1115; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;">
        <h1 style="font-size: 2rem; margin-bottom: 1rem;">Error Loading Application</h1>
        <p style="color: #a0a0a0; margin-bottom: 1rem;">${error instanceof Error ? error.message : String(error)}</p>
        <p style="color: #a0a0a0;">Please check the browser console for more details.</p>
        <button onclick="window.location.reload()" style="margin-top: 20px; padding: 10px 20px; background-color: #d4af37; color: #0f1115; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; font-weight: bold;">Reload Page</button>
      </div>
    `;
  }
}
