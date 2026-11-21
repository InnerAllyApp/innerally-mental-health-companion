import { createRoot } from 'react-dom/client'
import { RuntimeLoader } from '@rive-app/react-canvas'
import App from './App.tsx'
import './index.css'
import { installGlobalErrorHandlers } from '@/lib/analytics/globalErrorHandlers'
import { installPerfObservers } from '@/lib/analytics/performance'

// Self-host the Rive WASM runtime (copied to public/rive.wasm by scripts/copy-rive-wasm.mjs).
// Must run before any Rive component mounts so the runtime loads locally instead of from the
// CDN — required for the app to render animations while offline (PWA).
RuntimeLoader.setWasmUrl('/rive.wasm');

installGlobalErrorHandlers();
installPerfObservers();

createRoot(document.getElementById("root")!).render(<App />);
