import "../styles/app.css";
import { registerServiceWorker } from "../app/sw-register.ts";
import { reducedMotion } from "../lib/settings.ts";
document.documentElement.classList.toggle("calm", reducedMotion());
registerServiceWorker(false);
